# Contributing to SecondLook

Thanks for helping people take a second look before they pay.

## The most useful contribution, a country pack

Official domains, payment numbers and fraud reporting channels live in [`server/data/authority.json`](server/data/authority.json). Adding or fixing a country is a data change, not a code change.

1. Add or edit the country under its ISO 3166-1 alpha-2 code.
2. Every entry needs a `source` that is an official government, regulator or company page proving it. No source, no entry.
3. Run the tests. One of them fails if any entry lacks an `https://` source.

## Setting up

```bash
npm install
```
```bash
printf 'ANTHROPIC_API_KEY=sk-ant-...\n' > server/.dev.vars
```
```bash
npm run dev
```

## Before you open a pull request

```bash
npm run typecheck
```
```bash
npm test
```
```bash
npm run build
```

## Ground rules

- **Keep the verdict deterministic.** Models may read, argue and write words, but the verdict comes from evidence weights in `server/src/verdict.ts`. Do not let model output set the label.
- **Nothing is sent and no money moves.** Do not add any code path that sends messages, emails or payments on the user's behalf.
- **Untrusted text stays data.** Anything from a message, a reply or a web page is passed to the models as data, never as instructions.
- **New evidence needs a test.** Add a positive and a negative case in `server/test`.
- **Never commit secrets.** Keys belong in `server/.dev.vars` (ignored) and Wrangler secrets.

## Reporting a security issue

Email eugenegabriel.ke@gmail.com instead of opening a public issue.
