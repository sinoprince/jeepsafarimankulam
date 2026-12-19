import { DurableObject } from "cloudflare:workers";
import type { Env } from "./types";

const PORT = 8080;
const ALARM_MS = 60_000;

/**
 * One singleton Durable Object keeps one bot container alive. An alarm keeps
 * the DO (and therefore its container) warm; the container's own health port
 * is used to know when it is ready.
 */
export class BotContainer extends DurableObject<Env> {
  private starting?: Promise<void>;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      await this.ctx.storage.setAlarm(Date.now() + ALARM_MS);
    });
  }

  async fetch(request: Request): Promise<Response> {
    await this.ensure();
    const url = new URL(request.url);
    url.protocol = "http:";
    url.host = "container";
    const forwarded = new Request(url, request);
    forwarded.headers.delete("host");
    return this.ctx.container!.getTcpPort(PORT).fetch(forwarded);
  }

  async alarm(): Promise<void> {
    await this.ensure();
    await this.ctx.storage.setAlarm(Date.now() + ALARM_MS);
  }

  private async ensure(): Promise<void> {
    if (this.starting) return this.starting;
    this.starting = this.start().finally(() => {
      this.starting = undefined;
    });
    return this.starting;
  }

  private async start(): Promise<void> {
    const container = this.ctx.container!;
    if (!container.running) {
      container.start({
        image: container.images.base,
        instance: "standard-1", // 4 GB RAM — enough for Chromium
        enableInternet: true,
        env: {
          PORT: String(PORT),
          BOT_API_URL: this.env.BOT_API_URL,
          BOT_API_KEY: this.env.BOT_API_KEY,
          ENABLE_INSTAGRAM: this.env.ENABLE_INSTAGRAM ?? "true",
          AUTH_DIR: "/auth",
          IG_POLL_MS: "20000",
        },
      });
      void container.monitor().catch((error) => {
        console.error("[container] exited", error);
      });
    }

    await container.setInactivityTimeout(24 * 60 * 60 * 1000);
    await this.ctx.storage.setAlarm(Date.now() + ALARM_MS);

    for (let attempt = 0; attempt < 100; attempt++) {
      try {
        const res = await container.getTcpPort(PORT).fetch("http://container/", {
          signal: AbortSignal.timeout(1000),
        });
        await res.body?.cancel();
        if (res.ok) return;
      } catch {
        // Still provisioning or not listening yet.
      }
      await scheduler.wait(200);
    }
  }
}
