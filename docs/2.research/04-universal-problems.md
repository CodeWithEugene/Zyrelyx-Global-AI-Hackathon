# Universal problems everyone faces

Researched 2 December 2026. The bar is a problem that ordinary people in any country, language or income level face, and where the solution or parts of it are usable by anyone.

Labels used. **[U]** unverified or from a secondary or vendor source. **[C]** sources conflict. **[M]** from background knowledge, not checked this session.

## Bottom line

Two problems stand out because nearly everyone has them, they can be checked against public evidence, and they work on any channel.

1. **"Is this message, link, call or shop real?"** Scams reach 57% of adults every year.
2. **"What does this official letter mean, and what do I do now?"**

Both are strongest as an agent that checks evidence and then takes the next step with the user's approval. Plain scam checkers are crowded. The missing piece is an agent that shows its evidence trail, takes follow-up actions with approval (reporting, warning family, drafting a bank dispute) and works by WhatsApp forward or SMS in any language. Consumer redress (refunds, subscriptions, flight compensation) comes third, with legal risk after the FTC's 2025 action against DoNotPay.

## The 18 candidates

### A. Fraud and safety

**1. Scam messages, links and impersonation (SMS, WhatsApp, email, social messages)**
- **Scale.** GASA and Feedzai's *Global State of Scams 2025* surveyed about 46,000 people in 42 countries and estimated **$442B** lost in the 12 months to March 2025. 23% lost money and 57% met a scam. Shopping scams were most common at 54%, investment and unexpected-money scams 48% each. The $442B is a model, not a count. **[C]** on whether it covers 2024 or the year to March 2025. FTC recorded **$15.9B** reported US fraud losses in 2025, up from $12.5B in 2024 **[U]**.
- **Who suffers.** Everyone, with older adults losing most per person.
- **Existing tools.**
  - Google's Gemini Nano scam detection in Messages and calls reached India and Japan around 1 Dec 2026, but link checks need recent Pixel or Galaxy phones and call screening is US only.
  - Norton Genie, Bitdefender Scamio, McAfee Scam Detector, Trend Micro ScamCheck, Truecaller and ScamAdviser.
  - **Scam.org** (GASA with OpenAI, launched 12 Mar 2026, more than 50 languages) is the biggest new entrant.
  - A KSL test found no app perfect. Most tools give a verdict without evidence, and none act afterwards.
- **Crowding.** Very high for "paste text, get a verdict". Low for evidence-gathering plus acting.
- **Why an agent.** Many tool calls (unshorten links, domain age, threat feeds, sanctions lists, payment handles), weighing conflicting signals, then drafting a report to the national cybercrime portal or a bank dispute, warning the family group and logging the case, each with approval.
- **Live data.** RDAP for domain age, abuse.ch URLhaus and ThreatFox (free key), Google Safe Browsing, VirusTotal (free tier), OpenSanctions, crt.sh certificate logs **[M]**. PhishTank has been closed to new sign-ups since 2020.
- **Risks.** A false "safe" that feels like a guarantee, and defaming legitimate businesses. Present a risk level with evidence, never a guarantee.
- **Usable everywhere.** Very high through WhatsApp forward, SMS or a USSD summary.

**2. Voice-clone and "family emergency" calls**
- **Scale.** Gallup and the Stop Scams Alliance found 12% of successful US scams in 2025 involved AI or deepfakes. A vendor says a third of people in 6 countries met deepfake voice fraud in 2024 **[U]**. A 2025 CISPA study (14 people) found cloned familiar voices very persuasive.
- **Gap.** On-device detection is limited to the US or Pixel, and audio deepfake detection is unreliable.
- **Agent fit.** Medium. The best defence is process (a family safe word, an agent that calls back the real relative and confirms on a second channel). Real-time clone detection is not feasible in five days.

**3. Fake online shops and marketplace fraud**
- **Scale.** The largest scam category worldwide (54% in GASA).
- **Agent fit.** High. Domain age, company registries (OpenCorporates, UK Companies House API), reverse image search for stolen product photos, payment method risk, review consistency.
- **Gap.** ScamAdviser scores whole domains, not the specific listing.

