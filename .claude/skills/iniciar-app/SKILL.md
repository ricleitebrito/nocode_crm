---
name: iniciar-app
description: Inicia o ambiente de desenvolvimento do NoCode CRM (Next.js 14 + type-check contínuo + Stripe/Supabase locais quando configurados) e arma automaticamente um monitor de erros que notifica a conversa a cada erro de compilação, runtime, TypeScript ou webhook. Use quando o usuário pedir para "iniciar/rodar/subir o app", "npm run dev", "levantar o servidor", "ver o app rodando", "monitorar erros", ou para parar o ambiente ("parar o app").
---

# Iniciar app + monitor de erros

Sobe o ambiente local entendendo a stack do projeto e deixa um monitor de erros
ligado, para que erros apareçam na conversa sem o usuário precisar colar logs.

## O que os scripts fazem (não refaça à mão)

`scripts/start.sh` detecta e sobe, cada serviço destacado e com log próprio em `.claude/run/logs/`:

| Serviço | Quando | Por quê |
|---|---|---|
| `next` — `next dev` | sempre | app (porta 3000, ou a próxima livre) |
| `tsc` — `tsc --noEmit --watch` | se houver `tsconfig.json` | `next dev` **não** checa tipos; erros TS só apareceriam no `build` |
| `stripe` — `stripe listen --forward-to …/api/webhooks/stripe` | CLI instalada + `STRIPE_SECRET_KEY` + `app/api/webhooks/stripe/route.ts` existe | webhooks locais (Fase 2, milestone 16) |
| Supabase local — `supabase start` | `supabase/config.toml` + URL do Supabase em localhost | banco local (Fase 2) |

Também: instala dependências se faltarem, avisa sobre `.env.local` ausente/variáveis vazias
(normal na Fase 1, com mocks), porta ocupada, `STRIPE_WEBHOOK_SECRET` diferente do impresso pelo
`stripe listen`, e faz um `GET /` para forçar a primeira compilação. É idempotente: serviços vivos
são reaproveitados. Flags: `--port=3001`, `--no-tsc`, `--no-stripe`.

`scripts/watch-errors.sh` faz `tail -F` dos logs, filtra só o que pede ação, deduplica e emite:
- `[next] …` — `⨯`, `Failed to compile`, `Module not found`, erros de Server Component/Action (`digest:`), hydration, `AuthApiError`/`PostgrestError`/`StripeError`, `ECONNREFUSED`, avisos `⚠` relevantes;
- `[tsc] …` — cada `error TS####` e o resumo `Found N errors`;
- `[stripe] …` — `[ERROR]` e entregas de webhook com resposta 4xx/5xx;
- `[x] ✓ recuperado` quando volta a compilar limpo; `[x] ✗ PROCESSO ENCERROU` se um serviço morrer.

## Passos

1. **Iniciar** (foreground; leva ~10–60s):
   ```bash
   bash .claude/skills/iniciar-app/scripts/start.sh
   ```
   Leia as linhas `⚠` e o bloco final (`URL=`, `SERVICES=`, `HOME_STATUS=`). Se sair com `✗`,
   mostre o motivo ao usuário e diagnostique pelo log citado — não tente de novo às cegas.

2. **Armar o monitor imediatamente**, sem perguntar, com a ferramenta `Monitor`
   (carregue via `ToolSearch` `select:Monitor` se ainda não estiver disponível):
   - `command`: `bash .claude/skills/iniciar-app/scripts/watch-errors.sh`
   - `description`: `erros do NoCode CRM (next/tsc/stripe)`
   - `timeout_ms`: `1800000`

   A primeira armação lê os logs desde o início desta sessão (pega erros da compilação inicial).

3. **Responder ao usuário** em poucas linhas: URL, serviços ativos, avisos relevantes e que o monitor
   está ligado.

## Ao receber eventos do monitor

- Erro de compilação/runtime/TS em arquivo do projeto: abra o arquivo/linha citado, explique a causa
  em uma frase e proponha (ou aplique, se o usuário estiver no meio de uma tarefa sua) a correção.
  Siga as convenções do `CLAUDE.md` (zod, Server Actions, sem `any`, `lib/data/` como porta de dados).
- Vários eventos de uma mesma causa (ex.: um import quebrado gera erros em cascata): trate como um só.
- `✓ recuperado`: só mencione se você estava corrigindo aquele erro.
- `✗ PROCESSO ENCERROU`: leia `.claude/run/logs/<serviço>.log` e avise o usuário.
- Erro enquanto o usuário espera outra coisa: avise em uma linha, não interrompa o fluxo com textão.
- **Ao expirar** (30 min), re-arme com `bash .claude/skills/iniciar-app/scripts/watch-errors.sh --since-now`
  para não repetir erros antigos — enquanto o app estiver rodando e a conversa ativa.

## Limites

- Erros que só acontecem no **navegador** (componentes `"use client"`, ex.: Kanban/@dnd-kit, Recharts)
  não vão para o log do servidor. Para eles, peça o console do navegador ou use uma skill de browser.
- Erros de RLS do Supabase costumam vir como resultado vazio, não como erro — o monitor não os vê.

## Parar

```bash
bash .claude/skills/iniciar-app/scripts/stop.sh
```
e encerre o monitor com `TaskStop`.
