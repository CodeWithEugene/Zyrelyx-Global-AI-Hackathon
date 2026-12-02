# What wins agent hackathons, and the competing field

Researched 2 December 2026.

## 1. Winners of comparable hackathons

| Event | Winner | What it did | Why it won (stated or inferred) |
|---|---|---|---|
| Microsoft AI Agents Hackathon 2025, best overall, $20k | RiskWise | Supply chain risk agent that reads shipping schedules and trade news, flags port delays and geopolitical risk, and answers analysts in plain language. Semantic Kernel, Azure AI Agent Service, Next.js. | End-to-end excellence on a narrow, complex domain |
| Same event, category winners | Apollo, ModelProof, WorkWizee | Coordinator agent with research sub-agents, pgvector and cited reports. Parallel models auditing answers for hallucination and bias. Incident handling across Jira, Bitbucket, Confluence and Teams. | Visible multi-agent design, verification, and agents that change real systems |
| Google ADK Hackathon 2025 (10,400 people, 477 projects, $15k grand prize) | SalesShortcut | Multi-agent sales development rep that finds leads, researches them, writes proposals and sends outreach | Clear orchestration on a workflow that makes money |
| Same event, honourable mentions | Physics agent, TradeSageAI | Turns language into Feynman diagrams checked against physical laws | Domain grounding plus validation |
| Gemini Live Agent Challenge 2026 (1,536 projects) | ORION | Voice surgical co-pilot for the operating theatre | High-stakes real setting. Other category winners confirm before acting. |
| Anthropic "Built with Opus 4.6" | CrossBeam | California building-permit assistant. Parallel sub-agents read blueprints and correction letters and produce an action plan. A city is weighing adoption. | Built by a domain expert, a specific bottleneck, a real adopter. A judge later noted hackathon builds rarely show auditability, edge cases or rule changes. |
| Anthropic "Built with Opus 4.7" | MedKit | Clinic simulator for residents with an agentic grader scoring each encounter against published guidelines. Three medical faculties plan pilots. | Deep domain plus evaluation against an outside standard |
| Same event | Wrench Board, MaestrIA | Electronics repair agent that builds a circuit graph and tests hypotheses against probe readings. Home repair diagnosis reporting eval scores rising from 74% to 81%. | Measurable evaluation |
| OpenAI Build Week (more than 8,000 projects) | veTriage, Second Voice, Mechanica, Sentinel | veTriage was built by a vet and piloted in her clinic. Sentinel scans MCP servers with static analysis, a constrained model and Docker probes. | OpenAI's lessons were to keep AI in bounded roles, use deterministic code for evaluation, and ask the user to confirm when evidence is weak |
| lablab.ai AI Agent Olympics, May 2026 (265 projects) | LUNA | Executive assistant growing into a multi-agent system | Little detail published |

### The pattern

Every top winner had the same shape.
1. One narrow, high-value professional workflow
2. Domain credibility, through an expert builder, a pilot or a likely adopter
3. Agents that act, or produce an artifact a professional actually uses
4. Deterministic checks around the model
5. A human confirmation step at risky points

None of the top winners was a generic orchestrator, a generic chatbot or a general research assistant. No published winners were found for Kiroween, AWS "Agents for Humans" or the Cognizant Open Agentic Web Challenge (still open until 11 Jan 2027).

## 2. Judge advice and common failure modes

Drawn from Devpost's five-judge article, the Tensor Hack guide, Masai's 2026 guide and real repository fixes.

- **Requirements gate first.** One judge checks requirements before scoring anything. A missing link, a private repo or a demo URL serving the wrong page kills an entry early. One real repo's demo link served a page for a different hackathon.
- **Wrapper penalty.** Agents that change external state or produce a verified artifact beat a chatbot bolted onto an app. The Zyrelyx rubric says this outright.
- **Lopsided builds lose.** Heavy backend with no UI, or a slick UI with little behind it, or a barely changed template.
- **Over-scoping loses.** A simple project that fully works scores higher than an ambitious one with a broken demo.
- **Show the agent's insides.** Tool calls, state, retries and where a human can stop it. A judge should see quickly what it decided, what it did and where a human steps in.
- **The code gets about 30 seconds.** The README, the architecture diagram and visible tests carry the 35% architecture score.
- **Overclaiming.** At Zyrelyx fabricated metrics are a disqualification, not just bad form. Every number must be reproducible from a script in the repo.
- **Hosting.** Cold starts of 30 to 60 seconds irritate judges who review asynchronously. An offline or replay "demo mode" is now standard in this field.

## 3. The demo video and the Devpost write-up

### Video, about 3 minutes

| Time | Content |
|---|---|
| 0:00 to 0:20 | Hook. A concrete person and a concrete cost. Show the outcome first. |
| 0:20 to 2:00 | One end-to-end flow running live on the deployed URL, with the agent trace, at least one failure handled (bad input, refusal or escalation) and the final artifact |
| 2:00 to 2:45 | Architecture. One diagram, why the key choices were made, how failures and rate limits are handled. This feeds the 35% criterion. |
| 2:45 to 3:15 | Evidence. Eval or test numbers with the command that reproduces them shown on screen |
| Close | What real users need next, and one line on scale |

