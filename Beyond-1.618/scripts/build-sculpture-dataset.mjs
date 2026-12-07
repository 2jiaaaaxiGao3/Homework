import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";

const SPARQL = `SELECT ?item ?itemLabel ?image ?date WHERE {
  ?item wdt:P31 wd:Q860861;
        wdt:P18 ?image;
        wdt:P571 ?date.
  FILTER(YEAR(?date) >= 1400 && YEAR(?date) <= 1945)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "zh,en". }
} LIMIT 380`;

function curlJson(url, args = []) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const output = execFileSync("curl", ["-sS", "--retry", "4", "--retry-all-errors", "--get", url, ...args, "-H", "User-Agent: Beyond1618Dataset/1.0"], { maxBuffer: 30 * 1024 * 1024 });
    const text = output.toString();
    if (text.trimStart().startsWith("{")) {
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2600);
      return JSON.parse(text);
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 8000 + attempt * 4000);
  }
  throw new Error(`Remote dataset service did not return JSON: ${url}`);
}

function chunks(items, size) {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size));
}

function entityLabel(entity, fallback = "未记录") {
  return entity?.labels?.zh?.value || entity?.labels?.en?.value || fallback;
}

function claimIds(entity, property) {
  return [...new Set((entity?.claims?.[property] || []).map(claim => claim?.mainsnak?.datavalue?.value?.id).filter(Boolean))];
}

function eraFor(year) {
  if (year < 1500) return "早期文艺复兴";
  if (year < 1600) return "盛期文艺复兴与矫饰主义";
  if (year < 1700) return "巴洛克";
  if (year < 1775) return "洛可可与晚期巴洛克";
  if (year < 1850) return "新古典主义与浪漫主义";
  if (year < 1900) return "现实主义与十九世纪现代性";
  return "现代主义与装饰艺术";
}

function sculptureType(title, instance) {
  const text = `${title} ${instance}`.toLowerCase();
  if (/relief|浮雕|plaque|饰板|panel/.test(text)) return "浮雕与饰板";
  if (/bust|胸像|head|头像|mask|面具|portrait/.test(text)) return "头像与胸像";
  if (/vase|花瓶|vessel|容器|urn|瓮|jar|罐/.test(text)) return "器皿与容器";
  if (/animal|动物|horse|马|lion|狮|dog|犬|bird|鸟/.test(text)) return "动物雕塑";
  if (/monument|纪念|fountain|喷泉|architect|建筑/.test(text)) return "纪念性与建筑雕塑";
  return "人物与独立雕塑";
}

const search = curlJson("https://query.wikidata.org/sparql", ["--data-urlencode", "format=json", "--data-urlencode", `query=${SPARQL}`]);
const core = new Map();
for (const binding of search.results.bindings) {
  const qid = binding.item.value.split("/").pop();
  if (core.has(qid)) continue;
  core.set(qid, {
    qid,
    title: binding.itemLabel.value,
    image: binding.image.value.replace("http://", "https://"),
    year: Number(binding.date.value.slice(0, 4))
  });
}

const entityMap = {};
for (const batch of chunks([...core.keys()], 50)) {
  const data = curlJson("https://www.wikidata.org/w/api.php", [
    "--data-urlencode", "action=wbgetentities",
    "--data-urlencode", "format=json",
    "--data-urlencode", "languages=zh|en",
    "--data-urlencode", "props=labels|claims",
    "--data-urlencode", `ids=${batch.join("|")}`
  ]);
  Object.assign(entityMap, data.entities);
}

const relatedIds = new Set();
for (const entity of Object.values(entityMap)) {
  for (const property of ["P170", "P186", "P31", "P495"]) {
    for (const id of claimIds(entity, property)) relatedIds.add(id);
  }
}

const labelMap = {};
for (const batch of chunks([...relatedIds], 50)) {
  const data = curlJson("https://www.wikidata.org/w/api.php", [
    "--data-urlencode", "action=wbgetentities",
    "--data-urlencode", "format=json",
    "--data-urlencode", "languages=zh|en",
    "--data-urlencode", "props=labels",
    "--data-urlencode", `ids=${batch.join("|")}`
  ]);
  for (const [id, entity] of Object.entries(data.entities)) labelMap[id] = entityLabel(entity, id);
}

const records = [...core.values()].map((item, index) => {
  const entity = entityMap[item.qid];
  const creators = claimIds(entity, "P170").map(id => labelMap[id]).filter(Boolean);
  const materials = claimIds(entity, "P186").map(id => labelMap[id]).filter(Boolean);
  const instances = claimIds(entity, "P31").map(id => labelMap[id]).filter(Boolean);
  const countries = claimIds(entity, "P495").map(id => labelMap[id]).filter(Boolean);
  const title = entityLabel(entity, item.title);
  const instance = instances.join(" / ") || "雕塑";
  return {
    id: `S-${String(index + 1).padStart(3, "0")}`,
    wikidataId: item.qid,
    title,
    artist: creators.join(" / ") || "未知作者或工作坊",
    date: String(item.year),
    year: item.year,
    era: eraFor(item.year),
    type: sculptureType(title, instance),
    objectType: instance,
    medium: materials.join(" / ") || "材料未记录",
    culture: countries.join(" / ") || "地区未记录",
    image: `${item.image}?width=720`,
    source: `https://www.wikidata.org/wiki/${item.qid}`,
    rights: "Wikidata / Wikimedia Commons 开放资料"
  };
}).sort((a, b) => a.year - b.year || a.title.localeCompare(b.title, "zh"));

if (records.length < 300) throw new Error(`Only ${records.length} valid records were collected.`);
records.forEach((record, index) => { record.id = `S-${String(index + 1).padStart(3, "0")}`; });

await mkdir(new URL("../dist/data/", import.meta.url), { recursive: true });
await writeFile(new URL("../dist/data/sculptures.json", import.meta.url), JSON.stringify({
  generatedAt: new Date().toISOString(),
  source: "Wikidata Query Service + Wikimedia Commons",
  license: "Image rights follow each Wikimedia Commons file page",
  range: [1400, 1945],
  count: records.length,
  records
}, null, 2));

console.log(`Wrote ${records.length} sculpture records.`);
