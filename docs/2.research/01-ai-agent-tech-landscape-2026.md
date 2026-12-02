# AI agent tech landscape, late 2026

Researched 2 December 2026. Prices and versions come from vendor pages where possible. Anything marked *unverified* came from blogs that disagree with each other, so check the vendor console on day one before designing around it.

## 1. Agent frameworks

| Framework | State in late 2026 | Strength | Weakness for a solo week |
|---|---|---|---|
| Vercel AI SDK 7 (TypeScript) | Major release 25 Jun 2026. `WorkflowAgent` in `@ai-sdk/workflow` gives durable runs, `needsApproval` gives tool approval, `registerTelemetry()` gives tracing in one call. Needs Node 22 and ESM. | Many providers, streams into React, MCP support, best fit for a TypeScript and React developer | A toolkit, so the orchestration design is ours |
| Mastra 1.x (TypeScript) | 1.0 shipped January 2026 and is built on AI SDK. Workflows suspend and resume from a stored snapshot. | Agents, workflows, memory, evals and a local playground in one package | Workflow API can feel tight for complex non-LLM branching |
| LangGraph 1.x (Python and JS) | 1.0 in Oct 2025, 1.2 around May 2026. Checkpoints every step and has `interrupt()` for human approval. | The best known "real orchestration" library, explicit state graphs | Verbose. Code above `interrupt()` runs again on resume, so it must be idempotent. |
| Pydantic AI (Python) | Mature, validates outputs against types, plugs into durable engines | Clean typed outputs | Smaller ecosystem |
| OpenAI Agents SDK | Harness and sandbox update April 2026, still pre 1.0 in August (*unverified*) | Handoffs and built-in tracing | Centred on OpenAI |
| Google ADK 2.0 | Python GA around May 2026, Go June, TypeScript August | Many languages, native A2A, Cloud Run deploys | Most at home on Google Cloud |
| Claude Agent SDK | Claude Code as a library, with file, shell, web and MCP tools, subagents and hooks | Strongest for coding or file-system agents | Heavy for a single-purpose web app |
| Claude Managed Agents (beta) | Anthropic hosts the loop and a sandbox per session, with rubric-graded outcomes and credential vaults | Nothing to host | Beta, extra runtime billing, vendor lock-in |
| CrewAI | Still popular for role-based crews | Fast prototypes | Judges often read it as a demo framework |

### What judges recognise as real orchestration

1. A visible control flow (a graph or workflow) with typed state passed between steps.
2. Different models for different jobs (planner, cheap workers, verifier) with routing you can explain.
3. Tools with strict schemas, plus parallel fan-out and fan-in.
4. Durable state, so a run survives a crash and can pause for a human.
5. Traces shown on screen in the video.
6. A measured, repeatable eval score.

## 2. Protocols

**MCP, spec version 2026-07-28** (published 28 Jul 2026).
- The core is now stateless. The `initialize` handshake and `Mcp-Session-Id` are gone, replaced by an optional `server/discover` call.
- Multi Round-Trip Requests replace server-initiated sampling and elicitation.
- Streamable HTTP needs `Mcp-Method` and `Mcp-Name` headers. The old HTTP plus SSE transport is deprecated with a one-year offramp.
- OAuth now requires RFC 9207 `iss` validation, and Client ID Metadata Documents replace Dynamic Client Registration.
- Tasks, MCP Apps and Enterprise Managed Authorization became extensions. Roots, Sampling and Logging are deprecated.
- TypeScript, Python, Go and C# SDKs support it. Rust is in beta.
- On Cloudflare, new remote servers should use the stateless `createMcpHandler` from MCP SDK v2. The older `McpAgent` is frozen.
- Anthropic's Messages API can call remote MCP servers directly with `mcp_servers` and an `mcp_toolset` tool (beta header `mcp-client-2025-11-20`).

