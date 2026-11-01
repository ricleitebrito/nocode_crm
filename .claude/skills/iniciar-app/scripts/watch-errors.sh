#!/usr/bin/env bash
# Monitor de erros: cada linha de stdout é um evento para o Claude (ferramenta Monitor).
# Lê os logs de .claude/run/logs/, filtra só o que exige ação, deduplica e
# avisa quando um serviço morre ou se recupera.
#   --since-now  ignora o que já está nos logs (use ao re-armar o monitor)
set -uo pipefail

ROOT="$(git -C "$(dirname "$0")" rev-parse --show-toplevel 2>/dev/null || pwd)"
RUN_DIR="$ROOT/.claude/run"
LOG_DIR="$RUN_DIR/logs"
FROM="+1"
[ "${1:-}" = "--since-now" ] && FROM="0"

FILES=()
for s in next tsc stripe; do [ -f "$LOG_DIR/$s.log" ] && FILES+=("$LOG_DIR/$s.log"); done
[ ${#FILES[@]} -gt 0 ] || { echo "[monitor] nenhum log em $LOG_DIR — rode start.sh antes"; exit 1; }

# Vigia de processos: avisa uma vez quando um serviço encerra.
(
  declare -A dead=()
  while true; do
    for s in next tsc stripe; do
      pidf="$RUN_DIR/$s.pid"
      [ -f "$pidf" ] || continue
      if ! kill -0 "$(cat "$pidf")" 2>/dev/null; then
        [ -z "${dead[$s]:-}" ] && echo "[$s] ✗ PROCESSO ENCERROU — últimas linhas: $(tail -3 "$LOG_DIR/$s.log" | tr '\n' ' ' | cut -c1-300)"
        dead[$s]=1
      else
        unset "dead[$s]"
      fi
    done
    sleep 5
  done
) &
WATCHDOG=$!
trap 'kill $WATCHDOG 2>/dev/null' EXIT

# mawk (padrão no Ubuntu) bufferiza a entrada de pipes: sem -W interactive nada sai.
AWK=(awk)
awk -W version 2>/dev/null | grep -qi mawk && AWK=(awk -W interactive)

# tail -F com vários arquivos imprime cabeçalhos "==> arquivo <==" — o awk usa
# isso para saber de qual serviço veio cada linha.
tail -n "$FROM" -F "${FILES[@]}" 2>/dev/null | "${AWK[@]}" '
  function strip(s) { gsub(/\033\[[0-9;]*[a-zA-Z]/, "", s); return s }
  function emit(src, msg,   key) {
    key = src ":" msg
    gsub(/[0-9]+(\.[0-9]+)?m?s/, "", key)            # ignora tempos na deduplicação
    if (key in seen) return
    seen[key] = 1; errs[src]++
    print "[" src "] " substr(msg, 1, 400); fflush()
  }
  function recovered(src) {
    if (errs[src] > 0) { print "[" src "] ✓ recuperado — compilou sem erros"; fflush() }
    errs[src] = 0
    for (k in seen) if (index(k, src ":") == 1) delete seen[k]   # só a deduplicação deste serviço
  }
  /^==> .* <==$/ { src = $2; sub(/.*\//, "", src); sub(/\.log$/, "", src); next }
  {
    line = strip($0)
    if (line ~ /^[[:space:]]*$/) next

    if (src == "next") {
      # Erros de compilação, runtime de Server Components/Actions, módulos, porta
      if (line ~ /⨯|Failed to compile|Module not found|Unhandled Runtime Error|Unhandled Rejection|uncaughtException|EADDRINUSE|ECONNREFUSED|ENOTFOUND|(Type|Reference|Syntax|Range)Error|Error:|digest:|Invalid environment|AuthApiError|PostgrestError|StripeError|Hydration/) { emit(src, line); next }
      if (line ~ /⚠/ && line !~ /Fast Refresh|Port [0-9]+ is in use|Telemetry|experimental/) { emit(src, line); next }
      if (line ~ /✓ Compiled/) { recovered(src); next }
      next
    }
    if (src == "tsc") {
      # TS6053 em .next/types é corrida transitória com o next dev gerando tipos de rota
      # .next/types: TS6053 = corrida com o next dev gerando tipos; TS2307 = rota apagada
      # (o next dev não limpa os tipos antigos). Demais erros ali (props de page) são reais.
      if (line ~ /\.next\/types/ && line ~ /error TS(6053|2307)/) next
      if (line ~ /error TS[0-9]+/) { emit(src, line); next }
      if (match(line, /Found [1-9][0-9]* errors?/)) {
        summary = substr(line, RSTART, RLENGTH)
        if (summary != last_summary) { print "[tsc] " summary; fflush(); last_summary = summary }
        next
      }
      if (line ~ /Found 0 errors/) { last_summary = ""; recovered(src); next }
      next
    }
    if (src == "stripe") {
      if (line ~ /\[ERROR\]|error|<--  *\[[45][0-9][0-9]\]/) { emit(src, line); next }
      next
    }
  }
'