**4. Job and task scams**
- **Scale.** The FTC recorded 105,000 reports and **$513M** lost in 2024. Task scams went from none in 2020 to about 20,000 reports in the first half of 2024. Recruitment scams are global, with India, Nigeria, the Philippines and South-East Asian scam compounds documented by the US Congressional Research Service.
- **Agent fit.** High. Verify the employer in registries, match against the official careers page, flag crypto deposit requests.
- **Downside.** Narrower appeal than scams generally. It works better as a module.

**5. Elderly relatives' digital safety (a "guardian")**
- **Scale.** People over 60 reported about **$3B** in US losses in 2025, and the FTC estimates their true losses at **$13.3B to $119.5B** **[U]**.
- **Agent fit.** High as a delegation layer. A parent forwards anything odd, the agent assesses it, and a trusted contact is pinged before any transfer. That approval step lands well in a demo.

### B. Paperwork, rights and money owed

**6. Official letters and bureaucracy (tax, immigration, courts, utilities, schools)**
- **Scale.** No single global figure. Related figures are **739M** adults without basic literacy (UNESCO 2024), hundreds of millions of migrants reading letters in a second language **[M]**, and about **5.1B** people with at least one unmet justice need, 1.4B of them civil or administrative (World Justice Project, 2019 data).
- **Gap.** Chatbots summarise letters. Nothing grounds the explanation in official sources, pulls out the deadline into a calendar, checks whether the letter is itself fake (fake tax-office letters are common) and drafts the reply.
- **Agent fit.** Very high. Read the letter, classify the sender, check against the agency's official site, extract deadlines, explain in the user's language at a simple reading level, draft a response, set a reminder.

**7. Benefits people are owed but do not claim**
- **Scale.** OECD reviews find take-up of social assistance and housing benefits often only 40 to 80%. In Belgium 37 to 51% of eligible people do not claim. About 20% of eligible US families miss the EITC.
- **Agent fit.** High, but rules are country-specific. Rules-as-code exist only for some countries (OpenFisca, PolicyEngine) **[M]**.
- **Usable everywhere.** Low in five days.

**8. Consumer disputes and refunds**
- **Context.** The justice gap above, plus millions of consumer complaints a year **[M]**.
- **Cautionary case.** The FTC finalised its order against DoNotPay in January 2025 with $193k in relief and a ban on claiming it performs like a lawyer without evidence. Resolver in the UK and bank chargeback guides also exist.
- **Agent fit.** High. Work out jurisdiction and law, gather evidence, draft escalating letters, track deadlines, prepare a regulator complaint.
- **Risk.** Unauthorised practice of law, so frame it as information and templates, never legal advice.

**9. Hidden subscriptions and bill overcharges**
- **Context.** A US appeals court threw out the FTC click-to-cancel rule on 8 Jul 2025, but the federal ROSCA law and more than half of US state auto-renewal laws still apply.
- **Existing tools.** Rocket Money, bank apps, Apple and Google subscription pages, mostly in rich countries **[M]**.
- **Agent fit.** Medium to high. Parse statements, find recurring charges, draft cancellation and chargeback.
- **Barrier.** High resonance, but bank data access differs by country.

**10. Travel disruption compensation (EU261, UK261, Canada APPR, Brazil ANAC)**
- **Scale.** About **€18B** was owed from 2011 to 2025, with only **€7.7B** paid and about **€3.2B** still claimable (FT analysis via Resolver, Jun 2026) **[U]**. **[C]** Other estimates of unclaimed money run from €2.2B to €4.3B, and claim rates from 2% to about 33%.
- **Existing tools.** AirHelp, Skycop and ClaimCompass take 25 to 50% fees **[M]**.
- **Agent fit.** High and verifiable with flight status APIs.
- **Limit.** Only travellers in certain regions.