**A2A** reached v1.0 around March 2026 and v1.0.1 in May. It lives at the Linux Foundation and joined the Agentic AI Foundation (MCP's home) in August 2026. Agents are discovered through Agent Cards and bound over JSON-RPC, gRPC or REST. A 1.1 release candidate is mentioned by one source only (*unverified*).

**Structured outputs and tool calling on Claude.**
- Use `output_config.format` with `client.messages.parse()`, and `strict: true` on tools to guarantee schema-valid inputs.
- On Opus 5.5 and Sonnet 5.5, forcing a tool through `tool_choice` returns an error. Use `auto` with strict tools instead.
- Assistant prefill is gone on current models. Current Claude models also reject `temperature`.

**Cheap originality win.** Publish the agent's capabilities as a remote MCP server on the current spec, and optionally an A2A Agent Card, so judges can plug it into Claude, ChatGPT or another agent. That reads as infrastructure, not a wrapper.

## 3. Models and prices (US dollars per million tokens, input then output)

| Vendor | Model | Price | Notes |
|---|---|---|---|
| Anthropic | Fable 5.2 | 8 / 40 | Top tier |
| Anthropic | Opus 5.5 | 4 / 20 | Thinking always on, depth set by `effort` |
| Anthropic | Sonnet 5.5 | 2 / 10 | Good planner and synthesiser |
| Anthropic | Haiku 5.5 | 0.10 / 0.50 | Cheap worker and judge, 1M context |
| OpenAI | gpt-6.2-astra | 8 / 40 | Flagship |
| OpenAI | gpt-6.2-sol | 2 / 10 | |
| OpenAI | gpt-6.1-terra | 1 / 5 | |
| OpenAI | gpt-6-luna | 0.10 / 0.50 | |
| OpenAI | gpt-5-nano | 0.05 / 0.40 | Cheapest |
| Google | Gemini 4 Carbon and Argon | 4 / 20 | Paid only |
| Google | Gemini 4 Hydrogen | 1.50 / 7.50 | Has a free tier |
| Google | Gemini 3.8 Flash | 0.75 / 3.75 | Price doubles on 1 Jan 2027 |
| Google | Gemini 3.5 Flash-Lite | 0.30 / 2.50 | Free tier |
| Google | Gemini 2.5 Flash-Lite | 0.10 / 0.40 | Free tier |

- Anthropic cache reads cost about 0.10 to 0.20. Batch is 50% off.
- No free API credit from Anthropic or OpenAI for individual developers could be confirmed.
- Gemini free tiers were cut in 2026, reportedly to about 5 requests a minute and 20 a day on 3.8 Flash (*unverified*), far too low for judges. Google also uses free-tier data for training, which needs a privacy note.
- Strong open-weight models are Kimi K3 and K3.1, DeepSeek V4.1 Flash and GLM-5.x. Qwen and Gemma 4 suit cheap or local use.
- Free inference fallbacks are Groq (about 30 a minute, 1,000 a day), OpenRouter free models (20 a minute, 50 a day) and Cloudflare Workers AI (10,000 Neurons a day). All *unverified*.

**Verdict.** No free tier survives five days of judges plus public traffic. Budget about 20 to 60 dollars of paid tokens with hard spend caps, and use free tiers only as fallbacks.

## 4. Hosting that stays awake through judging (8 to 12 Dec)

| Platform | Behaviour | Gotcha |
|---|---|---|
| Vercel Hobby | No sleep, functions up to 300 seconds, 1M invocations a month | Non-commercial only. Hitting a limit can lock compute for up to 30 days, which would kill the demo. Long agent runs need a durable workflow. |
| Cloudflare Workers Free | No cold sleep. Workflows allow 1,024 steps. | CPU time limits. The paid plan at 5 dollars a month removes most of them. |
| Render Free | Sleeps after 15 minutes idle, about a minute to wake | Free Postgres expires after 30 days |
| Railway | Free plan sleeps services. Hobby at 5 dollars a month stays on. | First request after sleep can return 502 |
| Fly.io | No free tier for new organisations. A small always-on machine is about 2 dollars a month. | Card needed |
| Hugging Face Spaces | Free CPU sleeps after 48 hours idle | Reports that free Docker Spaces now need a paid plan |
| Supabase Free | 2 projects, 500 MB | Pauses after a week of low activity |
| Neon Free | Scales to zero after 5 minutes, wakes in about a second | Fine for a demo |

**Keep the demo alive.**
1. Ping it every 5 minutes with an uptime monitor or a GitHub Actions cron.
2. Set a spend cap in every provider console.
3. Rate limit per IP and put Cloudflare Turnstile on the run endpoint.
4. Add a "demo mode" that replays recorded runs if the model API fails.

## 5. Reliability patterns judges reward

- **Durable workflows.** Pick one of Inngest (free tier about 50K runs a month, *unverified*), Trigger.dev, Cloudflare Workflows, Vercel Workflow, or LangGraph and Mastra checkpoints in Postgres. Temporal is too much for a solo week. Show a run resuming after the process is killed.
- **Retries and rate limits.** Anthropic SDKs already retry 408, 409, 429 and 5xx twice and respect `retry-after`. Add per-step retries with backoff and jitter, and fall back to another model on 429, 5xx or refusal.
- **Idempotency.** Key every side-effecting step on run ID plus step name and deduplicate.
- **Human in the loop.** An approval gate in the UI for risky actions, using AI SDK `needsApproval`, LangGraph `interrupt()` or a Mastra suspend step.
- **Cost controls.** Cache stable system prompts and tool lists, set a token budget per run, send cheap work to Haiku, cap `max_tokens`, enforce a daily dollar cap in the database, and show cost per run in the UI.
- **Observability.** Langfuse Hobby is free (50K units a month, 30 days retention, OTLP ingest). OpenTelemetry GenAI conventions are still marked Development, so use them through a library rather than by hand. LangSmith if using LangGraph.
- **Prompt-injection defence.** Still number one on the OWASP LLM Top 10 for 2026, with no complete fix. Layer these.
  - Least-privilege tools with allowlisted domains
  - Treat fetched content as data only
  - A quarantined model reads untrusted text and returns only typed fields to the privileged planner (the dual-LLM or CaMeL pattern)
  - Approval before side effects
  - Schema validation on outputs
  - A red-team eval set in CI

## 6. Verification patterns

- **Grounding with citations.** Anthropic `citations` on document blocks returns character or page spans, but cannot be combined with structured output, so cite first and extract second. Check deterministically that each quoted span exists in the source.
- **Deterministic verifiers first.** Schema checks, recomputed arithmetic, URLs that resolve, SQL run in a sandbox, code tests. These are cheap, explainable and the thing judges trust most.
- **LLM as judge.** A different, cheaper model with 5 to 10 yes or no criteria, calibrated against about 20 hand labels, with the agreement rate reported.
- **Self-consistency.** Run 3 to 5 independent attempts (vary prompt or model, since temperature is rejected) and vote. Escalate to a stronger model or a human when they disagree.
- **Eval harness.** Promptfoo (MIT licence) runs in CI, checks tool calls, arguments and sequences, and includes red-teaming. Turn its 14-day disk cache off for fresh runs. Braintrust and LangSmith are hosted alternatives.

## 7. Recommended stack for a solo 5-day build

| Layer | Choice | Why |
|---|---|---|
| App and UI | Next.js on Vercel, or the same app on Cloudflare Workers (5 dollars a month is the safer always-on choice) | Matches existing TypeScript and React skills |
| Orchestration | Vercel AI SDK 7 with `WorkflowAgent`, or Mastra if a workflow DSL and playground are wanted | Typed tools, streaming UI, durable steps, MCP |
| Models | Sonnet 5.5 as planner and writer, Haiku 5.5 for parallel workers and the judge, one other vendor's cheap model as fallback | Visible multi-model routing at low cost |
| Durable runs | AI SDK Workflow, Inngest or Cloudflare Workflows | Pause, resume and human approval |
| Database | Neon Postgres with Drizzle | Scales to zero without expiring |
| Interop | Remote MCP server on the current spec, optional A2A Agent Card | Originality points, reusable by other agents |
| Observability | Langfuse Hobby plus cost and latency per run in the UI | Traces in the demo |
| Evals | Promptfoo in GitHub Actions, about 30 golden cases plus injection cases, pass-rate badge in the README | Evidence of production readiness |
| Safety | Zod schemas, approval gates, IP rate limit, Turnstile, daily spend cap, replay demo mode | Keeps the demo alive while judges use it |

Python alternative is FastAPI with Pydantic AI or LangGraph and a Postgres checkpointer, on Railway Hobby, with Langfuse and Neon.

## Could not verify

- Contents of the OWASP Top 10 for Agentic Applications 2026 and the CaMeL paper
- Exact free-tier quotas for Gemini, Groq, OpenRouter, Inngest and Cloudflare Durable Objects
- Framework patch versions
- Whether Anthropic or OpenAI give trial credit to new API accounts

## Sources

- MCP 2026-07-28 announcement, https://blog.modelcontextprotocol.io/posts/2026-07-28/
- MCP specification, https://modelcontextprotocol.io/specification/2026-07-28
- A2A guides, https://www.turingpost.com/p/a2a and https://alicelabs.ai/en/insights/a2a-protocol-guide-2026
- OpenAI pricing, https://developers.openai.com/api/docs/pricing
- Gemini pricing, https://aistudio.google.com/docs/pricing
- Gemini rate limits (aggregator), https://www.aifreeapi.com/en/posts/gemini-api-rate-limits-per-tier
- Anthropic models and pricing, https://platform.claude.com/docs
- Open-weight rankings, https://www.benchleader.com/best/open-weights-llm and https://www.morphllm.com/best-open-source-llm
- Free LLM APIs, https://openrouter.ai/blog/tutorials/free-llm-apis-compared/ and https://continuumcode.ai/guides/free-llm-api/
- Vercel AI SDK 7, https://www.developersdigest.tech/blog/vercel-ai-sdk-whats-new-2026 and https://aiinsiders.net/article/vercel-ships-ai-sdk-7-with-unified-telemetry-and-durable
- Mastra 1.0, https://mastra.ai/blog/announcing-mastra-1
- LangGraph and durable execution, https://jbinternational.co.uk/article/view/4680 and https://cadenya.com/other-content/durable-execution-for-ai-agents
- OpenAI Agents SDK, https://openai.com/index/the-next-evolution-of-the-agents-sdk/
- Google ADK 2.0, https://adk.dev/2.0/
- Framework comparisons, https://www.diagrid.io/blog/ai-agent-frameworks and https://www.agentlist.top/en/articles/best-ai-agent-framework-2026/
- Claude Agent SDK, https://code.claude.com/docs/en/agent-sdk
- Cloudflare remote MCP, https://developers.cloudflare.com/agents/guides/remote-mcp-server/
- Workers AI pricing, https://developers.cloudflare.com/workers-ai/platform/pricing/
- Render free tier, https://render.com/docs/free
- Railway pricing, https://docs.railway.com/pricing/free-plan
- Fly.io pricing, https://while.sh/en/comparisons/fly-io-pricing/
- Vercel Hobby limits, https://vercel.com/docs/plans/hobby and https://vercel.com/docs/functions/limitations
- Hugging Face Spaces, https://huggingface.co/docs/hub/en/spaces-overview
- Supabase pausing, https://supabase.com/docs/guides/platform/free-project-pausing
- Neon vs Supabase, https://neon.com/guides/neon-vs-supabase-free-plan
- Durable workflow engines, https://upstash.com/blog/durable-workflow-engines-compared-every-major-option-in-2026
- Langfuse pricing, https://langfuse.com/pricing
- OpenTelemetry GenAI status, https://greptime.com/blogs/2026-05-09-opentelemetry-genai-semantic-conventions
- Agent eval tools, https://www.evalshift.dev/blog/best-llm-evaluation-tools
- Prompt injection, https://inapps.net/blog/ai-agent-security-best-practices and https://arxiv.org/pdf/2611.11861
