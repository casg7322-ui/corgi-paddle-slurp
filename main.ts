// Short Legs, Long Noodle: Paddling After Lunch Over Earth
//
// make.fun entry for "Corgi Astronaut Slurping Ramen in Zero Gravity".
// The picture is a hand-authored SVG scene (scene.html) rendered once
// at build time to the committed entry.png: Mochi the corgi, bubble
// helmet on, paddling with his short legs while one very long noodle
// loops out of the floating cup, through the helmet's snack hatch,
// and straight into his mouth.
//
// Why copy-only: the grader sandbox has no browser, no network and a
// read-only repo mount, so rendering at run time would fail there even
// though it works locally. This program therefore validates the shipped
// PNG and copies its bytes to $MAKEFUN_OUTPUT_DIR/entry.png (default
// /output). It writes nowhere else and reads nothing outside its own
// directory, so two runs from any cwd are byte-identical.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const target = join(outDir, "entry.png");

// Gate: whole PNG, 1024x1024, at most 1 MiB. Check the signature and
// the IHDR dimensions before copying so a corrupt asset fails loudly
// here instead of silently at the sealed scorer.
const png = readFileSync(source);
const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (png.length > 1024 * 1024) {
  throw new Error(`entry.png is ${png.length} bytes, over the 1 MiB gate`);
}
if (!signature.every((byte, i) => png[i] === byte)) {
  throw new Error("entry.png does not start with a PNG signature");
}
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png is ${width}x${height}, gate wants 1024x1024`);
}
// A whole PNG ends with the IEND chunk; a truncated asset would pass
// the header checks above and only fail at the scorer.
if (!png.subarray(png.length - 12).includes(Buffer.from("IEND"))) {
  throw new Error("entry.png has no IEND chunk, file is truncated");
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);
console.log(`wrote ${target} (${png.length} bytes, 1024x1024)`);
