# Problem discovery, 15 candidate problems

Researched 2 December 2026 with about 25 web searches and page fetches. Most figures come from news reports and search summaries, not from opening every primary PDF. Labels used below.

- **[unverified]** means only one weak source or none could be confirmed
- **[conflict]** means sources disagree
- **[vendor]** means the figure comes from a company selling a product
- **[gap]** means no data was found

Originality is H, M or L, where H means few or no agentic tools exist. Demo risk is how much the live demo depends on things we do not control.

Ideas already taken by other entrants and therefore excluded are generic chatbots, RAG over PDFs, invoice processing, vendor security questionnaires, Indonesian shop agents and on-chain agent spend caps.

---

## 1. SHA claims completeness and pre-submission agent (hospital side)

- **Who suffers.** Claims and records officers at Level 2 to 4 public and faith-based facilities, and patients pushed into paying cash.
- **Evidence.**
  - Up to 30 June 2026 county facilities submitted Sh40.91bn in claims and SHA paid Sh27.91bn. About 20% by value, more than Sh8bn, was rejected, returned for correction or waiting on documents.
  - SHA says incomplete documentation, missing forms and coding errors are the "single biggest reason" for rejection (The Star, July 2026).
  - Senators cited Sh16.03bn rejected and Sh31bn under review (The Star, May 2026).
  - RUPHA suspended SHA services in September 2025, and private hospitals threatened suspension over Sh10bn in pending bills.
  - Hospitals report claims flipping from "under review" to "rejected" with no reason, and a parliamentary committee reportedly found SHA's own AI wrongly flagged real claims as fraud.
- **Existing tools.** SHA's HIMS portal only accepts submissions. Smart Applications launched AI pre-submission validation in May 2026 but it targets insurers, with no SHA link found. Finsprint does plumbing.
- **Why agents.** Each claim needs separate checks against benefit package and tariff rules, pre-authorisation, required documents, ICD coding and diagnosis to procedure consistency, then a verifier that accepts or rejects proposed fixes. That is naturally multi-step and tool driven.
- **Demo data.** The SHA benefit package and gazetted tariffs are public. Claims would be synthetic because SHA has no public API. ICD-10 and ICD-11 are open through the WHO ICD API.
- **Demo risk.** Medium, since everything is synthetic and the rejection reasons must look real.
- **Originality.** M to H. Very topical in Kenya and the provider side is underserved.

## 2. DHIS2 data-quality triage and facility follow-up agent

