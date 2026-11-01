#!/usr/bin/env bash
# Inicia o ambiente de desenvolvimento do NoCode CRM detectando a stack.
# Serviços (cada um com log próprio em .claude/run/logs/):
#   next    — next dev (sempre)
#   tsc     — tsc --noEmit --watch (next dev não checa tipos)
#   stripe  — stripe listen (se a CLI existir, houver STRIPE_SECRET_KEY e a rota do webhook)
#   supabase local — supabase start (se houver supabase/config.toml e a URL apontar para localhost)
# Saída final: linhas KEY=VALUE (URL, PORT, LOG_DIR) para o Claude ler.
set -uo pipefail

ROOT="$(git -C "$(dirname "$0")" rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT"
RUN_DIR="$ROOT/.claude/run"
LOG_DIR="$RUN_DIR/logs"
mkdir -p "$LOG_DIR"

PORT="${PORT:-3000}"
NO_TSC=0
NO_STRIPE=0
for arg in "$@"; do
  case "$arg" in
    --port=*) PORT="${arg#*=}" ;;
    --no-tsc) NO_TSC=1 ;;
    --no-stripe) NO_STRIPE=1 ;;
  esac
done

info() { echo "• $*"; }
warn() { echo "⚠ $*"; }
fail() { echo "✗ $*"; exit 1; }

is_alive() { [ -f "$RUN_DIR/$1.pid" ] && kill -0 "$(cat "$RUN_DIR/$1.pid")" 2>/dev/null; }

# Inicia um serviço destacado do shell (sobrevive ao fim deste script).
launch() {
  local name="$1"; shift
  if is_alive "$name"; then
    info "$name já está rodando (pid $(cat "$RUN_DIR/$name.pid")) — reaproveitando"
    return 0
  fi
  : > "$LOG_DIR/$name.log"
  setsid nohup "$@" > "$LOG_DIR/$name.log" 2>&1 < /dev/null &
  echo $! > "$RUN_DIR/$name.pid"
  info "$name iniciado (pid $!) → .claude/run/logs/$name.log"
}

env_get() {
  # Lê uma variável do .env.local sem executar o arquivo.
  [ -f .env.local ] || return 0
  grep -E "^$1=" .env.local | tail -1 | cut -d= -f2- | sed -e 's/^["'\'']//' -e 's/["'\'']$//'
}

# ---------- 1. Pré-checagens ----------
command -v node >/dev/null || fail "Node.js não encontrado no PATH"
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$NODE_MAJOR" -ge 18 ] || fail "Next.js 14 exige Node >= 18 (atual: $(node -v))"

if [ -f pnpm-lock.yaml ]; then PM=pnpm
elif [ -f yarn.lock ]; then PM=yarn
elif [ -f bun.lockb ] || [ -f bun.lock ]; then PM=bun
else PM=npm; fi

LOCK="$(ls package-lock.json pnpm-lock.yaml yarn.lock bun.lock bun.lockb 2>/dev/null | head -1)"
if [ ! -d node_modules ] || { [ -n "$LOCK" ] && [ "$LOCK" -nt node_modules/.package-lock.json ] && [ "$PM" = npm ]; }; then
  info "Dependências ausentes ou desatualizadas — instalando com $PM..."
  $PM install > "$LOG_DIR/install.log" 2>&1 || { tail -20 "$LOG_DIR/install.log"; fail "falha ao instalar dependências"; }
fi

# Variáveis de ambiente: na Fase 1 (mocks) é normal faltar; só avisamos.
if [ ! -f .env.local ]; then
  warn ".env.local não existe — ok na Fase 1 (dados mockados); copie de .env.example quando ligar o backend"
else
  MISSING=""
  for v in $(grep -aoE '^[A-Z_]+' .env.example 2>/dev/null); do
    [ -z "$(env_get "$v")" ] && MISSING="$MISSING $v"
  done
  [ -n "$MISSING" ] && warn "variáveis vazias no .env.local:$MISSING"
fi

