#!/usr/bin/env bash
# Encerra os serviços iniciados por start.sh (grupo de processos inteiro).
set -uo pipefail
ROOT="$(git -C "$(dirname "$0")" rev-parse --show-toplevel 2>/dev/null || pwd)"
RUN_DIR="$ROOT/.claude/run"
for s in stripe tsc next; do
  pidf="$RUN_DIR/$s.pid"
  [ -f "$pidf" ] || continue
  pid="$(cat "$pidf")"
  if kill -0 "$pid" 2>/dev/null; then
    kill -TERM -- "-$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null
    for _ in $(seq 1 20); do kill -0 "$pid" 2>/dev/null || break; sleep 0.5; done
    kill -0 "$pid" 2>/dev/null && kill -KILL -- "-$pid" 2>/dev/null
    echo "• $s encerrado (pid $pid)"
  fi
  rm -f "$pidf"
done
rm -f "$RUN_DIR/state.env"
echo "✓ Serviços parados (Supabase local, se usado, segue rodando: supabase stop)"
