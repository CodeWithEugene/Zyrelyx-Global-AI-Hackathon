import type { APIRoute } from "astro";
import { LLMS_FULL } from "../content";

export const GET: APIRoute = () => new Response(LLMS_FULL, { headers: { "content-type": "text/plain; charset=utf-8" } });
