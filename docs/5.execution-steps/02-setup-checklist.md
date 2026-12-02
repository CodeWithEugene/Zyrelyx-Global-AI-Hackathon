# Setup checklist (Day 0)

## Eligibility first

- [ ] Re-read "Who can participate" on Devpost and confirm you meet "Students only" and the other conditions before spending the week. See [../1.hackathon-info/03-eligibility-and-registration.md](../1.hackathon-info/03-eligibility-and-registration.md).

## Accounts and keys

- [ ] Anthropic API key, with a monthly spend limit set in the console (suggested 60 US dollars)
- [ ] Google AI Studio key for the fallback model, on a paid tier so inputs are not used for training, with a budget alert
- [ ] Cloudflare account on the Workers paid plan (5 US dollars a month), with Workers, D1, R2, Workflows and Turnstile enabled
- [ ] abuse.ch Auth-Key for URLhaus
- [ ] Google Safe Browsing API key
- [ ] GitHub repository is public, with a licence, and the `.gitignore` covers `.env`, `.dev.vars` and `node_modules`
- [ ] Secrets stored with `wrangler secret put`, never committed
- [ ] Uptime monitor (any free one) pinging the live URL every 5 minutes, alerting by email

## Local tooling

- [ ] Node 22 or later and pnpm
- [ ] Wrangler CLI logged in
- [ ] Playwright browsers installed for the smoke test

## Repository skeleton

```
shared/        Zod schemas and types used by both sides
server/        Worker (Hono API, Workflows, tools, agents, MCP)
client/        Vite + React UI, built into static assets served by the Worker
eval/          cases/, recordings/, run script, results.md
docs/          this documentation
.github/       CI workflow
```

## First live check

- [ ] Hello-world deployed, opened on a phone over mobile data
- [ ] One D1 write and read works in production
- [ ] One Workflow instance starts, sleeps 10 seconds and completes in production
- [ ] One real call each to RDAP, URLhaus, Safe Browsing, crt.sh, Anthropic and Google succeeds from the deployed Worker, not just locally

## Verify before relying on them

- [ ] Current Workers, Workflows and D1 free and paid limits
- [ ] Model names and prices in the provider consoles
- [ ] Each country's official fraud reporting channel, from the government's own page, for the authority packs
