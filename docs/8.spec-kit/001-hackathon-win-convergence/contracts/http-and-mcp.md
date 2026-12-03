# Interface Contracts: HTTP API, PWA Share Target, and MCP Server

**Date**: 2026-12-03 | **Spec**: [spec.md](./spec.md)

## 1. Public JSON API (`/api/*`)

All `/api/*` endpoints include `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Methods: GET, POST, OPTIONS`, and `Access-Control-Allow-Headers: Content-Type`, and respond `204` to `OPTIONS`.

### `GET /api/health`
- **Response `200`**: `{ "ok": true, "model": "claude-haiku-5-5" }`

### `POST /api/cases`
- **Request JSON**:
  ```json
  {
    "text": "string (0..8000)",
    "language": "string (2-letter ISO 639-1, optional)",
    "country": "string | null (2-letter ISO 3166-1, optional)",
    "sample": "string | undefined ('refund' | 'bill' | 'family' | 'parcel')",
    "session": "string | undefined (client session token for isolated sample state)",
    "file": { "mediaType": "image/jpeg | image/png | image/webp | application/pdf", "base64": "string (<=900000 chars, raw base64 or data URL stripped)" }
  }
  ```
- **Responses**:
  - `202`: `{ "id": "<caseId>" }`
  - `400`: Invalid input / unsupported MIME / oversized attachment
  - `429`: Per-IP rate limit exceeded
  - `503`: Daily live case quota reached (isolated pre-seeded samples bypass live LLM burn if cached template exists)

### `GET /api/cases/:id`
- **Response `200`**: Full `Case` object (`id`, `status`, `createdAt`, `input`, `language`, `country`, `record`, `verdict`, `explanation`, `evidence[]`, `steps[]`, `actions[]`, `costUsd`, `followUpAt`).
- **Response `404`**: `{ "error": "Case not found." }`

### `POST /api/cases/:id/actions/:aid`
- **Request JSON**: `{ "decision": "approve" | "reject" }`
- **Response `200`**: `{ "ok": true }` (`409` if missing or already decided)

### `POST /api/cases/:id/reply`
- **Request JSON**: `{ "text": "string (1..8000)" }`
- **Rate Limit**: Enforced via `LIMITER` (`reply:<ip>`).
- **Response `202`**: `{ "ok": true }` (`409` if case is not in `following_up`).

### `GET /api/cases/:id/calendar.ics`
- **Response `200`**: `text/calendar; charset=utf-8` attachment with `\r`, `\n`, `,`, `;`, `\` sanitized in `SUMMARY`.

### `POST /api/ask`
- **Request JSON**: `{ "messages": [{ "role": "user" | "assistant", "content": "string (1..1000)" }] }`
- **Rate Limit**: Per-IP `LIMITER` + daily ask guard.
- **Response `200`**: `{ "reply": "string" }`

## 2. PWA Web Share Target (`POST /app/share`)

- **Primary Path (Active Service Worker)**: `client/public/sw.js` intercepts `POST /app/share`, reads `title`, `text`, `url`, and `file`, stashes shared payload in Cache Storage / memory, and `303`-redirects to `/app?shared=1` where `app.ts` applies `encodeFile()` downsizing (`<= 1600px` JPEG `< 640 KB`) and saved `sl-lang` / `sl-country` before calling `POST /api/cases`.
- **Fallback Path (No active SW yet)**: Server `POST /app/share` handles text/links and `< 666 KB` supported attachments, returning a clear actionable message (`"Open SecondLook and attach that photo directly so your browser can resize it."`) instead of `"Take a screenshot instead"` if an unresized raw photo exceeds Worker limits.

## 3. Streamable HTTP MCP Server (`/mcp`)

- **CORS & HTTP Methods**:
  - `OPTIONS /mcp` -> `204` with `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Methods: POST, GET, DELETE, OPTIONS`, `Access-Control-Allow-Headers: Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id`.
  - `GET /mcp` and `DELETE /mcp` -> `405 Method Not Allowed` (`Allow: POST, OPTIONS`) per MCP Streamable HTTP specification.
- **JSON-RPC 2.0 Methods (`POST /mcp`)**:
  - `initialize`: Echoes client's supported `protocolVersion` if in `["2024-11-05", "2025-03-26", "2025-11-25"]` (else `"2025-11-25"`), `capabilities: { tools: {} }`, `serverInfo: { name: "secondlook", version: "1.0.0" }`.
  - `ping`: Returns `{ "jsonrpc": "2.0", "id": id, "result": {} }`.
  - `notifications/*` (any message without `id` or starting with `notifications/`): Returns HTTP `202` empty body.
  - `tools/list`: Returns `[check_demand]`.
  - `tools/call` (`name === "check_demand"`): Validates `arguments.text` (`typeof === "string"`), runs or polls case up to 55s, returns structured verdict, evidence, explanation, drafted actions, and case URL.
