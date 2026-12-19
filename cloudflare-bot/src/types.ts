import type { BotContainer } from "./container";

export interface Env {
  BOT_CONTAINER: DurableObjectNamespace<BotContainer>;
  BOT_API_URL: string;
  BOT_API_KEY: string;
  ENABLE_INSTAGRAM?: string;
}
