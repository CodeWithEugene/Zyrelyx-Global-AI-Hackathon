# Quickstart & End-to-End Validation Guide

**Date**: 2026-12-03 | **Spec**: [spec.md](./spec.md)

## 1. Offline Verification (Zero API Keys Required)

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run eval:replay
```

Expected outcomes:
- `typecheck`: Server TypeScript + Client Astro types pass with 0 errors.
- `test`: All unit tests pass (evidence engines, deterministic verdict scorer, redaction, SSRF IPv4/IPv6 guards, citation checker, foreign-contact stripper, MCP protocol/CORS, sample isolation).
- `build`: Static PWA builds cleanly into `client/dist/` and Worker dry-run bundle succeeds.
- `eval:replay`: Deterministically verifies recorded evaluation artifacts and confirms `0%` false alarms and consistent report headers.

## 2. Local Live Run

```bash
printf 'ANTHROPIC_API_KEY=sk-ant-...\n' > server/.dev.vars
npx wrangler d1 migrations apply secondlook --local --config server/wrangler.jsonc
npm run dev
```

Validate at `http://localhost:8787/app`:
1. No modal popup hijacks focus at 1.2s.
2. Click `Fake tax refund` -> runs/forks cleanly in Kiswahili; then click `Wrong electricity bill` -> runs in English (not stuck in Kiswahili!), shows checked message text, math badge, and `"Waiting for their reply"`.
3. Paste `"The bill is correct, please pay."` into `"Waiting for their reply"` -> displays loading state, follow-up summary, and sanitized EPRA escalation draft `A3`.
4. Open an incognito window at `http://localhost:8787/app` and click `Wrong electricity bill` -> confirms fresh `pending_approval` actions and active `"Waiting for their reply"` (visitor isolation works).
5. Paste a screenshot (`Cmd+V`) or attach a 3 MB PNG -> downsizes to JPEG `< 640 KB` and checks verbatim text inside the screenshot.
6. Test MCP Inspector compatibility:
   ```bash
   curl -i -X OPTIONS http://localhost:8787/mcp
   curl -i -X GET http://localhost:8787/mcp
   curl -s http://localhost:8787/mcp -H 'content-type: application/json' -d '{"jsonrpc":"2.0","id":1,"method":"ping"}'
   ```
   Confirm `204` with CORS headers on `OPTIONS`, `405` on `GET`, and `{"jsonrpc":"2.0","id":1,"result":{}}` on `ping`.