Rules of thumb. Clear audio and a working product matter far more than production polish. Stay under 4 minutes. Match the write-up exactly. Record early and re-record. YouTube unlisted is fine.

### Write-up

It should complement the video, not repeat it. Sections are the problem and user, what it does, how it works with a diagram, challenges, what is sprint work versus third party (the rules require this disclosure), accomplishments with reproducible numbers, and what is next.

## 4. The competing field on GitHub

34 public repos mention Zyrelyx (found through GitHub repository, README and code search). The real field of 277 registrants is larger, since many repos will not name the event. Polish ratings are rough, from README, commits, tests and deployment.

### Cluster A. Verified citation and quote-checking agents (11 entries, saturated)

| Repo | Idea | Stack | Polish |
|---|---|---|---|
| [zyrelyx-evidence-desk](https://github.com/ryan930704/zyrelyx-evidence-desk) | Six agents answer security questionnaires with verified quotes | JS, Cloudflare Workers AI | High |
| [zyrelyx-compliance-agent](https://github.com/gostmkr24/zyrelyx-compliance-agent) | Checks a .docx against a standard such as GOST 7.32 | Python | Medium |
| [receipt-line](https://github.com/1OF1Research/receipt-line) | Gather, check, challenge and summarise claim checker | Rust, Docker | Medium |
| [claimproof](https://github.com/aldyferdiansyah3-lang/claimproof) | Adversarial checker for marketing, green and health claims | TS and Python | Medium |
| [crossexam](https://github.com/yawiofjangia/crossexam) | Pro and con evidence dockets | Python, FastAPI, Render | Medium to high |
| [citebound](https://github.com/mogzz2008/citebound) | Writes only from cited OpenAlex, Crossref and PMC sources | TS, GitHub Pages | High |
| [refcheck](https://github.com/Class-now/refcheck) | Checks bibliographies against Crossref and arXiv, 84-reference eval set | JS and Python | High |
| [PaperTrail](https://github.com/ZQ051031/zyrelyx-global-ai-hackathon-2026) | Auditable research brief in the browser | TS, GitHub Pages | Medium to high |
| [zyrelyx-briefing-agents](https://github.com/starwingmaxx/zyrelyx-briefing-agents) | Planner, researcher, writer and verifier over Wikipedia | Vanilla JS | Low to medium |
| [filingdiff](https://github.com/mukilan-rajasekar/filingdiff) | Diffs 10-K risk factors with an analyst and a checker | Python, Vercel | High |
| [logsleuth](https://github.com/FERBIN12/logsleuth) | Root cause analysis on robot logs, each claim citing verified log lines | Python, GitHub Pages | High |

### Cluster B. Agent safety, guardrails and firewalls (5 entries)

| Repo | Idea | Stack | Polish |
|---|---|---|---|
| [airlock](https://github.com/kartikmarwari700/airlock) | Prompt-injection firewall tracking provenance. Reports 0 of 33 attacks succeeding, 146 tests and CI. | Python | Very high, the polish bar to beat |
| [aegis-guardian](https://github.com/Ipan8/aegis-guardian) | Guardian agent that intercepts tool calls | JS, Vercel | Medium |
| [capfleet](https://github.com/georgeonweb3/capfleet) | On-chain spend caps with an attack run and a video already up | Solidity and JS | High |
| [gatekeeper-cloud](https://github.com/HasanAsgap/gatekeeper-cloud) | Pull request safety gate with policy as code and human escalation | Python, Vercel | High |
| [sellersquad](https://github.com/noble-meteor-97/sellersquad) | Seller operations desk with permission tiers and a kill switch | Python | Medium |

### Cluster C. Invoices, accounting and small business (7 entries)

| Repo | Idea | Stack | Polish |
|---|---|---|---|
| [chasepay](https://github.com/jozzy001mail/chasepay) | Crew chasing late invoices | TS | Medium |
| [paid-agent](https://github.com/nick-confidelio/paid-agent) | Invoice chaser applying Czech and EU late-payment law | Cloudflare Workers AI | Medium to high |
| [invoiceflow](https://github.com/DawnofGenX/invoiceflow) | Explainable accounts-payable agents | Python, Docker | High, but created 24 Nov, before the sprint |
| [kasirlens](https://github.com/jajanb923-netizen/kasirlens) | Indonesian shop bookkeeping from receipt photos | Python, FastAPI, Groq | Medium to high |
| [juragan-ai](https://github.com/Gemmahadi/juragan-ai) | Indonesian shop agents | Plan only | Low |
| [cengkudu-back-to-the-future](https://github.com/Cengkudu800mdpl/cengkudu-back-to-the-future) | Three agents for coffee farmers, by a real farmer | HTML | Low tech, strong story |
| [smart-ai-voice-assistant-local-businesses](https://github.com/rokeita/smart-ai-voice-assistant-local-businesses) | WhatsApp receptionist for Ghanaian salons | Python, Render | Medium, but created July 2026, a rule risk |

### Cluster D. Generic orchestrators (weak on originality)

| Repo | Idea | Polish |
|---|---|---|
| [conductor-zyrelyx](https://github.com/egisiqotuje08/conductor-zyrelyx) | DAG planning, critic, replay | Medium |
| [automesh-ops](https://github.com/nitnx/automesh-ops) | DAG with budgets and fault injection, simulated agents | Medium |
| [agentflow](https://github.com/fahmihackthon-dev/agentflow) | Researcher, coder and reviewer, version 1.0 built on 30 Nov | Low |
| [mejasatu-agency](https://github.com/tusk-digital-id/mejasatu-agency) | An "agency" of 45 agents | Medium |
| [shipcheck](https://github.com/Luando-tester/shipcheck) | Release go or no-go agents | Medium |

### Others

| Repo | Idea | Polish |
|---|---|---|
| [clausewise](https://github.com/farhanstar89-glitch/clausewise) | Contract review with in-browser local models | Medium |
| [study-coach](https://github.com/temz-dev/study-coach) | Study plans and quizzes from notes | Low |
| [mintlens](https://github.com/taufik52/mintlens) | NFT mint verification | Medium |
| [traceclean](https://github.com/TruElysia0/traceclean) | CSV cleaning with a provenance recipe and replay | High |
| [fine-print](https://github.com/dietnewbi/fine-print) | Reads hackathon rules for eligibility blockers | Medium |
| [Zyrelyx-Hackathon](https://github.com/youneedgreg/Zyrelyx-Hackathon) | Empty | None |

## 5. What the field tells us

- About a third of visible entries use one template, "agents plus a deterministic verifier that checks every quote". That is now table stakes, not innovation.
- Agent security is the second crowded lane, and two entries there are already very strong.
- Invoices and small-business bookkeeping is the third.
- Many READMEs read as AI-written in the same voice ("receipts", "verified", "never guessed").
- **Open ground** is health and clinical workflows (where Anthropic and OpenAI winners clustered), physical-world and multimodal input, public sector and permitting, education with external grading, logistics and supply chain, and workflows that act on external systems with a human approval loop and measurable results.

## 6. Takeaways for our entry

1. One narrow professional workflow with real cost, outside the four crowded clusters.
2. Agents that act or produce an artifact a professional uses, wrapped in deterministic validation, explicit human approval and visible traces. Verified citations are a baseline, not the pitch.
3. Put the 35% where a judge sees it in 30 seconds, an architecture diagram, typed outputs, retry and rate-limit handling, a demo mode, CI tests and a small reproducible eval.
4. Every number reproducible from a script. Commit only from 1 Dec with clean history and a disclosure section.
5. Deploy with no cold start. One sample must run without login or key.
6. Record the video by 5 Dec, about 3 minutes, showing one failure handled.
7. Submit well before 08:00 EAT on 7 Dec.

## Could not verify

- Final judges and criteria, which Devpost says "will be finalized soon"
- Entries that are private or do not name the event
- Whether any listed repo will actually be submitted
- Most winner rationales, which are often inferred
- The JetBrains judging article (blocked)

## Sources

- https://zyrelyx-global-ai-hackathon.devpost.com/
- https://github.com/tomcandev/hacksgiving-scout/issues/1
- https://microsoft.github.io/AI_Agents_Hackathon/winners/
- https://cloud.google.com/blog/products/ai-machine-learning/adk-hackathon-results-winners-and-highlights
- https://cloud.google.com/blog/topics/developers-practitioners/winners-and-highlights-of-the-gemini-live-agent-challenge
- https://claude.com/blog/meet-the-winners-of-our-built-with-opus-4-6-claude-code-hackathon
- https://claude.com/blog/meet-the-winners-of-built-with-opus-4-7-claude-code-hackathon
- https://gigazine.net/gsc_news/en/20260425-anthropic-hackathon/
- https://developers.openai.com/blog/build-week-winners
- https://lablab.ai/ai-articles/complete-ai-hackathon-summary
- https://www.cognizant.com/us/en/ai-lab/blog/open-agentic-web-challenge
- https://kiro.dev/blog/kiroween-2025/
- https://info.devpost.com/blog/hackathon-judging-tips
- https://tensorhack.com/guides/ai-agent-hackathons
- https://www.masaischool.com/blog/how-to-win-an-ai-hackathon-in-2026-full-guide/
- https://aitinkerers.org/docs/public/video_production_guide.md?markdown=1
- https://angelhack.com/blog/10-tips-to-help-you-rock-your-next-hackathon-demo/
- https://dev.to/jacklynbiggin/how-to-make-your-devpost-submissions-not-suck-37i0
- https://github.com/Snedz/why-agent/pull/14
