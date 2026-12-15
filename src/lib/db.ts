import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1Database } from "@cloudflare/workers-types";

type CloudflareEnv = {
  DB?: D1Database;
};

/**
 * Prisma is created lazily because Cloudflare bindings only exist while a
 * request is being handled. The D1 adapter has no connection pool, so one
 * client per binding is safe to reuse inside a Worker isolate.
 */
const clients = new WeakMap<object, PrismaClient>();

function createD1Client(binding: D1Database): PrismaClient {
  return new PrismaClient({ adapter: new PrismaD1(binding) });
}

function getClient(): PrismaClient {
  try {
    const { env } = getCloudflareContext();
    const binding = (env as CloudflareEnv).DB;
    if (binding) {
      let client = clients.get(binding);
      if (!client) {
        client = createD1Client(binding);
        clients.set(binding, client);
      }
      return client;
    }
  } catch {
    // `next dev` / `next build` can run without a Cloudflare context.
  }

  // Local fallback for `npm run dev` and scripts: the SQLite file in .env.
  // Production on Cloudflare always goes through the D1 branch above.
  if (process.env.NODE_ENV === "production") {
    throw new Error("Cloudflare D1 binding `DB` is not available.");
  }
  let local = clients.get(globalThis);
  if (!local) {
    local = new PrismaClient();
    clients.set(globalThis, local);
  }
  return local;
}

/**
 * Existing code imports `prisma` directly. The proxy keeps that API while
 * resolving the correct per-request Cloudflare client underneath.
 */
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property, receiver) {
    const client = getClient();
    const value = Reflect.get(client, property, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
