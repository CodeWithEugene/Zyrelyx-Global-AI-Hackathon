// Single source of truth for site-wide facts. Feeds pages, JSON-LD and llms.txt (which the server's guide reads).
export const SITE = {
  name: "SecondLook",
  url: "https://secondlook.codewitheugene.top",
  appUrl: "/app",
  tagline: "Before you pay, take a second look.",
  description:
    "Forward any message, letter or bill that asks for money. SecondLook checks if it is real and correct with evidence, explains it in your language, and drafts your next step for your approval.",
  email: "eugenegabriel.ke@gmail.com",
  github: "https://github.com/CodeWithEugene/Zyrelyx-Global-AI-Hackathon",
  builder: "Eugene Mutembei",
  city: "Nairobi, Kenya",
  disclaimer:
    "SecondLook is a prototype built for the Zyrelyx Global AI Hackathon. It gives information and drafts, not legal or financial advice. It never moves money and never sends anything for you. Always check with the organisation through its official website before you pay.",
} as const;

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/developers", label: "Developers" },
  { href: "/faq", label: "FAQ" },
] as const;

export const FOOTER = [
  { title: "Product", links: [["Open the app", "/app"], ["How it works", "/how-it-works"], ["Install on your phone", "/app#install"], ["FAQ", "/faq"]] },
  { title: "Build", links: [["Developers", "/developers"], ["API reference", "/developers#api"], ["MCP server", "/developers#mcp"], ["llms.txt", "/llms.txt"]] },
  { title: "Trust", links: [["Privacy", "/privacy"], ["Terms", "/terms"], ["How verdicts work", "/how-it-works#verdict"], ["Source code", "https://github.com/CodeWithEugene/Zyrelyx-Global-AI-Hackathon"]] },
] as const;

export const FAQ = [
  { q: "What is SecondLook?", a: "SecondLook is a free tool that checks any message, letter or bill that asks you for money. It tells you whether it is a scam, real but wrong, or genuine, shows the evidence behind that answer, explains it in your language and drafts your next step, such as a fraud report, a family warning or a dispute letter. Nothing is sent without your approval." },
  { q: "How does it decide if something is a scam?", a: "It reads the message, then runs checks that do not depend on AI: when the website in the link was registered, whether the link or payment details match the organisation's official ones, whether a bill's numbers add up, and known scam patterns like requests for codes or gift cards. A sceptic step argues the other side. The verdict is calculated from that evidence, so a scammer cannot talk it into saying \"safe\". <a href=\"/how-it-works\">How it works</a>." },
  { q: "Does SecondLook send messages or pay anything for me?", a: "No. It never moves money and never sends anything. When you approve a draft, SecondLook unlocks copy and share so you can send it yourself, from your own phone or email." },
  { q: "Which countries and languages does it work in?", a: "The checks on links, patterns and bill arithmetic work everywhere. Official payment details and reporting channels are built in for Kenya, India, Brazil, Nigeria, the United Kingdom, the United States, the Philippines and Indonesia, and more can be added as data. Explanations come in your language." },
  { q: "Do you store my messages?", a: "Card numbers and codes are masked before anything is stored or sent to the AI model. A case keeps the masked text, the evidence and the drafts so you can come back to it. There are no accounts and no tracking. <a href=\"/privacy\">Privacy</a>." },
  { q: "I already paid a scammer. What should I do?", a: "Call your bank or mobile money provider straight away and ask them to stop or reverse the payment. Then report it through your country's official fraud channel. SecondLook shows the right channel for your country and drafts the report for you. Never pay a \"recovery\" service that promises to get your money back." },
  { q: "Is it free?", a: "Yes. SecondLook is a free prototype. It uses a small, efficient AI model, so each check costs a fraction of a cent to run." },
];

export const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}/brand/secondlook-mark.svg`,
  description: SITE.description,
  founder: { "@type": "Person", name: SITE.builder },
  sameAs: [SITE.github],
};
