// news-image-20261204 — make.fun entry
// Validates entry.png (the 4 December 2026 world-news front page) and copies
// it byte-for-byte into the make.fun output directory.
//
// Checks performed:
//  - PNG magic bytes, 1 MiB size cap, 1024x1024 dimensions, indexed colour
//  - the chunk stream is well formed: IHDR first, IEND last, no truncation,
//    no trailing bytes after IEND
//  - every chunk's CRC-32 (chunk type + chunk data) matches the CRC stored
//    after the chunk, so any flipped byte anywhere is caught
//  - a PLTE palette chunk is present before the first IDAT chunk — indexed
//    colour images are meaningless without a palette — and its size is a
//    whole number of 3-byte RGB entries, at most 256
// Node 22, standard library only — no dependencies.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576; // 1 MiB
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;
const INDEXED_COLOUR_TYPE = 3;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// CRC-32 (IEEE 802.3 polynomial 0xEDB88320), the checksum PNG stores after
// every chunk. Table built once at startup.
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (const byte of buf) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function hex32(value) {
  return `0x${value.toString(16).padStart(8, "0")}`;
}

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Walks the whole chunk stream from `data` (after the 8-byte PNG magic),
// verifying each chunk's CRC-32 and the palette rules. Returns the list of
// chunk types in order.
function walkChunks(data) {
  const types = [];
  let offset = 8;
  let sawPlte = false;
  let sawIdat = false;

  while (true) {
    if (offset + 12 > data.length) {
      fail("entry.png is truncated: chunk header runs past the end of the file");
    }
    const length = data.readUInt32BE(offset);
    const type = data.toString("ascii", offset + 4, offset + 8);
    if (offset + 12 + length > data.length) {
      fail(`entry.png is truncated inside the ${type} chunk`);
    }
    const storedCrc = data.readUInt32BE(offset + 8 + length);
    const computedCrc = crc32(data.subarray(offset + 4, offset + 8 + length));
    if (storedCrc !== computedCrc) {
      fail(
        `${type} chunk CRC mismatch: stored ${hex32(storedCrc)}, ` +
          `computed ${hex32(computedCrc)} — entry.png is corrupted`
      );
    }
    if (type === "PLTE") {
      if (length === 0 || length % 3 !== 0 || length / 3 > 256) {
        fail(`PLTE chunk holds ${length} bytes, not 1-256 whole RGB entries`);
      }
      sawPlte = true;
    }
    if (type === "IDAT") {
      if (!sawPlte) {
        fail("entry.png has an IDAT chunk before any PLTE palette chunk");
      }
      sawIdat = true;
    }
    types.push(type);
    offset += 12 + length;
    if (type === "IEND") break;
  }

  if (types[0] !== "IHDR") {
    fail(`first chunk is ${types[0]}, expected IHDR`);
  }
  if (types[types.length - 1] !== "IEND") {
    fail(`last chunk is ${types[types.length - 1]}, expected IEND`);
  }
  if (offset !== data.length) {
    fail(`${data.length - offset} trailing byte(s) after the IEND chunk`);
  }
  if (!sawPlte) {
    fail("entry.png has no PLTE palette chunk (indexed colour needs one)");
  }
  if (!sawIdat) {
    fail("entry.png contains no IDAT chunk");
  }
  return types;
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

const width = data.readUInt32BE(16);
const height = data.readUInt32BE(20);
const colourType = data[25];
if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
  fail(`entry.png is ${width}x${height}, expected ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`);
}
if (colourType !== INDEXED_COLOUR_TYPE) {
  fail(`entry.png colour type is ${colourType}, expected ${INDEXED_COLOUR_TYPE} (indexed colour)`);
}

const chunkTypes = walkChunks(data);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });
const outputPath = resolve(join(outputDir, "entry.png"));
writeFileSync(outputPath, data);

const copied = readFileSync(outputPath);
if (!copied.equals(data)) {
  fail("copied entry.png differs from the source — output not written correctly");
}

console.log(
  `ok: entry.png (${data.length} bytes, ${width}x${height}, indexed colour, ` +
    `${chunkTypes.length} chunks incl. PLTE, all CRCs valid) -> ${outputPath}`
);
