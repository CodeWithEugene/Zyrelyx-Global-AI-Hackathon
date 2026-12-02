# Past winners in depth (2024 to 2026)

Researched 2 December 2026. Devpost project pages were pulled directly, prize labels come from each project's "Winner" block, field sizes from each hackathon home page, judge quotes from official winner announcements, and repo signals from the GitHub API (file tree, languages, commit count, README). Line counts are rough (language bytes divided by about 35). Videos were not watched, so their structure comes from descriptions and lengths. **[unverified]** marks anything not confirmed.

## Part 1. Fifteen winners

### 1. EcoLafaek, AWS AI Agent Global Hackathon, 1st place ($16,000)

| Field | Detail |
|---|---|
| Event | 9,354 Devpost participants (about 9,500 developers from 127 countries and 625 agents per the re:Invent recap). Scored Technical Execution 50%, Impact 20%, Creativity 10%, Functionality 10%, Demo 10%. |
| Problem | Dili, Timor-Leste makes "over 300 tons of waste daily" and more than 100 tons go uncollected, clogging drains and causing floods. Citizens have no way to report and authorities have no data. |
| User | Citizens and city authorities. Local problem, universal shape (civic reporting). |
| Solution | Flutter app takes a photo and GPS. Nova Pro classifies waste and severity. Titan image embeddings power "find similar reports". A public Next.js dashboard has an AgentCore chat agent chaining more than 5 tools on its own (SQL, charts in a code interpreter, hotspot maps, a web scrape in a browser tool). Admin panel is localhost only by design. |
| Architecture | Bedrock AgentCore, Nova Pro, Titan Embed, FastAPI on Lightsail, TiDB Cloud (SQL plus vectors), S3, Vercel, a VitePress docs site. Built with Kiro. |
| Code signals | Submitted repo now 404. A mirror **[unverified as identical]** has 487 files, 193 commits, a 383-line README with a "Judge Quick Start", about 50k lines (mostly Flutter boilerplate), only template tests, no CI. |
| Video | 3m51s, "50+ real reports … live production deployment" |
| Why it won | Judges wrote that it "impressively leverages multi-modal reasoning and AgentCore to autonomously chain tools" and quoted the founder's own "100 tons" figure back. |

Sources, https://devpost.com/software/ecolafaek, https://aws-agent-hackathon.devpost.com/updates/38140-congratulations-to-the-winners-of-the-aws-ai-agent-global-hackathon, https://github.com/tysjosh/EcoLafaek, https://www.youtube.com/watch?v=ZWKOsdWfSsA

### 2. Province, AWS AI Agent Global Hackathon, 3rd place ($5,000). Universal problem.

| Field | Detail |
|---|---|
| Problem | Tax season is "dreaded by millions of Americans". DIY software asks more than 100 confusing questions and accountants charge $300 to $500 for simple returns. |
| User | Every US wage earner. The pattern (bureaucratic forms) exists in every country. |
| Solution | Conversational intake one question at a time, document extraction of W-2 and 1099 forms, a tax engine with an IRS knowledge base, and a review agent. The innovation is an autonomous FormMapping pipeline that maps the 141 raw fields of Form 1040 to meaningful keys once, caches the map, and fills later forms in about 100 ms. |
| Architecture | Strands, AgentCore, Claude 3.5 Sonnet on Bedrock, Lambda, DynamoDB, S3, Next.js 15, Clerk, FastAPI, WebSockets. Four agents (Intake, Tax Planner, FormMapping, Review). Live at provincetax.com. |
| Code signals | No public repo (closed source). |
| Video | 2m50s, opening with "April is probably the scariest month of the year." |
| Why it won | Judges cited the "innovative autonomous FormMapping pipeline", "100% accuracy on Form 1040", and removing "the barriers of expensive professional help and confusing DIY software". One measurable claim on a universal pain. |

Source, https://devpost.com/software/province

### 3. Drishti AI Navigator, AWS, Best Amazon Nova Act Integration ($3,000)

