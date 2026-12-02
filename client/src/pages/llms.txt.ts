import type { APIRoute } from "astro";
import { SITE } from "../site";

export const GET: APIRoute = () => new Response(`# ${SITE.name}

> ${SITE.tagline} ${SITE.description}

## Pages
- [Home](${SITE.url}/): what SecondLook does
- [How it works](${SITE.url}/how-it-works): the evidence pipeline and how verdicts are calculated
- [Developers](${SITE.url}/developers): JSON API and MCP server
- [FAQ](${SITE.url}/faq)
- [Privacy](${SITE.url}/privacy)

## Optional
- [Full text](${SITE.url}/llms-full.txt)
`, { headers: { "content-type": "text/plain; charset=utf-8" } });
