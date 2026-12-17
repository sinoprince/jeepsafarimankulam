import { defineCloudflareConfig } from "@opennextjs/cloudflare";

const config = defineCloudflareConfig({});

// `npm run build` runs the OpenNext build so Cloudflare Workers Builds produce
// `.open-next/` with its default build command. OpenNext's own Next.js build
// step must therefore call a different script, otherwise it would call
// `npm run build` again and recurse forever.
config.buildCommand = "npm run build:next";

export default config;