- **Problem.** More than a billion people with disabilities struggle to use the web, and screen readers miss context.
- **Solution.** Voice-first browsing, page understanding and alt text, text simplification and profile-based form filling, with human review.
- **Code signals.** 106 files, **3 commits, created on deadline day**, a 901-line README that drifts into describing an order-automation tool, 2 test files, no CI.
- **Video.** 4m24s, over the usual limit.
- **Why it won.** A sponsor category prize for using the most sponsor features, not an overall win.
- **Sources.** https://devpost.com/software/drishti-ai-navigator and https://github.com/akashtalole/Drishti-AI-Navigator-App

### 4. Edu.AI, Google ADK Hackathon 2025, Latin America regional winner (10,379 participants, 477 submissions)

- **Problem.** Brazil's ENEM exam has "over 3.9 million students every year". Private-school students get tutors and essay feedback, public-school students do not.
- **Solution.** OCR an essay and score it on the official five-competency rubric, plus mock exams, rephraser, flashcards, progress tracker and tutor.
- **Architecture.** Eight ADK agents behind an orchestrator, FastAPI, Next.js on Vercel. Backend "runs locally for now".
- **Code signals.** 153 files, 33 commits over 5 days, about 7k lines, **no tests, no CI**, committed cache and session database files.
- **Video.** 2m31s.
- **Why it won.** Precise local framing (a named exam, its rubric, its population), a real rubric as ground truth, an equity story **[inferred]**.
- **Sources.** https://devpost.com/software/edu-ai-multi-agent-educational-system-for-brazil and https://github.com/giovannamoeller/edu-ai-adk

### 5. Storytopia, Google Cloud Run Hackathon 2025, Grand Prize ($20,000, 3,416 participants)

- **Problem.** "Kids spend more time than ever in front of screens … audiences, not authors."
- **Solution.** A child's drawing or toy photo becomes a character, then an eight-scene illustrated quest built on a lesson theme, with narration.
- **Architecture.** Three ADK agents (Visionizer, Quest Creator, Illustrator) streaming structured JSON, Gemini Flash, Imagen, Gemini TTS, two Cloud Run services each with its own Dockerfile.
- **Code signals.** About 100 files, 35 commits, about 3k lines, no tests or CI, a README with an architecture image and step GIFs. Small, clean and readable.
- **Video.** 2m52s, sped up and labelled as such.
- **Why it won.** Instant emotional hook, visibly multimodal, textbook use of the sponsor platform, small codebase **[inferred]**. The rules warned that content over three minutes might not be watched.
- **Sources.** https://devpost.com/software/storytopia-bu917p and https://github.com/Harpita-P/Storytopia

### 6. Piatto, Cloud Run Hackathon, Honourable Mention ($2,000). Universal problem.

- **Problem.** "Staring into a full fridge with no idea what to make."
- **Solution.** Ingredients from text or photo produce a recipe and a hands-free voice cook-along.
- **Code signals.** The best engineering hygiene in this whole set. 504 commits, two GitHub Actions deploy workflows, Docker, linting, 20 docs, an API reference, a custom domain. About 2 test files.
- **Video.** 3m31s.
- **Lesson.** Best production readiness, yet only an honourable mention, because cooking assistants are saturated. Engineering is necessary but not sufficient.
- **Sources.** https://devpost.com/software/piatto and https://github.com/M4RKUS28/Piatto

### 7. Rehearsal, Cloud Run Hackathon, Best of AI Studio ($8,000). Universal problem.

- **Problem.** Travellers freeze when speaking a foreign language and need a safe place to make mistakes.
- **Solution.** Drop into Street View anywhere and talk to an AI local with an accent and personality, in 37 languages.
- **Video.** **55 seconds**, the shortest winner found.
- **Why it won.** A novel combination of two familiar products that lands in one sentence and one screen.
- **Source.** https://devpost.com/software/rehearsal

### 8. Globot, Gemini 3 Hackathon, Grand Prize ($50,000, 35,493 participants)