# Porta: se outro processo (que não é nosso next) ocupa, avisa — o Next escolhe a próxima livre.
if ! is_alive next && command -v ss >/dev/null && ss -ltn "sport = :$PORT" | grep -aq LISTEN; then
  warn "porta $PORT ocupada por outro processo — o Next vai usar a próxima livre"
fi

# ---------- 2. Supabase local (opcional) ----------
SUPA_URL="$(env_get NEXT_PUBLIC_SUPABASE_URL)"
if [ -f supabase/config.toml ] && [[ "$SUPA_URL" == *localhost* || "$SUPA_URL" == *127.0.0.1* ]]; then
  if command -v supabase >/dev/null; then
    info "Subindo Supabase local (supabase start)..."
    supabase start > "$LOG_DIR/supabase.log" 2>&1 || warn "supabase start falhou — veja .claude/run/logs/supabase.log"
  else
    warn "NEXT_PUBLIC_SUPABASE_URL aponta para localhost mas a CLI do Supabase não está instalada"
  fi
fi

# ---------- 3. Next.js ----------
launch next ./node_modules/.bin/next dev -p "$PORT"

# ---------- 5. Stripe webhooks (opcional) ----------
if [ "$NO_STRIPE" = 0 ] && [ -f app/api/webhooks/stripe/route.ts ] && [ -n "$(env_get STRIPE_SECRET_KEY)" ]; then
  if command -v stripe >/dev/null; then
    launch stripe stripe listen --api-key "$(env_get STRIPE_SECRET_KEY)" \
      --forward-to "localhost:$PORT/api/webhooks/stripe"
  else
    warn "webhook do Stripe existe mas a CLI 'stripe' não está instalada — eventos não chegarão localmente"
  fi
fi

# ---------- 6. Aguarda o Next ficar pronto ----------
NEXT_LOG="$LOG_DIR/next.log"
for _ in $(seq 1 120); do
  grep -aqE 'Ready in|✓ Ready|started server' "$NEXT_LOG" && break
  is_alive next || { tail -30 "$NEXT_LOG"; fail "next dev encerrou durante a inicialização"; }
  sleep 0.5
done
grep -aqE 'Ready in|✓ Ready|started server' "$NEXT_LOG" || { tail -30 "$NEXT_LOG"; fail "next dev não ficou pronto em 60s"; }

URL="$(grep -aoE 'https?://localhost:[0-9]+' "$NEXT_LOG" | head -1)"
URL="${URL:-http://localhost:$PORT}"
ACTUAL_PORT="${URL##*:}"

# Primeira requisição força a compilação da home e expõe erros cedo.
STATUS="$(curl -s -o /dev/null -w '%{http_code}' --max-time 90 "$URL/" || echo 000)"
[ "$STATUS" -ge 500 ] 2>/dev/null && warn "GET / respondeu $STATUS — veja os erros no monitor"

# Type-check contínuo — só depois do Next pronto e da 1ª compilação, para que
# .next/types (incluído no tsconfig) já exista e não gere erros falsos.
if [ "$NO_TSC" = 0 ] && [ -f tsconfig.json ]; then
  launch tsc ./node_modules/.bin/tsc --noEmit --watch --preserveWatchOutput --pretty false
fi

# Segredo do webhook impresso pelo stripe listen difere do .env.local?
if is_alive stripe; then
  sleep 2
  WHSEC="$(grep -aoE 'whsec_[A-Za-z0-9]+' "$LOG_DIR/stripe.log" | head -1)"
  [ -n "$WHSEC" ] && [ "$WHSEC" != "$(env_get STRIPE_WEBHOOK_SECRET)" ] && \
    warn "STRIPE_WEBHOOK_SECRET do .env.local difere do segredo do stripe listen ($WHSEC) — webhooks falharão na assinatura"
fi

cat > "$RUN_DIR/state.env" <<EOF
URL=$URL
PORT=$ACTUAL_PORT
LOG_DIR=$LOG_DIR
EOF

echo "✓ App pronto"
cat "$RUN_DIR/state.env"
echo "HOME_STATUS=$STATUS"
echo "SERVICES=$(for s in next tsc stripe; do is_alive $s && printf '%s ' $s; done)"