- **Who suffers.** County and sub-county health records officers and M&E staff who clean KHIS (Kenya's DHIS2) data before reviews.
- **Evidence.**
  - In Gombe, Nigeria, facility data were incomplete at least 40% of the time, with 10 to 60% of register events under-reported.
  - In Senegal 92.7% of public facilities reported into DHIS2 against 15.3% of private ones.
  - In Kenya malaria indicator completeness improved after DHIS2 but private facilities still lag (PMC5561621).
  - Data still moves from paper registers and tally sheets into monthly entry.
- **Existing tools.** WHO DQ Review app, CDC Magic Glasses 2, UNICEF AHEAD anomaly detection, IFRC AI Insights and BAO Convo, an FHI 360 agent pilot (Feb to Apr 2026) and a DHIS2 MCP server. They detect or answer questions, but none closes the loop.
- **Why agents.** Detect outliers and missing reports, check related elements against each other (ANC1 against ANC4, doses against stock), rule out real outbreaks from history, draft an evidence-backed facility query, log the resolution, and have a verifier re-check before writing back through the API.
- **Demo data.** play.dhis2.org demo (Sierra Leone database, credentials change and it may reset nightly **[verify]**), demos.dhis2.org/hmis, and a downloadable Sierra Leone database to self-host.
- **Demo risk.** Low if self-hosted.
- **Originality.** M, because pilots and an MCP server exist. It must win on the verify, query and resolve loop.

## 3. Essential-medicine stockout prediction and redistribution agent

- **Who suffers.** County pharmacists, facility in-charges and patients.
- **Evidence.**
  - Essential-medicine availability at facilities is 40.3%.
  - KEMSA's order fill rate for FY2024/25 was 41% according to the Auditor-General or 55% elsewhere **[conflict]**, against a 90% benchmark.
  - Primary facilities wait an average of 24 days for deliveries, and Level 3 and 4 hospital supply is about 51% (MoH).
  - Carbetocin (for post-partum haemorrhage) has been out of stock since late 2025, and Sh1bn of drugs expired in KEMSA stores.
  - KEMSA now claims above 90% fill rate (Aug 2026, self-reported **[unverified]**).
- **Existing tools.** KEMSA LMIS, DHIS2 logistics apps and OpenLMIS are forecasting dashboards. None proposes and verifies transfers between facilities.
- **Why agents.** Read stock and consumption, forecast days to stockout, find surplus and near-expiry stock nearby, draft redistribution or emergency orders, and have a constraint checker verify distance, cold chain and budget.
- **Demo data.** DHIS2 eLMIS sandbox (lmis.im.dhis2.org/sandbox), the Kenya Essential Medicines List and synthetic consumption.
- **Demo risk.** Low to medium.
- **Originality.** H for the redistribution angle.

## 4. Event-based outbreak surveillance signal triage (East Africa)

- **Who suffers.** County disease surveillance coordinators and the MoH and Africa CDC epidemic intelligence teams.
- **Evidence.** The main bottleneck is separating real outbreak signals from news that just mentions a disease, and manual review slows it (PMC7647217). WHO WPRO staff manually select, deduplicate and assess signals pre-filtered by EIOS. Korea's KDCA used EIOS to detect eight events about 20 days before WHO's own site. No Africa workload numbers were found **[gap]**.
- **Existing tools.** WHO EIOS (restricted), HealthMap, ProMED, BEACON (Boston University, 2025 **[unverified]**).
- **Why agents.** Ingest news in English, Swahili and French, extract facts, deduplicate, cross-check against WHO Disease Outbreak News, Africa CDC bulletins and DHIS2 IDSR counts, score risk and draft an IHR-style signal log for a human.
- **Demo data.** GDELT, WHO DON RSS, ProMED and Africa CDC weekly reports. A past event such as the 2025 Kenya mpox spread can be replayed.
- **Demo risk.** Low with scripted replays.
- **Originality.** M. Known approach, but no open agentic version for East Africa.

## 5. eTIMS expense-validation readiness agent (with M-Pesa reconciliation)

- **Who suffers.** Kenyan SMEs and their accountants ahead of the 2026 and 2027 filing seasons.
- **Evidence.**
  - From 1 January 2026 KRA validates 2025 returns against eTIMS data, taking the higher of declared or eTIMS income and the lower of declared or eTIMS expenses. That means automatic upward adjustments, penalties and Tax Compliance Certificate trouble (KPMG, EY, RSM).
  - Expenses lose deductibility if the supplier did not capture the buyer's PIN **[single source]**.
  - The one-time allowance for non-eTIMS expenses ends with the 2025 filing season (Khusoko).
  - More than 500,000 taxpayers onboarded but compliance is uneven, and manufacturers report low awareness (The Star, Feb 2026).
  - Manual M-Pesa reconciliation reportedly takes 2 to 3 hours a day at 50 payments a day, with 3 to 6% of lines failing to match **[vendor]**.
- **Existing tools.** ERP connectors (Odoo l10n_ke_edi_oscu, navariltd ERPNext app) and Auni by Fastagger (M-Pesa statements to dashboards, 3,500 sign-ups). The M-Pesa-only space is crowded. Nobody does the three-way match of ledger, eTIMS purchases and M-Pesa or bank outflows and then chases suppliers.
- **Why agents.** Match each expense three ways, classify mismatches (missing PIN, invoice never issued, timing), draft supplier requests, estimate tax exposure, and have a verifier recompute the deductible total.
- **Demo data.** KRA eTIMS sandbox (needs a company PIN and an approved service request), Daraja sandbox (shortcodes vary between guides **[verify]**) and synthetic M-Pesa CSVs.
- **Demo risk.** Medium to high because sandbox approval may take longer than a week. The eTIMS responses can be mocked from the published VSCU and OSCU spec.
- **Originality.** M for the three-way matcher, L for M-Pesa reconciliation alone.

## 6. SACCO check-off remittance reconciliation agent

- **Who suffers.** SACCO members, mostly county and public employees, and SACCO finance teams.
- **Evidence.** In 2025 Ksh3.92bn of deductions went unremitted, affecting 104,331 members, up from Ksh3.49bn in 2024, with counties owing Ksh1.884bn (SASRA). SASRA threatens auditors with lifetime bans for late reports, and 12,000 to 25,000 SACCOs face deregistration over missing returns **[conflict]**.
- **Existing tools.** Core banking systems record what arrives but nothing reconciles payroll deductions against remittances or escalates to the employer.
- **Why agents.** Match employer deduction files to receipts per member, find shortfalls and patterns, compute arrears and penalties, and draft demand letters and SASRA disclosures with a verification pass on amounts.
- **Demo data.** Fully synthetic payroll and remittance files, calibrated on public SASRA reports.
- **Demo risk.** Low.
- **Originality.** H, but a niche market with modest wow factor.

## 7. Kenya Data Protection Act compliance agent for MSMEs and health facilities

- **Who suffers.** SMEs, clinics, schools and fintechs processing personal data.
- **Evidence.** The ODPC has received 9,061 complaints and issued 357 determinations, 134 enforcement notices, 20 penalty notices and 184 compensation orders (Jan 2026). Fines go up to Sh5m or a share of turnover. The ODPC issued an MSME guidance note (Nov 2025), a controller checklist (Jul 2025) and a registration renewal deadline of 11 Sep 2026. Determinations are public PDFs, which gives a precedent corpus. A government source says "over 2,000" complaints **[conflict]**.
- **Existing tools.** Law-firm audits and generic GDPR tools (OneTrust, Termly). Nothing Kenya-specific or grounded in ODPC precedent.
- **Why agents.** Crawl a live site or app (forms, cookies, trackers, privacy notice), map data flows, test each obligation (registration threshold, lawful basis, DPIA trigger, cross-border transfer), cite matching ODPC determinations and produce a remediation pack, with a verifier checking every citation against source text. That is planning and acting, not RAG over PDFs.
- **Demo data.** Public websites (read-only crawl), ODPC guidance and determinations, the Act and regulations on Kenya Law.
- **Demo risk.** Low.
- **Originality.** M to H, as long as it does not drift into answering questionnaires.

## 8. Public procurement red-flag investigator

- **Who suffers.** Auditors, journalists, civil society and honest bidders.
- **Evidence.** Makueni's published processes nearly tripled from 160 to 461 with a corruption risk dashboard. Middleman firms keep winning tenders they cannot deliver (TI-Kenya via OCCRP). A new e-GP system launched in April 2025, with a historical API promised for October 2026 **[status unknown]**.
- **Existing tools.** OCP red-flag methodology and Cardinal library **[unverified]**, OpenTender. They compute flags but do not investigate.
- **Why agents.** Compute red flags (single bidder, short window, split contracts, newly registered winners), gather evidence from the gazette, company records and prior awards, and write a dossier with a verifier separating fact from inference.
- **Demo data.** tenders.go.ke OCDS feed (awards and contracts arrays empty as of January 2026) and ke.opentender.eu downloads.
- **Demo risk.** Medium to high. Thin award data and defamation risk if real companies are named.
- **Originality.** M.

## 9. County budget implementation analyst (Controller of Budget reports)

- **Who suffers.** County assembly budget committees, civil society budget trackers (TISA, IBP Kenya) and journalists.
- **Evidence.** Counties absorbed only 2% of development budget in Q1 FY2025/26 and 54% for the year, with 42 counties below 75%. Pending bills were Sh172.5bn in June 2026, half of them Nairobi's. The Controller of Budget's own series disagree (June 2025 is Sh176.9bn in one report and Sh183.03bn in another), and pending bills do not match payables in county statements.
- **Existing tools.** Manual PDF reading and the Open County Budgets portal.
- **Why agents.** Extract tables from quarterly PDFs, normalise across quarters, reconcile totals, cross-check county budget documents and draft oversight questions, with a verifier recomputing every figure.
- **Demo data.** Public Controller of Budget PDFs.
- **Demo risk.** Low to medium because PDF table extraction is fragile.
- **Originality.** M to H.

## 10. Public-participation memoranda synthesis for legislatures

- **Who suffers.** Committee clerks in Parliament and county assemblies, and citizens who feel ignored.
- **Evidence.** Finance Bill memoranda grew from 56 in 2021 to 1,080 in 2023 and were far higher in 2024. One opinion piece claims more than 100,000 across 2024 to 2026 **[unverified]**. A Citizen Digital investigation says most opposing views were ignored or rejected.
- **Existing tools.** Manual tallies and generic survey analytics.
- **Why agents.** Map each submission to the clause it addresses, cluster positions, detect coordinated campaigns, extract evidence-backed proposals and draft a traceable committee matrix, with a verifier making sure every summary cites a source memo.
- **Demo data.** Bill text from Kenya Law through the Laws.Africa API, plus synthetic memoranda.
- **Demo risk.** Low.
- **Originality.** H, but politically sensitive, so frame it as clause-level traceability rather than opinion scoring.

## 11. NGO donor indicator reporting assembler

- **Who suffers.** M&E officers at local NGOs, short-staffed after US aid cuts (Sh32.5bn of Kenyan awards ended, about 41,500 US-funded health workers affected).
- **Evidence (weak).** A Canadian survey found only 8% of charities manage reporting easily. A 2017 IASC study found big gains from harmonised templates. No Kenya time data was found **[gap]**.
- **Why agents.** Pull indicators from DHIS2 or KoboToolbox, map them to each donor's definitions, flag mismatches and assemble the report with traceability.
- **Demo data.** KoboToolbox demo forms and the DHIS2 play server.
- **Demo risk.** Low.
- **Originality.** M, with the weakest evidence of all fifteen.

## 12. Research reproducibility agent (re-runs replication packages)

- **Who suffers.** Researchers, journal data editors and replication reviewers.
- **Evidence.** 74% of 9,078 R files from 2,109 Harvard Dataverse replication packages crashed on first run in a clean environment, and 56% still crashed after automated cleaning (Trisovic et al., Scientific Data 2022). Benchmarks such as CORE-Bench exist **[unverified]**, which gives a ready evaluation.
- **Existing tools.** Code Ocean, Binder, the `rang` package and manual work by data editors.
- **Why agents.** Long, tool-heavy and objectively checkable. Fetch the package from the Dataverse API, infer dependencies, build a container, run, diagnose, patch paths and versions, and compare outputs to the paper's tables.
- **Demo data.** Public Harvard Dataverse API, with a before and after pass rate on 20 packages.
- **Demo risk.** Medium because containers are slow. Pre-cache images.
- **Originality.** M to H.
- **Avoid the neighbour.** Systematic-review screening is crowded (Rayyan, Elicit, Covidence, DistillerSR).

## 13. Developer tooling (flaky tests and breaking upgrades)

- **Evidence.** At least 2.5% of developer time goes on flaky tests (ICST 2024). Teams reporting flakiness rose from 10% in 2022 to 26% in 2025 **[secondary]**. 11.58% of dependency updates break clients, nearly half from non-major releases **[vendor for some figures]**.
- **Existing tools.** Trunk, BuildPulse, Datadog, Renovate, Dependabot, Moderne, Grit, Copilot agents.
- **Originality.** L. Saturated and judges have seen it.

## 14. CBC assessment evidence to term report agent (teachers)

- **Who suffers.** Kenyan teachers under the Competency-Based Curriculum.
- **Evidence.** Teachers spend a "disproportionately large" time compiling term reports from paper (GPE), with studies on tedious reporting and low assessment confidence, but no hour counts **[gap]**.
- **Why agents.** Turn photos of observation notes and rubrics into competency ratings mapped to KICD strands and generate reports with teacher approval.
- **Demo data.** Synthetic or handwritten samples and public KICD curriculum designs.
- **Demo risk.** Medium (handwriting OCR).
- **Originality.** M, and children's data raises data protection issues.

## 15. Smallholder crop-loss claim verification (picture-based insurance)

- **Who suffers.** Smallholder farmers and insurers under KAIP (1.6m farmers covered).
- **Evidence.** Basis risk erodes trust in index insurance, and indemnity cover raised take-up in an IFPRI trial (Dec 2025). Picture-based insurance raised trust and uptake especially among women and in arid areas (ACRE). One community project made more than 4,000 payouts (IDRC). Counterfeit inputs are widespread, and KEPHIS warns of up to 50% harvest loss from fake seed.
- **Why agents.** Take a geotagged photo claim, classify damage, pull Sentinel-2 NDVI and CHIRPS rainfall for the plot and period, compare neighbouring plots, propose a payout with evidence, and run a fraud check on photo metadata and location. A Daraja B2C sandbox payout could close the loop.
- **Demo data.** Sentinel Hub or Microsoft Planetary Computer, CHIRPS, PlantVillage images, Daraja sandbox.
- **Demo risk.** Medium (satellite APIs, cloud cover). Pre-fetch tiles.
- **Originality.** H.

---

## Researcher's shortlist against the rubric

| Rank | Problem | Depth 35% | Originality 25% | Utility 25% | Demo 15% | Reason |
|---|---|---|---|---|---|---|
| 1 | SHA claims agent (1) | High | M to H | Very high, billions of shillings, in the news daily | High if synthetic data is credible | Strongest Kenyan pain with numbers, rules plus documents plus verifier |
| 2 | DHIS2 data quality (2) or stockout redistribution (3) | High | M or H | High, and DHIS2 runs in more than 80 countries | Very high, real live API | Only option with a real, free, global sandbox. Option 3 is less crowded. |
| 3 | Reproducibility agent (12) | Very high | M to H | Medium to high | High, measurable pass rate | Objective verification, global audience |
| 4 | Crop claim verification (15) | High | H | High | Medium | Most original, more integration risk |

Combining 1 and 2 is too broad for one person in a week. Pick one. The final scoring and decision is in [../3.problem](../3.problem).

## Not checked

Most primary PDFs (KRA notice, SASRA and Controller of Budget reports, ODPC MSME note) were not opened, so their numbers come from news. No sandbox was tested live. The DHIS2 play login and eTIMS sandbox approval time are the biggest demo risks and must be confirmed on day one.

## Sources

**SHA**
- https://www.the-star.co.ke/news/2026-07-04-sha-rejects-one-in-five-claims-from-hospitals
- https://www.the-star.co.ke/news/2026-05-15-sha-under-fire-over-delayed-payments-system-failures
- https://www.capitalfm.co.ke/business/2025/10/duale-blames-sha-claim-delays-on-incomplete-hospital-documents/
- https://www.the-star.co.ke/news/2025-09-22-rupha-suspends-use-of-sha-terms-it-unreliable-and-unsustainable
- https://www.standardmedia.co.ke/health/health-science/article/2001530084/private-hospitals-suspend-sha-services-over-sh10bn-pending-bills
- https://hapakenya.com/2026/03/09/how-clerical-errors-being-mislabelled-by-sha-as-fraud-are-undermining-healthcare-in-kenya/
- https://allafrica.com/stories/202605080390.html
- https://www.the-star.co.ke/news/2026-02-27-duale-ai-blocked-sh127bn-fake-claims-at-sha

**DHIS2**
- https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5561621/
- https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8722300/
- https://pubmed.ncbi.nlm.nih.gov/30682130/
- https://dhis2.org/ai/
- https://community.dhis2.org/t/embedding-ai-agents-in-dhis2-a-multicountry-pilot/72345
- https://community.dhis2.org/t/dac2026-summary-wiki-ai-ai-machine-learning-innovation/75797
- https://dhis2.org/demo/
- https://docs.dhis2.org/en/use/user-guides/dhis-core-version-241/additional-information/demo-server-live-package-and-database-design.html

**Medicines**
- https://www.businessdailyafrica.com/bd/corporate/health/kenya-s-medical-supply-chain-in-chaos-as-delivery-time-up-43-percent-5294292
- https://nation.africa/kenya/health/hospitals-hit-by-drug-shortages-as-sh8b-debt-hangs-over-kemsa-5549076
- https://eastleighvoice.co.ke/health%20supply%20chain%20kenya-kenya%20drug%20delivery%20time-kenya%20public%20hospitals/253826/kenya-faces-deepening-drug-shortages-as-delivery-times-hit-24-days
- https://allafrica.com/stories/202608200143.html
- https://www.businessdailyafrica.com/bd/corporate/health/essential-drugs-worth-sh1bn-expire-at-kemsa-stores-5471882

**Surveillance**
- https://pmc.ncbi.nlm.nih.gov/articles/PMC7647217
- https://pmc.ncbi.nlm.nih.gov/articles/PMC9664335
- https://ojs.wpro.who.int/ojs/index.php/wpsar/article/view/1151/1234
- https://wwwnc.cdc.gov/eid/article/27/3/pdfs/20-0141.pdf

**eTIMS and M-Pesa**
- https://kpmg.com/ke/en/insights/2026/01/eTIMS-and-the-shift-to-data-driven-income-and-expense-validation.html
- https://taxnews.ey.com/news/2025-2471-kenya-revenue-authority-to-validate-income-and-expenses-in-income-tax-returns
- https://www.pwc.com/ke/en/assets/pdf/tax-alert-shaping-tax-compliance.pdf
- https://khusoko.com/2026/06/08/kra-etims-expenses-2025-income-tax-returns-deadline/
- https://www.the-star.co.ke/business/2026-02-27-manufacturers-decry-low-awareness-mounting-e-tims-challenges
- https://www.kra.go.ke/images/publications/OSCU_VSCU_Step-by-Step_Guide-on-how-to-sign-up.pdf
- https://www.kra.go.ke/images/publications/VSCU_Specification_Document_v2.0.pdf
- https://github.com/navariltd/kenya-compliance
- https://tallysolutions.com/ssa/business-guides/common-payment-reconciliation-problems-kenya/
- https://kolonell.com/en/blog/mpesa-statement-reconciliation-errors-fix-2026
- https://hapakenya.com/2026/02/18/how-microsoft-powered-app-auni-is-helping-kenyan-smes-track-sales/
- https://dev.to/msnmongare/m-pesa-daraja-api-c2b-integration-guide-djn

**SACCOs**
- https://kenyans.co.ke/news/127404-104331-sacco-members-affected-ksh392-billion-unremitted-deductions-report
- https://www.standardmedia.co.ke/business/amp/national/article/2001548061/12000-saccos-face-axe-over-missing-returns
- https://www.capitalfm.co.ke/business/2026/03/saccos-face-pressure-from-rising-transactions-stricter-rules/

**Data protection**
- https://allafrica.com/stories/202601260168.html
- https://globalprivacyassembly.org/wp-content/uploads/2025/07/Global-Awards-Entry-Form-2025-Office-of-the-Data-Protection-Commissioner-Kenya-Dispute-Resolution-and-Enforcement.pdf
- https://www.odpc.go.ke/wp-content/uploads/2025/11/ODPC-%E2%80%93-Guidance-Note-on-Processing-by-MSMEs.pdf
- https://cms.law/en/ken/news-information/odpc-gives-data-controllers-and-processors-14-days-to-renew-expired-registration-certificates
- https://www.kenyanews.go.ke/?p=97881

**Procurement**
- https://data.open-contracting.org/en/publication/147
- https://ke.opentender.eu/download
- https://www.opengovpartnership.org/members/kenya/commitments/ke0036
- https://gijn.org/stories/investigating-corruption-procurement-data-africa/
- https://www.occrp.org/en/blog/14986-the-cost-of-kenya-s-budgeted-corruption
- https://www.open-contracting.org/2021/01/12/makueni-the-small-county-leading-action-on-open-procurement-in-kenya/

**Budgets**
- https://standardmedia.co.ke/business/amp/national/article/2001536606/shocking-low-absorption-as-counties-use-only-2-pc-of-funds-in-first-quarter
- https://standardmedia.co.ke/sports/amp/national/2001558836/cob-42-counties-record-development-absorption-rates-below-75pc
- https://standardmedia.co.ke/business/amp/politics/article/2001529726/counties-owe-suppliers-sh176-billion-in-pending-bills-report-reveals
- https://www.the-star.co.ke/news/infographics/2025-12-10-pending-bills-vs-development-absorption

**Public participation**
- https://the-star.co.ke/opinion/2026-06-11-why-public-participation-matters-more-than-ever
- https://citizen.digital/news/finance-bill-2023-did-public-participation-matter-n321679
- https://laws.africa/api

**NGO reporting**
- https://carleton.ca/cicp-pcpob/2025/the-burden-of-reporting/
- https://interagencystandingcommittee.org/sites/default/files/migrated/2017-05/gaston_2017_harmonizing_donor_reporting.pdf
- https://www.businessdailyafrica.com/bd/news/sh33bn-kenya-contracts-grants-axed-in-usaid-purge-4930996
- https://phr.org/wp-content/uploads/2025/07/PHR-Research-Brief-Aid-Cuts-Kenya-2025.pdf

**Research**
- https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8861064/
- https://www.frontiersin.org/journals/pharmacology/articles/10.3389/fphar.2025.1454245/full
- https://pmc.ncbi.nlm.nih.gov/articles/PMC11826052

**Developer tooling**
- https://ar5iv.labs.arxiv.org/html/2203.00483
- https://www.sonarsource.com/de/blog/developers-spend-30-of-their-time-on-code-maintenance-our-latest-survey-results-part-3/
- https://arxiv.org/pdf/2407.03880
- https://trunk.io/blog/what-we-learned-from-analyzing-20-2-million-ci-jobs-in-trunk-flaky-tests-part-1

**Education**
- https://globalpartnership.org/blog/transforming-learning-assessment-cbc-app-kenya
- https://journals.eanso.org/index.php/eajes/article/download/4454/4912/
- https://aphrc.org/wp-content/uploads/2024/10/CBC_Policy-Brief-3.pdf

**Agriculture**
- https://www.ifpri.org/blog/building-smallholder-farmers-resilience-through-index-insurance-in-kenya/
- https://poverty-action.org/sites/default/files/2026-08/ACRE%20Research%20Summary-10.pdf
- https://idrc-crdi.ca/en/research-in-action/kenyan-farmers-champion-crop-insurance-climate-resilience
- https://www.capitalfm.co.ke/news/2026/05/bayer-east-africa-warns-kenyan-farmers-against-counterfeit-seeds-amid-rising-food-security-concerns/
- https://www.standardmedia.co.ke/business/business/article/2001547918/farmers-risk-losing-half-their-harvest-agency-warns
- https://www.devex.com/news/village-startups-battling-the-fraudulent-seed-market-in-kenya-100464