- **Scoring.** Technical Execution 40%, Innovation 30%, Impact 20%, Demo 10%. Judges reviewed the video and were "not required to test your project live".
- **Problem as a scene.** "Friday at 4:55 PM, the Red Sea crisis erupts. You're responsible for $50 million in cargo."
- **Solution.** Five agents (market sentinel, risk hedger, logistics orchestrator, compliance manager reading 500-page policies in a 2M-token context, satellite cross-checks), human-on-the-loop approval, 3D route map, reasoning panels, token management.
- **Architecture.** CrewAI, Gemini 3 Flash, ChromaDB, SQLite, FastAPI, WebSockets, React.
- **Code signals.** 264 files, 109 commits (98 before the deadline), CI, tests, governance docs, much of it possibly added after the win **[unverified]**.
- **Video.** 2m26s.
- **Why it won.** A "decision in 60 seconds" promise, visible agent roles with human control, strong use of sponsor features **[inferred]**.
- **Sources.** https://devpost.com/software/globot-341w9q and https://github.com/Vector897/Globot

### 9. Aegis, Gemini 3 Hackathon, 2nd place ($20,000)

- **Problem.** In mass-casualty events "the 911 infrastructure doesn't fail because of technology. It fails because of volume."
- **Solution.** A coordinator routes signals to triage, surveillance, logistics and reporter agents with a visible reasoning trace and a "Protocol Zero" human approval for high-stakes actions. Simulated input.
- **Code signals.** About 50 files, 49 commits, about 9k lines of TypeScript, no tests, deployed on Vercel.
- **Video.** 2m47s.
- **Why it won.** High stakes, glass-box explainability, human approval, a dramatic dashboard **[inferred]**.
- **Sources.** https://devpost.com/software/aegis-autonomous-multi-agent-crisis-command and https://github.com/iamdanishm/aegis

### 10. Netra, Gemini 3 Hackathon, 3rd place ($10,000)

- **What it is.** Help for "285 million visually impaired individuals" (reading text, recognising faces, describing surroundings).
- **Code signals.** 32 files, 25 commits, about 3k lines, a single main file, no tests. The write-up lobbies judges directly.
- **Video.** 2m59s.
- **Lesson.** A thin codebase in a crowded category still placed, but blind-assistance is the most repeated idea in these galleries.
- **Sources.** https://devpost.com/software/netra-empowering-the-visually-impaired and https://github.com/ZentraHost/netra_project

### 11. Proofy.AI, Gemini 3 Hackathon, Honourable Mention ($2,000). Universal problem.

- **Problem.** The founder's mother nearly invested after a deepfake of India's Finance Minister, and existing detectors are "designed for researchers".
- **Solution.** An Android overlay triggered by a button combination checks the screen, with video, voice and text checks, a source finder and a Chrome extension.
- **Code signals.** Main repo gone, the remaining one has 8 commits and a committed build log.
- **Video.** 2m58s.
- **Lesson.** Great origin story, clever trigger, but fake-detection is crowded and hard to verify, so it stopped at honourable mention.
- **Sources.** https://devpost.com/software/fakey-ai and https://github.com/aadhi97x/proofy-app2

### 12. Nutshell and Mentelo, Google Chrome Built-in AI Challenge 2025 (14,082 participants)

The judges asked "Does your project meaningfully improve a common user journey?"

- **Nutshell, Most Helpful Chrome Extension ($14,000).** Hands-free browsing with webcam head tracking (a One-Euro filter and five-point calibration). Opening the mouth clicks, and gazing shows summaries on the device. 108 commits, a 506-line README, tests. Video 2m55s. A deep, careful build of one interaction.
  - Sources, https://devpost.com/software/nutshell-auftp2 and https://github.com/tanhanwei/Nutshell
- **Mentelo, Best Hybrid AI Application ($9,000). Universal problem.** "Struggling with confusing websites or complicated tax forms? Call Mindy!" A page-grounded voice helper plus summarise, translate and rewrite. No repo. Video 3m14s. Broad and helpful, but a feature grab-bag.
  - Source, https://devpost.com/software/mentelo-interactive-chrome-extension-you-can-talk-to

