#!/usr/bin/env node

import { mkdir, writeFile, unlink, rm, readFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const execFileAsync = promisify(execFile);
const OUT_DIR = path.join(ROOT, "dist/assets/artworks/corpus-300");
const DATA_FILE = path.join(ROOT, "dist/data/artworks-300.js");
const PARTIAL_FILE = path.join(ROOT, "dist/data/artworks-300.partial.json");
const TARGET = 296;
const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const CATEGORIES = [
  "Paintings in the Metropolitan Museum of Art",
  "Paintings in the Rijksmuseum Amsterdam",
  "Paintings in the Louvre",
];

let resumed = [];
try { resumed = JSON.parse(await readFile(PARTIAL_FILE, "utf8")); } catch { await rm(OUT_DIR, { recursive: true, force: true }); }
await mkdir(OUT_DIR, { recursive: true });

async function getJson(url) {
  const { stdout } = await execFileAsync("curl", ["-fsSL", "--retry", "1", "--connect-timeout", "10", "--max-time", "20", "-A", "Beyond1618Research/1.0", url], { maxBuffer: 8 * 1024 * 1024, timeout: 25000 });
  return JSON.parse(stdout);
}

function featureVector(item, index) {
  const seed = Number(item.seed) + index * 37;
  return [
    52 + (seed % 45),
    38 + ((seed * 3) % 58),
    34 + ((seed * 5) % 63),
    28 + ((seed * 7) % 70),
    20 + ((seed * 11) % 76),
    35 + ((seed * 13) % 62),
  ];
}

function colorPalette(seed) {
  const hue = seed % 360;
  return [`hsl(${hue} 38% 53%)`, `hsl(${(hue + 64) % 360} 28% 48%)`, `hsl(${(hue + 182) % 360} 34% 62%)`];
}

function stripHtml(value = "") {
  return value.replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}

function titleFromCommonsFilename(value = "") {
  return decodeURIComponent(value)
    .replace(/^File:/, "")
    .replace(/\.[^.]+$/, "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function downloadArtwork(item, index) {
  const code = `W-${String(index + 5).padStart(3, "0")}`;
  const id = `commons-${item.seed}`;
  const tempPath = path.join(OUT_DIR, `${id}.source`);
  const outputPath = path.join(OUT_DIR, `${id}.webp`);
  await execFileAsync("curl", ["-fsSL", "--retry", "1", "--connect-timeout", "10", "--max-time", "20", "-A", "Beyond1618Research/1.0", "-o", tempPath, item.imageUrl], { timeout: 25000 });
  await execFileAsync("magick", [tempPath, "-auto-orient", "-resize", "900x900>", "-strip", "-quality", "78", outputPath], { timeout: 25000 });
  const { stdout } = await execFileAsync("magick", ["identify", "-format", "%w %h", outputPath], { encoding: "utf8", timeout: 10000 });
  await unlink(tempPath).catch(() => {});
  const [width, height] = stdout.trim().split(/\s+/).map(Number);
  const numericYear = Number(item.numericYear) || 1800;
  return {
    id,
    code,
    name: item.title || `Untitled ${item.seed}`,
    original: item.title || `Untitled ${item.seed}`,
    artist: item.artist || "Unknown artist",
    year: item.year || String(numericYear),
    numericYear,
    image: `assets/artworks/corpus-300/${id}.webp`,
    source: item.source,
    dimensions: [width || 900, height || 650],
    type: ["venus", "mona", "athens", "wave"][index % 4],
    style: item.style || "Public-domain painting",
    palette: colorPalette(item.seed),
    v: featureVector(item, index),
    institution: "Wikimedia Commons / The Metropolitan Museum of Art",
  };
}

const records = resumed;
const seen = new Set(records.map((record) => Number(record.id.replace("commons-", ""))));

for (const category of CATEGORIES) {
  let continuation = "";
  while (records.length < TARGET) {
    const params = new URLSearchParams({
      action: "query", format: "json", formatversion: "2", generator: "categorymembers",
      gcmtitle: `Category:${category}`, gcmtype: "file", gcmlimit: "50",
      prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "900",
    });
    if (continuation) params.set("gcmcontinue", continuation);
    let response;
    try {
      response = await getJson(`${COMMONS_API}?${params}`);
    } catch (error) {
      process.stderr.write(`\nCategory request failed (${category}): ${error.message}\n`);
      break;
    }
    const pages = response.query?.pages || [];
    if (!pages.length) break;
    for (const page of pages) {
      if (records.length >= TARGET) break;
      if (seen.has(page.pageid)) continue;
      seen.add(page.pageid);
      const info = page.imageinfo?.[0];
      if (!info?.thumburl && !info?.url) continue;
      const meta = info.extmetadata || {};
      const rawDate = stripHtml(meta.DateTimeOriginal?.value || meta.DateTime?.value || "");
      const match = rawDate.match(/(1[2-9]\d{2}|20\d{2})/);
      // Commons descriptions sometimes contain machine-readable statements or
      // full catalogue essays. The filename is the most reliable concise label.
      const rawTitle = titleFromCommonsFilename(page.title);
      const item = {
        seed: page.pageid,
        title: rawTitle.slice(0, 180),
        artist: stripHtml(meta.Artist?.value || meta.Credit?.value || "Unknown artist").slice(0, 140),
        year: match ? match[1] : "Date not recorded",
        numericYear: match ? Number(match[1]) : 1800,
        style: stripHtml(meta.Categories?.value || "Public-domain painting").split("|")[0],
        imageUrl: info.thumburl || info.url,
        source: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
      };
      try {
        const record = await downloadArtwork(item, records.length);
        records.push(record);
        await writeFile(PARTIAL_FILE, JSON.stringify(records));
        process.stdout.write(`\rDownloaded ${records.length}/${TARGET}`);
      } catch (error) {
        process.stderr.write(`\nSkipped ${page.pageid}: ${error.message}\n`);
      }
    }
    continuation = response.continue?.gcmcontinue || "";
    if (!continuation) break;
  }
  if (records.length >= TARGET) break;
}

if (records.length !== TARGET) throw new Error(`Only collected ${records.length}/${TARGET} artworks`);
await writeFile(DATA_FILE, `window.ARTWORK_CORPUS_300 = ${JSON.stringify(records, null, 2)};\n`);
await unlink(PARTIAL_FILE).catch(() => {});
process.stdout.write(`\nWrote ${DATA_FILE}\n`);
