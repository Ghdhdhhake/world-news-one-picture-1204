// news-image-20261204 — make.fun entry
// Validates entry.png (the 4 December 2026 world-news front page) and copies
// it byte-for-byte into the make.fun output directory.
// Node 22, standard library only — no dependencies.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576; // 1 MiB
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;
const INDEXED_COLOUR_TYPE = 3;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const IEND_TAIL = Buffer.from([
  0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
]);

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "entry.png");

if (!existsSync(sourcePath)) {
  fail(`entry.png not found next to main.ts (${sourcePath})`);
}

const data = readFileSync(sourcePath);

if (data.length > MAX_BYTES) {
  fail(`entry.png is ${data.length} bytes, over the ${MAX_BYTES} byte limit`);
}
if (data.length < 8 || !data.subarray(0, 8).equals(PNG_MAGIC)) {
  fail("entry.png does not start with the PNG magic bytes");
}
if (data.length < 33) {
  fail("entry.png is too short to contain an IHDR chunk");
}
if (data.toString("ascii", 12, 16) !== "IHDR") {
  fail("entry.png is missing an IHDR chunk");
}

const width = data.readUInt32BE(16);
const height = data.readUInt32BE(20);
const colourType = data[25];
if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
  fail(`entry.png is ${width}x${height}, expected ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`);
}
if (colourType !== INDEXED_COLOUR_TYPE) {
  fail(`entry.png colour type is ${colourType}, expected ${INDEXED_COLOUR_TYPE} (indexed colour)`);
}
if (!data.subarray(data.length - IEND_TAIL.length).equals(IEND_TAIL)) {
  fail("entry.png does not end with an IEND trailer");
}
if (!data.includes(Buffer.from("IDAT"))) {
  fail("entry.png contains no IDAT chunk");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });
const outputPath = resolve(join(outputDir, "entry.png"));
writeFileSync(outputPath, data);

const copied = readFileSync(outputPath);
if (!copied.equals(data)) {
  fail("copied entry.png differs from the source — output not written correctly");
}

console.log(
  `ok: entry.png (${data.length} bytes, ${width}x${height}, indexed colour) -> ${outputPath}`
);
