import type { CaseParams } from "./workflow.ts";

export type Env = {
  DB: D1Database;
  ASSETS: Fetcher;
  CASE_WORKFLOW: Workflow<CaseParams>;
  LIMITER: RateLimit;
  ANTHROPIC_API_KEY: string;
  MODEL: string;
  DAILY_CASE_LIMIT: string;
  SAFE_BROWSING_KEY?: string;
  URLHAUS_KEY?: string;
};
