const ARTWORKS = [
  ["birth-of-venus", "W-01", "维纳斯的诞生", 1485],
  ["mona-lisa", "W-02", "蒙娜丽莎", 1503],
  ["school-of-athens", "W-03", "雅典学院", 1510],
  ["great-wave", "W-04", "神奈川冲浪里", 1831],
  ["last-supper", "W-05", "最后的晚餐", 1497],
  ["las-meninas", "W-06", "宫娥", 1656],
  ["girl-pearl", "W-07", "戴珍珠耳环的少女", 1665],
  ["night-watch", "W-08", "夜巡", 1642],
  ["liberty", "W-09", "自由引导人民", 1830],
  ["sunrise", "W-10", "日出·印象", 1872],
  ["starry-night", "W-11", "星月夜", 1889],
  ["scream", "W-12", "呐喊", 1893],
  ["kiss", "W-13", "吻", 1908],
  ["composition", "W-14", "红黄蓝的构成", 1930],
  ["guernica", "W-15", "格尔尼卡", 1937],
  ["broadway", "W-16", "百老汇爵士乐", 1943],
];

const state = {
  records: [],
  visible: 30,
  selected: new Set(JSON.parse(localStorage.getItem("beyond1618-sculptures") || "[]")),
};

const $ = (selector) => document.querySelector(selector);
const els = {
  grid: $("#sculptureGrid"),
  template: $("#cardTemplate"),
  search: $("#searchInput"),
  art: $("#artworkFilter"),
  radius: $("#radiusFilter"),
  era: $("#eraFilter"),
  type: $("#typeFilter"),
  sort: $("#sortFilter"),
  count: $("#resultCount"),
  title: $("#resultTitle"),
  note: $("#relationNote"),
  load: $("#loadMore"),
  timeline: $("#timeline"),
  selectionCount: $("#selectionCount"),
  selectionThumbs: $("#selectionThumbs"),
  match: $("#matchLink"),
  dialog: $("#modelDialog"),
  viewer: $("#sculptureViewer"),
  modelRecord: $("#modelRecord"),
  modelTitle: $("#modelTitle"),
  modelStatus: $("#modelStatus"),
  modelMeta: $("#modelMeta"),
  viewAll: $("#viewAllSculptures"),
  overview: $("#sculptureDatabaseOverview"),
  overviewGrid: $("#sculptureOverviewGrid"),
  overviewTitle: $("#sculptureOverviewTitle"),
  closeOverview: $("#closeSculptureOverview"),
};

function option(value, label) {
  const node = document.createElement("option");
  node.value = value;
  node.textContent = label;
  return node;
}

function artContext() {
  return ARTWORKS.find((item) => item[0] === els.art.value);
}

function filtered() {
  const q = els.search.value.trim().toLowerCase();
  const art = artContext();
  const radius = Number(els.radius.value);
  const list = state.records.filter(
    (item) =>
      (!q || `${item.title} ${item.artist} ${item.medium} ${item.culture}`.toLowerCase().includes(q)) &&
      (!els.era.value || item.era === els.era.value) &&
      (!els.type.value || item.type === els.type.value) &&
      (!art || Math.abs(item.year - art[3]) <= radius),
  );
  list.sort((a, b) =>
    els.sort.value === "asc"
      ? a.year - b.year
      : els.sort.value === "desc"
        ? b.year - a.year
        : art
          ? Math.abs(a.year - art[3]) - Math.abs(b.year - art[3]) || a.year - b.year
          : a.year - b.year,
  );
  return list;
}

function renderTimeline() {
  const counts = new Map();
  state.records.forEach((item) => counts.set(item.era, (counts.get(item.era) || 0) + 1));
  const max = Math.max(...counts.values());
  els.timeline.replaceChildren(
    ...[...counts].map(([era, count]) => {
      const button = document.createElement("button");
      button.style.setProperty("--h", `${32 + (count / max) * 68}px`);
      button.innerHTML = `<b>${count}</b><span>${era}</span>`;
      button.classList.toggle("active", els.era.value === era);
      button.addEventListener("click", () => {
        els.era.value = els.era.value === era ? "" : era;
        state.visible = 30;
        render();
      });
      return button;
    }),
  );
}

