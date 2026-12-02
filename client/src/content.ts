// Plain-text facts about SecondLook, shared by llms.txt, llms-full.txt and the "Ask SecondLook" guide.
import { FAQ, SITE } from "./site";

const strip = (s: string) => s.replace(/<a href="([^"]+)">([^<]+)<\/a>/g, "$2 ($1)").replace(/<[^>]+>/g, "");

export const HOW_IT_WORKS = `How SecondLook works
1. Forward it. Paste a message, add a screenshot, photo or PDF, or share it into the installed app from the phone's share menu.
2. Read safely. A reader model with no tools turns the material into a typed record: who claims to be asking, how much, where to pay, by when, links, phone numbers and bill line items. Text hidden in the message cannot make it do anything else.
3. Gather evidence in parallel. Link checks (redirects followed without opening pages, domain registration date via RDAP, and Google Safe Browsing and abuse.ch URLhaus when configured). Official match (the link domain and payment numbers compared with the organisation's published ones in a country pack, and lookalike domains flagged). Bill maths (meter readings times the rate, line items against the total, duplicate charges). Scam patterns (requests for codes, PINs, gift cards or crypto, urgency and threats, "new number" family messages, parcel fees, unexpected refunds, and text that tries to instruct an AI).
4. A sceptic argues the other side, with a small, bounded effect.
5. The verdict is calculated from the evidence weights, not written by the AI. Scam at a net weight of 3 or more. Genuine at -2 or less, or genuine but incorrect if the maths fails. Otherwise "not sure", with steps to check independently.
6. Explain. In the user's language, short sentences, every sentence citing evidence ids. A checker rejects any sentence that cites evidence that does not exist and falls back to a template.
7. Draft next steps. Code picks the action types and official targets from the country pack. The AI only writes the words. Links or numbers the AI adds are removed. Every draft waits for approval, and approving only unlocks copy and share.
8. Follow up. Disputes stay open in a durable workflow that wakes when the user pastes a reply, or after 14 days, and drafts an escalation if needed.
Country packs: Kenya, India, Brazil, Nigeria, United Kingdom, United States, Philippines, Indonesia.
Model: claude-haiku-5-5 at low effort. A full check costs well under one US cent.`;

export const LLMS_FULL = `# ${SITE.name}

> ${SITE.tagline} ${SITE.description}

Site: ${SITE.url}
App: ${SITE.url}/app
MCP server: ${SITE.url}/mcp (tool: check_demand)
Source: ${SITE.github}

${HOW_IT_WORKS}

## FAQ
${FAQ.map((f) => `Q: ${f.q}\nA: ${strip(f.a)}`).join("\n\n")}

## Disclaimer
${SITE.disclaimer}
`;