**11. Personal data exposure and deletion rights**
- **Evidence.**
  - noyb found only **16.5%** of access requests got a proper answer.
  - A 2025 study found paid removal services removed about **48%** of found records at best.
  - DeleteMe's CEO said 42% of customers reappear within six months **[U]**.
  - California's free DROP portal went live 1 Jan 2026.
- **Agent fit.** High. Breach check (HIBP, paid key **[M]**), draft GDPR, CCPA, Kenya DPA or LGPD requests, follow up.
- **Usable everywhere.** Medium, strongest in rich countries.

**12. Remittance costs**
- **Scale.** Sending $200 cost **6.49%** on average in Q1 2025 and 8.78% to Sub-Saharan Africa. A later figure is 6.36% **[C]**. The SDG target is 3%.
- **Agent fit.** Low to medium. Mostly a comparison tool, and moving money is regulated.

### C. Health, information and safety

**13. Medical bills, prescriptions and lab results**
- **Scale.** 2.1B people face financial hardship from health costs and 1.6B are pushed into or deeper into poverty (WHO and World Bank, 2025). **[C]** Earlier WHO material said 2B, under a different definition.
- **Agent fit.** Medium, using openFDA, RxNorm and the WHO Essential Medicines List **[M]**.
- **Risk.** Clinical safety and medical device regulation make it hard to do safely in five days.

**14. Misinformation in family and community groups**
- **Evidence.** In a 2022 USENIX study, every participant met misinformation in group chats several times a week, often from well-meaning relatives. A WhatsApp course for older Spaniards partly worked (Reuters Institute).
- **Infrastructure gap.** Google dropped ClaimReview rich results in June 2025, though Fact Check Explorer remains. Meta ended third-party fact-checking in the US in 2025 **[M]**.
- **Agent fit.** High. Search the claim, match existing fact-checks, check the source, reverse-search images, then write a gentle reply to post back to the relative.
- **Risk.** Accusations of political bias. Stay with health, scam and disaster rumours.

**15. Product recalls and food safety**
- **Data.** The OECD GlobalRecalls portal has more than 54,700 notices from more than 50 jurisdictions and an API.
- **Agent fit.** Medium. Scan a barcode, match it, return recall status and refund steps.
- **Limit.** Low everyday resonance.

**16. Disaster and climate preparedness**
- **Scale.** 119 countries (60%) have multi-hazard early warning (WMO 2025), and coverage is 43% for small island states.
- **Agent fit.** Medium. Turn official alerts into personal actions in the local language.
- **Limit.** Episodic, and the demo depends on a live event.

**17. Renting, landlord disputes and rental scams**
- **Agent fit.** Medium. Fake listings fall under shopping scams, and deposit disputes follow local law. Verify the listing (reverse image, open ownership records) and draft deposit demands.

**18. Accessibility for low-literacy and visually impaired users (cuts across all of these)**
- **Scale.** 739M adults lack basic literacy. 3.1B people live under mobile broadband coverage but do not use mobile internet (GSMA 2026 **[U]**), and 16% of mobile internet users are on 3G or feature phones **[U]**.
- **How to use this.** Treat it as a design requirement for whatever is built (voice notes in and out, USSD, simple reading level), not a separate product.

## Ranking against the rubric (scores out of 10)

| Rank | Concept | Engineering 35% | Originality 25% | Utility 25% | Demo 15% | Weighted |
|---|---|---|---|---|---|---|
| 1 | Evidence-first scam shield that also acts (1, 3, 4, 5) | 9 | 7 | 10 | 10 | **8.9** |
| 2 | Official letter decoder and action agent (6, with fake-letter check) | 8 | 8 | 9 | 9 | **8.4** |
| 3 | Consumer redress agent (8, 9, 10) | 8 | 6 | 8 | 8 | **7.5** |
| 4 | Family-group rumour checker (14) | 7 | 7 | 8 | 8 | **7.4** |
| 5 | Data exposure and rights agent (11) | 7 | 6 | 6 | 7 | **6.5** |

A single "is this real, and what do I do now" agent combining 1 and 2 probably beats either alone, and stays one problem from the user's view, since a fake tax letter is both a scam and paperwork.

## Pitches

