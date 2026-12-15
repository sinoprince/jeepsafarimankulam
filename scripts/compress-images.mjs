import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(path.resolve("package.json"));
const sharp = require("sharp");
sharp.cache(false);

const dir = path.resolve("public/images");
const files = await fs.readdir(dir);
const MAX_WIDTH = 1800;
const QUALITY = 80;
let saved = 0;

for (const file of files) {
  if (!/\.(jpe?g|png)$/i.test(file)) continue;
  const full = path.join(dir, file);
  const temp = path.join(dir, `.${file}.tmp-${process.pid}.jpg`);
  const backup = path.join(dir, `.${file}.bak`);

  const before = (await fs.stat(full)).size;
  const image = sharp(full).rotate();
  const meta = await image.metadata();
  let pipeline = image;
  if ((meta.width || 0) > MAX_WIDTH) {
    pipeline = pipeline.resize({ width: MAX_WIDTH, withoutEnlargement: true });
  }
  const out = await pipeline
    .jpeg({ quality: QUALITY, mozjpeg: true, progressive: true })
    .toBuffer();

  if (out.length >= before) {
    console.log(`${file}: ${Math.round(before / 1024)} KB — already optimal, skipped`);
    continue;
  }

  try {
    await fs.writeFile(temp, out);
    await fs.rename(full, backup);
    await fs.rename(temp, full);
    await fs.rm(backup, { force: true });
    saved += before - out.length;
    console.log(
      `${file}: ${Math.round(before / 1024)} KB → ${Math.round(out.length / 1024)} KB`
    );
  } catch (error) {
    await fs.rm(temp, { force: true }).catch(() => {});
    try {
      await fs.access(full);
    } catch {
      await fs.rename(backup, full).catch(() => {});
    }
    console.error(`${file}: failed — ${error.message}`);
  }
}

console.log(`\nSaved ${(saved / 1024 / 1024).toFixed(1)} MB in total.`);