### 13. Wand, Gemini Live Agent Challenge 2026, Best Multimodal Integration and UX (11,815 participants). Universal problem.

- **Problem.** "For decades, humans have interacted with computers through keyboards and mice."
- **Solution.** Point at the screen with your hand and talk.
- **Architecture.**
  - Split design, with cloud reasoning and a local client owning microphone, webcam hand cursor and browser.
  - A transfer guard pauses the microphone during agent handoffs.
  - Automatic reconnect on specific WebSocket errors.
- **Code signals.** Repo now 404.
- **Video.** 4m00s.
- **Judges.** "The 'barge-in' and visual context-awareness here was seamless." Visible resilience engineering was rewarded.
- **Source.** https://devpost.com/software/wand-a-live-agent-that-sees-browses-and-clicks-with-you

### 14. Second Voice, OpenAI Build Week 2026, 1st in Apps for Your Life ($15,000, 46,641 participants)

- **Problem.** Speech impairment from ALS, cerebral palsy, stroke or Parkinson's. The incumbent Voiceitt needs "50+ phrases" of training first.
- **Solution.** Speech becomes a transcript, and the model combines it with a personal phrasebook and the situation to offer 2 or 3 ranked sentences. One low-effort action confirms before anything is spoken. "Zero training" and "confirm before speak" are the core.
- **Code signals.** Repo now 404.
- **Video.** 2m44s.
- **Why it won.** Sharp positioning against a named incumbent and a dignity-preserving guardrail, with the model as "the core reasoning engine … rather than a bolt-on".
- **Source.** https://devpost.com/software/second-voice-uk1peq

### 15. Contrast set, smaller events with universal consumer problems

| Project | Event and result | What it did | Note |
|---|---|---|---|
| Vonar.ai | Perplexity Hackathon 1st ($10,000, 4,349 participants) | Inbound phone agent with live search and mocked auth and ticketing | Disclosed its mocks honestly. No repo. https://devpost.com/software/vonar-ai |
| BBS "Backed by Science" | Perplexity, Best Health | Share a TikTok or YouTube video, extract claims, verify with citations | Repo gone. https://devpost.com/software/bbs-backed-by-science |
| What Does The World Think? | Perplexity, Most Fun | A claim becomes a reaction map across 192 countries | Pure frontend wrapper, so only "Most Fun". https://devpost.com/software/what-does-the-world-think |
| HealthPlan AI | Bolt hackathon, 10th (129,539 participants) | Voice agent over live US federal marketplace plan data | Honestly says it supports single-person households only. https://devpost.com/software/healthplan-ai |
| AI Member of Parliament | TiDB AgentX, 5th ($1,500) | Event-driven case agent for Singapore's Meet-the-People sessions, re-evaluating when new events or replies arrive | Queue plus vector search. Committed a `.env` file. https://devpost.com/software/ai-member-of-parliament |

## Part 2. Patterns

### Problem statements

1. **A number in the first two sentences and a person in the third.** 100 tons a day, 3.9M students, $300 to $500 per return, 50+ training phrases, 1B and 285M people, then "my mother", "my friends", "a colleague". Judges quoted the numbers back.
2. **Name the incumbent and its exact failure.** "DIY software … 100+ questions", Voiceitt's training, screen readers missing context. Not "existing solutions".
3. **Narrow enough to have ground truth.** The ENEM rubric, Form 1040's 141 fields, federal plan data, Dili's waste statistics. A checkable reference supports accuracy claims.
4. **Universal pain, specific wedge.** Taxes, insurance, forms, language anxiety, screen time, scams are everyone's problem, but each winner attacks one artifact.

### Architecture