**1. Scam shield with an evidence trail and follow-up actions.** Forward anything suspicious to one WhatsApp number or SMS code, in any language. Within 30 seconds you get a verdict with evidence, for example "this domain was registered 3 days ago, the link is on URLhaus, the bank account belongs to an individual". Then it offers to report it, warn the family group and draft the bank dispute, and nothing goes out without your yes.
- Agents are intake and translation, an evidence agent (RDAP, crt.sh, URLhaus, Safe Browsing, OpenSanctions), content analysis, a sceptic agent that argues the message is legitimate, and an action agent with approval gates.
- Engineering depth comes from parallel tool calls, an evidence graph, adversarial checking, and a labelled eval set with precision and recall shown on stage.
- The answer to "crowded" is that Google is device and country limited, Norton, McAfee and Scam.org stop at a verdict, and this one shows evidence and acts.

**2. Official letter decoder and action agent.** Photograph any official letter. It explains it in your language at a simple reading level, with the deadline, what happens if you ignore it, and whether the sender is real (phone number, payment account and web domain checked against the agency's official site). Then it drafts the reply and sets a reminder. It speaks to migrants, low-literacy readers, the elderly and busy parents. The originality is grounding in official sources. A strong demo is a real-looking letter with a hidden fake payment detail that the agent catches.

**3. Consumer redress agent.** Say what went wrong and it works out which law applies where you live, gathers evidence, writes escalating letters, tracks response deadlines and files with the regulator. The hook is measurable money recovered. It needs a firm "information, not legal advice" stance and a citation for every legal claim.

**4. Family-group rumour checker.** Forward the viral voice note or image from a relative. It finds the original source and existing fact-checks, rates the claim and writes a kind, non-preachy reply to paste back into the group. Keep politics out of the demo.

**5. Data exposure and rights agent.** See if your data leaked and who holds it, send correct deletion or access requests under GDPR, CCPA, Kenya DPA or LGPD, and follow up when ignored. Good engineering, weaker resonance in the Global South.

## Build notes for any of these

- **Channels.** WhatsApp Business Cloud API moved to per-message pricing in July 2025, with replies inside the 24-hour customer-service window free **[M]**. Twilio for SMS, Africa's Talking for USSD in Africa **[M]**, speech to text for voice notes.
- **Verification.** Never present a verdict as certain. Show evidence and a confidence level and keep an audit log.
- **Safety.** Approval before any outbound action. No money movement at all.

## Not checked

The primary GASA, FTC and GSMA PDFs were not opened, so those figures come from summaries and secondary coverage. Items marked [M] need a quick check before going into a pitch. Because Scam.org exists, judges may see a scam idea as taken unless the demo clearly shows the evidence trail and the follow-up actions.

## Sources

- GASA Policy Agenda 2026, https://gasa.org/knowledge-base/blog/gasa-policy-agenda-2026
- Feedzai on GASA 2025, https://www.feedzai.com/blog/gasa-global-state-of-scams-report/
- eWeek, $442B, https://www.eweek.com/news/ai-scam-losses-442-billion/
- CRS, scam centres in South-East Asia, https://www.congress.gov/crs-product/R49432
- Scam.org launch, https://gasa.org/knowledge-base/blog/global-anti-scam-alliance-launches-scam.org-with-openai-and-key-partners
- Scam.org joins Global Signal Exchange, https://gasa.org/knowledge-base/blog/scam.org-joins-the-global-signal-exchange
- AARP, FBI and FTC 2025 losses, https://www.aarp.org/money/scams-fraud/fbi-ftc-report-2025-losses/
- FTC older-adult fraud, https://www.consumerfinancemonitor.com/2026/11/05/ftc-and-doj-report-on-older-adult-consumer-fraud/ and https://ppc.land/older-americans-lost-3-billion-to-fraud-in-2025-ftc-tells-congress/
- FTC DoNotPay order, https://ftc.gov/system/files/ftc_gov/pdf/2323042_donotpay_decision_and_order_0.pdf and https://www.engadget.com/ai/donotpay-robot-lawyer-fined-193k-by-the-ftc-for-not-being-a-lawyer-223227153.html
- FTC job and task scams, https://ftc.gov/news-events/data-visualizations/data-spotlight/2024/12/paying-get-paid-gamified-job-scams-drive-record-losses
- Google Android scam updates, https://www.androidauthority.com/google-december-android-call-security-updates-3741975/ and https://thenextweb.com/news/google-android-scam-protections-gemini
- KSL scam app test, https://www.ksl.com/article/51440941/we-tested-4-popular-scam-detection-apps-heres-what-actually-worked
- Malwarebytes tool roundup, https://www.malwarebytes.com/solutions/best-scam-detection-tools
- Fortune on voice clone scams, https://fortune.com/2026/10/24/ai-voice-cloning-scam-fake-kidnapping-safe-word/
- CISPA cloned voice study, https://cispa.de/en/research/publications/104642--you-creep-it-really-worked-an-empirical-study-of-telephone-scams-with-cloned-familiar-voices-and-trusted-caller-ids
- URLhaus API, https://urlhaus.abuse.ch/api/ and https://abuse.ch/blog/community-first/
- PhishTank, https://en.wikipedia.org/wiki/PhishTank
- World Justice Project justice gap, https://worldjusticeproject.org/news/estimated-5-billion-people-have-unmet-justice-needs-globally
- OECD social protection access, https://www.oecd.org/en/publications/modernising-access-to-social-protection_af31746d-en.html
- OECD benefit take-up, https://www.oecd.org/en/publications/take-up-of-welfare-benefits-in-oecd-countries_525815265414.html
- UNESCO literacy, https://social.desa.un.org/es/node/7991 and https://www.vaticannews.va/en/world/news/2025-09/international-literacy-day-literacy-is-foundation-for-technology.print.html
- GSMA mobile connectivity, https://www.gsma.com/somic/the-state-of-mobile-internet-connectivity-2025/ and https://www.gsma.com/newsroom/press-release/gsma-warns-of-emerging-global-ai-divide-as-three-billion-people-remain-offline-and-smartphone-component-costs-soar/
- WHO and World Bank UHC 2025, https://www.who.int/news/item/06-12-2025-most-countries-make-progress-towards-universal-health-coverage-but-major-challenges-remain-who-world-bank-report-finds
- World Bank remittance prices, https://remittanceprices.worldbank.org and https://remittanceprices.worldbank.org/sites/default/files/rpw_main_report_and_annex_q125_1_0.pdf
- Click-to-cancel vacated, https://www.gtlaw.com/en/insights/2025/7/eighth-circuit-vacates-ftcs-click-to-cancel-rule
- Flight compensation, https://news.resolver.co.uk/airlines-are-sitting-on-billions-in-unclaimed-flight-compensation-could-some-of-it-be-yours/ and https://skift.com/2026/06/17/europes-new-rules-leave-airlines-with-the-same-e8-billion-problem/
- noyb access requests, https://noyb.eu/node/1626 and https://www.edpb.europa.eu/system/files/2025-01/edpb_cef-report-2024_20250116_rightofaccess_en.pdf
- Data removal effectiveness, https://www.cnbc.com/select/data-removal-services-worth-it/ and https://privacyinsightsolutions.com/blog/do-data-broker-removal-services-actually-work
- WMO early warnings 2025, https://wmo.int/news/media-centre/early-warning-systems-reach-new-heights-critical-gaps-jeopardize-global-progress
- OECD GlobalRecalls, https://oecd.org/en/publications/oecd-globalrecalls-portal_d8b0d605-en.html
- Poynter on ClaimReview, https://www.poynter.org/ifcn/2025/google-claimreview-fact-checks-snippets-removed/
- USENIX SOUPS 2022 group-chat misinformation, https://www.usenix.org/system/files/soups2022-feng_1.pdf
- Reuters Institute WhatsApp course, https://reutersinstitute.politics.ox.ac.uk/news/whatsapp-course-taught-older-spaniards-spot-misinformation-new-research-suggests-it-worked
