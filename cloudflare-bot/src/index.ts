import type { Env } from "./types";

export { BotContainer } from "./container";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const stub = env.BOT_CONTAINER.get(env.BOT_CONTAINER.idFromName("singleton"));
    return stub.fetch(request);
  },
} satisfies ExportedHandler<Env>;