- **3 to 8 named agents with job titles**, always shown in a role diagram. Overall winners mostly had few agents with clear handoffs (Storytopia 3, Province 4). Edu.AI's 8 only won regionally.
- **One real engineering mechanism explained in depth.** Province's cached field mapping, Wand's transfer guard and reconnect, Nutshell's filter and calibration, EcoLafaek's tool chaining with embeddings, AI-MP's event-driven re-evaluation. This is what the technical depth score actually rewards, and it matches our 35% criterion.
- **Human in the loop as a feature, not a disclaimer.** "Protocol Zero", human-on-the-loop, confirm before speak, human review. Judges read it as production readiness and safety together.
- **Sponsor tools used visibly.** Category prizes went almost purely to whoever used most of a sponsor's surface. Zyrelyx has no sponsor, so this lever does not apply.
- **Typical data layer.** One SQL store plus vectors, object storage for media, WebSockets streaming agent state to the UI.

### Code quality (the uncomfortable truth)

- Tests are almost absent in winners. Only Piatto and Globot (possibly later) had CI. Real code ran from about 2k to 9k lines.
- 5 of 15 repo links are now dead and 2 never had public code, so judges saw snapshots.
- Hygiene slips (committed `.env`, databases, build logs) did not stop wins elsewhere. Zyrelyx scores engineering at 35% from the repo, so clean hygiene, tests and CI are cheap differentiation for us.
- The best-engineered entry (Piatto) only got an honourable mention. A saturated idea caps engineering.

### Demo videos

- Lengths run from 55 seconds to 4m24s, median about 2m55s. One organiser warned anything over 3 minutes might not be watched. Most top-three winners stayed under 3 minutes.
- Common order is a hook scene, problem plus number, a live end-to-end run on real input, the visible agent trace, an architecture slide, then impact.
- They show real data, not placeholder text.

### Write-ups

Winners fill Devpost's template completely (inspiration, what it does, how we built it, challenges, accomplishments, learned, next) and add 6 to 12 captioned screenshots, an architecture diagram, a live URL and docs (EcoLafaek had a full docs site and a "Judge Quick Start"). Their challenges sections name specific technical failures.

### What separates winners from finalists

1. A checkable claim ("100% on Form 1040", "zero training", "60 seconds")
2. One deep mechanism instead of ten shallow features (Nutshell beat Mentelo)
3. A live deployment and real input, not a mock
4. A problem scope sized to its ground truth
5. The core technology at the heart of the product, not bolted on

### Anti-patterns

- Lobbying judges in the write-up
- A pure prompt wrapper with no data layer (only won "Most Fun")
- Code dumped on deadline day, READMEs that drift from the code, videos over 4 minutes
- Mocks presented as real (disclose them, as Vonar did)
- Committed secrets and build artifacts, and deleting the repo after winning

### Universal problems already done to death in winners

| Theme | Examples |
|---|---|
| Visual impairment and accessibility assistants | Netra, Drishti, Nutshell, Wand, Second Voice, many Chrome entries. The most saturated. |
| Fact-checking and deepfake detection | Proofy, BBS, several Perplexity entries |
| Personal tutor or prep for one exam | Edu.AI and several others |
| Recipe from fridge contents | Piatto and others |
| Voice customer support agent | Vonar and several others |
| Disaster or 911 command dashboards | Aegis and lookalikes |
| Civic pothole and waste reporting | EcoLafaek and others |
| "AI explains confusing forms" | Province, Mentelo, HealthPlan AI are close cousins. Still under-served, but needs a new wedge, such as doing the follow-through actions rather than only explaining. |
| Also seen | Sales agents, insurance claims, compliance monitors |

### Still comparatively open (researcher's judgement)

- Agents that **complete multi-step paperwork end to end with verifiable output** (benefits, rental disputes, medical bill appeals, cancellations and refunds)
- Household money admin
- **Event-driven agents that wait on the world and act again later**, as AI-MP did. Rare and architecturally impressive.

## Not checked

No videos were watched, and no source code was read line by line. EcoLafaek's mirror may differ from what was submitted, and Globot's polish may postdate judging. Kiroween and the Gemini API Developer Competition winners are missing because their galleries did not parse. Some category prize amounts are marked unverified.