function updateSelection() {
  const selected = state.records.filter((item) => state.selected.has(item.id)).slice(0, 8);
  els.selectionCount.textContent = `${selected.length} / 8`;
  els.selectionThumbs.replaceChildren(
    ...selected.map((item) => {
      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.title;
      img.title = item.title;
      return img;
    }),
  );
  els.match.classList.toggle("disabled", selected.length === 0);
  els.match.href = `translation.html?sculptures=${selected.map((item) => item.wikidataId).join(",")}`;
  localStorage.setItem("beyond1618-sculptures", JSON.stringify(selected.map((item) => item.id)));
}

function toggle(item, card) {
  if (state.selected.has(item.id)) state.selected.delete(item.id);
  else if (state.selected.size < 8) state.selected.add(item.id);
  else return;
  card.classList.toggle("selected", state.selected.has(item.id));
  card.querySelector(".select-button").textContent = state.selected.has(item.id) ? "✓" : "＋";
  updateSelection();
}

function formatBytes(bytes) {
  return bytes ? `${(bytes / 1024 / 1024).toFixed(2)} MB` : "WEB GLB";
}

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function openModel(item) {
  if (!item.model3d) return;
  els.modelRecord.textContent = `${item.id} / MESHY 3D ASSET`;
  els.modelTitle.textContent = item.title;
  els.modelMeta.textContent = `${item.year} · ${item.era} · ${formatBytes(item.model3dWebBytes)}`;
  els.modelStatus.textContent = supportsWebGL()
    ? "正在加载模型…"
    : "当前浏览器未启用 WebGL · 已显示雕塑预览图";
  els.viewer.setAttribute("alt", `${item.title} 的三维模型`);
  els.viewer.setAttribute("poster", item.image);
  els.viewer.setAttribute("src", item.model3d);
  els.dialog.showModal();
}

function closeModel() {
  els.dialog.close();
  els.viewer.removeAttribute("src");
  els.viewer.removeAttribute("poster");
  els.modelStatus.textContent = "拖动旋转 · 滚轮缩放";
}

function cardFor(item, art) {
  const card = els.template.content.firstElementChild.cloneNode(true);
  const img = card.querySelector("img");
  img.src = item.image;
  img.alt = item.title;
  img.addEventListener("error", () => {
    img.removeAttribute("src");
    img.alt = `${item.title} 图像暂不可用`;
  });
  card.querySelector(".year").textContent = item.year;
  card.querySelector(".record-id").textContent = `${item.id} / ${item.wikidataId}`;
  card.querySelector(".distance").textContent = art ? `Δ ${Math.abs(item.year - art[3])} 年` : item.era;
  card.querySelector("h3").textContent = item.title;
  card.querySelector(".artist").textContent = item.artist;
  card.querySelector(".type").textContent = item.type;
  card.querySelector(".medium").textContent = item.medium;
  card.querySelector(".era").textContent = item.era;

  const source = card.querySelector(".source-link");
  source.href = item.source;
  card.classList.toggle("selected", state.selected.has(item.id));
  card.querySelector(".select-button").textContent = state.selected.has(item.id) ? "✓" : "＋";
  card.querySelector(".select-button").addEventListener("click", () => toggle(item, card));

  const modelButton = card.querySelector(".model-button");
  const modelBadge = card.querySelector(".model-badge");
  modelButton.hidden = !item.model3d;
  modelBadge.hidden = !item.model3d;
  modelButton.addEventListener("click", () => openModel(item));
  modelBadge.addEventListener("click", () => openModel(item));
  return card;
}

