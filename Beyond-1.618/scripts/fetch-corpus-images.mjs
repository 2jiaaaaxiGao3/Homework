import { execFile } from "node:child_process";
import { mkdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const root = path.resolve(import.meta.dirname, "..");
const dataPath = path.join(root, "dist/data/sculptures.json");
const outputDir = path.join(root, "dist/assets/sculpture/corpus-raw");
const userAgent = "Beyond1618Research/1.0 (educational project)";
const run = promisify(execFile);

const data = JSON.parse(await readFile(dataPath, "utf8"));
await mkdir(outputDir, { recursive: true });

function fileNameFromRecord(record) {
  const marker = "Special:FilePath/";
  const encoded = record.image.split(marker)[1]?.split("?")[0];
  return encoded ? decodeURIComponent(encoded).replaceAll("_", " ").normalize("NFC") : null;
}

function key(value) {
  return value.replace(/^File:/i, "").replaceAll("_", " ").normalize("NFC").toLocaleLowerCase("en");
}

async function exists(file) {
  try { return (await stat(file)).size > 0; } catch { return false; }
}

async function curlWithRetry(url, outputFile, attempts = 5) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const args = ["-A", userAgent, "-L", "--fail", "--silent", "--show-error", String(url)];
      if (outputFile) args.push("-o", outputFile);
      const result = await run("curl", args, { encoding: outputFile ? "utf8" : "buffer", maxBuffer: 32 * 1024 * 1024 });
      return outputFile ? null : result.stdout;
    } catch (error) { lastError = error; }
    await new Promise(resolve => setTimeout(resolve, attempt * 1500));
  }
  throw lastError;
}

const missing = [];
for (const record of data.records) {
  const file = path.join(outputDir, `${record.id}.jpg`);
  if (!(await exists(file))) missing.push({ record, file, name: fileNameFromRecord(record) });
}

let downloaded = 0;
const failed = [];
// Keep API URLs short: some historic filenames are several hundred characters.
for (let offset = 0; offset < missing.length; offset += 10) {
  const batch = missing.slice(offset, offset + 10).filter(item => item.name);
  const lookup = new Map(batch.map(item => [key(item.name), item]));
  const api = new URL("https://commons.wikimedia.org/w/api.php");
  api.searchParams.set("action", "query");
  api.searchParams.set("prop", "imageinfo");
  api.searchParams.set("iiprop", "url");
  // A 480px derivative avoids the original-file CDN path that rate-limits
  // smaller source images while remaining sufficient for corpus cards.
  api.searchParams.set("iiurlwidth", "480");
  api.searchParams.set("format", "json");
  api.searchParams.set("origin", "*");
  api.searchParams.set("titles", batch.map(item => `File:${item.name}`).join("|"));

  try {
    const payload = JSON.parse((await curlWithRetry(api)).toString("utf8"));
    const resolved = new Set();
    for (const page of Object.values(payload.query?.pages ?? {})) {
      const item = lookup.get(key(page.title ?? ""));
      const imageUrl = page.imageinfo?.[0]?.thumburl ?? page.imageinfo?.[0]?.url;
      if (!item || !imageUrl) continue;
      try {
        await curlWithRetry(imageUrl, item.file);
        downloaded += 1;
        resolved.add(item.record.id);
      } catch (error) {
        console.error(`${item.record.id}: ${String(error)}`);
        failed.push({ id: item.record.id, error: String(error) });
      }
    }
    for (const item of batch) {
      if (!resolved.has(item.record.id) && !failed.some(entry => entry.id === item.record.id)) {
        failed.push({ id: item.record.id, error: "No image URL returned" });
      }
    }
  } catch (error) {
    console.error(`API batch ${offset}: ${String(error)}`);
    for (const item of batch) failed.push({ id: item.record.id, error: String(error) });
  }
  console.log(JSON.stringify({ processed: Math.min(offset + batch.length, missing.length), total: missing.length, downloaded, failed: failed.length }));
}

console.log(JSON.stringify({ complete: true, downloaded, failed }));