function render() {
  const list = filtered();
  const art = artContext();
  els.grid.replaceChildren(...list.slice(0, state.visible).map((item) => cardFor(item, art)));
  els.count.textContent = `${list.length} / ${state.records.length} RECORDS`;
  els.title.textContent = art ? `${art[1]}《${art[2]}》的同期雕塑` : "雕塑样本";
  els.note.textContent = art
    ? `以 ${art[3]} 年为中心，显示前后 ${els.radius.value} 年的对象，并按年代距离排序。`
    : "选择一幅画作后，这里会按年代距离重新排序。";
  els.load.hidden = state.visible >= list.length;
  renderTimeline();
  updateSelection();
}

async function init() {
  const response = await fetch("data/sculptures.json?v=85");
  if (!response.ok) throw new Error("数据库读取失败");
  const data = await response.json();
  state.records = data.records;
  $("#sampleCount").textContent = data.count;
  $("#modelCount").textContent = data.model3dCount || 0;
  $("#headerCount").textContent = `CORPUS / ${data.count} · ${data.model3dCount || 0} 3D ASSETS`;
  const eras = [...new Set(state.records.map((item) => item.era))];
  const types = [...new Set(state.records.map((item) => item.type))];
  $("#eraCount").textContent = eras.length;
  ARTWORKS.forEach((item) => els.art.append(option(item[0], `${item[1]} / ${item[2]} · ${item[3]}`)));
  eras.forEach((value) => els.era.append(option(value, value)));
  types.forEach((value) => els.type.append(option(value, value)));
  render();
  if (new URLSearchParams(window.location.search).get("view") === "all") showAllDatabase();
}

function closeDatabaseOverview() {
  if (!els.overview || els.overview.hidden) return;
  els.overview.hidden = true;
  document.body.classList.remove("database-overview-open");
}

function inspectOverviewRecord(item) {
  closeDatabaseOverview();
  els.search.value = item.title;
  els.art.value = "";
  els.era.value = "";
  els.type.value = "";
  state.visible = 30;
  render();
  document.querySelector(".results-head")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function showAllDatabase() {
  if (!els.overview || !els.overviewGrid || !state.records.length) return;
  const columns = 20;
  els.overviewGrid.style.setProperty("--overview-columns", columns);
  els.overviewGrid.style.setProperty("--overview-rows", Math.ceil(state.records.length / columns));
  if (!els.overviewGrid.childElementCount) {
    const fragment = document.createDocumentFragment();
    state.records.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "database-overview-tile";
      button.title = `${item.id} / ${item.title} · ${item.year}`;
      button.setAttribute("aria-label", button.title);
      const image = document.createElement("img");
      image.src = item.image;
      image.alt = "";
      image.decoding = "async";
      button.appendChild(image);
      button.addEventListener("click", () => inspectOverviewRecord(item));
      fragment.appendChild(button);
    });
    els.overviewGrid.appendChild(fragment);
  }
  els.overviewTitle.textContent = `All ${state.records.length} Sculpture Images`;
  els.overview.hidden = false;
  document.body.classList.add("database-overview-open");
  els.closeOverview?.focus();
}

[els.search, els.art, els.radius, els.era, els.type, els.sort].forEach((control) =>
  control.addEventListener(control === els.search ? "input" : "change", () => {
    state.visible = 30;
    render();
  }),
);
els.load.addEventListener("click", () => {
  state.visible += 30;
  render();
});
els.viewAll.addEventListener("click", showAllDatabase);
els.closeOverview.addEventListener("click", closeDatabaseOverview);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeDatabaseOverview();
});
$("#clearSelection").addEventListener("click", () => {
  state.selected.clear();
  render();
});
$("#closeModel").addEventListener("click", closeModel);
els.dialog.addEventListener("click", (event) => {
  if (event.target === els.dialog) closeModel();
});
els.viewer.addEventListener("load", () => {
  els.modelStatus.textContent = "拖动旋转 · 滚轮缩放 · 双击重置";
});
els.viewer.addEventListener("error", () => {
  els.modelStatus.textContent = "模型加载失败，请稍后重试";
});

init().catch((error) => {
  els.count.textContent = error.message;
  els.grid.innerHTML = `<p style="padding:40px">${error.message}</p>`;
});
