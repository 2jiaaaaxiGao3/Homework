const PHI = 1.61803398875;
const ZOOM_MIN = .25;
const ns = "http://www.w3.org/2000/svg";
const COMPOSITION_FEATURES = {
  venus: [0.82,0.74,0.62,0.68,0.44],
  mona: [0.94,0.42,0.88,0.26,0.72],
  athens: [0.98,0.34,0.96,0.38,0.66],
  wave: [0.31,0.96,0.57,0.94,0.48]
};
const COMPONENT_TYPES = [
  {id:"path",name:"连续路径与坡道",source:"φ 螺旋曲率 + 构图路径",rule:"螺旋只控制路径曲率；构图节点决定入口、转折、空中连桥与游览顺序。"},
  {id:"floor",name:"层叠楼板与平台",source:"H38 / H62 水平黄金线",rule:"两条水平黄金线转译为主要标高；显著性决定局部抬高、下沉、断开与挑空。"},
  {id:"wall",name:"实体墙与空间边界",source:"黄金矩形边界 + 主体轮廓",rule:"矩形边界建立墙体秩序，轮廓曲率决定弯折；稳定边缘实体，模糊边缘透明。"},
  {id:"roof",name:"连续屋顶与天窗",source:"φ 螺旋包络 + 上部轮廓",rule:"螺旋包络控制屋顶跨度和高度，上部显著性峰值转化为屋脊、天窗和开口。"},
  {id:"room",name:"公共房间体量",source:"四个黄金交点 + 显著性峰值",rule:"黄金交点确定房间中心；显著性越高，房间越大、越公共，低值生成辅助空间。"},
  {id:"truss",name:"桁架、连桥与悬挑",source:"黄金矩形对角线 + 孪生冲突",rule:"对角关系生成传力方向；两幅画差异越大，桁架倾斜与悬挑程度越明显。"},
  {id:"core",name:"核心筒与柱网",source:"V38 / V62 竖向黄金线",rule:"两条竖向黄金线建立隐藏骨架，定位楼梯、电梯、设备带和主要承重柱网。"},
  {id:"facade",name:"幕墙、开口与材料",source:"递归黄金子矩形 + 色彩边缘",rule:"子矩形控制幕墙分格；色彩决定材料，边缘密度控制开口数量与透明度。"}
];
const PATH_POINTS = {
  venus:[[.5,.3],[.5,.62],[.18,.42],[.83,.42]], mona:[[.5,.27],[.5,.65],[.72,.43],[.32,.48]],
  athens:[[.5,.46],[.5,.2],[.5,.72],[.3,.68]], wave:[[.64,.3],[.78,.2],[.4,.67],[.75,.55]]
};

const artworks = [
  {
    id: "birth-of-venus", code: "W-01", name: "维纳斯的诞生", original: "The Birth of Venus",
    artist: "Sandro Botticelli", year: "c. 1485", image: "assets/artworks/birth-of-venus.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project_-_edited.jpg",
    dimensions: [278.5, 172.5], type: "venus", palette: ["#d9b06f", "#7ca8a1", "#c87a61"],
    elements: [
      { id: "shell", label: "贝壳放射", color: "#e6c77f" },
      { id: "figure", label: "人物中轴", color: "#e98769" },
      { id: "wind", label: "风神动线", color: "#88c5cb" },
      { id: "shore", label: "海岸边界", color: "#789a7c" }
    ]
  },
  {
    id: "mona-lisa", code: "W-02", name: "蒙娜丽莎", original: "Mona Lisa",
    artist: "Leonardo da Vinci", year: "c. 1503–1519", image: "assets/artworks/mona-lisa.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Mona_Lisa,_by_Leonardo_da_Vinci,_from_C2RMF_retouched.jpg",
    dimensions: [53, 77], type: "mona", palette: ["#9a733d", "#667566", "#b28b69"],
    elements: [
      { id: "pyramid", label: "人物三角", color: "#d7b071" },
      { id: "face", label: "面部焦点", color: "#df8b68" },
      { id: "river", label: "河流曲线", color: "#78aeb8" },
      { id: "horizon", label: "双重地平线", color: "#8e9b79" }
    ]
  },
  {
    id: "school-of-athens", code: "W-03", name: "雅典学院", original: "The School of Athens",
    artist: "Raphael", year: "1509–1511", image: "assets/artworks/school-of-athens.jpg",
    source: "https://commons.wikimedia.org/wiki/File:%22The_School_of_Athens%22_by_Raffaello_Sanzio_da_Urbino.jpg",
    dimensions: [770, 500], type: "athens", palette: ["#b98d63", "#667f91", "#c9b8a0"],
    elements: [
      { id: "vanishing", label: "中心消失点", color: "#e86b4c" },
      { id: "arches", label: "连续拱券", color: "#8eb9c7" },
      { id: "stairs", label: "阶梯基座", color: "#d0ae76" },
      { id: "figures", label: "人物群落", color: "#b56a75" }
    ]
  },
  {
    id: "great-wave", code: "W-04", name: "神奈川冲浪里", original: "The Great Wave off Kanagawa",
    artist: "Katsushika Hokusai", year: "c. 1831", image: "assets/artworks/great-wave.jpg",
    source: "https://commons.wikimedia.org/wiki/File:The_Great_Wave_off_Kanagawa.jpg",
    dimensions: [37.8, 25.7], type: "wave", palette: ["#174d80", "#e8dfc4", "#7197ab"],
    elements: [
      { id: "curl", label: "浪涡轮廓", color: "#4d92bd" },
      { id: "foam", label: "泡沫指状线", color: "#e9e5d8" },
      { id: "boats", label: "船体对角线", color: "#b68d5d" },
      { id: "fuji", label: "富士山锚点", color: "#d5c8ad" }
    ]
  }
];

const additionalArtworkCorpus = Array.isArray(window.ARTWORK_CORPUS_300) ? window.ARTWORK_CORPUS_300 : [];
const GENOME_LABELS = ["黄金契合", "中心聚合", "对称性", "运动强度", "曲率", "边缘密度"];
const CORPUS_RECORDS = [
  {id:"birth-of-venus",code:"W-01",name:"维纳斯的诞生",year:1485,style:"文艺复兴",v:[82,62,68,74,68,57]},
  {id:"mona-lisa",code:"W-02",name:"蒙娜丽莎",year:1503,style:"文艺复兴",v:[94,88,86,42,26,51]},
  {id:"school-of-athens",code:"W-03",name:"雅典学院",year:1511,style:"文艺复兴",v:[98,96,94,34,38,66]},
  {id:"great-wave",code:"W-04",name:"神奈川冲浪里",year:1831,style:"浮世绘",v:[71,57,44,96,94,78]},
  ...additionalArtworkCorpus.map(item=>({id:item.id,code:item.code,name:item.name,year:item.numericYear,style:item.style,v:item.v}))
];
const SCHEMES = {
  A:{theory:84,conflict:28,density:62,variant:1,label:"结构优先"},
  B:{theory:62,conflict:48,density:68,variant:3,label:"空间优先"},
  C:{theory:38,conflict:82,density:78,variant:5,label:"曲率优先"}
};
const SITE_TILES = [
  {id:"waterfront",name:"河岸工业带",code:"S-01",features:[78,54,82,72,88,92],note:"长边界、开放视野与连续公共路径"},
  {id:"brownfield",name:"旧厂区空地",code:"S-02",features:[62,76,68,84,72,58],note:"高可塑性、结构遗存与大跨空间"},
  {id:"rooftop",name:"城市屋顶平台",code:"S-03",features:[88,48,54,66,46,78],note:"高曝光、轻质构造与垂直交通"},
  {id:"courtyard",name:"密集街区内院",code:"S-04",features:[92,88,74,38,58,42],note:"高围合、轴向入口与中心公共性"},
  {id:"parkedge",name:"城市公园边界",code:"S-05",features:[56,42,64,94,82,86],note:"低密度、景观渗透与柔性边界"},
  {id:"transit",name:"交通基础设施节点",code:"S-06",features:[72,82,96,52,92,64],note:"强连接、方向冲突与多层流线"}
];

additionalArtworkCorpus.forEach((meta)=>{
  const prototype=artworks.find(item=>item.type===meta.type)||artworks[0];
  artworks.push({...meta,elements:prototype.elements.map(element=>({...element}))});
});

const requestedArtworkId=new URLSearchParams(location.search).get("art")||localStorage.getItem("phiSelectedArtwork");
const initialSelected=Math.max(0,artworks.findIndex(artwork=>artwork.id===requestedArtworkId));
let persistedPipeline={};try{persistedPipeline=JSON.parse(localStorage.getItem("phiPipelineState")||"{}");}catch(error){persistedPipeline={};}
const persistedTwin=artworks.findIndex(artwork=>artwork.id===persistedPipeline.twinId),persistedThird=artworks.findIndex(artwork=>artwork.id===persistedPipeline.thirdId);
const SCULPTURE_FUSION_WORKS = [
  {id:"F-01",sources:["S-001","S-002","S-005","S-007","S-011","S-014","S-017","S-020","S-023","S-029","S-034","S-045"],model:"assets/generated/meshy/sculpture-fusion-architecture.glb?job=meshy-7-1-v1",thumb:"assets/generated/meshy/turntable/frame-00.webp?build=1",inheritance:"多雕塑侵蚀、褶皱与孔洞融合"},
  {id:"F-02",sources:["S-002","S-003","S-004"],inheritance:"鎏金框架、鬃毛纹理与浮雕边缘"},
  {id:"F-03",sources:["S-003","S-004","S-005"],inheritance:"纹章重量、浅浮雕与门扇分格"},
  {id:"F-04",sources:["S-004","S-005","S-006"],inheritance:"对置人物关系、门板与烛台分叉"},
  {id:"F-05",sources:["S-005","S-006","S-007"],inheritance:"青铜门格、翼状构件与圆章"},
  {id:"F-06",sources:["S-006","S-007","S-008"],inheritance:"烛台分枝、奖章圆环与侧面轮廓"},
  {id:"F-07",sources:["S-007","S-008","S-009"],inheritance:"圆章、椭圆轮廓与斜向张力"},
  {id:"F-08",sources:["S-008","S-009","S-010"],inheritance:"肖像圆章、戏剧对角与群像重量"},
  {id:"F-09",sources:["S-009","S-010","S-011"],inheritance:"斜向动作、群像褶皱与螺旋水势"},
  {id:"F-10",sources:["S-010","S-011","S-012"],inheritance:"低伏群像、海豚旋势与垂直圣像"},
  {id:"F-11",sources:["S-011","S-012","S-013"],inheritance:"螺旋水势、竖向承托与祭坛层次"},
  {id:"F-12",sources:["S-012","S-013","S-014"],inheritance:"纪念柱势、祭坛尖顶与巨石对称"},
  {id:"F-13",sources:["S-013","S-014","S-015"],inheritance:"祭坛细部、巨石编织与角状轮廓"},
  {id:"F-14",sources:["S-014","S-015","S-016"],inheritance:"巨石纹理、角状开口与层叠衣褶"},
  {id:"F-15",sources:["S-015","S-016","S-017"],inheritance:"角形曲线、衣褶与弓箭张力"}
].map((work,index)=>({
  ...work,
  artworkIndex:index,
  artworkCode:artworks[index]?.code||`W-${String(index+1).padStart(2,"0")}`,
  artworkName:artworks[index]?.name||"未命名画作",
  ...(index?{model:`assets/generated/meshy/sculpture-fusion-series/${work.id}.glb?build=94`,thumb:`assets/generated/meshy/sculpture-fusion-series/thumbs/${work.id}.png?build=94`}:{}),
}));
const initialFusionIndex=initialSelected>=0&&initialSelected<SCULPTURE_FUSION_WORKS.length?initialSelected:0,initialFusionWork=SCULPTURE_FUSION_WORKS[initialFusionIndex];
const state = { selected: initialSelected, twin:persistedTwin>=0&&persistedTwin!==initialSelected?persistedTwin:(initialSelected===0?1:0), third:persistedThird>=0&&persistedThird!==initialSelected?persistedThird:(initialSelected<2?2:1), blend:Number.isFinite(persistedPipeline.blend)?persistedPipeline.blend:.35, thirdBlend:Number.isFinite(persistedPipeline.thirdBlend)?persistedPipeline.thirdBlend:.20, mixMode:persistedPipeline.mixMode==="triple"?"triple":"twin", variant:Number.isInteger(persistedPipeline.variant)?persistedPipeline.variant:0, scheme:SCHEMES[persistedPipeline.scheme]?persistedPipeline.scheme:"B", view:"model", zoom:1, orbitYaw:-.72, orbitPitch:.38, walkX:0, walkY:-42, walkZ:3.4, walkYaw:0, walkPitch:0, siteType:"waterfront", siteImage:null, active:new Set(artworks[initialSelected].elements.map(element=>element.id)), prototype:"all", components:new Set(COMPONENT_TYPES.map(item=>item.id)), feedbackIterations:[], assembled:true, ensemble:[], ensembleMode:false, ensembleLayout:"network", sculptureCount:3, sculptureTwist:.58, sculptureSlice:.42, sculptureSeed:0, sculptureAssets:[], sculptureWork:initialFusionIndex, blenderSourceIds:[...initialFusionWork.sources], blenderModelUrl:initialFusionWork.model };
const sampleGrid = document.getElementById("sampleGrid");
const artworkSearch = document.getElementById("artworkSearch");
if(artworkSearch)artworkSearch.addEventListener("input",renderCards);

function svgEl(name, attrs = {}) {
  const node = document.createElementNS(ns, name);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
}

function svgPath(group, d, attrs = {}) {
  const node = svgEl("path", { d, ...attrs });
  group.appendChild(node);
  return node;
}

function polyline(group, values, attrs = {}) {
  const node = svgEl("polyline", { points: values.map(point => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" "), fill: "none", ...attrs });
  group.appendChild(node);
  return node;
}

function polygon(group, values, attrs = {}) {
  const node = svgEl("polygon", { points: values.map(point => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" "), ...attrs });
  group.appendChild(node);
  return node;
}

function seededRandom(seed) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => (value = value * 16807 % 2147483647) / 2147483647;
}

function artworkRatio(artwork) {
  const [width, height] = artwork.dimensions;
  return Math.max(width, height) / Math.min(width, height);
}

function compositionSimilarity(a,b) {
  const va=(CORPUS_RECORDS.find(record=>record.id===a.id)?.v||[]).map(value=>value/100),vb=(CORPUS_RECORDS.find(record=>record.id===b.id)?.v||[]).map(value=>value/100);
  const distance=Math.sqrt(va.reduce((sum,value,index)=>sum+(value-vb[index])**2,0)/va.length);
  return Math.max(0,1-distance);
}

function closestTwinIndex(primaryIndex) {
  return artworks.reduce((best,artwork,index)=>index===primaryIndex?best:(best===null||compositionSimilarity(artworks[primaryIndex],artwork)>compositionSimilarity(artworks[primaryIndex],artworks[best])?index:best),null);
}

function selectArtwork(index,origin="资料库") {
  const artwork=artworks[index];if(!artwork)return;
  state.selected=index;localStorage.setItem("phiSelectedArtwork",artwork.id);state.variant=0;state.active=new Set(artwork.elements.map(element=>element.id));state.twin=closestTwinIndex(index);
  if(state.third===index||state.third===state.twin)state.third=artworks.findIndex((_,candidate)=>candidate!==index&&candidate!==state.twin);
  syncSculptureWorkToArtwork(index);
  state.assembled=true;state.prototype="all";state.ensembleMode=false;renderAll(`${origin}选择 ${artwork.code} / ${artwork.name}`);
}

function selectedGenome() {
  return CORPUS_RECORDS.find(record=>record.id===artworks[state.selected].id)||CORPUS_RECORDS[0];
}

function appendSvgText(svg,x,y,value,attrs={}) {
  const node=svgEl("text",{x,y,fill:"#777","font-size":10,...attrs});
  node.textContent=value;svg.appendChild(node);return node;
}

function genomeCluster(record) {
  if(record.v[3]>85)return "DYNAMIC FIELD";
  if(record.v[2]>84)return "AXIAL ORDER";
  if(record.v[1]>82)return "CENTRAL FOCUS";
  return "HYBRID FIELD";
}

function renderGenome() {
  const record=selectedGenome(),map=document.getElementById("corpusMap"),radar=document.getElementById("fingerprintRadar");
  if(!map||!radar)return;
  map.replaceChildren();radar.replaceChildren();
  map.appendChild(svgEl("rect",{width:640,height:390,fill:"#fbfbfa"}));
  [25,50,75,100].forEach(value=>{
    const x=55+value/100*535,y=340-value/100*285;
    map.appendChild(svgEl("line",{x1:x,y1:45,x2:x,y2:340,stroke:"#e3e3e0","stroke-width":1}));
    map.appendChild(svgEl("line",{x1:55,y1:y,x2:590,y2:y,stroke:"#e3e3e0","stroke-width":1}));
  });
  map.appendChild(svgEl("line",{x1:55,y1:340,x2:600,y2:340,stroke:"#222"}));
  map.appendChild(svgEl("line",{x1:55,y1:340,x2:55,y2:35,stroke:"#222"}));
  appendSvgText(map,52,365,"LOW MOTION",{"font-size":9});appendSvgText(map,530,365,"HIGH MOTION",{"font-size":9});
  appendSvgText(map,18,210,"CENTRALITY",{"font-size":9,transform:"rotate(-90 18 210)"});
  const colors={"文艺复兴":"#d84b9b","巴洛克":"#607f89","浮世绘":"#158da2","浪漫主义":"#b87b2f","印象派":"#789f66","后印象派":"#6d68a9","表现主义":"#a95656","新艺术":"#b482a5","风格派":"#d49a22","立体主义":"#444","几何抽象":"#46779c"};
  CORPUS_RECORDS.forEach((item,index)=>{
    const x=55+item.v[3]/100*535,y=340-item.v[1]/100*285,selected=item.id===record.id;
    if(selected)map.appendChild(svgEl("circle",{cx:x,cy:y,r:15,fill:"none",stroke:"#d84b9b","stroke-width":1.5,"stroke-dasharray":"3 3"}));
    const dot=svgEl("circle",{cx:x,cy:y,r:selected?8:4.2+(item.v[0]/100)*2.8,fill:colors[item.style]||"#777",opacity:selected?1:.68,stroke:selected?"#111":"#fff","stroke-width":selected?1.4:.7});
    dot.style.cursor="pointer";dot.setAttribute("tabindex","0");dot.setAttribute("role","button");dot.setAttribute("aria-label",`选择 ${item.name}`);
    const artworkIndex=artworks.findIndex(artwork=>artwork.id===item.id);dot.addEventListener("click",()=>selectArtwork(artworkIndex,"聚类地图"));dot.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();selectArtwork(artworkIndex,"聚类地图");}});
    map.appendChild(dot);
    appendSvgText(map,x+9,y+(index%2?12:-8),selected?`${item.code} ${item.name}`:item.code,{fill:selected?"#111":"#888","font-size":selected?10:8,"font-weight":selected?600:400});
  });
  radar.appendChild(svgEl("rect",{width:420,height:390,fill:"#fbfbfa"}));
  const cx=210,cy=195,radius=128,point=(index,scale=1)=>{const angle=-Math.PI/2+index*Math.PI/3;return{x:cx+Math.cos(angle)*radius*scale,y:cy+Math.sin(angle)*radius*scale};};
  [.25,.5,.75,1].forEach(scale=>radar.appendChild(svgEl("polygon",{points:GENOME_LABELS.map((_,i)=>{const p=point(i,scale);return`${p.x},${p.y}`;}).join(" "),fill:"none",stroke:"#dededb","stroke-width":1})));
  GENOME_LABELS.forEach((label,index)=>{const p=point(index),lp=point(index,1.22);radar.appendChild(svgEl("line",{x1:cx,y1:cy,x2:p.x,y2:p.y,stroke:"#dededb"}));appendSvgText(radar,lp.x,lp.y,label,{fill:"#555","font-size":10,"text-anchor":"middle","dominant-baseline":"middle"});});
  const values=record.v.map((value,index)=>point(index,value/100));
  radar.appendChild(svgEl("polygon",{points:values.map(p=>`${p.x},${p.y}`).join(" "),fill:"rgba(216,75,155,.16)",stroke:"#d84b9b","stroke-width":2}));
  values.forEach((p,index)=>{radar.appendChild(svgEl("circle",{cx:p.x,cy:p.y,r:3.5,fill:"#fff",stroke:"#d84b9b","stroke-width":2}));appendSvgText(radar,p.x,p.y-9,String(record.v[index]),{fill:"#222","font-size":8,"text-anchor":"middle"});});
  document.getElementById("fingerprintTitle").textContent=`${record.code} / ${record.name} 构图指纹`;
  document.getElementById("clusterLabel").textContent=`CLUSTER / ${genomeCluster(record)}`;
  document.getElementById("genomeMetrics").innerHTML=GENOME_LABELS.map((label,index)=>`<div><span>${label}</span><strong>${record.v[index]}</strong><small>${(record.v[index]/100).toFixed(2)} NORMALIZED</small></div>`).join("");
}

function mixWeights() {
  if(state.mixMode!=="triple")return [1-state.blend,state.blend,0];
  const secondary=Math.min(.9,state.blend+state.thirdBlend),scale=secondary?Math.min(1,.9/secondary):1;
  const twin=state.blend*scale,third=state.thirdBlend*scale;
  return [1-twin-third,twin,third];
}

function compositeGenomeVector() {
  const records=[selectedGenome(),CORPUS_RECORDS.find(record=>record.id===artworks[state.twin].id),CORPUS_RECORDS.find(record=>record.id===artworks[state.third].id)],weights=mixWeights();
  return GENOME_LABELS.map((_,index)=>Math.round(records.reduce((sum,record,source)=>sum+(record?.v[index]||0)*weights[source],0)));
}

function compositeLegacyFeature() {
  const vector=compositeGenomeVector();return [vector[0],vector[3],vector[2],vector[4],vector[1]].map(value=>value/100);
}

function renderMixer() {
  const select=document.getElementById("thirdSelect");if(!select)return;
  if(state.third===state.selected||state.third===state.twin)state.third=artworks.findIndex((_,index)=>index!==state.selected&&index!==state.twin);
  select.innerHTML=artworks.map((artwork,index)=>index===state.selected||index===state.twin?"":`<option value="${index}"${index===state.third?" selected":""}>${artwork.code} / ${artwork.name}</option>`).join("");
  document.getElementById("thirdSource").hidden=state.mixMode!=="triple";
  document.querySelectorAll("[data-mix-mode]").forEach(button=>{const active=button.dataset.mixMode===state.mixMode;button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));});
  document.getElementById("thirdWeightOutput").textContent=`${Math.round(state.thirdBlend*100)}%`;
  const weights=mixWeights(),sources=[artworks[state.selected],artworks[state.twin],artworks[state.third]];
  document.getElementById("mixFormula").innerHTML=sources.slice(0,state.mixMode==="triple"?3:2).map((artwork,index)=>`<span>${artwork.code} ${artwork.name} <b>${Math.round(weights[index]*100)}%</b></span>`).join("")+`<span>= <b>COMPOSITE DNA</b></span>`;
}

function renderComponentPassports() {
  const vector=compositeGenomeVector(),parameterNames=["曲率半径","主标高","边界折率","跨度系数","公共等级","倾斜角","柱网模数","开口率"],grid=document.getElementById("componentPassportGrid");
  if(!grid)return;
  grid.innerHTML=COMPONENT_TYPES.map((item,index)=>{
    const source=vector[index%6],related=vector[(index+2)%6],mapped=Math.round(source*.62+related*.38),unit=index===1?"m":index===5?"°":index===7?"%":"u";
    return `<article class="passport-card"><header><b>${item.name}</b><span>${item.id.toUpperCase()}-${String(index+1).padStart(2,"0")}</span></header><dl><div><dt>合成源数据</dt><dd>${GENOME_LABELS[index%6]} ${source}</dd></div><div><dt>映射权重</dt><dd>${Math.round(source*.62)}:${Math.round(related*.38)}</dd></div><div><dt>${parameterNames[index]}</dt><dd>${mapped}${unit}</dd></div></dl></article>`;
  }).join("");
}

function renderCompositeGene() {
  const svg=document.getElementById("compositeGene");if(!svg)return;
  const vector=compositeGenomeVector(),weights=mixWeights(),sourceVectors=[selectedGenome().v,CORPUS_RECORDS.find(record=>record.id===artworks[state.twin].id).v,CORPUS_RECORDS.find(record=>record.id===artworks[state.third].id).v],colors=["#171717","#d84b9b","#62b8c2"];
  svg.replaceChildren();svg.appendChild(svgEl("rect",{width:720,height:260,fill:"#fbfbfa"}));
  GENOME_LABELS.forEach((label,index)=>{
    const y=30+index*37;appendSvgText(svg,18,y+4,label,{fill:"#333","font-size":10});
    svg.appendChild(svgEl("line",{x1:110,y1:y,x2:650,y2:y,stroke:"#dededb","stroke-width":8,"stroke-linecap":"round"}));
    let cursor=110;sourceVectors.forEach((source,sourceIndex)=>{if(sourceIndex===2&&state.mixMode!=="triple")return;const length=source[index]*weights[sourceIndex]*5.4;svg.appendChild(svgEl("line",{x1:cursor,y1:y,x2:cursor+length,y2:y,stroke:colors[sourceIndex],"stroke-width":8,"stroke-linecap":"butt",opacity:.82}));cursor+=length;});
    const x=110+vector[index]*5.4;svg.appendChild(svgEl("circle",{cx:x,cy:y,r:6,fill:"#fff",stroke:"#d84b9b","stroke-width":2}));appendSvgText(svg,675,y+4,String(vector[index]),{fill:"#d84b9b","font-size":11,"text-anchor":"end"});
  });
  document.getElementById("compositeReadout").innerHTML=GENOME_LABELS.map((label,index)=>`<div><span>${label}</span><strong>${vector[index]}</strong></div>`).join("");
  renderComponentPassports();
}

function renderSchemePreviews() {
  const vector=compositeGenomeVector();
  document.querySelectorAll(".scheme-grid [data-scheme]").forEach(button=>{
    const key=button.dataset.scheme,svg=button.querySelector("svg"),scheme=SCHEMES[key],curve=key==="C"?34:key==="B"?19:6,height=55+vector[1]*.58,density=4+Math.round(scheme.density/18);
    svg.replaceChildren();svg.appendChild(svgEl("rect",{width:320,height:190,fill:"#f8f8f6"}));svg.appendChild(svgEl("path",{d:`M24 154 L64 ${154-height*.55} L126 ${154-height} L190 ${154-height*.76} L270 ${154-height*.42} L296 154 Z`,fill:key==="A"?"#ddd8d0":key==="B"?"#d9e7e6":"#ead4e1",stroke:"#444","stroke-width":1}));
    for(let i=0;i<density;i++){const x=42+i*(238/(density-1));svg.appendChild(svgEl("line",{x1:x,y1:154,x2:x+(key==="C"?Math.sin(i)*curve*.22:0),y2:78+(i%3)*10,stroke:key==="C"?"#d84b9b":"#777","stroke-width":1}));}
    svg.appendChild(svgEl("path",{d:`M24 118 C ${76+curve} ${56-curve*.25}, ${178-curve} ${54+curve*.15}, 296 108`,fill:"none",stroke:"#d84b9b","stroke-width":key==="C"?7:key==="B"?4:2,opacity:.72}));
    appendSvgText(svg,16,22,`${key} / ${scheme.label.toUpperCase()}`,{fill:"#555","font-size":9,"letter-spacing":".1em"});
  });
  const decision=document.getElementById("schemeDecision");if(decision)decision.textContent=`已选择 ${state.scheme} / ${SCHEMES[state.scheme].label}，该方案进入平面、剖面与三维建筑生成。`;
}

function renderSiteMatcher(){
  const grid=document.getElementById("siteMatchGrid");if(!grid)return;const vector=compositeGenomeVector();
  const ranked=SITE_TILES.map(site=>({...site,score:Math.max(0,Math.round(100-vector.reduce((sum,value,index)=>sum+Math.abs(value-site.features[index]),0)/(vector.length*1.25)))})).sort((a,b)=>b.score-a.score);
  grid.innerHTML=ranked.slice(0,3).map((site,index)=>`<button type="button" data-site-match="${site.id}" class="${state.siteType===site.id?"active":""}"><span>${site.code} / MATCH ${String(index+1).padStart(2,"0")}</span><strong>${site.name}</strong><i><b style="width:${site.score}%"></b></i><em>${site.score}%</em><small>${site.note}</small></button>`).join("");
  grid.querySelectorAll("button").forEach(button=>button.addEventListener("click",()=>{state.siteType=button.dataset.siteMatch;state.view="site";document.getElementById("siteType").value=state.siteType;drawSpace();renderSiteMatcher();document.querySelector(".space-stage").scrollIntoView({behavior:"smooth",block:"center"});}));
}

function renderFeedbackTimeline(){
  const timeline=document.getElementById("iterationTimeline");if(!timeline)return;
  const base=`<div class="iteration-card base"><span>V0</span><strong>初始生成</strong><small>${artworks[state.selected].code} / ${state.scheme}</small></div>`;
  timeline.innerHTML=base+state.feedbackIterations.map(item=>`<div class="iteration-card"><span>V${item.version}</span><strong>${item.issue}</strong><small>开敞 ${item.openness} · 采光 ${item.daylight} · 路径 ${item.path}</small></div>`).join("");
}

function captureHumanFeedback(){
  const status=document.getElementById("feedbackStatus");
  if(state.view!=="walk"){state.view="walk";state.zoom=1;drawSpace();status.textContent="已进入第一视角。拖动镜头或使用 W A S D 行走后，再次点击记录反馈。";document.querySelector(".space-stage").scrollIntoView({behavior:"smooth",block:"center"});return;}
  const vector=compositeGenomeVector(),density=Number(densityWeight.value),theory=Number(theoryWeight.value),openness=Math.max(32,Math.min(96,Math.round(96-density*.48+vector[4]*.22))),daylight=Math.max(35,Math.min(97,Math.round(54+(100-vector[5])*.28+theory*.18))),path=Math.max(38,Math.min(98,Math.round(vector[3]*.42+theory*.36+18)));
  const issue=openness<=daylight&&openness<=path?"降低空间拥挤度":daylight<=path?"增加顶部采光":"强化路径连续性";
  state.feedbackIterations.push({version:state.feedbackIterations.length+1,openness,daylight,path,issue,yaw:state.walkYaw,pitch:state.walkPitch});if(state.feedbackIterations.length>3)state.feedbackIterations.shift();
  if(issue==="降低空间拥挤度")densityWeight.value=Math.max(25,density-7);if(issue==="增加顶部采光")conflictWeight.value=Math.max(0,Number(conflictWeight.value)-5);if(issue==="强化路径连续性")theoryWeight.value=Math.min(100,theory+6);
  state.variant=(state.variant+1)%7;updateControls();renderFeedbackTimeline();status.textContent=`V${state.feedbackIterations[state.feedbackIterations.length-1].version} 已生成：${issue}，反馈已写回建筑参数。`;renderPipelineState(`人眼尺度反馈生成 V${state.feedbackIterations.length}`);
}

function renderPipelineState(reason="整条链路已同步") {
  const container=document.getElementById("pipelineState");if(!container)return;
  const weights=mixWeights(),vector=compositeGenomeVector(),sources=[artworks[state.selected],artworks[state.twin],artworks[state.third]],inheritance=document.getElementById("inheritanceScore")?.textContent||"—";
  container.innerHTML=`<span><b>MAIN SAMPLE</b><em>${sources[0].code} ${sources[0].name}</em></span><span><b>${state.mixMode==="triple"?"THREE-WORK MIX":"TWIN MIX"}</b><em>${sources.slice(0,state.mixMode==="triple"?3:2).map((artwork,index)=>`${artwork.code} ${Math.round(weights[index]*100)}%`).join(" + ")}</em></span><span><b>COMPOSITE DNA</b><em>${vector.join(" · ")}</em></span><span><b>COMPONENTS</b><em>8 / 8 已重算</em></span><span><b>SELECTED SCHEME</b><em>${state.scheme} / ${SCHEMES[state.scheme].label}</em></span><span><b>SPATIAL OUTPUT</b><em>${state.ensembleMode?`组合 ${state.ensemble.length} 座`:state.view.toUpperCase()} / ${walkthroughWork().id}</em></span><span class="pipeline-reason"><b>LAST UPDATE</b><em>${reason}</em></span>`;
}

function recomputePipeline(reason="参数变化",includeCards=false) {
  if(includeCards)renderCards();
  renderElementButtons();renderTwinControls();renderGenome();renderMixer();renderCompositeGene();renderSchemeUI();renderSchemePreviews();renderSiteMatcher();renderFeedbackTimeline();renderPrototypeControls();renderEnsembleControls();drawAnalysis();drawPrototype();renderDensityMap();drawSpace();syncAssemblyUI();renderPipelineState(reason);updateFlowLineage();
  localStorage.setItem("phiPipelineState",JSON.stringify({selectedId:artworks[state.selected].id,twinId:artworks[state.twin].id,thirdId:artworks[state.third].id,blend:state.blend,thirdBlend:state.thirdBlend,mixMode:state.mixMode,scheme:state.scheme,variant:state.variant,composite:compositeGenomeVector()}));
}

function renderSchemeUI() {
  const record=selectedGenome();
  document.querySelectorAll("[data-scheme]").forEach(button=>{
    const key=button.dataset.scheme,scheme=SCHEMES[key],active=key===state.scheme;button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));
    const small=button.querySelector("small");if(small)small.textContent=key==="A"?`秩序 ${Math.round((record.v[2]+scheme.theory)/2)} / 曲率 ${record.v[4]}`:key==="B"?`公共性 ${Math.round((record.v[1]+record.v[0])/2)} / 中庭优先`:`形变 ${Math.round((record.v[3]+record.v[4])/2)} / 长路径`;
  });
}

function renderValidation() {
  const scoreNode=document.getElementById("inheritanceScore");if(!scoreNode)return;
  const vector=compositeGenomeVector(),scheme=SCHEMES[state.scheme];
  const golden=Math.max(60,Math.min(98,Math.round(vector[0]*.72+scheme.theory*.24+8)));
  const path=Math.max(58,Math.min(98,Math.round(vector[3]*.54+vector[4]*.24+scheme.density*.28)));
  const score=Math.round(golden*.56+path*.44),delta=(.012+Math.abs(vector[1]-scheme.theory)*.0009).toFixed(3);
  scoreNode.textContent=`${score}%`;
  document.getElementById("centroidDelta").textContent=`${delta} L`;
  document.getElementById("goldenRetention").textContent=`${golden}%`;
  document.getElementById("pathRetention").textContent=`${path}%`;
}

function renderCards() {
  sampleGrid.innerHTML = "";
  const query=(document.getElementById("artworkSearch")?.value||"").trim().toLowerCase();
  const visibleArtworks=artworks.map((artwork,index)=>({artwork,index})).filter(({artwork})=>!query||`${artwork.code} ${artwork.name} ${artwork.original||""} ${artwork.artist} ${artwork.year}`.toLowerCase().includes(query));
  visibleArtworks.forEach(({artwork,index}) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `sample-card${index === state.selected ? " selected-a" : ""}`;
    button.dataset.art = artwork.id;
    button.setAttribute("aria-label", `选择${artwork.artist}的${artwork.name}`);
    const fusionBadge=index<SCULPTURE_FUSION_WORKS.length?`<b class="fusion-map-badge">${SCULPTURE_FUSION_WORKS[index].id}</b>`:"";
    button.innerHTML = `<img class="sample-thumb" src="${artwork.image}" alt="${artwork.artist}，《${artwork.name}》" loading="lazy" decoding="async">${fusionBadge}<span class="sample-meta"><span>${artwork.code} / ${artwork.name}</span><span>${artwork.year}</span></span>`;
    button.addEventListener("click",()=>selectArtwork(index,"资料库"));
    sampleGrid.appendChild(button);
  });
  const count=document.getElementById("artworkCount");if(count)count.textContent=`${visibleArtworks.length} / ${artworks.length} 幅真实画作`;
  const translationLink=document.getElementById("translationLink");
  if(translationLink)translationLink.href=`translation.html?art=${encodeURIComponent(artworks[state.selected].id)}`;
}

function closeArtworkDatabaseOverview() {
  const overview=document.getElementById("artworkDatabaseOverview");
  if(!overview||overview.hidden)return;
  overview.hidden=true;
  document.body.classList.remove("database-overview-open");
}

function openArtworkDatabaseOverview() {
  const overview=document.getElementById("artworkDatabaseOverview"),grid=document.getElementById("artworkOverviewGrid");
  if(!overview||!grid)return;
  const columns=20,rows=Math.ceil(artworks.length/columns);
  grid.style.setProperty("--overview-columns",columns);
  grid.style.setProperty("--overview-rows",rows);
  if(!grid.childElementCount){
    const fragment=document.createDocumentFragment();
    artworks.forEach((artwork,index)=>{
      const button=document.createElement("button");
      button.type="button";
      button.className="database-overview-tile";
      button.title=`${artwork.code} / ${artwork.original||artwork.name} · ${artwork.artist}`;
      button.setAttribute("aria-label",button.title);
      const image=document.createElement("img");
      image.src=artwork.image;
      image.alt="";
      image.decoding="async";
      button.appendChild(image);
      button.addEventListener("click",()=>{closeArtworkDatabaseOverview();selectArtwork(index,"complete database overview");document.getElementById("sampleGrid")?.scrollIntoView({behavior:"smooth",block:"start"});});
      fragment.appendChild(button);
    });
    grid.appendChild(fragment);
  }
  overview.hidden=false;
  document.body.classList.add("database-overview-open");
  document.getElementById("artworkOverviewTitle").textContent=`All ${artworks.length} Artwork Images`;
  document.getElementById("closeArtworkOverview")?.focus();
}

function renderTwinControls() {
  const select=document.getElementById("twinSelect");
  select.innerHTML=artworks.map((artwork,index)=>index===state.selected?"":`<option value="${index}"${index===state.twin?" selected":""}>${artwork.code} / ${artwork.name}</option>`).join("");
  const score=Math.round(compositionSimilarity(artworks[state.selected],artworks[state.twin])*100);
  document.getElementById("twinScore").textContent=`${score}% 相似`;
  document.getElementById("blendOutput").textContent=`${Math.round(state.blend*100)}%`;
  const weights=mixWeights();
  if(document.getElementById("primaryShare"))document.getElementById("primaryShare").textContent=`${Math.round(weights[0]*100)}%`;
  if(document.getElementById("twinShare"))document.getElementById("twinShare").textContent=`${Math.round(weights[1]*100)}%`;
}

function renderElementButtons() {
  const artwork = artworks[state.selected];
  const container = document.getElementById("elementButtons");
  container.innerHTML = "";
  artwork.elements.forEach(element => {
    const button = document.createElement("button");
    const active = state.active.has(element.id);
    button.type = "button";
    button.className = `element-button${active ? " active" : ""}`;
    button.setAttribute("aria-pressed", String(active));
    button.innerHTML = `<span class="element-dot" style="background:${element.color}"></span>${element.label}`;
    button.addEventListener("click", () => {
      if (state.active.has(element.id) && state.active.size > 1) state.active.delete(element.id);
      else state.active.add(element.id);
      markAssemblyDirty("画作特征选择已变化。 ");recomputePipeline(`提取特征已更新：${element.label}`);
    });
    container.appendChild(button);
  });
}

function markAssemblyDirty(message="参数已进入实时三维模型。") {
  state.assembled=true;
  const status=document.getElementById("assemblyStatus");
  if(status){status.textContent=message.replace("请重新组合建筑。","已实时更新三维建筑。");status.classList.add("ready");}
  ["exportSvgButton","exportObjButton"].forEach(id=>{const button=document.getElementById(id);if(button)button.disabled=false;});
}

function syncAssemblyUI() {
  const status=document.getElementById("assemblyStatus");
  if(status&&state.assembled&&state.prototype==="all"){status.textContent=`实时组合：${state.components.size} 类构件共享同一密度场。`;status.classList.add("ready");}
  ["exportSvgButton","exportObjButton"].forEach(id=>{const button=document.getElementById(id);if(button)button.disabled=false;});
  const weights=mixWeights();document.getElementById("primaryShare").textContent=`${Math.round(weights[0]*100)}%`;
  document.getElementById("twinShare").textContent=`${Math.round(weights[1]*100)}%`;
}

function renderPrototypeControls() {
  const container=document.getElementById("prototypeButtons");container.innerHTML="";
  const all=document.createElement("button");all.type="button";all.className=`prototype-button prototype-all${state.prototype==="all"?" active":""}`;all.innerHTML="<span class=\"mapping-source\">全部已确认构件</span><i>组合</i><b>完整建筑</b><small>八类构件围绕同一密度场形成一座建筑</small>";
  all.addEventListener("click",()=>{state.prototype="all";state.view="model";renderPrototypeControls();drawSpace();});container.appendChild(all);
  COMPONENT_TYPES.forEach(item=>{
    const button=document.createElement("button");button.type="button";button.className=`prototype-button${state.prototype===item.id?" active":""}`;button.innerHTML=`<span class="mapping-source">${item.source}</span><i>生成</i><b>${item.name}</b><small>${item.rule}</small>`;
    button.addEventListener("click",()=>{state.prototype=item.id;state.view="model";renderPrototypeControls();drawSpace();});
    container.appendChild(button);
  });
}

function prototypeText(group,x,y,value,color="#eef2f4",size=10) { const node=svgEl("text",{x,y,fill:color,"font-size":size,"letter-spacing":".08em"});node.textContent=value;group.appendChild(node);return node; }

function drawPrototype() {
  const group=document.getElementById("prototypeGeometry");if(!group)return;group.innerHTML="";
  const item=COMPONENT_TYPES.find(entry=>entry.id===state.prototype)||COMPONENT_TYPES[0],primary=artworks[state.selected],twin=artworks[state.twin],mix=state.blend;
  const feature=compositeLegacyFeature(),random=seededRandom(7001+state.selected*101+state.twin*41+state.third*23+state.variant*17+COMPONENT_TYPES.indexOf(item)*13);
  group.appendChild(svgEl("rect",{x:0,y:0,width:720,height:360,fill:"#11151a"}));
  for(let x=40;x<720;x+=40)group.appendChild(svgEl("line",{x1:x,y1:0,x2:x,y2:360,stroke:"#283038","stroke-width":.55}));
  for(let y=40;y<360;y+=40)group.appendChild(svgEl("line",{x1:0,y1:y,x2:720,y2:y,stroke:"#283038","stroke-width":.55}));
  const pink=primary.palette[2]||"#e96aa8",cyan=twin.palette[1]||"#83c8cd",gold="#efc966";
  if(item.id==="path"){
    const points=[];for(let i=0;i<11;i++){const t=i/10;points.push({x:55+t*610,y:245-Math.sin(t*Math.PI*(1.2+feature[1]))*125+(random()-.5)*28});}
    polyline(group,points,{stroke:"#090b0e","stroke-width":30,"stroke-linecap":"round","stroke-linejoin":"round"});polyline(group,points,{stroke:pink,"stroke-width":8,"stroke-linecap":"round"});
    points.filter((_,i)=>i%2===0).forEach((p,i)=>group.appendChild(svgEl("circle",{cx:p.x,cy:p.y,r:7+i%2*3,fill:cyan,stroke:"#fff","stroke-width":1})));
  }
  if(item.id==="floor"){
    [92,145,218,275].forEach((y,index)=>{const gap=65+feature[index%feature.length]*70;group.appendChild(svgEl("path",{d:`M55 ${y} H${330-gap/2} M${330+gap/2} ${y} H665`,stroke:index%2?cyan:pink,"stroke-width":10-index,opacity:.75,fill:"none"}));});
    [138,222].forEach(x=>group.appendChild(svgEl("line",{x1:x,y1:55,x2:x,y2:310,stroke:gold,"stroke-width":1.4,"stroke-dasharray":"5 6"})));
  }
  if(item.id==="wall"){
    for(let i=0;i<7;i++){const x=70+i*92,curve=25+feature[i%5]*55;svgPath(group,`M ${x} 300 C ${x-curve} 245, ${x+curve} 155, ${x+(i%2?35:-25)} 55 L ${x+(i%2?70:30)} 55 C ${x+curve+30} 155, ${x-curve+50} 245, ${x+45} 300 Z`,{fill:i%2?`${cyan}66`:`${pink}77`,stroke:i%2?cyan:pink,"stroke-width":1.2});}
  }
  if(item.id==="roof"){
    svgPath(group,"M45 270 C130 245 150 105 285 128 C390 146 385 48 515 72 C600 88 625 170 680 214 L680 285 C590 245 510 210 420 238 C310 270 195 217 45 300 Z",{fill:`${pink}55`,stroke:pink,"stroke-width":2.2});
    [170,340,520].forEach((x,i)=>group.appendChild(svgEl("ellipse",{cx:x,cy:168-i*25,rx:52+i*8,ry:22+i*4,fill:"#11151a",stroke:cyan,"stroke-width":1.4})));
  }
  if(item.id==="room"){
    [[150,210,.92],[285,135,.76],[400,230,.61],[545,120,.48],[600,255,.34]].forEach(([x,y,w],i)=>{const r=34+w*48;group.appendChild(svgEl("ellipse",{cx:x,cy:y,rx:r,ry:r*(.62+feature[i%5]*.2),fill:i<2?`${pink}72`:`${cyan}62`,stroke:i<2?pink:cyan,"stroke-width":1.4}));prototypeText(group,x-r*.35,y+4,i<2?"PUBLIC":"ROOM","#fff",8);});
  }
  if(item.id==="truss"){
    for(let i=0;i<8;i++){const x=55+i*86;group.appendChild(svgEl("line",{x1:x,y1:292,x2:x+65,y2:68+(i%2)*48,stroke:i%2?cyan:pink,"stroke-width":2}));group.appendChild(svgEl("line",{x1:x+65,y1:68+(i%2)*48,x2:x+86,y2:292,stroke:i%2?cyan:pink,"stroke-width":2}));}
    [95,190,292].forEach(y=>group.appendChild(svgEl("line",{x1:45,y1:y,x2:680,y2:y,stroke:gold,"stroke-width":1,"stroke-dasharray":"6 6"})));
  }
  if(item.id==="core"){
    [275,445].forEach((x,i)=>{group.appendChild(svgEl("rect",{x:x-38,y:42,width:76,height:270,fill:i?`${cyan}38`:`${pink}42`,stroke:i?cyan:pink,"stroke-width":2}));for(let y=75;y<310;y+=45)group.appendChild(svgEl("line",{x1:x-38,y1:y,x2:x+38,y2:y,stroke:"#dce1e4","stroke-width":.8}));});
    for(let x=80;x<680;x+=65)group.appendChild(svgEl("line",{x1:x,y1:65,x2:x,y2:312,stroke:"#7f8a93","stroke-width":.8,opacity:.55}));
  }
  if(item.id==="facade"){
    for(let i=0;i<13;i++){const x=42+i*49,w=43,opacity=.18+feature[i%5]*.55;group.appendChild(svgEl("rect",{x,y:62+(i%3)*12,width:w,height:238-(i%3)*18,fill:i%3?cyan:pink,opacity,stroke:"#dce8eb","stroke-width":.6}));if(i%3===0)group.appendChild(svgEl("rect",{x:x+9,y:112,width:w-18,height:68,fill:"#11151a",stroke:gold,"stroke-width":.7}));}
  }
  prototypeText(group,22,27,`${primary.code} STRUCTURE ${(1-mix)*100|0}% / ${twin.code} DEFORMATION ${mix*100|0}%`,"#aab4ba",9);
  document.getElementById("prototypeName").textContent=item.name;
  document.getElementById("prototypeSource").textContent=item.source;
  document.getElementById("prototypeRule").textContent=item.rule;
}

function fieldWeights(){return {golden:Number(document.getElementById("goldenFieldWeight").value)/100,saliency:Number(document.getElementById("saliencyFieldWeight").value)/100,path:Number(document.getElementById("pathFieldWeight").value)/100};}

function renderDensityMap() {
  const group=document.getElementById("densityGeometry");if(!group)return;group.innerHTML="";
  const primary=artworks[state.selected],twin=artworks[state.twin],third=artworks[state.third],mixWeightsValue=mixWeights(),weights=fieldWeights(),random=seededRandom(5107+state.selected*131+state.twin*47+state.third*29+state.variant*19),primaryPath=PATH_POINTS[primary.type],twinPath=PATH_POINTS[twin.type],thirdPath=PATH_POINTS[third.type];
  group.appendChild(svgEl("rect",{x:0,y:0,width:720,height:430,fill:"#101419"}));
  const intersections=[[.382,.382],[.618,.382],[.382,.618],[.618,.618]],nodes=[];
  intersections.forEach(([x,y],i)=>nodes.push({x:70+x*580,y:36+y*350,w:weights.golden*(.72+i*.07),kind:"gold"}));
  primaryPath.forEach(([x,y],i)=>nodes.push({x:70+x*580,y:36+y*350,w:weights.saliency*(.95-i*.1),kind:"primary"}));
  twinPath.forEach(([x,y],i)=>nodes.push({x:70+x*580,y:36+y*350,w:weights.saliency*mixWeightsValue[1]*(.8-i*.08),kind:"twin"}));
  if(state.mixMode==="triple")thirdPath.forEach(([x,y],i)=>nodes.push({x:70+x*580,y:36+y*350,w:weights.saliency*mixWeightsValue[2]*(.8-i*.08),kind:"third"}));
  const heat=svgEl("g",{filter:"url(#fieldBlur)"});group.appendChild(heat);
  nodes.forEach((node,i)=>{const radius=35+node.w*78;heat.appendChild(svgEl("circle",{cx:node.x,cy:node.y,r:radius,fill:node.kind==="gold"?"#f0c95d":node.kind==="primary"?"#ef5aa8":node.kind==="third"?"#9b7ad1":"#67cdd0",opacity:.13+node.w*.26}));});
  const route=primaryPath.map(([x,y],i)=>({x:70+(x*mixWeightsValue[0]+twinPath[i][0]*mixWeightsValue[1]+thirdPath[i][0]*mixWeightsValue[2])*580,y:36+(y*mixWeightsValue[0]+twinPath[i][1]*mixWeightsValue[1]+thirdPath[i][1]*mixWeightsValue[2])*350}));
  if(route.length>1){polyline(group,route,{stroke:"rgba(0,0,0,.75)","stroke-width":18+weights.path*22,"stroke-linecap":"round","stroke-linejoin":"round"});polyline(group,route,{stroke:"#81d3d1","stroke-width":2+weights.path*5,"stroke-linecap":"round","stroke-dasharray":"8 5"});}
  intersections.forEach(([x,y])=>{const px=70+x*580,py=36+y*350;group.appendChild(svgEl("rect",{x:px-5,y:py-5,width:10,height:10,fill:"#f0c95d",transform:`rotate(45 ${px} ${py})`}));});
  const sorted=[...nodes].sort((a,b)=>b.w-a.w),programs=["公共大厅","中央中庭","交通核心","主展厅","工作室","屋顶温室"];
  sorted.slice(0,6).forEach((node,index)=>{group.appendChild(svgEl("circle",{cx:node.x,cy:node.y,r:12+node.w*15,fill:"none",stroke:index<2?"#ff7eba":"#e6ecef","stroke-width":1.1,"stroke-dasharray":index<3?"none":"4 4"}));prototypeText(group,node.x+16,node.y-10,programs[index],index<2?"#ff9cca":"#e6ecef",8);});
  [[.5,.5],[.23,.72]].forEach(([x,y],i)=>{const px=70+x*580,py=36+y*350;group.appendChild(svgEl("circle",{cx:px,cy:py,r:21+i*8,fill:"#101419",stroke:"#fff","stroke-width":1,"stroke-dasharray":"3 4"}));prototypeText(group,px+25,py+4,i?"采光井":"庭院","#cdd5d9",8);});
  for(let i=0;i<7;i++){const y=45+i*53;svgPath(group,`M35 ${y} C ${160+random()*70} ${y-25}, ${480+random()*80} ${y+25}, 690 ${y-8}`,{fill:"none",stroke:"#56616a","stroke-width":.55,opacity:.55});}
  prototypeText(group,18,24,"COMPOSITION DENSITY FIELD / GOLDEN + SALIENCY + PATH","#aab4ba",9);
  document.getElementById("goldenFieldOutput").textContent=`${Math.round(weights.golden*100)}%`;
  document.getElementById("saliencyFieldOutput").textContent=`${Math.round(weights.saliency*100)}%`;
  document.getElementById("pathFieldOutput").textContent=`${Math.round(weights.path*100)}%`;
}

function fitArtwork(artwork) {
  const [width, height] = artwork.dimensions;
  const area = { x: 36, y: 34, width: 648, height: 452 };
  const ratio = width / height;
  const areaRatio = area.width / area.height;
  if (ratio > areaRatio) {
    const drawHeight = area.width / ratio;
    return { x: area.x, y: area.y + (area.height - drawHeight) / 2, width: area.width, height: drawHeight };
  }
  const drawWidth = area.height * ratio;
  return { x: area.x + (area.width - drawWidth) / 2, y: area.y, width: drawWidth, height: area.height };
}

function pointIn(rect, x, y) { return { x: rect.x + rect.width * x, y: rect.y + rect.height * y }; }

function drawGoldenGrid(rect) {
  const layer = document.getElementById("goldenLayer");
  layer.innerHTML = "";
  const specs = [
    { id:"v38", x1:rect.x+rect.width*.382, y1:rect.y, x2:rect.x+rect.width*.382, y2:rect.y+rect.height, tx:rect.x+rect.width*.382+5, ty:rect.y+16 },
    { id:"v62", x1:rect.x+rect.width*.618, y1:rect.y, x2:rect.x+rect.width*.618, y2:rect.y+rect.height, tx:rect.x+rect.width*.618+5, ty:rect.y+16 },
    { id:"h38", x1:rect.x, y1:rect.y+rect.height*.382, x2:rect.x+rect.width, y2:rect.y+rect.height*.382, tx:rect.x+5, ty:rect.y+rect.height*.382-6 },
    { id:"h62", x1:rect.x, y1:rect.y+rect.height*.618, x2:rect.x+rect.width, y2:rect.y+rect.height*.618, tx:rect.x+5, ty:rect.y+rect.height*.618-6 }
  ];
  specs.forEach(spec => {
    const color = spec.id.startsWith("v") ? "#83c8cd" : "#efc966";
    layer.appendChild(svgEl("line", { x1:spec.x1, y1:spec.y1, x2:spec.x2, y2:spec.y2, stroke:color }));
    const label=svgEl("text",{x:spec.tx,y:spec.ty,fill:color});label.textContent=spec.id.toUpperCase();layer.appendChild(label);
  });
  const x = rect.x + rect.width * .618;
  const y = rect.y + rect.height * .618;
  const spiralColor="#e96aa8";
  svgPath(layer, `M ${x} ${y} C ${x} ${rect.y + rect.height * .22}, ${rect.x + rect.width} ${rect.y + rect.height * .22}, ${rect.x + rect.width} ${y} C ${rect.x + rect.width} ${rect.y + rect.height}, ${rect.x + rect.width * .45} ${rect.y + rect.height}, ${rect.x + rect.width * .45} ${rect.y + rect.height * .52} C ${rect.x + rect.width * .45} ${rect.y}, ${rect.x} ${rect.y}, ${rect.x} ${rect.y + rect.height * .52}`, {stroke:spiralColor,"stroke-width":2.2});
  const spiralLabel=svgEl("text",{x:rect.x+rect.width*.47,y:rect.y+rect.height*.5,fill:spiralColor});spiralLabel.textContent="φ-S";layer.appendChild(spiralLabel);
}

function drawAnalysis() {
  const artwork = artworks[state.selected];
  const twinArtwork = artworks[state.twin];
  const rect = fitArtwork(artwork);
  const originalLayer = document.getElementById("originalArtworkLayer");
  const artLayer = document.getElementById("artworkLayer");
  const saliency = document.getElementById("saliencyLayer");
  const composition = document.getElementById("compositionLayer");
  const pathLayer = document.getElementById("pathLayer");
  const direction = document.getElementById("directionLayer");
  originalLayer.innerHTML = "";
  artLayer.innerHTML = "";
  saliency.innerHTML = "";
  composition.innerHTML = "";
  pathLayer.innerHTML = "";
  direction.innerHTML = "";
  originalLayer.appendChild(svgEl("rect", { x: 0, y: 0, width: 720, height: 520, fill: "#141414" }));
  originalLayer.appendChild(svgEl("image", { href: artwork.image, x: rect.x, y: rect.y, width: rect.width, height: rect.height, preserveAspectRatio: "none" }));
  originalLayer.appendChild(svgEl("rect", { x: rect.x, y: rect.y, width: rect.width, height: rect.height, fill: "none", stroke: "#f1ede4", "stroke-width": 1, opacity: .7 }));
  artLayer.appendChild(svgEl("rect", { x: 0, y: 0, width: 720, height: 520, fill: "#f7f6f2" }));
  artLayer.appendChild(svgEl("image", { href: artwork.image, x: rect.x, y: rect.y, width: rect.width, height: rect.height, preserveAspectRatio: "none", opacity:.14 }));
  artLayer.appendChild(svgEl("rect", { x: rect.x, y: rect.y, width: rect.width, height: rect.height, fill: "none", stroke: "#161616", "stroke-width": 1, opacity: .42 }));
  drawGoldenGrid(rect);
  const active = id => state.active.has(id);
  const stroke = (color, width = 2) => ({ fill: "none", stroke: color, "stroke-width": width, opacity: .95 });

  if (artwork.type === "venus") {
    if (active("shell")) {
      const c = pointIn(rect, .5, .75);
      composition.appendChild(svgEl("ellipse", { cx: c.x, cy: c.y, rx: rect.width * .14, ry: rect.height * .09, ...stroke("#e6c77f", 2.5) }));
      for (let i = -4; i <= 4; i++) { const end = pointIn(rect, .5 + i * .025, .82 - Math.abs(i) * .008); composition.appendChild(svgEl("line", { x1: c.x, y1: c.y, x2: end.x, y2: end.y, stroke: "#e6c77f", "stroke-width": 1.1 })); }
    }
    if (active("figure")) svgPath(composition, `M ${pointIn(rect,.5,.18).x} ${pointIn(rect,.5,.18).y} C ${pointIn(rect,.43,.34).x} ${pointIn(rect,.43,.34).y}, ${pointIn(rect,.45,.67).x} ${pointIn(rect,.45,.67).y}, ${pointIn(rect,.5,.75).x} ${pointIn(rect,.5,.75).y} C ${pointIn(rect,.57,.62).x} ${pointIn(rect,.57,.62).y}, ${pointIn(rect,.58,.34).x} ${pointIn(rect,.58,.34).y}, ${pointIn(rect,.5,.18).x} ${pointIn(rect,.5,.18).y}`, { ...stroke("#ff6746", 2.4), fill: "rgba(255,103,70,.1)" });
    if (active("wind")) svgPath(direction, `M ${pointIn(rect,.03,.47).x} ${pointIn(rect,.03,.47).y} C ${pointIn(rect,.14,.26).x} ${pointIn(rect,.14,.26).y}, ${pointIn(rect,.29,.35).x} ${pointIn(rect,.29,.35).y}, ${pointIn(rect,.43,.53).x} ${pointIn(rect,.43,.53).y}`, stroke("#88d8e2", 3));
    if (active("shore")) svgPath(composition, `M ${pointIn(rect,.71,.13).x} ${pointIn(rect,.71,.13).y} C ${pointIn(rect,.82,.3).x} ${pointIn(rect,.82,.3).y}, ${pointIn(rect,.77,.61).x} ${pointIn(rect,.77,.61).y}, ${pointIn(rect,.98,.74).x} ${pointIn(rect,.98,.74).y}`, stroke("#82b285", 3));
  }
  if (artwork.type === "mona") {
    if (active("pyramid")) composition.appendChild(svgEl("polygon", { points: [pointIn(rect,.5,.14),pointIn(rect,.25,.84),pointIn(rect,.76,.84)].map(p=>`${p.x},${p.y}`).join(" "), ...stroke("#e7ba72", 2.4), fill: "rgba(231,186,114,.08)" }));
    if (active("face")) { const p = pointIn(rect,.5,.29); composition.appendChild(svgEl("ellipse", { cx:p.x,cy:p.y,rx:rect.width*.105,ry:rect.height*.095,...stroke("#ff7454",2.4) })); }
    if (active("river")) svgPath(direction, `M ${pointIn(rect,.78,.22).x} ${pointIn(rect,.78,.22).y} C ${pointIn(rect,.67,.39).x} ${pointIn(rect,.67,.39).y}, ${pointIn(rect,.75,.55).x} ${pointIn(rect,.75,.55).y}, ${pointIn(rect,.61,.69).x} ${pointIn(rect,.61,.69).y}`, stroke("#76c7d2",3));
    if (active("horizon")) [.42,.51].forEach((y,i)=>composition.appendChild(svgEl("line",{x1:rect.x,y1:rect.y+rect.height*y,x2:rect.x+rect.width,y2:rect.y+rect.height*(y+(i?-.025:.025)),stroke:"#9fbd91","stroke-width":2,opacity:.9})));
  }
  if (artwork.type === "athens") {
    const vanishing = pointIn(rect,.5,.46);
    if (active("vanishing")) {
      composition.appendChild(svgEl("circle", { cx:vanishing.x,cy:vanishing.y,r:8,fill:"#ff6746",stroke:"#fff","stroke-width":1.2 }));
      [[.02,.05],[.98,.05],[.05,.96],[.95,.96]].forEach(([x,y])=>direction.appendChild(svgEl("line",{x1:pointIn(rect,x,y).x,y1:pointIn(rect,x,y).y,x2:vanishing.x,y2:vanishing.y,stroke:"#ff8a70","stroke-width":1.2,opacity:.8})));
    }
    if (active("arches")) [0,.12,.22].forEach((inset,i)=>svgPath(composition,`M ${pointIn(rect,.17+inset,.48).x} ${pointIn(rect,.17+inset,.48).y} Q ${pointIn(rect,.5,.02+inset*.5).x} ${pointIn(rect,.5,.02+inset*.5).y} ${pointIn(rect,.83-inset,.48).x} ${pointIn(rect,.83-inset,.48).y}`,stroke("#8fd2e1",2.3-i*.3)));
    if (active("stairs")) [.63,.71,.8].forEach(y=>composition.appendChild(svgEl("line",{x1:pointIn(rect,.12,y).x,y1:pointIn(rect,.12,y).y,x2:pointIn(rect,.88,y).x,y2:pointIn(rect,.88,y).y,stroke:"#e2be7c","stroke-width":2.1,opacity:.9})));
    if (active("figures")) [[.32,.67],[.43,.61],[.5,.57],[.57,.61],[.69,.67]].forEach(([x,y],i)=>{const p=pointIn(rect,x,y);composition.appendChild(svgEl("circle",{cx:p.x,cy:p.y,r:5+i%2*2,fill:"#d97987",stroke:"#fff","stroke-width":.8}))});
  }
  if (artwork.type === "wave") {
    if (active("curl")) svgPath(composition,`M ${pointIn(rect,.08,.67).x} ${pointIn(rect,.08,.67).y} C ${pointIn(rect,.2,.17).x} ${pointIn(rect,.2,.17).y}, ${pointIn(rect,.72,.01).x} ${pointIn(rect,.72,.01).y}, ${pointIn(rect,.69,.42).x} ${pointIn(rect,.69,.42).y} C ${pointIn(rect,.67,.62).x} ${pointIn(rect,.67,.62).y}, ${pointIn(rect,.45,.5).x} ${pointIn(rect,.45,.5).y}, ${pointIn(rect,.53,.37).x} ${pointIn(rect,.53,.37).y}`,stroke("#63b8e7",3.2));
    if (active("foam")) [[.68,.21],[.73,.18],[.79,.22],[.62,.29],[.57,.2]].forEach(([x,y],i)=>{const p=pointIn(rect,x,y);svgPath(composition,`M ${p.x-10} ${p.y+8} Q ${p.x} ${p.y-12-i*2} ${p.x+10} ${p.y+3}`,stroke("#f5f1e7",1.8))});
    if (active("boats")) [[.28,.69,.55,.63],[.22,.8,.52,.73],[.43,.65,.72,.58]].forEach(([x1,y1,x2,y2])=>direction.appendChild(svgEl("line",{x1:pointIn(rect,x1,y1).x,y1:pointIn(rect,x1,y1).y,x2:pointIn(rect,x2,y2).x,y2:pointIn(rect,x2,y2).y,stroke:"#e0ad70","stroke-width":3,opacity:.95})));
    if (active("fuji")) composition.appendChild(svgEl("polygon",{points:[pointIn(rect,.73,.43),pointIn(rect,.64,.64),pointIn(rect,.82,.64)].map(p=>`${p.x},${p.y}`).join(" "),...stroke("#f1dfb7",2),fill:"rgba(241,223,183,.1)"}));
  }

  const pathPoints = artwork.elements.map((element,index)=>({element,point:pointIn(rect,...PATH_POINTS[artwork.type][index])})).filter(item=>state.active.has(item.element.id)).map(item=>item.point);
  pathPoints.forEach((point,index)=>saliency.appendChild(svgEl("ellipse",{cx:point.x,cy:point.y,rx:34-index*3,ry:25-index*2,fill:index%2?"rgba(255,79,121,.34)":"rgba(255,204,91,.3)"})));
  if (pathPoints.length > 1) polyline(pathLayer,pathPoints,{stroke:"#ffffff","stroke-width":1.7,"stroke-dasharray":"4 7",opacity:.86});
  pathPoints.forEach((point,index)=>pathLayer.appendChild(svgEl("circle",{cx:point.x,cy:point.y,r:Math.max(4,9-index*1.2),fill:"rgba(10,10,10,.45)",stroke:"#fff","stroke-width":1.6})));
  const ratio = artworkRatio(artwork);
  document.getElementById("labelA").textContent = `${artwork.code} / ${artwork.artist} / ${artwork.year}`;
  document.getElementById("artSourceLink").href = artwork.source;
  document.getElementById("pairSummary").textContent = `左：《${artwork.name}》原画；右：从原画独立提取的黄金关系、显著性、轮廓与构图路径。`;
  document.getElementById("metricPhi").textContent = ratio.toFixed(3);
  document.getElementById("metricPhiDelta").textContent = Math.abs(PHI-ratio).toFixed(3);
  document.getElementById("metricConflict").textContent = `${state.active.size} / ${artwork.elements.length}`;
}

function createSpaceContext() {
  const orbit = Number(document.getElementById("orbitWeight").value) * Math.PI / 180;
  const scale = 5.05;
  const originY = 420;
  return {
    project(x,y,z=0) { return { x: 360 + (x-y)*Math.cos(orbit)*scale, y: originY + (x+y)*Math.sin(orbit)*scale*.7-z*scale*.93 }; },
    theory: Number(document.getElementById("theoryWeight").value)/100,
    openness: Number(document.getElementById("conflictWeight").value)/100,
    density: Number(document.getElementById("densityWeight").value)/100,
    siteRadius: 55
  };
}

function drawSiteBase(group, ctx, color="#778087") {
  const p=ctx.project;
  const boundary=[];
  for(let i=0;i<40;i++){const a=Math.PI*2*i/40;const radius=ctx.siteRadius+(i%3)*1.8;boundary.push(p(Math.cos(a)*radius,Math.sin(a)*radius*.72,0));}
  polygon(group,boundary,{fill:"#171b20",stroke:color,"stroke-width":1.1,opacity:.96});
  for(let r=14;r<=ctx.siteRadius-4;r+=9){const contour=[];for(let i=0;i<36;i++){const a=Math.PI*2*i/36;contour.push(p(Math.cos(a)*r,Math.sin(a)*r*.72,.15));}polyline(group,[...contour,contour[0]],{stroke:"#778087","stroke-width":.55,opacity:.22});}
}

function localContext(ctx,offsetX,offsetY,scale) {
  return { ...ctx, project(x,y,z=0){return ctx.project(offsetX+x*scale,offsetY+y*scale,z*scale);}, density:Math.max(.3,ctx.density*.82), siteRadius:44 };
}

function drawArtworkForm(group,ctx,artwork,random) {
  if(artwork.type==="venus") return drawVenusSpace(group,ctx,random);
  if(artwork.type==="mona") return drawMonaSpace(group,ctx,random);
  if(artwork.type==="athens") return drawAthensSpace(group,ctx,random);
  return drawWaveSpace(group,ctx,random);
}

function drawDensityField(group,ctx,artwork,random) {
  const p=ctx.project,colors=["#273d36","#354b40",artwork.palette[1]],nodes=[];
  for(let i=0;i<19;i++){
    const angle=i*2.399+random()*.4,radius=10+Math.sqrt(i/18)*54,x=Math.cos(angle)*radius,y=Math.sin(angle)*radius*.62;
    const ring=[];for(let k=0;k<18;k++){const a=Math.PI*2*k/18,rr=5+random()*4+(i%4)*1.1;ring.push(p(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.7,.2));}
    polygon(group,ring,{fill:colors[i%colors.length],opacity:.14+(i%3)*.035,stroke:"#6c8b7d","stroke-width":.45});nodes.push({x,y,weight:.35+random()*.65});
  }
  return nodes;
}

function drawSiteNetwork(group,ctx,artwork,random) {
  const p=ctx.project;
  const clusters=[[-42,-18,.3],[-17,-27,.42],[12,-23,.48],[39,-11,.34],[-31,13,.36],[-2,12,.56],[27,18,.4],[47,28,.27],[-48,31,.24]];
  const route=clusters.map(([x,y],index)=>p(x,y,index%3*.8+.5));
  polyline(group,route,{stroke:"#090c0f","stroke-width":17,opacity:.96,"stroke-linecap":"round","stroke-linejoin":"round"});
  polyline(group,route,{stroke:"#ff5c35","stroke-width":4.4,opacity:.82,"stroke-linecap":"round","stroke-linejoin":"round"});
  clusters.forEach(([ox,oy,scale],index)=>{
    const cluster=svgEl("g",{opacity:index===5?1:.72});group.appendChild(cluster);
    drawArtworkForm(cluster,localContext(ctx,ox,oy,scale),artwork,random);
    const center=p(ox,oy,.8);group.appendChild(svgEl("circle",{cx:center.x,cy:center.y,r:index===5?5:3,fill:index===5?"#ff5c35":"#edc15a",stroke:"#fff","stroke-width":.7}));
  });
  const labels=[[clusters[0],"ENTRY"],[clusters[5],"COMMON HALL"],[clusters[7],"LOOKOUT"]];
  labels.forEach(([[x,y],label])=>{const a=p(x,y,2),textNode=svgEl("text",{x:a.x+6,y:a.y-6,fill:"#f4eee2","font-size":7,"letter-spacing":".12em","paint-order":"stroke",stroke:"#11151a","stroke-width":3});textNode.textContent=label;group.appendChild(textNode);});
  return [`九个构件簇沿构图交汇点布置 → 形成入口、公共厅与观景节点`,`画作元素在不同尺度重复、旋转与叠合 → 形成建筑群而非单一物件`];
}

function drawInteriorScale(group,ctx,artwork,random) {
  const p=ctx.project;
  const floor=[];for(let i=0;i<28;i++){const a=Math.PI*2*i/28;floor.push(p(Math.cos(a)*46,Math.sin(a)*29,0));}polygon(group,floor,{fill:"#101318",stroke:"#6e777b","stroke-width":1});
  const local=localContext(ctx,-2,2,1.08),rules=drawArtworkForm(group,local,artwork,random);
  const walk=[];for(let i=0;i<18;i++){const t=i/17;walk.push(p(-38+t*76,18-Math.sin(t*Math.PI)*21,1+t*3));}polyline(group,walk,{stroke:"#080a0d","stroke-width":18,opacity:.95,"stroke-linecap":"round"});polyline(group,walk,{stroke:"#ff5c35","stroke-width":5,opacity:.9,"stroke-linecap":"round"});
  [[-24,12],[0,-2],[20,8],[33,-10]].forEach(([x,y],index)=>{const base=p(x,y,1),head=p(x,y,6+index%2);group.appendChild(svgEl("line",{x1:base.x,y1:base.y,x2:head.x,y2:head.y,stroke:"#f4e7d4","stroke-width":2.4}));group.appendChild(svgEl("circle",{cx:head.x,cy:head.y,r:2.2,fill:"#ffb092"}));});
  rules.unshift("建筑构件放大到身体尺度 → 路径、屋面、墙体与采光共同形成室内体验");
  return rules;
}

function drawVenusSpace(group,ctx,random){
  const p=ctx.project,active=id=>state.active.has(id),rules=[];
  if(active("shell")){
    const ribCount=10+Math.round(ctx.density*16),center=p(0,10,2),edge=[];
    for(let i=0;i<ribCount;i++){const t=i/(ribCount-1),theta=(-.92+t*1.84)*Math.PI,x=Math.cos(theta)*31,y=10+Math.sin(theta)*18,z=3+Math.sin(t*Math.PI)*18*(.65+ctx.theory*.55),end=p(x,y,z),control=p(x*.45,y-7,z+8+ctx.openness*6);svgPath(group,`M ${center.x} ${center.y} Q ${control.x} ${control.y} ${end.x} ${end.y}`,{fill:"none",stroke:"#e6c77f","stroke-width":1.2,opacity:.78});edge.push(end);if(i>0&&i%2===0)polygon(group,[center,edge[i-1],end],{fill:i%4===0?"#d8b06a":"#7fa9a0",opacity:.1,stroke:"none"});}
    polyline(group,edge,{stroke:"#f0d798","stroke-width":2.5,opacity:.9});rules.push(`贝壳的${ribCount}条放射纹 → 扇形屋面肋架`);
  }
  if(active("figure")){
    const head=p(0,2,28);svgPath(group,`M ${p(-5,4,2).x} ${p(-5,4,2).y} C ${p(-8,0,11).x} ${p(-8,0,11).y}, ${p(-4,2,24).x} ${p(-4,2,24).y}, ${head.x} ${head.y} C ${p(5,1,23).x} ${p(5,1,23).y}, ${p(7,5,10).x} ${p(7,5,10).y}, ${p(5,4,2).x} ${p(5,4,2).y} Z`,{fill:"#d9785f",opacity:.72,stroke:"#ffd8bd","stroke-width":1.1});group.appendChild(svgEl("ellipse",{cx:head.x,cy:head.y,rx:5,ry:5,fill:"#edb38f",stroke:"#fff0dc","stroke-width":.8}));rules.push("人物中轴 → 竖向礼仪核心与天窗");
  }
  if(active("wind")){for(let i=0;i<5;i++){const a=p(-42,-14+i*2,3+i*.7),b=p(-18,-6+i,9+i),c=p(-3,0,10+i*.7);svgPath(group,`M ${a.x} ${a.y} C ${p(-34,-22+i,8).x} ${p(-34,-22+i,8).y}, ${b.x} ${b.y}, ${c.x} ${c.y}`,{fill:"none",stroke:"#86d1d7","stroke-width":1.3+i*.25,opacity:.75});}rules.push("风神衣褶与吹拂方向 → 五条悬浮流线");}
  if(active("shore")){const segments=9,top=[],bottom=[];for(let i=0;i<segments;i++){const t=i/(segments-1),x=18+t*25,y=-22+t*44,z=6+Math.sin(t*Math.PI)*10;top.push(p(x,y,z));bottom.push(p(x,y,0));}polygon(group,[...top,...bottom.reverse()],{fill:"#6e9172",opacity:.35,stroke:"#9cc49e","stroke-width":1});top.forEach((pt,i)=>{const base=bottom[bottom.length-1-i];group.appendChild(svgEl("line",{x1:base.x,y1:base.y,x2:pt.x,y2:pt.y,stroke:"#b1d0ac","stroke-width":.8,opacity:.7}))});rules.push("海岸线 → 可穿越的弯曲景观墙");}
  return rules;
}

function drawMonaSpace(group,ctx,random){
  const p=ctx.project,active=id=>state.active.has(id),rules=[];
  if(active("horizon")){[0,1].forEach(layer=>{const contour=[];for(let i=0;i<15;i++){const t=i/14,x=-42+t*84,y=-18+layer*13+Math.sin(t*Math.PI*2+layer)*5,z=layer*6+Math.sin(t*Math.PI)*3;contour.push(p(x,y,z));}polyline(group,contour,{stroke:layer?"#99ac83":"#718276","stroke-width":5-layer*1.4,opacity:.55});polyline(group,contour,{stroke:"#d2d6bd","stroke-width":.8,opacity:.8});});rules.push("错位的双地平线 → 两层连续观景台");}
  if(active("pyramid")){const apex=p(0,0,33),base=[p(-22,10,1),p(22,10,1),p(0,-23,1)];base.forEach((point,i)=>{const next=base[(i+1)%3];polygon(group,[point,next,apex],{fill:i===1?"#9a733d":"#6c7867",opacity:.18,stroke:"#d7b071","stroke-width":1.1});});const ribs=9+Math.round(ctx.density*7);for(let i=0;i<ribs;i++){const t=i/(ribs-1),edge=p(-22+t*44,10-Math.sin(t*Math.PI)*5,1);polyline(group,[edge,apex],{stroke:"#e0bd7d","stroke-width":.75,opacity:.65});}rules.push(`人物三角构图 → ${ribs}肋的锥形中心馆`);}
  if(active("face")){const c=p(0,-1,25),radius=5+ctx.openness*4;group.appendChild(svgEl("ellipse",{cx:c.x,cy:c.y,rx:radius*1.4,ry:radius,fill:"#12161a",stroke:"#ef9a76","stroke-width":2}));for(let i=0;i<8;i++){const a=Math.PI*2*i/8;group.appendChild(svgEl("line",{x1:c.x+Math.cos(a)*radius*1.6,y1:c.y+Math.sin(a)*radius*1.1,x2:c.x+Math.cos(a)*radius*2.6,y2:c.y+Math.sin(a)*radius*1.8,stroke:"#e5aa82","stroke-width":.7,opacity:.7}))}rules.push("面部视觉焦点 → 中央圆形采光孔");}
  if(active("river")){const route=[];for(let i=0;i<16;i++){const t=i/15,x=38-t*68,y=-28+t*50+Math.sin(t*Math.PI*4)*7,z=2+t*8+Math.sin(t*Math.PI)*4;route.push(p(x,y,z));}polyline(group,route,{stroke:"#1b2328","stroke-width":11+ctx.openness*8,opacity:.9,"stroke-linecap":"round"});polyline(group,route,{stroke:"#71b7c2","stroke-width":5+ctx.openness*3,opacity:.95,"stroke-linecap":"round"});for(let i=1;i<route.length;i+=3){const foot=p(38-i/15*68,-28+i/15*50,0);group.appendChild(svgEl("line",{x1:foot.x,y1:foot.y,x2:route[i].x,y2:route[i].y,stroke:"#b8dce0","stroke-width":.8,opacity:.5}))}rules.push("背景河流 → 绕行中心馆的连续坡道");}
  return rules;
}

function drawAthensSpace(group,ctx,random){
  const p=ctx.project,active=id=>state.active.has(id),rules=[];
  if(active("stairs")){const levels=4+Math.round(ctx.density*3);for(let i=0;i<levels;i++){const y=25-i*7,z=i*2.2,w=38-i*4;polygon(group,[p(-w,y,z),p(w,y,z),p(w,y-6,z),p(-w,y-6,z)],{fill:i%2?"#a7825d":"#c5a46e",opacity:.45,stroke:"#ead1a2","stroke-width":.7});}rules.push(`前景阶梯 → ${levels}层公共讲坛`);}
  if(active("arches")){const bays=4+Math.round(ctx.density*3);for(let bay=0;bay<bays;bay++){const y=-27+bay*7,radius=25-bay*1.8,height=7+bay*2,arch=[];for(let i=0;i<=22;i++){const theta=Math.PI-i*Math.PI/22;arch.push(p(Math.cos(theta)*radius,y,height+Math.sin(theta)*(23-bay)));}polyline(group,arch,{stroke:bay%2?"#83adbd":"#c8b18f","stroke-width":2.4-bay*.18,opacity:.85});[-radius,radius].forEach(x=>polyline(group,[p(x,y,0),p(x,y,height)],{stroke:"#b5c8ca","stroke-width":1.2,opacity:.7}));}rules.push(`连续拱券 → ${bays}跨递进式公共大厅`);}
  if(active("vanishing")){const vp=p(0,-28,18);[[-42,30],[42,30],[-32,-5],[32,-5]].forEach(([x,y])=>polyline(group,[p(x,y,0),vp],{stroke:"#ff765a","stroke-width":1,opacity:.5,"stroke-dasharray":"4 5"}));group.appendChild(svgEl("circle",{cx:vp.x,cy:vp.y,r:5,fill:"#ff6b4d",stroke:"#fff","stroke-width":1}));rules.push("中心消失点 → 所有结构轴线的共享锚点");}
  if(active("figures")){const count=12+Math.round(ctx.density*16);for(let i=0;i<count;i++){const x=(random()-.5)*58,y=4+random()*24,base=p(x,y,0),head=p(x,y,3.6+random()*2.5);group.appendChild(svgEl("line",{x1:base.x,y1:base.y,x2:head.x,y2:head.y,stroke:i%3?"#d47d88":"#e0b36f","stroke-width":1.8,opacity:.82}));group.appendChild(svgEl("circle",{cx:head.x,cy:head.y,r:1.7,fill:"#f0c4a1"}));}rules.push(`人物群落 → ${count}个尺度参照与聚集节点`);}
  return rules;
}

function drawWaveSpace(group,ctx,random){
  const p=ctx.project,active=id=>state.active.has(id),rules=[];
  if(active("curl")){const strands=8+Math.round(ctx.density*13);for(let s=0;s<strands;s++){const offset=(s-(strands-1)/2)*1.15,start=p(-38,16+offset,1+s*.12),crest=p(4,-10+offset,30+s*.25),curl=p(27,1+offset,14+s*.18),tip=p(13,10+offset,10);svgPath(group,`M ${start.x} ${start.y} C ${p(-28,-18+offset,12).x} ${p(-28,-18+offset,12).y}, ${crest.x} ${crest.y}, ${curl.x} ${curl.y} C ${p(30,10+offset,18).x} ${p(30,10+offset,18).y}, ${p(18,13+offset,8).x} ${p(18,13+offset,8).y}, ${tip.x} ${tip.y}`,{fill:"none",stroke:s%3===0?"#80c5e5":"#2f79a8","stroke-width":1.2+s*.05,opacity:.74});}rules.push(`主浪轮廓 → ${strands}条连续弯曲壳肋`);}
  if(active("foam")){const count=7+Math.round(ctx.density*8);for(let i=0;i<count;i++){const t=i/(count-1),root=p(8+t*23,-7+t*9,25-t*10),length=5+random()*7;svgPath(group,`M ${root.x} ${root.y} Q ${root.x+length*(random()-.2)} ${root.y-length*1.4} ${root.x+length} ${root.y-length*.2}`,{fill:"none",stroke:"#eee9da","stroke-width":1.4,opacity:.9});}rules.push(`泡沫指状线 → ${count}个悬挑采光构件`);}
  if(active("boats")){[[-27,12,-2],[-18,23,1],[2,24,3]].forEach(([x,y,z],index)=>{const center=[];for(let i=0;i<12;i++){const t=i/11;center.push(p(x+t*31,y+Math.sin(t*Math.PI)*2,z+t*2));}polyline(group,center,{stroke:"#171b20","stroke-width":11,opacity:.9,"stroke-linecap":"round"});polyline(group,center,{stroke:index===1?"#d5ac75":"#a98051","stroke-width":6,opacity:.96,"stroke-linecap":"round"});[3,6,9].forEach(i=>{const pt=center[i];group.appendChild(svgEl("line",{x1:pt.x-5,y1:pt.y-2,x2:pt.x+5,y2:pt.y+2,stroke:"#ead4ac","stroke-width":1}))});});rules.push("三艘押送船 → 三条低位可行走平台");}
  if(active("fuji")){const apex=p(29,-23,17),left=p(18,-17,0),right=p(40,-17,0),back=p(29,-30,0);polygon(group,[left,right,apex],{fill:"#d7caae",opacity:.55,stroke:"#eee3ca","stroke-width":1});polygon(group,[right,back,apex],{fill:"#8f9a99",opacity:.45,stroke:"#eee3ca","stroke-width":1});rules.push("远景富士山 → 稳定尺度与方向的锥形锚点");}
  return rules;
}

function buildingSections(artwork,ctx,random) {
  const count=14,centers=[],massCount=["room","wall","roof"].filter(id=>state.components.has(id)).length,structureCount=["core","truss","floor"].filter(id=>state.components.has(id)).length,twinArtwork=artworks[state.twin],thirdArtwork=artworks[state.third],weights=mixWeights();
  const profile=(type,t)=>{
    const arch=Math.sin(t*Math.PI),pulse=Math.sin(t*Math.PI*2);
    if(type==="venus") return {x:Math.sin((t-.5)*Math.PI)*7,width:13+arch*12,height:9+arch*20};
    if(type==="mona") return {x:pulse*2.8,width:9+arch*11,height:12+arch*24};
    if(type==="athens") return {x:Math.sin(t*Math.PI)*2,width:17+Math.sin(t*Math.PI*3)*2.5,height:13+arch*17};
    return {x:Math.sin(t*Math.PI*1.55)*10-3,width:10+arch*12,height:9+Math.pow(arch,1.6)*27+(t>.58?5*(1-t):0)};
  };
  for(let i=0;i<count;i++){
    const t=i/(count-1),y=-34+t*68,a=profile(artwork.type,t),b=profile(twinArtwork.type,t),c=profile(thirdArtwork.type,t);
    let x=a.x*weights[0]+b.x*weights[1]+c.x*weights[2],width=a.width*weights[0]+b.width*weights[1]+c.width*weights[2],height=a.height*weights[0]+b.height*weights[1]+c.height*weights[2];
    const activeCount=state.active.size/artwork.elements.length;
    width*=.82+activeCount*.18+massCount*.055;
    height*=.84+ctx.theory*.22+structureCount*.045;
    x+=(random()-.5)*(state.variant*.28);
    centers.push({x,y,width,height,t});
  }
  return centers.map((section,index)=>{
    const before=centers[Math.max(0,index-1)],after=centers[Math.min(count-1,index+1)];
    const dx=after.x-before.x,dy=after.y-before.y,length=Math.hypot(dx,dy)||1,nx=-dy/length,ny=dx/length;
    return {...section,nx,ny,left:{x:section.x+nx*section.width,y:section.y+ny*section.width},right:{x:section.x-nx*section.width,y:section.y-ny*section.width}};
  });
}

function drawMegastructureDetails(group,ctx,sections,random) {
  const p=ctx.project;
  const platforms=[[2,-1,9,9],[4,1,15,11],[7,-1,12,12],[9,1,19,10],[11,-1,13,8]];
  platforms.forEach(([index,side,z,length],order)=>{
    const s=sections[index],dir=side>0?s.left:s.right,nx=s.nx*side,ny=s.ny*side;
    const a=p(dir.x+nx*1.5,dir.y+ny*1.5,z),b=p(dir.x+nx*length,dir.y+ny*length,z),c=p(dir.x+nx*length+s.ny*5,dir.y+ny*length-s.nx*5,z),d=p(dir.x+s.ny*5,dir.y-s.nx*5,z);
    polygon(group,[a,b,c,d],{fill:order%2?"#c8b0bb":"#a8c9c8",stroke:"#f2d7e6","stroke-width":.8,opacity:.88});
    polygon(group,[p(dir.x+nx*length,dir.y+ny*length,z-1.2),p(dir.x+nx*length+s.ny*5,dir.y+ny*length-s.nx*5,z-1.2),c,b],{fill:"#614d60",stroke:"#c891b2","stroke-width":.5});
  });
  const pods=[
    {i:2,side:-1,z:13,rx:15,ry:10,color:"rgba(244,174,211,.72)"},{i:4,side:1,z:20,rx:19,ry:12,color:"rgba(185,218,231,.68)"},
    {i:6,side:-1,z:17,rx:13,ry:17,color:"rgba(232,197,224,.76)"},{i:8,side:1,z:25,rx:17,ry:11,color:"rgba(248,190,210,.65)"},
    {i:10,side:-1,z:15,rx:12,ry:9,color:"rgba(194,224,226,.72)"},{i:11,side:1,z:21,rx:14,ry:15,color:"rgba(237,201,230,.74)"}
  ];
  pods.forEach((pod,index)=>{
    const s=sections[pod.i],edge=pod.side>0?s.left:s.right,c=p(edge.x+s.nx*pod.side*(5+index%3*2),edge.y+s.ny*pod.side*(5+index%3*2),pod.z);
    group.appendChild(svgEl("ellipse",{cx:c.x,cy:c.y,rx:pod.rx,ry:pod.ry,fill:pod.color,stroke:index%2?"#8fc8cf":"#d58cbd","stroke-width":1.15}));
    group.appendChild(svgEl("ellipse",{cx:c.x-3,cy:c.y-3,rx:pod.rx*.55,ry:pod.ry*.5,fill:"rgba(255,255,255,.22)",stroke:"none"}));
    for(let rib=-1;rib<=1;rib++) group.appendChild(svgEl("path",{d:`M ${c.x+rib*pod.rx*.3} ${c.y-pod.ry*.9} Q ${c.x+rib*pod.rx*.55} ${c.y} ${c.x+rib*pod.rx*.3} ${c.y+pod.ry*.9}`,fill:"none",stroke:"rgba(145,98,158,.42)","stroke-width":.6}));
  });
  const balloons=[{i:1,side:1,h:38,w:12,z:7},{i:5,side:-1,h:46,w:15,z:9},{i:9,side:1,h:34,w:11,z:12}];
  balloons.forEach((balloon,index)=>{
    const s=sections[balloon.i],edge=balloon.side>0?s.left:s.right,base=p(edge.x+s.nx*balloon.side*8,edge.y+s.ny*balloon.side*8,balloon.z),top=p(edge.x+s.nx*balloon.side*8,edge.y+s.ny*balloon.side*8,balloon.z+balloon.h);
    svgPath(group,`M ${base.x} ${base.y} C ${base.x-balloon.w*.35} ${base.y-balloon.h*.25}, ${top.x-balloon.w} ${top.y+balloon.h*.16}, ${top.x} ${top.y} C ${top.x+balloon.w} ${top.y+balloon.h*.16}, ${base.x+balloon.w*.35} ${base.y-balloon.h*.25}, ${base.x} ${base.y} Z`,{fill:index%2?"rgba(214,191,242,.7)":"rgba(246,181,219,.7)",stroke:index%2?"#9b7fc8":"#d67caf","stroke-width":1.2});
  });
  [[1,5],[5,9],[8,12]].forEach(([from,to],index)=>{
    const a=sections[from],b=sections[to],left=p(a.left.x,a.left.y,a.height+9+index*2),right=p(b.left.x,b.left.y,b.height+8),controlY=Math.min(left.y,right.y)-45-index*8;
    svgPath(group,`M ${left.x} ${left.y} Q ${(left.x+right.x)/2} ${controlY} ${right.x} ${right.y} L ${right.x} ${right.y+7} Q ${(left.x+right.x)/2} ${controlY+12} ${left.x} ${left.y+7} Z`,{fill:"rgba(229,205,232,.28)",stroke:index%2?"#8dd1d4":"#e48cbd","stroke-width":1.1});
  });
  [3,7,10].forEach((index,tower)=>{
    const s=sections[index],edge=s.left,base=p(edge.x+s.nx*8,edge.y+s.ny*8,1),top=p(edge.x+s.nx*8,edge.y+s.ny*8,22+tower*4);
    for(let k=-1;k<=1;k++) group.appendChild(svgEl("line",{x1:base.x+k*8,y1:base.y,x2:top.x+k*5,y2:top.y,stroke:tower%2?"#88c6c9":"#d47bb3","stroke-width":1}));
    for(let level=0;level<5;level++){const y=base.y+(top.y-base.y)*level/4;group.appendChild(svgEl("line",{x1:base.x-8+level*.75,y1:y,x2:base.x+8-level*.75,y2:y,stroke:"rgba(230,167,207,.72)","stroke-width":.7}));}
  });
}

function drawSingleBuilding(group,ctx,artwork,random) {
  const p=ctx.project,sections=buildingSections(artwork,ctx,random),rules=[],pathCount=state.components.has("path")?2:0,voidCount=state.components.has("roof")?1:0,structureCount=["core","truss","floor"].filter(id=>state.components.has(id)).length;
  const landscape=[];
  for(let i=0;i<34;i++){const a=Math.PI*2*i/34,r=48+(i%4)*1.7;landscape.push(p(Math.cos(a)*r,Math.sin(a)*r*.68,.25));}
  polygon(group,landscape,{fill:"#25342f",stroke:"#60786d","stroke-width":1.1,opacity:.95});
  const plinth=[];
  sections.forEach(section=>plinth.push(p(section.left.x-section.nx*3,section.left.y-section.ny*3,.7)));
  [...sections].reverse().forEach(section=>plinth.push(p(section.right.x+section.nx*3,section.right.y+section.ny*3,.7)));
  polygon(group,plinth,{fill:"#34383a",stroke:"#8b8b80","stroke-width":1.2,opacity:.98,filter:"url(#softShadow)"});

  const shell=svgEl("g",{filter:"url(#softShadow)"});group.appendChild(shell);
  for(let i=0;i<sections.length-1;i++){
    const a=sections[i],b=sections[i+1],aTop=a.height-1.4,bTop=b.height-1.4;
    polygon(shell,[p(a.left.x,a.left.y,1),p(b.left.x,b.left.y,1),p(b.left.x,b.left.y,bTop),p(a.left.x,a.left.y,aTop)],{fill:"#25323b",stroke:"#71828a","stroke-width":.7});
    polygon(shell,[p(a.right.x,a.right.y,1),p(b.right.x,b.right.y,1),p(b.right.x,b.right.y,bTop),p(a.right.x,a.right.y,aTop)],{fill:"url(#wallGradient)",stroke:"#899aa0","stroke-width":.7});
  }
  const first=sections[0],last=sections[sections.length-1];
  polygon(shell,[p(first.left.x,first.left.y,1),p(first.right.x,first.right.y,1),p(first.right.x,first.right.y,first.height-1.4),p(first.left.x,first.left.y,first.height-1.4)],{fill:"#34434b",stroke:"#829198","stroke-width":.8});
  polygon(shell,[p(last.left.x,last.left.y,1),p(last.right.x,last.right.y,1),p(last.right.x,last.right.y,last.height-1.4),p(last.left.x,last.left.y,last.height-1.4)],{fill:"#202c33",stroke:"#829198","stroke-width":.8});

  const windowStep=ctx.density>.66?1:2;
  for(let i=1;i<sections.length-2;i+=windowStep){
    const a=sections[i],b=sections[i+1],low=4.2,high=Math.max(7,Math.min(a.height,b.height)-3.1);
    polygon(shell,[p(a.right.x,a.right.y,low),p(b.right.x,b.right.y,low),p(b.right.x,b.right.y,high),p(a.right.x,a.right.y,high)],{fill:"url(#glassGradient)",stroke:"#90b4bb","stroke-width":.65,opacity:.94});
  }

  const courtyardStart=5,courtyardEnd=8;
  for(let i=0;i<sections.length-1;i++){
    const a=sections[i],b=sections[i+1];
    polygon(shell,[p(a.left.x,a.left.y,a.height),p(a.right.x,a.right.y,a.height),p(b.right.x,b.right.y,b.height),p(b.left.x,b.left.y,b.height)],{fill:"url(#roofGradient)",stroke:"#e8d3b0","stroke-width":.75,opacity:(i>=courtyardStart&&i<courtyardEnd)?.38:.98});
    polygon(shell,[p(a.right.x,a.right.y,a.height-1.4),p(b.right.x,b.right.y,b.height-1.4),p(b.right.x,b.right.y,b.height),p(a.right.x,a.right.y,a.height)],{fill:"#6e5548",stroke:"#d4b48e","stroke-width":.55});
  }

  const ca=sections[courtyardStart],cb=sections[courtyardEnd];
  const courtScale=.38+voidCount*.1;
  const court=[p(ca.left.x*courtScale,ca.y,ca.height+.25),p(ca.right.x*courtScale,ca.y,ca.height+.25),p(cb.right.x*courtScale,cb.y,cb.height+.25),p(cb.left.x*courtScale,cb.y,cb.height+.25)];
  polygon(shell,court,{fill:"#080b0e",stroke:"#e8d8be","stroke-width":1.2});
  polygon(shell,[court[0],court[1],p(cb.right.x*courtScale,cb.y,6),p(cb.left.x*courtScale,cb.y,6)],{fill:"url(#glassGradient)",stroke:"#6f9aa2","stroke-width":.7});

  const rampOuter=[],rampInner=[];
  sections.forEach((section,index)=>{
    const rise=1.3+index/(sections.length-1)*(7+ctx.openness*7+pathCount*1.4),offset=4.3;
    rampInner.push({x:section.right.x-section.nx*1.2,y:section.right.y-section.ny*1.2,z:rise});
    rampOuter.push({x:section.right.x-section.nx*(offset+3.4),y:section.right.y-section.ny*(offset+3.4),z:rise});
  });
  for(let i=0;i<rampOuter.length-1;i++){
    const a=rampOuter[i],b=rampOuter[i+1],c=rampInner[i+1],d=rampInner[i];
    polygon(group,[p(a.x,a.y,a.z),p(b.x,b.y,b.z),p(c.x,c.y,c.z),p(d.x,d.y,d.z)],{fill:"#d2ad73",stroke:"#f0d3a0","stroke-width":.75});
    polygon(group,[p(a.x,a.y,a.z-.9),p(b.x,b.y,b.z-.9),p(b.x,b.y,b.z),p(a.x,a.y,a.z)],{fill:"#71583d",stroke:"#bc9562","stroke-width":.55});
  }

  const finStep=structureCount>1||ctx.density>.72?2:3;
  for(let i=1;i<sections.length-1;i+=finStep){
    const s=sections[i],outer={x:s.right.x-s.nx*1.8,y:s.right.y-s.ny*1.8};
    polygon(group,[p(s.right.x,s.right.y,1),p(outer.x,outer.y,1),p(outer.x,outer.y,s.height*.82),p(s.right.x,s.right.y,s.height*.82)],{fill:"#b98a69",stroke:"#e2c09d","stroke-width":.55,opacity:.92});
  }

  drawMegastructureDetails(group,ctx,sections,random);

  [[-29,25],[-18,30],[30,20]].forEach(([x,y],index)=>{const base=p(x,y,.9),head=p(x,y,5.1+index*.35);polygon(group,[{x:base.x-2,y:base.y},{x:base.x+2,y:base.y},{x:head.x+1.4,y:head.y+3},{x:head.x-1.4,y:head.y+3}],{fill:index===1?"#d57d63":"#e4d7c2",stroke:"#171a1d","stroke-width":.5});group.appendChild(svgEl("circle",{cx:head.x,cy:head.y,r:2.1,fill:"#e8b68f",stroke:"#1a1d20","stroke-width":.5}));});

  rules.push("V38 与 V62 参与隐藏骨架计算 → 与主体重心共同限定柱网和核心筒");
  rules.push("H38 与 H62 提供主要标高 → 显著性再决定楼板抬高、下沉和断开");
  rules.push("黄金螺旋控制平面偏移 → 建筑体沿单一中轴弯曲而不复制");
  rules.push(`${artwork.elements.filter(element=>state.active.has(element.id)).map(element=>element.label).join("、")} → 调整宽度、峰值、庭院与开口`);
  rules.push("所有构图数据合并 → 一个连续、可进入的建筑体量");
  rules.push("显著性峰值 → 气囊空间；构图节点序列 → 桥与平台；黄金螺旋 → 竖向塔体与穹顶");
  return rules;
}

function drawPlanView(group,ctx,artwork,random) {
  const sections=buildingSections(artwork,ctx,random),map=(x,y)=>({x:360+x*6.3,y:280+y*6.1});
  group.appendChild(svgEl("rect",{x:0,y:0,width:720,height:560,fill:"#f4f1eb"}));
  [0.382,0.618].forEach(value=>{group.appendChild(svgEl("line",{x1:720*value,y1:20,x2:720*value,y2:540,stroke:"#d3a43d","stroke-width":.8,"stroke-dasharray":"5 7"}));group.appendChild(svgEl("line",{x1:24,y1:560*value,x2:696,y2:560*value,stroke:"#d3a43d","stroke-width":.8,"stroke-dasharray":"5 7"}));});
  const footprint=[...sections.map(s=>map(s.left.x,s.left.y)),...[...sections].reverse().map(s=>map(s.right.x,s.right.y))];
  polygon(group,footprint,{fill:"rgba(236,174,205,.46)",stroke:"#7f476f","stroke-width":2});
  const court=sections.slice(5,9),courtPoints=[...court.map(s=>map(s.x+s.nx*s.width*.35,s.y+s.ny*s.width*.35)),...[...court].reverse().map(s=>map(s.x-s.nx*s.width*.35,s.y-s.ny*s.width*.35))];
  polygon(group,courtPoints,{fill:"#f4f1eb",stroke:"#596c72","stroke-width":1.4});
  sections.forEach((s,index)=>{if(index%2===0)group.appendChild(svgEl("line",{x1:map(s.left.x,s.left.y).x,y1:map(s.left.x,s.left.y).y,x2:map(s.right.x,s.right.y).x,y2:map(s.right.x,s.right.y).y,stroke:"#bd75a5","stroke-width":.7}));});
  [[-20,-18,15],[18,-6,20],[-12,15,13],[25,23,16],[-30,29,10]].forEach(([x,y,r],index)=>group.appendChild(svgEl("ellipse",{cx:map(x,y).x,cy:map(x,y).y,rx:r,ry:r*.72,fill:index%2?"rgba(159,214,218,.48)":"rgba(239,166,207,.55)",stroke:index%2?"#6baeb4":"#c36e9f","stroke-width":1})));
  const title=svgEl("text",{x:28,y:38,fill:"#141414","font-size":13,"letter-spacing":".12em"});title.textContent="GENERATED PLAN / 黄金构图混合平面";group.appendChild(title);
  return ["黄金分割控制主轴、庭院和交通环；显著性峰值成为附着空间","平面图由主画作与孪生画作的构图特征按比例混合生成"];
}

function drawSectionView(group,ctx,artwork,random) {
  group.appendChild(svgEl("rect",{x:0,y:0,width:720,height:560,fill:"#fbfaf7"}));
  group.appendChild(svgEl("path",{d:"M 0 465 C 120 440 210 482 325 454 C 450 424 560 470 720 438 L 720 560 L 0 560 Z",fill:"#25282d"}));
  const baseY=430;
  [[65,185,300],[210,360,255],[340,515,280],[490,690,225]].forEach(([x1,x2,top],index)=>{
    svgPath(group,`M ${x1} ${baseY} Q ${(x1+x2)/2} ${top} ${x2} ${baseY} Z`,{fill:index%2?"rgba(195,222,229,.42)":"rgba(245,184,218,.42)",stroke:index%2?"#7cbac2":"#cf76a8","stroke-width":1.4});
  });
  [335,385,430].forEach((y,index)=>polygon(group,[{x:52,y},{x:675,y:y-10},{x:675,y:y+3},{x:52,y:y+12}],{fill:index===1?"#d7b2c7":"#c9d7d6",stroke:"#8e6683","stroke-width":.8}));
  const cells=[[115,330,26,44],[180,296,34,28],[280,365,25,34],[370,318,38,27],[470,345,29,42],[585,280,42,32],[630,365,22,25]];
  cells.forEach(([cx,cy,rx,ry],index)=>{group.appendChild(svgEl("ellipse",{cx,cy,rx,ry,fill:index%2?"rgba(174,218,225,.62)":"rgba(242,174,213,.66)",stroke:index%2?"#75b4bd":"#c96c9f","stroke-width":1}));for(let rib=-1;rib<=1;rib++)group.appendChild(svgEl("path",{d:`M ${cx+rib*rx*.35} ${cy-ry} Q ${cx+rib*rx*.55} ${cy} ${cx+rib*rx*.35} ${cy+ry}`,fill:"none",stroke:"rgba(114,72,120,.42)","stroke-width":.6}));});
  [90,235,410,555,665].forEach((x,index)=>{for(let y=250;y<430;y+=24)group.appendChild(svgEl("line",{x1:x-12,y1:y,x2:x+12,y2:y,stroke:index%2?"#77bdc2":"#d074ad","stroke-width":.7}));group.appendChild(svgEl("line",{x1:x,y1:230,x2:x,y2:438,stroke:index%2?"#77bdc2":"#d074ad","stroke-width":1}));});
  [[145,406],[316,392],[522,414]].forEach(([x,y])=>{group.appendChild(svgEl("circle",{cx:x,cy:y-12,r:3,fill:"#171717"}));group.appendChild(svgEl("rect",{x:x-2,y:y-9,width:4,height:10,fill:"#171717"}));});
  const title=svgEl("text",{x:28,y:38,fill:"#141414","font-size":13,"letter-spacing":".12em"});title.textContent="LONG SECTION / 气囊、平台、桁架与地下层";group.appendChild(title);
  return ["水平黄金关系提供标高秩序，显著性决定楼板的局部抬高与断开","显著性峰值形成不同尺度公共空间，构图路径连接为桥与楼梯"];
}

function drawWalkView(group) {
  const vx=state.walkX,vy=state.walkY,vz=state.walkZ;
  group.appendChild(svgEl("rect",{x:0,y:0,width:720,height:560,fill:"#10131a"}));
  const horizon=215+vz*5,vanish={x:360+vx*12,y:horizon+vy*5};
  polygon(group,[{x:0,y:560},{x:720,y:560},vanish],{fill:"#292a31"});
  polygon(group,[{x:0,y:0},{x:720,y:0},vanish],{fill:"#171923"});
  [80,180,275,445,540,640].forEach((x,index)=>{group.appendChild(svgEl("line",{x1:x,y1:560,x2:vanish.x,y2:vanish.y,stroke:index%2?"#65b8c0":"#ce68a4","stroke-width":1,opacity:.6}));});
  [[150,290,58,75],[565,315,72,52],[255,230,35,45],[470,245,43,65]].forEach(([cx,cy,rx,ry],index)=>group.appendChild(svgEl("ellipse",{cx:cx-vx*8,cy:cy+vy*3,rx,ry,fill:index%2?"rgba(151,213,219,.6)":"rgba(236,158,205,.68)",stroke:index%2?"#70c4ca":"#d16ba6","stroke-width":1.4})));
  svgPath(group,`M 55 190 Q 210 55 ${vanish.x} ${vanish.y} Q 510 40 675 178 L 665 198 Q 510 75 ${vanish.x} ${vanish.y+12} Q 210 90 65 210 Z`,{fill:"rgba(226,194,225,.25)",stroke:"#d783b6","stroke-width":1.2});
  const title=svgEl("text",{x:24,y:34,fill:"#f5ede8","font-size":12,"letter-spacing":".12em"});title.textContent="WALK MODE / WASD";group.appendChild(title);
  return ["行走视图将生成建筑转换为身体尺度的空间序列","键盘移动会改变视点与地平线位置"];
}

function drawSiteView(group,ctx,artwork,random) {
  if(state.siteImage) group.appendChild(svgEl("image",{href:state.siteImage,x:0,y:0,width:720,height:560,preserveAspectRatio:"xMidYMid slice",opacity:.72}));
  else {
    group.appendChild(svgEl("rect",{x:0,y:0,width:720,height:560,fill:state.siteType==="waterfront"?"#829aa2":state.siteType==="rooftop"?"#9a9995":"#776f67"}));
    if(state.siteType==="waterfront")group.appendChild(svgEl("path",{d:"M0 0 H720 V155 C560 125 420 185 260 145 C150 115 70 150 0 135 Z",fill:"#517b8a",opacity:.85}));
    for(let i=0;i<9;i++)group.appendChild(svgEl("rect",{x:45+i*78,y:65+(i%3)*120,width:46+(i%2)*18,height:70,fill:"rgba(45,47,51,.35)",stroke:"rgba(255,255,255,.35)","stroke-width":.7}));
  }
  const sections=buildingSections(artwork,ctx,random),map=(x,y)=>({x:370+x*4.2,y:300+y*3.8}),footprint=[...sections.map(s=>map(s.left.x,s.left.y)),...[...sections].reverse().map(s=>map(s.right.x,s.right.y))];
  polygon(group,footprint,{fill:"rgba(238,168,210,.8)",stroke:"#fff","stroke-width":2,filter:"url(#softShadow)"});
  const ring=footprint.map(point=>({x:370+(point.x-370)*1.18,y:300+(point.y-300)*1.18}));polyline(group,[...ring,ring[0]],{stroke:"#83d0d1","stroke-width":3,opacity:.85,"stroke-dasharray":"6 5"});
  const title=svgEl("text",{x:24,y:34,fill:"#fff","font-size":12,"letter-spacing":".12em","paint-order":"stroke",stroke:"#222","stroke-width":3});title.textContent="REAL SITE PLACEMENT / 上传底图后自动叠加";group.appendChild(title);
  return ["建筑轮廓按场地尺度缩放并保持黄金构图方向","可上传真实场地照片，用于比较水岸、屋顶或旧厂区适配关系"];
}

function drawEnsemblePlan(group) {
  group.appendChild(svgEl("rect",{x:0,y:0,width:720,height:560,fill:"#f5f5f3"}));
  for(let row=0;row<5;row++)for(let column=0;column<7;column++){const x=18+column*104+(row%2)*9,y=42+row*102,w=62+(column%3)*10,h=52+(row%2)*14;group.appendChild(svgEl("rect",{x,y,width:w,height:h,fill:"#e2e2df",stroke:"#c8c8c4","stroke-width":.6}));for(let bay=0;bay<3;bay++)group.appendChild(svgEl("rect",{x:x+8+bay*17,y:y+8,width:9,height:h-16,fill:"#f4f4f1"}));}
  const count=state.ensemble.length,layout=state.ensembleLayout,raw=state.ensemble.map((entry,index)=>{if(layout==="linear")return{x:(index-(count-1)/2)*105,y:0};if(layout==="cluster"){const angle=index/count*Math.PI*2-.4,radius=count<=3?54:72;return{x:Math.cos(angle)*radius,y:Math.sin(angle)*radius*.62};}const network=[[-72,-34],[-18,-10],[48,-34],[-54,38],[18,34],[76,26],[-2,68],[86,68]];const [x,y]=network[index%network.length];return{x,y};});
  const points=raw.map(point=>({x:360+point.x*2.6,y:290+point.y*2.5}));
  const connection=svgEl("g",{fill:"none",stroke:"#d84b9b","stroke-width":1.4,opacity:.66});group.appendChild(connection);
  for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){if(j===i+1||layout==="network"&&(j===i+2||(i+j)%4===0)){const a=points[i],b=points[j],bend=18+((i+j)%3)*13;svgPath(connection,`M ${a.x} ${a.y} Q ${(a.x+b.x)/2+bend} ${(a.y+b.y)/2-bend} ${b.x} ${b.y}`,{});}}
  state.ensemble.forEach((entry,index)=>{const center=points[index],radius=26+Math.min(18,entry.scene.profile.curve*.32),footprint=[];for(let step=0;step<18;step++){const angle=step/18*Math.PI*2,warp=1+Math.sin(angle*3+index)*.18;footprint.push({x:center.x+Math.cos(angle)*radius*warp,y:center.y+Math.sin(angle)*radius*.62*warp});}polygon(group,footprint,{fill:`${entry.color}55`,stroke:entry.color,"stroke-width":2});group.appendChild(svgEl("circle",{cx:center.x,cy:center.y,r:4,fill:"#d84b9b",stroke:"#fff","stroke-width":1}));appendSvgText(group,center.x+radius+5,center.y-4,`${entry.code}/${entry.scheme}`,{fill:"#333","font-size":9});});
  appendSvgText(group,20,24,`MULTI-BUILDING PLAN / ${layout.toUpperCase()} / ${count} INSTANCES`,{fill:"#222","font-size":11,"letter-spacing":".12em"});
  return [`${count}座建筑在同一场地坐标中形成可比较的组合总平面`,`粉色曲线表示建筑入口、公共节点和共享空间之间的连接网络`,`切换线性、聚落与网络布局可重新组织建筑关系`];
}

function buildPerspectiveScene() {
  const faces=[],lines=[];
  const artwork=artworks[state.selected],has=id=>state.prototype==="all"?state.components.has(id):state.prototype===id,densityMix=Number(document.getElementById("densityWeight").value)/100,deform=Number(document.getElementById("conflictWeight").value)/100,compositeFeature=compositeLegacyFeature(),primaryDNA=selectedGenome().v.map(value=>value/100),compositeDNA=compositeGenomeVector().map(value=>value/100),spread=8+compositeFeature[0]*10;
  /* Each corpus image now has a legible architectural silhouette. The numbers are
     derived from the five composition features: alignment, motion, axiality,
     curvature and focal concentration. */
  const architecturalProfiles={
    venus:{sx:1.18,sy:.92,sz:.84,curve:3,twist:.10,taper:.02,label:"HORIZONTAL SHELL FIELD"},
    mona:{sx:.78,sy:.88,sz:1.30,curve:2,twist:.06,taper:.34,label:"CENTRAL VERTICAL ATRIUM"},
    athens:{sx:1.22,sy:1.02,sz:1.02,curve:.5,twist:0,taper:.08,label:"AXIAL TERRACED FORUM"},
    wave:{sx:1.08,sy:.84,sz:1.10,curve:9,twist:.34,taper:.05,label:"ASYMMETRIC CURLING COMPLEX"}
  },profile={...architecturalProfiles[artwork.type]};
  const baseTopology=primaryDNA[2]>.82?"AXIAL":primaryDNA[1]>.82?"RADIAL":primaryDNA[3]>.84?"DIAGONAL":"FIELD",schemeStrategy={
    A:{topology:"AXIAL",sx:1.16,sy:.72,sz:1.08,curve:.42,twist:.34,taper:.74,label:"STRUCTURAL SPINE"},
    B:{topology:"RADIAL",sx:1.02,sy:1.08,sz:.94,curve:1,twist:.88,taper:.92,label:"CIVIC COURTYARD"},
    C:{topology:"DIAGONAL",sx:1.18,sy:.86,sz:1.14,curve:1.78,twist:1.65,taper:1.16,label:"CONTINUOUS LANDSCAPE"}
  }[state.scheme]||{topology:baseTopology,sx:1,sy:1,sz:1,curve:1,twist:1,taper:1,label:"COMPOSITE FIELD"},topologyClass=schemeStrategy.topology;
  profile.sx*=.58+primaryDNA[2]*.92;
  profile.sy*=.58+primaryDNA[5]*.66;
  profile.sz*=.55+primaryDNA[1]*1.12;
  profile.curve+=primaryDNA[4]*18+deform*5;
  profile.twist+=primaryDNA[3]*.62;
  profile.taper=Math.min(.56,profile.taper+(1-primaryDNA[0])*.34);
  profile.sx*=schemeStrategy.sx;profile.sy*=schemeStrategy.sy;profile.sz*=schemeStrategy.sz;profile.curve*=schemeStrategy.curve;profile.twist*=schemeStrategy.twist;profile.taper=Math.min(.64,profile.taper*schemeStrategy.taper);
  profile.label=`${state.scheme} ${schemeStrategy.label} / ${topologyClass} / ${artwork.code} / DNA ${compositeGenomeVector().join("-")}`;
  const morphPoint=point=>{
    const normalizedZ=Math.max(0,point.z)/70,taper=Math.max(.52,1-profile.taper*normalizedZ);
    let sourceX=point.x,sourceY=point.y;
    if(state.scheme==="A"){sourceX*=1.08;sourceY*=.72;}
    if(state.scheme==="B"){const radius=Math.hypot(sourceX,sourceY),angle=Math.atan2(sourceY,sourceX)+normalizedZ*.16;sourceX=Math.cos(angle)*radius;sourceY=Math.sin(angle)*radius;}
    if(state.scheme==="C"){sourceX+=sourceY*.42+normalizedZ*19;sourceY+=Math.sin(point.x*.035)*7;}
    const phase=sourceY*(.025+primaryDNA[3]*.055)+normalizedZ*profile.twist*Math.PI*2,bulge=Math.sin(normalizedZ*Math.PI)*primaryDNA[1]*14;
    return {x:sourceX*profile.sx*taper+Math.sin(phase)*profile.curve+Math.cos(phase*.7)*bulge,y:sourceY*profile.sy+Math.sin(sourceX*(.018+primaryDNA[5]*.04))*profile.curve*.58,z:point.z*profile.sz*(.82+primaryDNA[0]*.36)};
  };
  const addLine=(a,b,color="rgba(196,78,154,.72)",width=.7)=>lines.push({a,b,color,width});
  const addBox=(cx,cy,cz,w,d,h,color="rgba(230,188,216,.42)",stroke="rgba(176,74,142,.65)")=>{
    const v=[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0],[-1,-1,2],[1,-1,2],[1,1,2],[-1,1,2]].map(([x,y,z])=>({x:cx+x*w/2,y:cy+y*d/2,z:cz+z*h/2}));
    [[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]].forEach(indexes=>faces.push({points:indexes.map(i=>v[i]),color,stroke}));
  };
  const addSurface=(cx,cy,cz,rx,ry,rz,color,stroke,mode="ellipsoid")=>{
    const lat=mode==="dome"?5:mode==="balloon"?8:7,lon=12,grid=[];
    for(let i=0;i<=lat;i++){
      const row=[];
      for(let j=0;j<=lon;j++){
        const u=j/lon*Math.PI*2;
        let v,xr,z;
        if(mode==="dome"){v=i/lat*Math.PI/2;xr=Math.cos(v);z=Math.sin(v)*rz;}
        else if(mode==="balloon"){v=-Math.PI/2+i/lat*Math.PI;const rise=(Math.sin(v)+1)/2;xr=Math.cos(v)*(.58+rise*.42);z=rise*rz*2-rz;}
        else {v=-Math.PI/2+i/lat*Math.PI;xr=Math.cos(v);z=Math.sin(v)*rz;}
        row.push({x:cx+Math.cos(u)*rx*xr,y:cy+Math.sin(u)*ry*xr,z:cz+z});
      }
      grid.push(row);
    }
    for(let i=0;i<lat;i++)for(let j=0;j<lon;j++)faces.push({points:[grid[i][j],grid[i][j+1],grid[i+1][j+1],grid[i+1][j]],color,stroke});
    for(let j=0;j<lon;j+=2)for(let i=0;i<lat;i++)addLine(grid[i][j],grid[i+1][j],stroke,.55);
    for(let i=1;i<lat;i+=2)for(let j=0;j<lon;j++)addLine(grid[i][j],grid[i][j+1],stroke,.5);
  };
  const addTruss=(cx,cy,z,w,d,h,levels=4,color="rgba(202,69,159,.76)")=>{
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>({x:cx+x*w/2,y:cy+y*d/2,z}));
    corners.forEach(corner=>addLine(corner,{...corner,z:z+h},color,1));
    for(let level=0;level<=levels;level++){
      const zz=z+h*level/levels,ring=corners.map(c=>({...c,z:zz}));
      for(let i=0;i<4;i++){addLine(ring[i],ring[(i+1)%4],color,.7);if(level<levels)addLine(ring[i],{...ring[(i+1)%4],z:zz+h/levels},color,.55);}
    }
  };
  const addFrameWing=(cx,cy,z,w,d,floors,floorHeight,tint="cyan")=>{
    const glass=tint==="pink"?"rgba(236,184,214,.18)":"rgba(146,207,214,.18)",frame=tint==="pink"?"rgba(184,71,142,.72)":"rgba(68,151,160,.72)",slab=tint==="pink"?"rgba(229,205,220,.72)":"rgba(206,222,222,.78)";
    if(has("wall")||has("facade"))addBox(cx,cy,z,w,d,floors*floorHeight,glass,frame);
    if(has("floor"))for(let level=0;level<=floors;level++)addBox(cx,cy,z+level*floorHeight,w+1,d+1,.65,slab,frame);
    if(has("core")||has("truss"))for(const x of [cx-w/2+3,cx,cx+w/2-3])for(const y of [cy-d/2+2,cy+d/2-2])addBox(x,y,z,.7,.7,floors*floorHeight,"rgba(235,235,232,.9)","rgba(100,108,108,.65)");
    if(has("facade")){for(let bay=0;bay<=8;bay++){const x=cx-w/2+w*bay/8;addLine({x,y:cy-d/2-.08,z:z+.5},{x,y:cy-d/2-.08,z:z+floors*floorHeight},frame,.55);}for(let level=1;level<floors;level++)addLine({x:cx-w/2,y:cy-d/2-.1,z:z+level*floorHeight},{x:cx+w/2,y:cy-d/2-.1,z:z+level*floorHeight},frame,.55);}
    if(has("core"))addBox(cx+w*.28,cy,z+1,w*.18,d*.55,floors*floorHeight-1,"rgba(205,194,202,.72)","rgba(109,91,102,.7)");
  };
  const addStair=(x,y,z,run,width,rise,steps,color="rgba(216,187,204,.9)")=>{
    for(let i=0;i<steps;i++)addBox(x-run/2+run*(i+.5)/steps,y,z+rise*i/steps,run/steps+.18,width,rise/steps+.35,color,"rgba(126,91,111,.62)");
  };
  const addBeam=(a,b,width=4,height=1.2,color="rgba(231,165,207,.5)",stroke="rgba(192,68,145,.72)")=>{
    const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,nx=-dy/len*width/2,ny=dx/len*width/2;
    const v=[{x:a.x+nx,y:a.y+ny,z:a.z},{x:b.x+nx,y:b.y+ny,z:b.z},{x:b.x-nx,y:b.y-ny,z:b.z},{x:a.x-nx,y:a.y-ny,z:a.z},{x:a.x+nx,y:a.y+ny,z:a.z+height},{x:b.x+nx,y:b.y+ny,z:b.z+height},{x:b.x-nx,y:b.y-ny,z:b.z+height},{x:a.x-nx,y:a.y-ny,z:a.z+height}];
    [[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]].forEach(ids=>faces.push({points:ids.map(i=>v[i]),color,stroke}));
  };
  const addRibbon=(points,width,height,color,stroke)=>{for(let i=0;i<points.length-1;i++)addBeam(points[i],points[i+1],width,height,color,stroke);};
  const addRing=(cx,cy,z,rx,ry,width=5,height=1.2,start=0,end=Math.PI*2,rise=0,color="rgba(232,166,208,.48)",stroke="rgba(194,66,146,.75)")=>{
    const pts=[];for(let i=0;i<=48;i++){const t=i/48,a=start+(end-start)*t;pts.push({x:cx+Math.cos(a)*rx,y:cy+Math.sin(a)*ry,z:z+rise*t});}addRibbon(pts,width,height,color,stroke);return pts;
  };
  const addCylinder=(cx,cy,z,r,h,color="rgba(182,213,218,.26)",stroke="rgba(75,154,164,.72)",segments=14)=>{
    const lo=[],hi=[];for(let i=0;i<segments;i++){const a=i/segments*Math.PI*2;lo.push({x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r,z});hi.push({x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r,z:z+h});}
    faces.push({points:hi,color,stroke});for(let i=0;i<segments;i++){faces.push({points:[lo[i],lo[(i+1)%segments],hi[(i+1)%segments],hi[i]],color,stroke});addLine(lo[i],hi[i],stroke,.55);}
  };
  const addCurvedWall=(cx,cy,z,rx,ry,height,start,end,color="rgba(145,210,218,.13)",stroke="rgba(76,158,169,.62)")=>{
    const low=[],high=[];for(let i=0;i<=24;i++){const a=start+(end-start)*i/24;low.push({x:cx+Math.cos(a)*rx,y:cy+Math.sin(a)*ry,z});high.push({x:cx+Math.cos(a)*rx,y:cy+Math.sin(a)*ry,z:z+height*(.82+.18*Math.sin(i/24*Math.PI))});}
    for(let i=0;i<24;i++)faces.push({points:[low[i],low[i+1],high[i+1],high[i]],color,stroke});for(let i=0;i<=24;i+=3)addLine(low[i],high[i],stroke,.45);
  };
  const addCanopy=(cx,cy,z,rx,ry,rise,color="rgba(233,154,207,.16)",stroke="rgba(195,66,147,.6)")=>{
    const rows=8,cols=18,grid=[];for(let i=0;i<=rows;i++){const v=i/rows*2-1,row=[];for(let j=0;j<=cols;j++){const u=j/cols*2-1;const edge=Math.max(0,1-u*u),wave=Math.cos(u*Math.PI*.7)*edge;row.push({x:cx+u*rx,y:cy+v*ry*(.74+.26*edge),z:z+rise*wave+Math.cos(v*Math.PI)*2.2});}grid.push(row);}
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)faces.push({points:[grid[i][j],grid[i][j+1],grid[i+1][j+1],grid[i+1][j]],color,stroke});for(let j=0;j<=cols;j+=2)for(let i=0;i<rows;i++)addLine(grid[i][j],grid[i+1][j],stroke,.4);
  };

  /* Topology changes with the source painting, not only scale and proportion. */
  if(artwork.type==="venus"){
    addRing(0,0,-2,76,35,15,4,.08*Math.PI,1.92*Math.PI,0,"rgba(224,225,226,.62)","rgba(92,100,108,.45)");
    if(has("floor"))[[0,0,3,64,27,14,1.5,.08,1.88],[-12,1,13,45,20,11,1.3,.18,1.78],[21,0,23,29,14,9,1.2,-.2,1.35]].forEach(v=>addRing(v[0],v[1],v[2],v[3],v[4],v[5],v[6],v[7]*Math.PI,v[8]*Math.PI,0,"rgba(232,184,215,.5)","rgba(191,67,145,.72)"));
    if(has("path")){addRing(0,0,7,55,24,6,1.2,-.25*Math.PI,2.15*Math.PI,12,"rgba(231,133,196,.5)","rgba(187,52,136,.85)");addRibbon([{x:-90,y:-18,z:0},{x:-66,y:-13,z:4},{x:-42,y:-2,z:10}],7,1.4,"rgba(235,171,211,.65)","rgba(190,65,143,.8)");}
    if(has("core"))[[-46,-4,2,5,34],[-5,2,1,6,41],[39,1,2,5,32]].forEach((v,i)=>addCylinder(...v,i===1?"rgba(174,210,219,.3)":"rgba(218,180,207,.32)"));
    if(has("wall")){addCurvedWall(0,0,0,70,31,23,.72*Math.PI,1.52*Math.PI);addCurvedWall(8,0,4,55,24,28,-.24*Math.PI,.42*Math.PI,"rgba(228,132,193,.13)","rgba(188,56,138,.62)");}
    if(has("room"))[[-49,4,22,17,11,10],[-12,-5,29,19,12,11],[26,5,27,16,10,10],[51,-1,18,12,8,8]].forEach((v,i)=>addSurface(...v,i%2?"rgba(143,211,219,.28)":"rgba(234,139,199,.32)",i%2?"rgba(66,158,169,.72)":"rgba(194,58,143,.76)"));
    if(has("roof")){addCanopy(-27,0,37,47,25,10);addCanopy(31,0,39,42,23,12,"rgba(145,209,219,.13)","rgba(65,157,169,.56)");}
    if(has("truss"))[[-55,14,0,15,10,31],[48,13,0,15,10,29]].forEach((v,i)=>addTruss(...v,4,i?"rgba(73,165,175,.7)":"rgba(201,62,151,.74)"));
  }else if(artwork.type==="mona"){
    addRing(0,0,-2,51,31,12,4,.05*Math.PI,1.95*Math.PI,0,"rgba(224,225,226,.62)","rgba(92,100,108,.45)");
    if(has("floor"))[[0,0,4,42,25,11],[0,0,15,34,21,10],[0,0,28,27,17,9],[0,0,42,20,13,8],[0,0,55,13,9,7]].forEach((v,i)=>addRing(...v,1.2,-.12*Math.PI,1.72*Math.PI,0,i%2?"rgba(174,215,220,.48)":"rgba(231,194,217,.52)",i%2?"rgba(70,155,165,.72)":"rgba(190,70,145,.72)"));
    if(has("path")){addRing(0,0,3,34,21,5.5,1.1,-.5*Math.PI,3.25*Math.PI,52,"rgba(226,121,190,.5)","rgba(187,54,137,.88)");addStair(-53,-9,0,18,6,9,14);}
    if(has("core")){addCylinder(0,1,0,8,72,"rgba(174,210,219,.27)","rgba(70,145,163,.75)");addCylinder(-27,-2,1,4,45);addCylinder(27,-2,1,4,45);}
    if(has("wall")){addCurvedWall(0,0,0,46,28,54,.55*Math.PI,1.45*Math.PI);addCurvedWall(0,0,5,38,22,58,-.42*Math.PI,.42*Math.PI,"rgba(228,132,193,.13)","rgba(188,56,138,.62)");}
    if(has("room")){addSurface(0,0,43,19,13,24,"rgba(234,139,199,.3)","rgba(194,58,143,.76)","balloon");[[-23,3,25,10,8,9],[23,3,32,10,8,9],[0,-12,18,12,8,8]].forEach(v=>addSurface(...v,"rgba(143,211,219,.27)","rgba(66,158,169,.72)"));}
    if(has("roof")){addCanopy(0,0,69,34,23,18);addSurface(0,0,71,10,10,18,"rgba(238,151,209,.22)","rgba(195,66,151,.72)","balloon");}
    if(has("truss"))[[-34,12,0,12,9,58],[34,12,0,12,9,58],[0,-17,0,14,9,68]].forEach((v,i)=>addTruss(...v,6,i===2?"rgba(73,165,175,.7)":"rgba(201,62,151,.74)"));
  }else if(artwork.type==="athens"){
    addBox(0,0,-2,150,66,4,"rgba(224,225,226,.62)","rgba(92,100,108,.45)");
    if(has("floor")){[[0,0,3,130,49,2],[-4,0,13,106,43,2],[-8,0,24,80,37,2],[-12,0,35,54,31,2]].forEach((v,i)=>addBox(...v,i%2?"rgba(174,215,220,.48)":"rgba(231,194,217,.52)",i%2?"rgba(70,155,165,.72)":"rgba(190,70,145,.72)"));for(let i=0;i<7;i++)addStair(-68+i*5,-18,0,20,7,3+i*1.3,8);}
    if(has("path")){addRibbon([{x:-88,y:0,z:2},{x:-58,y:0,z:5},{x:-25,y:0,z:13},{x:8,y:0,z:24},{x:35,y:0,z:35}],9,1.5,"rgba(235,171,211,.65)","rgba(190,65,143,.8)");addRibbon([{x:-52,y:-20,z:4},{x:-20,y:-10,z:14},{x:10,y:0,z:24},{x:42,y:14,z:35}],5,1.1,"rgba(151,211,218,.48)","rgba(58,150,162,.84)");}
    if(has("core"))[[-48,-14,0,4,43],[-48,14,0,4,43],[-5,-14,0,5,53],[-5,14,0,5,53],[39,-10,0,4,42],[39,10,0,4,42]].forEach((v,i)=>addCylinder(...v,i%2?"rgba(174,210,219,.28)":"rgba(218,180,207,.32)"));
    if(has("wall")){[-48,-5,38].forEach((x,i)=>{addCurvedWall(x,0,0,23,18,36,Math.PI,2*Math.PI,i%2?"rgba(228,132,193,.13)":"rgba(117,198,211,.12)");});}
    if(has("room"))[[-48,0,30,17,12,11],[-6,0,41,19,13,12],[37,0,32,16,11,10]].forEach((v,i)=>addSurface(...v,i===1?"rgba(234,139,199,.32)":"rgba(143,211,219,.28)",i===1?"rgba(194,58,143,.76)":"rgba(66,158,169,.72)"));
    if(has("roof")){addCanopy(-30,0,47,46,24,8);addCanopy(42,0,45,31,20,7,"rgba(145,209,219,.13)","rgba(65,157,169,.56)");}
    if(has("truss"))[[-55,20,0,16,9,46],[-10,20,0,16,9,55],[38,20,0,16,9,44]].forEach((v,i)=>addTruss(...v,5,i%2?"rgba(73,165,175,.7)":"rgba(201,62,151,.74)"));
  }else{
    addRing(-8,0,-2,77,36,13,4,-.15*Math.PI,1.55*Math.PI,0,"rgba(224,225,226,.62)","rgba(92,100,108,.45)");
    if(has("floor"))[[ -24,0,3,60,28,11,1.4,-.12,1.2],[5,0,16,48,23,10,1.3,-.3,1.35],[29,0,34,34,18,9,1.2,-.5,1.25],[43,0,53,21,12,7,1.1,-.6,1.05]].forEach((v,i)=>addRing(v[0],v[1],v[2],v[3],v[4],v[5],v[6],v[7]*Math.PI,v[8]*Math.PI,0,i%2?"rgba(174,215,220,.48)":"rgba(231,194,217,.52)",i%2?"rgba(70,155,165,.72)":"rgba(190,70,145,.72)"));
    if(has("path")){addRing(7,0,4,55,27,6,1.2,-.55*Math.PI,2.65*Math.PI,44,"rgba(226,121,190,.5)","rgba(187,54,137,.88)");addRing(40,0,47,20,11,4.5,1,-.7*Math.PI,1.8*Math.PI,20,"rgba(151,211,218,.48)","rgba(58,150,162,.84)");}
    if(has("core"))[[-55,-6,0,4,28],[-18,7,2,5,43],[19,-4,4,5,58],[48,5,8,4,69]].forEach((v,i)=>addCylinder(...v,i%2?"rgba(174,210,219,.28)":"rgba(218,180,207,.32)"));
    if(has("wall")){addCurvedWall(-7,0,0,70,31,24,.78*Math.PI,1.48*Math.PI);addCurvedWall(22,0,8,48,23,48,-.42*Math.PI,.34*Math.PI,"rgba(228,132,193,.13)","rgba(188,56,138,.62)");}
    if(has("room"))[[-50,5,18,12,9,9],[-15,-5,31,15,10,11],[21,5,49,17,11,13],[48,-2,68,13,9,14]].forEach((v,i)=>addSurface(...v,i%2?"rgba(143,211,219,.28)":"rgba(234,139,199,.32)",i%2?"rgba(66,158,169,.72)":"rgba(194,58,143,.76)"));
    if(has("roof")){addCanopy(-24,0,36,42,23,9);addCanopy(25,0,58,38,21,24,"rgba(145,209,219,.13)","rgba(65,157,169,.56)");addSurface(50,0,78,7,7,23,"rgba(238,151,209,.23)","rgba(195,66,151,.72)","balloon");}
    if(has("truss"))[[-53,15,0,13,9,31],[-7,-17,0,15,10,48],[38,16,0,14,10,68]].forEach((v,i)=>addTruss(...v,5,i%2?"rgba(73,165,175,.7)":"rgba(201,62,151,.74)"));
  }
  /* Per-work DNA topology: these elements are deliberately large enough that a
     different corpus work produces a visibly different silhouette, not merely
     a numerical change in the HUD. */
  const rgba=(hex,alpha)=>{const value=hex.replace("#","");const full=value.length===3?value.split("").map(char=>char+char).join(""):value;const number=parseInt(full,16);return `rgba(${number>>16},${number>>8&255},${number&255},${alpha})`;};
  const signatureRandom=seededRandom(93011+(state.selected+1)*7919+Math.round(compositeDNA.reduce((sum,value,index)=>sum+value*(index+3)*100,0))),signatureColors=[rgba(artwork.palette[0],.28),rgba(artwork.palette[1],.3),rgba(artwork.palette[2],.32)],signatureStrokes=[rgba(artwork.palette[0],.82),rgba(artwork.palette[1],.82),rgba(artwork.palette[2],.82)];
  const podCount=3+Math.round(primaryDNA[4]*5)+(state.scheme==="B"?2:0),coreCount=2+Math.round(primaryDNA[1]*4)+(state.scheme==="A"?3:0),canopyCount=1+Math.round(primaryDNA[3]*2)+(state.scheme==="C"?2:0),signaturePoint=(index,count,radius=50)=>{
    const t=count<=1?.5:index/(count-1);
    if(topologyClass==="AXIAL")return{x:-radius+t*radius*2,y:(index%2?1:-1)*(8+primaryDNA[5]*10)};
    if(topologyClass==="RADIAL"){const angle=t*Math.PI*2+state.selected*.41;return{x:Math.cos(angle)*radius,y:Math.sin(angle)*radius*.58};}
    if(topologyClass==="DIAGONAL")return{x:-radius+t*radius*2,y:radius*.42-t*radius*.84+Math.sin(index*1.7)*8};
    return{x:(index%3-1)*radius*.66+(signatureRandom()-.5)*12,y:(Math.floor(index/3)-.5)*radius*.48+(signatureRandom()-.5)*10};
  };
  if(has("room"))for(let i=0;i<podCount;i++){const point=signaturePoint(i,podCount,58),z=13+primaryDNA[1]*19+(i%3)*8+signatureRandom()*5,rx=8+primaryDNA[0]*8+(i%2)*4,ry=6+primaryDNA[5]*6,rz=7+primaryDNA[4]*12+(i%3)*3;addSurface(point.x,point.y,z,rx,ry,rz,signatureColors[i%3],signatureStrokes[i%3],primaryDNA[4]>.72?"balloon":"ellipsoid");}
  if(has("core"))for(let i=0;i<coreCount;i++){const point=signaturePoint(i,coreCount,topologyClass==="RADIAL"?34:49),height=26+primaryDNA[1]*42+(i%2)*12;addCylinder(point.x,point.y,0,2.5+primaryDNA[2]*2.8,height,signatureColors[(i+1)%3],signatureStrokes[(i+1)%3],12+Math.round(primaryDNA[5]*10));}
  if(has("roof"))for(let i=0;i<canopyCount;i++){const point=signaturePoint(i,canopyCount,38),z=42+primaryDNA[1]*28+i*8;addCanopy(point.x,point.y,z,28+primaryDNA[2]*28,15+primaryDNA[5]*13,6+primaryDNA[4]*22,signatureColors[(i+2)%3],signatureStrokes[(i+2)%3]);}
  if(has("path")){const path=[];for(let i=0;i<10;i++){const point=signaturePoint(i,10,72),t=i/9;path.push({x:point.x,y:point.y,z:2+t*(10+primaryDNA[3]*36)+Math.sin(t*Math.PI*2)*primaryDNA[4]*9});}addRibbon(path,4+primaryDNA[5]*5,1.1+primaryDNA[0],signatureColors[1],signatureStrokes[1]);}
  if(has("floor")){const levels=2+Math.round(primaryDNA[0]*3);for(let i=0;i<levels;i++){const z=6+i*(7+primaryDNA[1]*5),radius=38+i*6+primaryDNA[2]*14;if(topologyClass==="AXIAL")addBox(0,0,z,radius*2,30+primaryDNA[5]*18,1.1,signatureColors[i%3],signatureStrokes[i%3]);else addRing(0,0,z,radius,radius*(.42+primaryDNA[5]*.22),5+primaryDNA[5]*4,1.1,-.12*Math.PI,(1.72+primaryDNA[3]*.42)*Math.PI,primaryDNA[3]*5,signatureColors[i%3],signatureStrokes[i%3]);}}
  if(has("facade")){
    const facadeRadius=artwork.type==="mona"?45:artwork.type==="athens"?72:68;
    for(let i=0;i<30;i++){const a=Math.PI*.72+i/29*Math.PI*.76,x=Math.cos(a)*facadeRadius,y=Math.sin(a)*(artwork.type==="athens"?24:34);addLine({x,y,z:0},{x,y,z:22+8*Math.sin(i/29*Math.PI)},i%3?"rgba(72,160,171,.32)":"rgba(204,66,153,.42)",.5);}
  }
  /* Scheme-specific primary spatial systems. These are intentionally large
     enough to change the silhouette, circulation and section — not merely the
     number shown in the controls. Artwork DNA still deforms each system. */
  if(state.scheme==="A"){
    if(has("floor")){addBox(0,0,5,132,38,1.5,"rgba(221,220,216,.72)","rgba(79,87,91,.72)");addBox(0,0,19,101,31,1.35,"rgba(188,215,218,.52)","rgba(63,135,145,.72)");addBox(0,0,34,70,25,1.2,"rgba(229,190,214,.5)","rgba(175,70,136,.72)");}
    if(has("core"))for(const x of [-43,-14,14,43])addCylinder(x,0,0,3.1,50+Math.abs(x)*.22,"rgba(206,204,200,.72)","rgba(82,89,94,.78)",16);
    if(has("truss")){addTruss(-58,14,0,15,10,50,6,"rgba(75,136,145,.8)");addTruss(58,14,0,15,10,50,6,"rgba(181,68,139,.8)");}
  }else if(state.scheme==="B"){
    if(has("floor"))for(const [z,rx,ry] of [[5,58,32],[18,47,27],[32,35,21]])addRing(0,0,z,rx,ry,9,1.35,-.18*Math.PI,1.72*Math.PI,3,"rgba(226,181,210,.5)","rgba(183,67,140,.76)");
    if(has("path"))addRing(0,0,4,43,25,5.5,1.15,-.45*Math.PI,3.1*Math.PI,39,"rgba(145,207,215,.5)","rgba(55,145,157,.86)");
    if(has("room"))for(let i=0;i<5;i++){const a=i/5*Math.PI*2-.35;addSurface(Math.cos(a)*43,Math.sin(a)*23,25+(i%2)*8,12+(i%2)*3,9,10+(i%3)*3,i%2?"rgba(145,210,218,.3)":"rgba(234,139,199,.34)",i%2?"rgba(61,151,164,.75)":"rgba(193,57,142,.78)");}
  }else if(state.scheme==="C"){
    if(has("path"))addRibbon([{x:-92,y:24,z:1},{x:-61,y:10,z:9},{x:-27,y:-5,z:21},{x:9,y:9,z:36},{x:43,y:-8,z:53},{x:78,y:16,z:68}],8,1.4,"rgba(231,128,193,.56)","rgba(187,48,135,.88)");
    if(has("floor")){addRibbon([{x:-78,y:-15,z:7},{x:-38,y:10,z:15},{x:2,y:-8,z:26},{x:43,y:12,z:39},{x:78,y:-5,z:51}],15,1.5,"rgba(175,215,220,.48)","rgba(58,147,158,.8)");}
    if(has("roof")){addCanopy(-34,0,43,53,24,20,"rgba(236,146,202,.2)","rgba(193,55,141,.72)");addCanopy(38,2,66,48,22,29,"rgba(137,207,217,.17)","rgba(54,148,162,.7)");}
  }
  for(const [x,y,z] of [[-48,-18,0],[-22,-20,0],[5,-22,0],[32,-18,0],[58,-16,0]]){
    addLine({x,y,z},{x,y,z:z+4.5},"rgba(35,35,35,.72)",1.3);addLine({x:x-.7,y,z:z+3},{x:x+.7,y,z:z+3},"rgba(35,35,35,.72)",.7);
  }
  return {
    faces:faces.map(face=>({...face,points:face.points.map(morphPoint)})),
    lines:lines.map(line=>({...line,a:morphPoint(line.a),b:morphPoint(line.b)})),
    profile
  };
}

function composeEnsembleScene(force=false) {
  if((!force&&!state.ensembleMode)||!state.ensemble.length)return buildPerspectiveScene();
  const faces=[],lines=[],count=state.ensemble.length,scale=count<=2?.58:count<=4?.40:.33;
  const placements=state.ensemble.map((entry,index)=>{
    if(state.ensembleLayout==="linear")return{x:(index-(count-1)/2)*105,y:0,rotation:(index%2?-.08:.08)};
    if(state.ensembleLayout==="cluster"){const angle=index/count*Math.PI*2-.4,radius=count<=3?68:84;return{x:Math.cos(angle)*radius,y:Math.sin(angle)*radius*.7,rotation:angle+Math.PI/2};}
    const network=[[-82,-42],[0,18],[82,-38],[-66,48],[28,56],[94,34],[-8,82],[102,78]];const [x,y]=network[index%network.length];return{x,y,rotation:(index%3-1)*.18};
  });
  const transform=(point,placement)=>{const cosine=Math.cos(placement.rotation),sine=Math.sin(placement.rotation),x=(point.x*cosine-point.y*sine)*scale,y=(point.x*sine+point.y*cosine)*scale;return{x:x+placement.x,y:y+placement.y,z:point.z*scale};};
  state.ensemble.forEach((entry,index)=>{
    const placement=placements[index];
    entry.scene.faces.forEach(face=>faces.push({...face,points:face.points.map(point=>transform(point,placement))}));
    entry.scene.lines.forEach(line=>lines.push({...line,a:transform(line.a,placement),b:transform(line.b,placement)}));
    const pad=18+entry.scene.profile.curve*.3;faces.push({points:[{x:placement.x-pad,y:placement.y-pad*.55,z:-1.8},{x:placement.x+pad,y:placement.y-pad*.55,z:-1.8},{x:placement.x+pad,y:placement.y+pad*.55,z:-1.8},{x:placement.x-pad,y:placement.y+pad*.55,z:-1.8}],color:"rgba(224,225,226,.42)",stroke:"rgba(100,105,110,.28)"});
  });
  const connect=(a,b,width=1)=>lines.push({a:{x:a.x,y:a.y,z:2.2},b:{x:b.x,y:b.y,z:2.2},color:"rgba(216,75,155,.78)",width});
  if(count>1){for(let index=0;index<count-1;index++)connect(placements[index],placements[index+1],1.4);if(state.ensembleLayout==="network"){for(let index=0;index<count-2;index++)connect(placements[index],placements[index+2],.75);if(count>3)connect(placements[0],placements[count-1],1);}}
  const addDistrictBox=(x,y,z,w,d,h,color,stroke)=>{const p=[{x:x-w/2,y:y-d/2,z},{x:x+w/2,y:y-d/2,z},{x:x+w/2,y:y+d/2,z},{x:x-w/2,y:y+d/2,z},{x:x-w/2,y:y-d/2,z:z+h},{x:x+w/2,y:y-d/2,z:z+h},{x:x+w/2,y:y+d/2,z:z+h},{x:x-w/2,y:y+d/2,z:z+h}],side="rgba(238,196,219,.42)";[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]].forEach(ids=>faces.push({points:ids.map(i=>p[i]),color:side,stroke}));faces.push({points:[p[4],p[5],p[6],p[7]],color,stroke});};
  if(count>=3){
    addDistrictBox(-38,53,0,28,18,13,"rgba(142,215,222,.45)","rgba(53,145,157,.72)");
    addDistrictBox(2,-58,0,32,17,10,"rgba(240,158,207,.48)","rgba(194,58,143,.75)");
    addDistrictBox(42,58,0,26,20,9,"rgba(247,205,145,.5)","rgba(207,139,48,.72)");
    addDistrictBox(-102,18,0,24,16,12,"rgba(218,207,239,.54)","rgba(126,106,170,.7)");
    addDistrictBox(104,20,0,27,17,11,"rgba(246,220,184,.52)","rgba(203,140,67,.7)");
  }
  return{faces,lines,profile:{label:`ART DISTRICT ${state.ensembleLayout.toUpperCase()} / ${count>=3?8:count} NODES`,curve:state.ensemble.reduce((sum,item)=>sum+item.scene.profile.curve,0)/count}};
}

function drawEnsembleStudy() {
  const canvas=document.getElementById("ensembleStudyCanvas");if(!canvas)return;
  const rect=canvas.getBoundingClientRect(),width=Math.max(720,rect.width),height=Math.max(520,rect.height),dpr=Math.min(devicePixelRatio||1,2),context=canvas.getContext("2d"),random=seededRandom(7103+(state.selected+1)*991+(state.ensemble.length+1)*137),gene=compositeGenomeVector();
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);context.setTransform(dpr,0,0,dpr,0,0);context.fillStyle="#fffdfd";context.fillRect(0,0,width,height);
  const sx=width/360,sy=sx*.48,sz=sy*1.65,origin={x:width*.5,y:height*.14},iso=(x,y,z=0)=>({x:origin.x+(x-y)*sx,y:origin.y+(x+y)*sy-z*sz}),poly=(points,fill,stroke="#d9cbe6",line=.75)=>{context.beginPath();points.forEach((point,index)=>{const p=iso(...point);index?context.lineTo(p.x,p.y):context.moveTo(p.x,p.y);});context.closePath();context.fillStyle=fill;context.fill();context.strokeStyle=stroke;context.lineWidth=line;context.stroke();};
  const box=(x,y,w,d,h,fill="#eee9ff",stroke="#b7add6")=>{const x0=x-w/2,x1=x+w/2,y0=y-d/2,y1=y+d/2;poly([[x0,y0,0],[x1,y0,0],[x1,y0,h],[x0,y0,h]],"#f6cddf",stroke);poly([[x1,y0,0],[x1,y1,0],[x1,y1,h],[x1,y0,h]],"#f6d9b9",stroke);poly([[x0,y0,h],[x1,y0,h],[x1,y1,h],[x0,y1,h]],fill,stroke);return{x,y,w,d,h};};
  const gable=(x,y,w,d,h,roof=5,fill="#dcd9ff")=>{const b=box(x,y,w,d,h,"#f5ebff","#a7a0cf"),x0=x-w/2,x1=x+w/2,y0=y-d/2,y1=y+d/2;poly([[x0,y0,h],[x1,y0,h],[x1,y,h+roof],[x0,y,h+roof]],fill,"#9690c4");poly([[x0,y1,h],[x1,y1,h],[x1,y,h+roof],[x0,y,h+roof]],"#f4d7ea","#9690c4");for(let i=1;i<8;i++){const a=x0+w*i/8;const p1=iso(a,y0,h),p2=iso(a,y,h+roof);context.beginPath();context.moveTo(p1.x,p1.y);context.lineTo(p2.x,p2.y);context.strokeStyle="rgba(111,101,171,.42)";context.lineWidth=.5;context.stroke();}return b;};
  const path=(x,y,w,d,fill="rgba(255,241,196,.72)")=>poly([[x-w/2,y-d/2,0.15],[x+w/2,y-d/2,.15],[x+w/2,y+d/2,.15],[x-w/2,y+d/2,.15]],fill,"rgba(224,173,70,.32)",.5);
  const tree=(x,y,size=3)=>{const p=iso(x,y,.4),top=iso(x,y,size*2.7);context.strokeStyle="#ef55b1";context.lineWidth=.7;context.beginPath();context.moveTo(p.x,p.y);context.lineTo(top.x,top.y);context.stroke();context.strokeStyle="rgba(235,65,166,.62)";for(let i=0;i<5;i++){context.beginPath();context.arc(top.x+(random()-.5)*size*2,top.y+(random()-.5)*size,size*(.55+random()*.5),0,Math.PI*2);context.stroke();}};
  const person=(x,y)=>{const p=iso(x,y,.2),head=iso(x,y,2.1);context.fillStyle="#cbd800";context.beginPath();context.arc(head.x,head.y,1.4,0,Math.PI*2);context.fill();context.strokeStyle="#c0cf00";context.lineWidth=1.1;context.beginPath();context.moveTo(head.x,head.y+2);context.lineTo(p.x,p.y);context.stroke();};
  const pool=(x,y,w,d)=>{poly([[x-w/2,y-d/2,.18],[x+w/2,y-d/2,.18],[x+w/2,y+d/2,.18],[x-w/2,y+d/2,.18]],"rgba(137,220,231,.32)","rgba(65,164,184,.55)");for(let i=0;i<5;i++){const a=iso(x-w*.38+i*w*.19,y-d*.28,.2),b=iso(x-w*.28+i*w*.19,y+d*.28,.2);context.strokeStyle="rgba(255,255,255,.78)";context.beginPath();context.moveTo(a.x,a.y);context.lineTo(b.x,b.y);context.stroke();}};
  const spiralArt=(x,y,r=9)=>{const center=iso(x,y,.4);context.strokeStyle="#e6a53c";context.lineWidth=1.8;context.beginPath();for(let i=0;i<70;i++){const t=i/69*Math.PI*4.5,rr=r*i/69,p={x:center.x+Math.cos(t)*rr*sx*.42,y:center.y+Math.sin(t)*rr*sy*.56-i*.12};i?context.lineTo(p.x,p.y):context.moveTo(p.x,p.y);}context.stroke();};
  const canopy=(x,y,w,d)=>{for(let i=-1;i<=1;i++){const a=iso(x-w/2,y+i*d/3,1),b=iso(x+w/2,y+i*d/3,1),m=iso(x,y+i*d/3,8+Math.abs(i)*2);context.fillStyle=i?"rgba(255,199,218,.28)":"rgba(255,215,151,.34)";context.beginPath();context.moveTo(a.x,a.y);context.quadraticCurveTo(m.x,m.y,b.x,b.y);context.lineTo(iso(x+w/2,y+i*d/3+2,1).x,iso(x+w/2,y+i*d/3+2,1).y);context.quadraticCurveTo(m.x,m.y+4,iso(x-w/2,y+i*d/3+2,1).x,iso(x-w/2,y+i*d/3+2,1).y);context.fill();context.strokeStyle="#e5a0bd";context.stroke();}};
  poly([[-130,-102,0],[130,-102,0],[130,102,0],[-130,102,0]],"#fffdfd","#f4d9e7");path(0,0,224,25);path(0,5,27,182);path(-70,-3,53,48,"rgba(255,236,178,.34)");path(72,5,57,52,"rgba(255,236,178,.34)");
  const contextBlocks=[];for(const side of [-1,1])for(let i=0;i<3;i++)contextBlocks.push({x:side*(122+random()*12),y:-70+i*70+(random()-.5)*8,w:23+random()*12,d:17+random()*10,h:6+random()*8});for(let i=0;i<3;i++)contextBlocks.push({x:-82+i*82+(random()-.5)*7,y:98+random()*5,w:24+random()*12,d:17+random()*9,h:6+random()*7});
  contextBlocks.sort((a,b)=>(a.x+a.y)-(b.x+b.y)).forEach(item=>gable(item.x,item.y,item.w,item.d,item.h,3+random()*3,"#f4f1fb"));
  if(state.ensemble.length){
    const hA=14+gene[1]*.13,hB=28+gene[0]*.27,hC=17+gene[4]*.18;
    gable(-76,22,39,22,hA,7,"#dedcff");gable(-72,53,45,18,hA*.72,5,"#f1d8ef");gable(-97,42,16,38,hA*.82,5,"#ddd9fb");
    gable(0,-34,45,36,hB*.55,10,"#d6d5fa");box(-23,-55,10,13,hB,"#dcd9ff");box(-10,-58,9,12,hB*.84,"#e8ddff");box(3,-57,8,11,hB*.7,"#f4d9ef");
    gable(75,16,53,29,hC,10,"#e2dfff");gable(97,43,34,25,hC*.82,8,"#f6dbe9");gable(60,54,37,21,hC*.7,7,"#f9e0c9");box(91,-11,34,13,hC*.52,"#ffe2c4");
    box(-40,-3,29,18,10,"rgba(145,225,228,.72)","#5ca7b1");gable(39,-5,29,18,11,5,"#f5cfe5");
    box(0,72,37,26,3,"#f5d6e8","#c65a9a");box(0,72,28,19,5,"#ffe1bd","#d8953e");box(0,72,18,12,7,"#e2dcfb","#8f84c3");
    gable(-109,-29,27,18,12,6,"#d9d5f5");gable(109,-27,30,19,10,5,"#ffe0c2");
    pool(0,35,35,18);spiralArt(24,27,10);canopy(-28,29,28,18);
    [[-48,4],[36,-2],[43,31],[-35,46]].forEach(([x,y],index)=>{context.strokeStyle=index%2?"#f0a94c":"#e257ab";context.lineWidth=1.2;const a=iso(x-8,y,1),b=iso(x+8,y,1);context.beginPath();context.moveTo(a.x,a.y);context.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2-12,b.x,b.y);context.stroke();});
  }
  for(let i=0;i<42;i++){const x=-116+random()*232,y=-82+random()*164;if(Math.abs(x)<22||Math.abs(y)<17||random()>.68)tree(x,y,1.5+random()*2.2);}
  for(let i=0;i<50;i++){const x=-106+random()*212,y=-74+random()*148;if(Math.abs(x)<19||Math.abs(y)<15||random()>.76)person(x,y);}
  context.fillStyle="#d950a3";context.font="600 9px Arial";[[-77,23,"A / COURTYARD"],[0,-36,"B / OBSERVATORY"],[77,17,"C / CULTURE HALL"],[-40,-4,"D / GREENHOUSE"],[39,-6,"E / ART PAVILION"],[0,73,"F / OPEN THEATRE"],[-109,-30,"G / WORKSHOP"],[109,-28,"H / PUBLIC DINING"],[2,37,"MIRROR GARDEN"],[25,28,"φ SCULPTURE"]].forEach(([x,y,label])=>{const p=iso(x,y,2);context.fillText(label,p.x-22,p.y+10);});
  context.fillStyle="#a58eac";context.font="10px Arial";context.fillText("AXONOMETRIC MASTERPLAN / ARTWORK-DRIVEN URBAN ASSEMBLY",18,24);
  if(!state.ensemble.length){context.fillStyle="rgba(255,255,255,.86)";context.fillRect(0,0,width,height);context.fillStyle="#777";context.font="13px Arial";context.textAlign="center";context.fillText("点击“一键组合 A + B + C”生成轴测建筑群",width/2,height/2);}
  const title=document.getElementById("ensembleStudyTitle");if(title)title.textContent=state.ensemble.length?`${artworks[state.selected].code} / AXONOMETRIC ART DISTRICT / 8 NODES`:"等待生成多建筑场";
}

function renderEnsembleField() {
  const canvas=document.getElementById("ensembleFieldCanvas");if(!canvas)return;
  const rect=canvas.getBoundingClientRect(),width=Math.max(480,rect.width),height=Math.max(320,rect.height),dpr=Math.min(devicePixelRatio||1,2),context=canvas.getContext("2d");
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);context.setTransform(dpr,0,0,dpr,0,0);context.fillStyle="#fff";context.fillRect(0,0,width,height);
  const ground=context.createRadialGradient(width*.54,height*.7,8,width*.54,height*.7,width*.46);ground.addColorStop(0,"rgba(185,185,190,.24)");ground.addColorStop(1,"rgba(255,255,255,0)");context.fillStyle=ground;context.beginPath();context.ellipse(width*.54,height*.7,width*.43,height*.12,0,0,Math.PI*2);context.fill();
  if(!state.ensemble.length){context.fillStyle="#777";context.font="13px Arial";context.textAlign="center";context.fillText("点击“一键组合 A + B + C”生成独立多建筑模型",width/2,height/2);return;}
  const scene=composeEnsembleScene(true),project=point=>{const cy=Math.cos(state.ensembleYaw),sy=Math.sin(state.ensembleYaw),cp=Math.cos(state.ensemblePitch),sp=Math.sin(state.ensemblePitch),x=cy*point.x-sy*point.y,y=sy*point.x+cy*point.y,z=point.z-17,vertical=cp*z-sp*y,depth=sp*z+cp*y,distance=205,scale=Math.min(width,height)*1.24*state.ensembleZoom/(distance-depth);return{x:width/2+x*scale,y:height*.62-vertical*scale,depth};};
  scene.faces.map(face=>({...face,points:face.points.map(project)})).sort((a,b)=>a.points.reduce((s,p)=>s+p.depth,0)-b.points.reduce((s,p)=>s+p.depth,0)).forEach(face=>{context.beginPath();face.points.forEach((point,index)=>index?context.lineTo(point.x,point.y):context.moveTo(point.x,point.y));context.closePath();context.fillStyle=face.color;context.fill();context.strokeStyle=face.stroke;context.lineWidth=.55;context.stroke();});
  scene.lines.map(line=>({...line,a:project(line.a),b:project(line.b)})).sort((a,b)=>(a.a.depth+a.b.depth)-(b.a.depth+b.b.depth)).forEach(line=>{context.beginPath();context.moveTo(line.a.x,line.a.y);context.lineTo(line.b.x,line.b.y);context.strokeStyle=line.color;context.lineWidth=line.width;context.stroke();});
  context.textAlign="left";context.fillStyle="#222";context.font="11px Arial";context.fillText(`ART DISTRICT / ${state.ensemble.length>=3?8:state.ensemble.length} ARCHITECTURAL NODES / ${state.ensembleLayout.toUpperCase()}`,18,25);context.fillStyle="#c84991";context.font="10px Arial";context.fillText(scene.profile.label,18,43);
}

function refreshEnsembleBoard(){drawEnsembleStudy();renderEnsembleField();}

function renderEnsembleControls() {
  const list=document.getElementById("ensembleList");if(!list)return;
  list.innerHTML=state.ensemble.map((entry,index)=>`<article class="ensemble-item" style="--item-color:${entry.color}"><i></i><span><b>${entry.code} / ${entry.scheme}</b><small>${entry.name} · V${entry.variant+1}</small></span><button type="button" data-remove-ensemble="${index}" aria-label="移除${entry.name}">×</button></article>`).join("");
  list.querySelectorAll("[data-remove-ensemble]").forEach(button=>button.addEventListener("click",()=>{state.ensemble.splice(Number(button.dataset.removeEnsemble),1);renderEnsembleControls();refreshEnsembleBoard();renderPipelineState("组合场建筑已移除");}));
  document.querySelectorAll("[data-ensemble-layout]").forEach(button=>{const active=button.dataset.ensembleLayout===state.ensembleLayout;button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));});
  document.getElementById("clearEnsembleButton").disabled=!state.ensemble.length;
}

function addCurrentBuildingToEnsemble() {
  if(state.ensemble.length>=8)state.ensemble.shift();
  const artwork=artworks[state.selected],scene=buildPerspectiveScene();
  state.ensemble.push({code:artwork.code,name:artwork.name,scheme:state.scheme,variant:state.variant,color:artwork.palette[1],scene});
  state.ensembleMode=false;renderEnsembleControls();refreshEnsembleBoard();renderPipelineState(`${artwork.code} / ${state.scheme} 已加入独立组合场`);document.querySelector(".ensemble-builder").scrollIntoView({behavior:"smooth",block:"start"});
}

function buildSchemeSnapshot(schemeKey) {
  const previous={scheme:state.scheme,variant:state.variant,theory:theoryWeight.value,conflict:conflictWeight.value,density:densityWeight.value};
  const scheme=SCHEMES[schemeKey];
  state.scheme=schemeKey;state.variant=scheme.variant;
  theoryWeight.value=scheme.theory;conflictWeight.value=scheme.conflict;densityWeight.value=scheme.density;
  const scene=buildPerspectiveScene();
  state.scheme=previous.scheme;state.variant=previous.variant;
  theoryWeight.value=previous.theory;conflictWeight.value=previous.conflict;densityWeight.value=previous.density;
  return scene;
}

function combineAllSchemes() {
  const artwork=artworks[state.selected],colors=["#4e6870",artwork.palette[1],"#d84b9b"];
  state.ensemble=["A","B","C"].map((schemeKey,index)=>({
    code:`${artwork.code}-${schemeKey}`,
    name:`${artwork.name} · ${SCHEMES[schemeKey].label}`,
    scheme:schemeKey,
    variant:SCHEMES[schemeKey].variant,
    color:colors[index],
    scene:buildSchemeSnapshot(schemeKey)
  }));
  state.ensembleLayout="network";state.ensembleMode=false;state.ensembleYaw=-.72;state.ensemblePitch=.48;state.ensembleZoom=.72;
  renderSchemeUI();renderEnsembleControls();refreshEnsembleBoard();drawSpace();renderPipelineState(`${artwork.code} 已生成 A–H 八节点艺术建筑园区`);
  document.querySelector(".ensemble-builder").scrollIntoView({behavior:"smooth",block:"start"});
}

function countFitZoom(count) { return count<=2?.9:count<=4?.72:.58; }

function projectPerspective(point,width,height) {
  const cy=Math.cos(state.orbitYaw),sy=Math.sin(state.orbitYaw),cp=Math.cos(state.orbitPitch),sp=Math.sin(state.orbitPitch);
  const x=cy*point.x-sy*point.y,y=sy*point.x+cy*point.y,z=point.z-22;
  const vertical=cp*z-sp*y,depth=sp*z+cp*y,distance=185,scale=Math.min(width,height)*1.16*state.zoom/(distance-depth);
  /* Keep the tall roof and canopy field inside the frame at high zoom. */
  return {x:width/2+x*scale,y:height*.65-vertical*scale,depth};
}

function generated3DColor(value,role="surface") {
  const source=String(value||"").trim();let r=190,g=190,b=190,a=1;
  if(source.startsWith("#")){
    const raw=source.slice(1),hex=raw.length===3?raw.split("").map(char=>char+char).join(""):raw;
    if(hex.length>=6){const number=parseInt(hex.slice(0,6),16);r=number>>16;g=number>>8&255;b=number&255;}
  }else{
    const match=source.match(/[\d.]+/g)||[];
    if(match.length>=3){r=Number(match[0]);g=Number(match[1]);b=Number(match[2]);a=match[3]===undefined?1:Number(match[3]);}
  }
  const luminance=.2126*r+.7152*g+.0722*b;
  if(luminance<112){
    const cool=b>r*1.06||g>r*1.12,target=role==="line"?(cool?[82,151,166]:[105,112,181]):(cool?[137,192,199]:[168,170,220]);
    const mix=luminance<55?.88:.68;r=r*(1-mix)+target[0]*mix;g=g*(1-mix)+target[1]*mix;b=b*(1-mix)+target[2]*mix;
  }
  return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${Math.max(.12,Math.min(1,a))})`;
}

function renderPerspectiveModel() {
  const canvas=document.getElementById("threeCanvas");if(!canvas||state.view!=="analytic")return;
  const night=state.view==="render";
  const rect=canvas.getBoundingClientRect(),width=Math.max(320,rect.width),height=Math.max(260,rect.height),dpr=Math.min(window.devicePixelRatio||1,2);
  if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
  const context=canvas.getContext("2d");context.setTransform(dpr,0,0,dpr,0,0);context.clearRect(0,0,width,height);
  if(night){
    const sky=context.createLinearGradient(0,0,0,height);sky.addColorStop(0,"#07132e");sky.addColorStop(.58,"#142541");sky.addColorStop(.72,"#293447");sky.addColorStop(1,"#090d14");context.fillStyle=sky;context.fillRect(0,0,width,height);
    context.save();context.globalAlpha=.16;context.filter="blur(13px)";for(let i=0;i<6;i++){context.fillStyle=i%2?"#8294bd":"#41587e";context.beginPath();context.ellipse(width*(.1+i*.18),height*(.13+(i%3)*.055),width*.24,height*.025,-.08,0,Math.PI*2);context.fill();}context.restore();
    context.save();for(let i=0;i<8;i++){const bw=width*(.035+(i%3)*.012),bh=height*(.08+(i%4)*.035),bx=width*(.05+i*.125),by=height*.62-bh;context.fillStyle=i%2?"#101828":"#0c1321";context.fillRect(bx,by,bw,bh);context.fillStyle="rgba(244,190,114,.46)";for(let wx=5;wx<bw-4;wx+=8)for(let wy=7;wy<bh-4;wy+=10)if((wx+wy+i)%3)context.fillRect(bx+wx,by+wy,2.2,2.2);}context.restore();
    const ground=context.createLinearGradient(0,height*.62,0,height);ground.addColorStop(0,"#171b24");ground.addColorStop(1,"#05070a");context.fillStyle=ground;context.fillRect(0,height*.62,width,height*.38);
    context.save();context.globalAlpha=.28;context.filter="blur(12px)";[[.35,"#d94fbd"],[.52,"#677fff"],[.66,"#55ced4"]].forEach(([x,color])=>{const glow=context.createLinearGradient(0,height*.55,0,height);glow.addColorStop(0,color);glow.addColorStop(1,"transparent");context.fillStyle=glow;context.fillRect(width*x,height*.55,width*.09,height*.38);});context.restore();
  }else{context.fillStyle="#fff";context.fillRect(0,0,width,height);const gradient=context.createRadialGradient(width*.5,height*.69,10,width*.5,height*.69,width*.42);gradient.addColorStop(0,"rgba(190,190,195,.22)");gradient.addColorStop(1,"rgba(255,255,255,0)");context.fillStyle=gradient;context.beginPath();context.ellipse(width*.5,height*.7,width*.39,height*.11,0,0,Math.PI*2);context.fill();}
  const scene=state.ensembleMode&&state.ensemble.length?composeEnsembleScene():buildPerspectiveScene(),faces=scene.faces.map(face=>{const points=face.points.map(point=>projectPerspective(point,width,height));return {...face,points,depth:points.reduce((sum,p)=>sum+p.depth,0)/points.length};}).sort((a,b)=>a.depth-b.depth);
  const nightMaterial=color=>{if(/143,211|145,209|174,21|151,212|117,198/.test(color))return"rgba(52,91,114,.58)";if(/224,225|235,235|205,194/.test(color))return"rgba(45,49,58,.92)";return"rgba(103,42,105,.54)";};
  faces.forEach(face=>{context.beginPath();face.points.forEach((point,index)=>index?context.lineTo(point.x,point.y):context.moveTo(point.x,point.y));context.closePath();context.fillStyle=night?nightMaterial(face.color):generated3DColor(face.color,"surface");context.fill();context.strokeStyle=night?"rgba(177,153,205,.34)":generated3DColor(face.stroke,"line");context.lineWidth=night?.75:.55;context.stroke();});
  const renderedLines=scene.lines.map(line=>{const a=projectPerspective(line.a,width,height),b=projectPerspective(line.b,width,height);return {...line,a,b,depth:(a.depth+b.depth)/2};}).sort((a,b)=>a.depth-b.depth);
  renderedLines.forEach(line=>{context.beginPath();context.moveTo(line.a.x,line.a.y);context.lineTo(line.b.x,line.b.y);context.strokeStyle=night?(line.color.includes("15")?"rgba(74,196,210,.6)":"rgba(224,85,198,.6)"):generated3DColor(line.color,"line");context.lineWidth=night?line.width*1.15:line.width;if(night){context.shadowColor=context.strokeStyle;context.shadowBlur=4;}context.stroke();context.shadowBlur=0;});
  if(night){
    context.save();for(let x=-54;x<=54;x+=9)for(let z=8;z<=46;z+=8){if((x+z)%3){const p=projectPerspective({x,y:-8,z},width,height);context.fillStyle=(x+z)%2?"rgba(255,190,116,.78)":"rgba(226,91,207,.68)";context.shadowColor=context.fillStyle;context.shadowBlur=8;context.fillRect(p.x-1.5,p.y-1,3,2);}}context.restore();
    context.save();context.fillStyle="#101712";for(let i=0;i<9;i++){context.beginPath();context.ellipse(width*(.08+i*.11),height*(.82+(i%2)*.03),width*.09,height*.035,0,0,Math.PI*2);context.fill();}context.fillStyle="rgba(70,89,63,.7)";for(let i=0;i<80;i++){const x=(i*83%997)/997*width,y=height*(.78+((i*47)%100)/500);context.fillRect(x,y,1,5+((i*31)%8));}context.restore();
  }
  if(!night&&state.prototype==="all"&&!state.ensembleMode&&width>720){
    const callouts=[
      [{x:20,y:0,z:52},"连续壳体屋顶 / φ 包络"],
      [{x:30,y:0,z:31},"螺旋坡道 / 构图路径"],
      [{x:0,y:2,z:46},"核心筒 / V38 · V62"],
      [{x:-20,y:-7,z:38},"公共体量 / 黄金交点"],
      [{x:-54,y:18,z:29},"外露桁架 / 对角关系"],
      [{x:-40,y:20,z:17},"曲面边界 / 主体轮廓"],
      [{x:43,y:0,z:14},"层叠楼板 / H38 · H62"]
    ];
    context.save();context.font="10px Arial";context.setLineDash([3,4]);
    callouts.forEach(([anchor,label],index)=>{const p=projectPerspective(anchor,width,height),tx=width-190,ty=84+index*25;context.beginPath();context.moveTo(p.x,p.y);context.lineTo(tx-10,ty-3);context.strokeStyle="rgba(80,80,85,.42)";context.lineWidth=.7;context.stroke();context.fillStyle=index%2?"#5aabb4":"#c84991";context.fillRect(tx-18,ty-8,5,5);context.fillStyle="#555";context.fillText(label,tx,ty);});
    context.restore();
  }
  const mode=state.ensembleMode&&state.ensemble.length?`MULTI-BUILDING ${state.ensembleLayout.toUpperCase()} / ${state.ensemble.length} INSTANCES`:state.prototype==="all"?"COMPLETE BUILDING":`${(COMPONENT_TYPES.find(item=>item.id===state.prototype)||{}).name||"COMPONENT"} / 3D ISOLATION`;
  context.fillStyle=night?"#f1eaf4":"#222";context.font="11px Arial";context.letterSpacing="1px";context.fillText(`${night?"NIGHT MATERIAL RENDER":"PERSPECTIVE STRUCTURE"} / ${mode}`,18,25);
  context.fillStyle=night?"#e56ac8":"#c84991";context.font="10px Arial";context.fillText(state.ensembleMode&&state.ensemble.length?scene.profile.label:`${artworks[state.selected].code} ${artworks[state.selected].name} / ${scene.profile.label}`,18,43);
  context.fillStyle=night?"#9aa8bf":"#777";context.font="10px Arial";context.fillText(`YAW ${Math.round(state.orbitYaw*180/Math.PI)}°  PITCH ${Math.round(state.orbitPitch*180/Math.PI)}°  ZOOM ${Math.round(state.zoom*100)}%`,18,59);
}

function renderWalkPerspective() {
  const canvas=document.getElementById("threeCanvas");if(!canvas||state.view!=="walk")return;
  const rect=canvas.getBoundingClientRect(),width=Math.max(320,rect.width),height=Math.max(260,rect.height),dpr=Math.min(devicePixelRatio||1,2),context=canvas.getContext("2d");
  if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
  context.setTransform(dpr,0,0,dpr,0,0);const sky=context.createLinearGradient(0,0,0,height);sky.addColorStop(0,"#dfeef3");sky.addColorStop(.54,"#f9fbf8");sky.addColorStop(.55,"#d8d5cc");sky.addColorStop(1,"#a9aca4");context.fillStyle=sky;context.fillRect(0,0,width,height);
  const focal=width*.72,project=point=>{const dx=point.x-state.walkX,dy=point.y-state.walkY,dz=point.z-state.walkZ,cy=Math.cos(state.walkYaw),sy=Math.sin(state.walkYaw),cp=Math.cos(state.walkPitch),sp=Math.sin(state.walkPitch),side=cy*dx-sy*dy,forward=sy*dx+cy*dy,vertical=cp*dz-sp*forward,depth=sp*dz+cp*forward,safeDepth=Math.max(2.2,depth);return{x:width/2+side*focal/safeDepth,y:height/2-vertical*focal/safeDepth,depth};};
  context.save();context.strokeStyle="rgba(73,82,82,.22)";context.lineWidth=.6;for(let x=-120;x<=120;x+=12){const a=project({x,y:-75,z:0}),b=project({x,y:110,z:0});if(a.depth>1&&b.depth>1){context.beginPath();context.moveTo(a.x,a.y);context.lineTo(b.x,b.y);context.stroke();}}for(let y=-70;y<=110;y+=12){const a=project({x:-125,y,z:0}),b=project({x:125,y,z:0});if(a.depth>1&&b.depth>1){context.beginPath();context.moveTo(a.x,a.y);context.lineTo(b.x,b.y);context.stroke();}}context.restore();
  const scene=buildPerspectiveScene(),faces=scene.faces.map(face=>{const points=face.points.map(project);return{...face,points,depth:points.reduce((sum,p)=>sum+p.depth,0)/points.length,visible:points.some(p=>p.depth>1.2)};}).filter(face=>face.visible).sort((a,b)=>b.depth-a.depth);
  faces.forEach(face=>{context.beginPath();face.points.forEach((point,index)=>index?context.lineTo(point.x,point.y):context.moveTo(point.x,point.y));context.closePath();context.fillStyle=face.color;context.fill();context.strokeStyle=face.stroke;context.lineWidth=.75;context.stroke();});
  scene.lines.map(line=>({...line,a:project(line.a),b:project(line.b)})).filter(line=>line.a.depth>1.2||line.b.depth>1.2).sort((a,b)=>(b.a.depth+b.b.depth)-(a.a.depth+a.b.depth)).forEach(line=>{context.beginPath();context.moveTo(line.a.x,line.a.y);context.lineTo(line.b.x,line.b.y);context.strokeStyle=line.color;context.lineWidth=Math.max(.6,line.width||.6);context.stroke();});
  if(!faces.length){context.fillStyle="rgba(255,255,255,.9)";context.fillRect(width/2-180,height/2-38,360,76);context.fillStyle="#222";context.textAlign="center";context.font="13px Arial";context.fillText("镜头位于建筑范围之外，双击画面返回入口",width/2,height/2);}
  context.fillStyle="rgba(255,255,255,.86)";context.fillRect(14,14,286,56);context.fillStyle="#222";context.font="11px Arial";context.fillText("FIRST-PERSON ARCHITECTURAL WALK",25,34);context.fillStyle="#c84991";context.font="10px Arial";context.fillText(`X ${state.walkX.toFixed(1)}  Y ${state.walkY.toFixed(1)}  EYE ${state.walkZ.toFixed(1)}m`,25,53);
  context.strokeStyle="rgba(216,75,155,.76)";context.lineWidth=1;context.beginPath();context.moveTo(width/2-8,height/2);context.lineTo(width/2+8,height/2);context.moveTo(width/2,height/2-8);context.lineTo(width/2,height/2+8);context.stroke();
}

let realRenderer=null,realScene=null,realCamera=null,realSceneKey="";
function realMaterialKind(color){
  if(/143,211|145,209|174,21|151,212|117,198|176,216/.test(color))return"cyanGlass";
  if(/224,225|235,235|205,194|231,194|206,222/.test(color))return"concrete";
  if(/0,0,0,0/.test(color))return"metal";
  return"magentaGlass";
}
function buildRealScene(isolated=false){
  const T=window.THREE,scene=new T.Scene();scene.background=new T.Color(isolated?0xf7f7f5:0xdde8ef);if(!isolated)scene.fog=new T.FogExp2(0xdde8ef,.0028);
  const hemi=new T.HemisphereLight(0xf4f8ff,0x7c806d,2.15);scene.add(hemi);
  const sun=new T.DirectionalLight(0xfff4dd,4.1);sun.position.set(-75,125,58);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-120;sun.shadow.camera.right=120;sun.shadow.camera.top=100;sun.shadow.camera.bottom=-100;scene.add(sun);
  const fill=new T.DirectionalLight(0xbad7e8,1.05);fill.position.set(90,55,-80);scene.add(fill);
  if(isolated){const ground=new T.Mesh(new T.PlaneGeometry(300,220),new T.MeshStandardMaterial({color:0xf0f0ed,roughness:.96}));ground.rotation.x=-Math.PI/2;ground.position.y=-2.3;ground.receiveShadow=true;scene.add(ground);}else{
    const ground=new T.Mesh(new T.PlaneGeometry(360,260),new T.MeshStandardMaterial({color:0xbfc1b8,roughness:.82,metalness:.02}));ground.rotation.x=-Math.PI/2;ground.position.y=-2.3;ground.receiveShadow=true;scene.add(ground);
    const plazaMat=new T.MeshStandardMaterial({color:0xd5d0c6,roughness:.7}),lawnMat=new T.MeshStandardMaterial({color:0x54744c,roughness:1}),waterMat=new T.MeshPhysicalMaterial({color:0x83abb5,roughness:.12,metalness:.08,transparent:true,opacity:.72,transmission:.18});
    const plaza=new T.Mesh(new T.CircleGeometry(105,64),plazaMat);plaza.rotation.x=-Math.PI/2;plaza.scale.set(1.22,.72,1);plaza.position.y=-2.18;plaza.receiveShadow=true;scene.add(plaza);
    [[-92,-12,40,22],[89,5,44,25],[-62,60,34,17],[55,67,38,20]].forEach(([x,z,rx,rz])=>{const island=new T.Mesh(new T.CircleGeometry(1,40),lawnMat);island.rotation.x=-Math.PI/2;island.scale.set(rx,rz,1);island.position.set(x,-2.04,z);island.receiveShadow=true;scene.add(island);});
    const water=new T.Mesh(new T.CircleGeometry(1,56),waterMat);water.rotation.x=-Math.PI/2;water.scale.set(62,18,1);water.position.set(18,-2.08,60);scene.add(water);
    const pathMat=new T.MeshStandardMaterial({color:0xe4dfd3,roughness:.74});[[-96,0,58,7,.14],[-35,53,72,6,-.28],[76,48,54,6,.36]].forEach(([x,z,w,d,r])=>{const path=new T.Mesh(new T.BoxGeometry(w,.25,d),pathMat);path.position.set(x,-1.95,z);path.rotation.y=r;path.receiveShadow=true;scene.add(path);});
  }
  const type=artworks[state.selected].type,accentColors={venus:0xd4a9bd,mona:0x87998a,athens:0xc9b9a6,wave:0x7ea6b7};
  const concrete=new T.MeshStandardMaterial({color:0xe1ded7,roughness:.76,metalness:.01}),stone=new T.MeshStandardMaterial({color:0xb9b2a7,roughness:.88}),glass=new T.MeshPhysicalMaterial({color:0x91b3bc,roughness:.1,metalness:.03,transparent:true,opacity:.52,transmission:.42,side:T.DoubleSide}),metal=new T.MeshStandardMaterial({color:0x8da5ac,roughness:.34,metalness:.48}),accent=new T.MeshStandardMaterial({color:accentColors[type],roughness:.46,metalness:.04,side:T.DoubleSide});
  const addMesh=(geometry,material,x,y,z)=>{const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh;};
  const addBox=(x,z,w,d,h,material=concrete,y=0)=>addMesh(new T.BoxGeometry(w,h,d),material,x,y+h/2,z);
  const addSlab=(x,z,w,d,y,thickness=1.1,material=concrete)=>addMesh(new T.BoxGeometry(w,thickness,d),material,x,y,z);
  const addCore=(x,z,r,h,material=stone)=>addMesh(new T.CylinderGeometry(r,r,h,28),material,x,h/2,z);
  const addFlowRoof=(x,z,w,d,y,material=accent,rotation=0)=>{const shape=new T.Shape();shape.moveTo(-w*.52,-d*.12);shape.bezierCurveTo(-w*.4,-d*.58,-w*.08,-d*.5,w*.5,-d*.2);shape.bezierCurveTo(w*.58,d*.08,w*.25,d*.52,-w*.08,d*.38);shape.bezierCurveTo(-w*.4,d*.55,-w*.6,d*.2,-w*.52,-d*.12);const geometry=new T.ExtrudeGeometry(shape,{depth:.62,bevelEnabled:true,bevelThickness:.12,bevelSize:.16,bevelSegments:2,curveSegments:28});geometry.rotateX(Math.PI/2);const roof=addMesh(geometry,material,x,y+.62,z);roof.rotation.y=rotation;return roof;};
  const addPavilion=(x,z,w,d,h,material=glass)=>{addBox(x,z,w,d,h,material);for(let level=5;level<h;level+=5)addSlab(x,z,w,d,level,.38,concrete);addSlab(x,z,w+2,d+2,h+.55,1.1,concrete);const bays=Math.max(3,Math.round(w/8));for(let i=0;i<=bays;i++){const mx=x-w/2+w*i/bays;addBox(mx,z-d/2-.16,.25,.32,h,metal);}addBox(x,z-d/2-.3,4.2,.55,3.8,metal);return {x,z,w,d,h};};
  const addColumns=(x1,x2,z,yTop,count)=>{for(let i=0;i<count;i++){const x=x1+(x2-x1)*(i/(count-1));const column=addMesh(new T.CylinderGeometry(.48,.48,yTop,12),metal,x,yTop/2,z);column.castShadow=true;}};
  addSlab(0,0,type==="athens"?166:148,type==="mona"?66:72,-.65,2.2,stone);
  if(type==="venus"){
    addPavilion(-39,1,58,34,10);addPavilion(39,1,58,34,10);addCore(0,0,12,12,glass);addCore(-60,3,3.8,11);addCore(60,3,3.8,11);
    addFlowRoof(-38,1,78,46,11.2,accent,-.05);addFlowRoof(38,1,78,46,11.5,concrete,.07);addFlowRoof(0,-3,48,34,12.8,accent,.02);addColumns(-67,67,-17,11,13);addBox(0,-25,30,12,4.4,glass);
  }else if(type==="mona"){
    const atrium=addMesh(new T.CylinderGeometry(16,16,14,48),glass,0,7,0);atrium.scale.set(.78,1,1.12);addCore(0,0,5.5,16);addPavilion(-36,5,48,30,9);addPavilion(36,5,48,30,9);
    addFlowRoof(0,0,112,62,15.2,accent,.03);addFlowRoof(-39,2,58,40,10.4,concrete,-.08);addFlowRoof(39,2,58,40,10.7,accent,.08);addColumns(-55,55,-15,11,11);addBox(0,-24,28,10,4.6,glass);
  }else if(type==="athens"){
    addPavilion(-52,1,42,38,9);addPavilion(0,0,48,42,12);addPavilion(52,1,42,38,9);addCore(-24,5,4.2,14);addCore(24,5,4.2,14);
    addFlowRoof(-50,1,62,48,10.2,concrete,-.05);addFlowRoof(0,0,76,54,13.2,accent,.02);addFlowRoof(50,1,62,48,10.5,concrete,.06);addColumns(-74,74,-21,11,15);addBox(0,-30,34,15,4.6,glass);for(let i=0;i<6;i++)addSlab(0,-25-i*1.6,40+i*5,2.3,-.2+i*.42,.45,stone);
  }else{
    addPavilion(-43,5,54,32,9);addPavilion(12,0,48,38,11);addPavilion(52,-2,34,28,13);addCore(-13,2,4.2,14);addCore(43,0,4.2,16);
    addFlowRoof(-42,5,72,44,10.3,accent,-.12);addFlowRoof(10,0,68,50,12.4,concrete,.04);addFlowRoof(48,-2,52,38,14.3,accent,.13);addColumns(-68,68,-16,11,12);addBox(-70,-2,22,11,4.5,glass);
  }
  const entranceCanopy=addSlab(0,-27,42,13,5.4,.7,accent);entranceCanopy.castShadow=true;
  const timber=new T.MeshStandardMaterial({color:0xa9784e,roughness:.62}),interiorWhite=new T.MeshStandardMaterial({color:0xf1eee7,roughness:.72}),warmMetal=new T.MeshStandardMaterial({color:0x8b6b4b,roughness:.3,metalness:.55}),lightMat=new T.MeshStandardMaterial({color:0xffe2a4,emissive:0xffb45c,emissiveIntensity:1.8});
  addSlab(0,-2,116,44,.12,.55,timber);
  [[-33,-8,22,.5,4.2],[32,7,24,.5,4.2],[-15,15,.5,19,4.2],[18,-14,.5,16,4.2]].forEach(([x,z,w,d,h],i)=>addBox(x,z,w,d,h,i%2?interiorWhite:glass,.15));
  [[-34,-18,15,2.4,1.1],[-10,10,13,2.4,1.1],[26,-5,15,2.4,1.1],[43,14,11,2.4,1.1]].forEach(([x,z,w,d,h])=>{addBox(x,z,w,d,h,timber,.15);addBox(x,z,w*.78,d*.7,.18,interiorWhite,1.2);});
  for(let i=-4;i<=4;i++){const lamp=addMesh(new T.SphereGeometry(.34,12,8),lightMat,i*11,7.2,-5+(i%2)*10);scene.add(lamp);const point=new T.PointLight(0xffd59a,.55,22,2);point.position.copy(lamp.position);scene.add(point);}
  for(let i=0;i<7;i++){addSlab(-9+i*3.1,23-i*1.15,20-i*1.4,3,.25+i*.55,.42,interiorWhite);}
  [[-48,12],[48,13],[-48,-12],[48,-11]].forEach(([x,z])=>{const rail=addBox(x,z,1.1,8,3.2,warmMetal,.2);rail.castShadow=true;});
  if(!isolated){const trunkMat=new T.MeshStandardMaterial({color:0x6e5941,roughness:1}),leafMats=[new T.MeshStandardMaterial({color:0x426843,roughness:1}),new T.MeshStandardMaterial({color:0x6d8750,roughness:1})];
  [[-112,40],[-96,55],[-78,68],[92,42],[108,57],[76,72],[-52,78],[-30,84],[45,86],[64,80],[118,18],[-122,12]].forEach(([x,z],i)=>{const h=9+(i%4)*1.8,trunk=new T.Mesh(new T.CylinderGeometry(.65,.9,h,7),trunkMat);trunk.position.set(x,-2+h/2,z);trunk.castShadow=true;scene.add(trunk);const crown=new T.Mesh(new T.IcosahedronGeometry(4.5+(i%3),1),leafMats[i%2]);crown.position.set(x,h+1.2,z);crown.scale.set(1,1.15,.92);crown.castShadow=true;scene.add(crown);});
  const shrubMat=new T.MeshStandardMaterial({color:0x789064,roughness:1});for(let i=0;i<28;i++){const shrub=new T.Mesh(new T.IcosahedronGeometry(1.2+(i%4)*.25,1),shrubMat);shrub.position.set(-105+(i*29)%210,-.7,38+((i*41)%52));shrub.scale.y=.72;shrub.castShadow=true;scene.add(shrub);}
  [[-66,34,9,4,2.4],[-54,39,7,5,3.2],[-42,34,8,4,2],[-30,41,10,5,2.7],[48,38,8,4,2.5],[61,43,10,5,3],[74,37,7,4,2.2]].forEach(([x,z,w,d,h],i)=>addBox(x,z,w,d,h,i%2?concrete:stone,-2.05));
  const personMat=new T.MeshStandardMaterial({color:0x8a7380,roughness:.8});[[-18,-28],[-6,-31],[15,-26],[29,-19],[-48,-12],[55,-10]].forEach(([x,z],i)=>{const body=addMesh(new T.CylinderGeometry(.3,.38,1.65,10),personMat,x,-2.25+1.65/2,z);const head=addMesh(new T.SphereGeometry(.34,12,8),personMat,x,-.28,z);body.castShadow=true;head.castShadow=true;});
  const cityMat=new T.MeshStandardMaterial({color:0xaab4b8,roughness:.88});for(let i=0;i<10;i++){const h=18+(i*17)%48,city=new T.Mesh(new T.BoxGeometry(13+(i%3)*5,h,12),cityMat);city.position.set(-125+i*28,h/2-2,78+(i%2)*18);scene.add(city);}
  }
  return scene;
}

/* Materialise the exact analytical model instead of substituting it with a
   second, simplified pavilion. Every face and structural segment below comes
   from buildPerspectiveScene(), so orbit, drawings and first-person mode share
   one architectural body and one composition DNA. */
function buildFidelityScene(){
  const T=window.THREE,source=buildPerspectiveScene(),scene=new T.Scene();
  scene.background=new T.Color(0xf3f1ef);
  scene.fog=new T.FogExp2(0xe9edf0,.00165);
  const hemi=new T.HemisphereLight(0xffffff,0xb8b0a5,2.25);scene.add(hemi);
  const sun=new T.DirectionalLight(0xfff7e8,4.4);sun.position.set(-78,118,-54);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-125;sun.shadow.camera.right=125;sun.shadow.camera.top=115;sun.shadow.camera.bottom=-95;sun.shadow.bias=-.00035;scene.add(sun);
  const soft=new T.DirectionalLight(0xbfd9e8,1.15);soft.position.set(82,46,72);scene.add(soft);

  const parseColor=value=>{const match=String(value||"").match(/[\d.]+/g)||[];return{r:Number(match[0]||220)/255,g:Number(match[1]||220)/255,b:Number(match[2]||220)/255,a:Math.max(.08,Number(match[3]??1))};};
  const materialCache=new Map();
  const materialFor=(value,stroke=false)=>{
    const key=`${value}/${stroke}`,cached=materialCache.get(key);if(cached)return cached;
    const c=parseColor(value),color=new T.Color(c.r,c.g,c.b),cyan=c.b>c.r*1.08,neutral=Math.max(c.r,c.g,c.b)-Math.min(c.r,c.g,c.b)<.10,dark=(c.r+c.g+c.b)/3<.28;
    const lifted=color.clone(),hsl={h:0,s:0,l:0};lifted.getHSL(hsl);
    /* The materialised model inherits the analytical model's actual colour.
       Only near-black values are lifted into the same coral / gold / teal /
       violet family so the solid reconstruction never becomes a separate
       colour scheme. */
    if(dark)lifted.setHSL(neutral ? .56 : hsl.h,neutral ? .28 : Math.max(.28,hsl.s),.48);
    else if(hsl.l<.42)lifted.setHSL(hsl.h,Math.max(.2,hsl.s),.46);
    let material;
    if(stroke||dark)material=new T.MeshStandardMaterial({color:lifted,roughness:.34,metalness:.42});
    else if(cyan)material=new T.MeshPhysicalMaterial({color:lifted,roughness:.16,metalness:.03,transparent:true,opacity:.48,transmission:.32,thickness:.55,ior:1.42,side:T.DoubleSide,depthWrite:false});
    else if(neutral)material=new T.MeshStandardMaterial({color:lifted.clone().lerp(new T.Color(0xe8e4df),.34),roughness:.72,metalness:.015,side:T.DoubleSide});
    else material=new T.MeshPhysicalMaterial({color:lifted,roughness:.3,metalness:.04,transparent:c.a<.9,opacity:Math.max(.54,Math.min(.92,c.a+.22)),transmission:c.a<.55?.12:0,clearcoat:.32,clearcoatRoughness:.42,side:T.DoubleSide});
    materialCache.set(key,material);return material;
  };
  const toV=p=>new T.Vector3(p.x,p.z,p.y);
  const shellGeometry=points=>{
    const p=points.map(toV),normal=new T.Vector3();
    for(let i=1;i<p.length-1&&!normal.lengthSq();i++)normal.crossVectors(new T.Vector3().subVectors(p[i],p[0]),new T.Vector3().subVectors(p[i+1],p[0]));
    normal.normalize();if(!normal.lengthSq())normal.set(0,1,0);
    const thickness=Math.abs(normal.y)>.72?.34:.22,half=normal.clone().multiplyScalar(thickness/2),vertices=[],indices=[];
    p.forEach(v=>vertices.push(v.x+half.x,v.y+half.y,v.z+half.z));
    p.forEach(v=>vertices.push(v.x-half.x,v.y-half.y,v.z-half.z));
    for(let i=1;i<p.length-1;i++){indices.push(0,i,i+1,p.length,p.length+i+1,p.length+i);}
    for(let i=0;i<p.length;i++){const j=(i+1)%p.length;indices.push(i,j,p.length+j,i,p.length+j,p.length+i);}
    const geometry=new T.BufferGeometry();geometry.setAttribute("position",new T.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
  };
  const architecture=new T.Group();architecture.name="EXACT_ANALYTICAL_ARCHITECTURE";scene.add(architecture);
  source.faces.forEach(face=>{if(face.points.length<3)return;const mesh=new T.Mesh(shellGeometry(face.points),materialFor(face.color));mesh.castShadow=true;mesh.receiveShadow=true;architecture.add(mesh);});

  /* Analytical ribs become restrained, physical structure. Fine construction
     lines stay thin; primary paths and trusses receive a larger section. */
  const addMember=(a,b,width,color)=>{const start=toV(a),end=toV(b),delta=new T.Vector3().subVectors(end,start),length=delta.length();if(length<.02)return;const radius=Math.max(.045,Math.min(.32,(width||.5)*.085)),geometry=new T.CylinderGeometry(radius,radius,length,radius>.12?9:6),mesh=new T.Mesh(geometry,materialFor(color,true));mesh.position.copy(start).add(end).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());mesh.castShadow=radius>.1;architecture.add(mesh);};
  source.lines.forEach((line,index)=>{const rgba=parseColor(line.color);if((line.width||.5)<.52&&index%2)return;addMember(line.a,line.b,line.width,`rgba(${Math.round(rgba.r*255)},${Math.round(rgba.g*255)},${Math.round(rgba.b*255)},1)`);});

  const groundMat=new T.MeshStandardMaterial({color:0xe6e3de,roughness:.92}),ground=new T.Mesh(new T.PlaneGeometry(360,270),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-2.6;ground.receiveShadow=true;scene.add(ground);
  const plazaMat=new T.MeshStandardMaterial({color:0xd2d0cb,roughness:.78}),plaza=new T.Mesh(new T.CircleGeometry(1,72),plazaMat);plaza.rotation.x=-Math.PI/2;plaza.scale.set(112,67,1);plaza.position.y=-2.47;plaza.receiveShadow=true;scene.add(plaza);
  const landscape=new T.Group(),trunkMat=new T.MeshStandardMaterial({color:0x77634f,roughness:1}),leafA=new T.MeshStandardMaterial({color:0x78906f,roughness:1}),leafB=new T.MeshStandardMaterial({color:0x9baa83,roughness:1});scene.add(landscape);
  [[-112,-42],[-104,38],[-82,62],[-60,70],[67,66],[91,48],[111,18],[108,-38],[-93,-67],[84,-69]].forEach(([x,z],i)=>{const h=7.5+(i%4)*1.4,trunk=new T.Mesh(new T.CylinderGeometry(.42,.68,h,7),trunkMat);trunk.position.set(x,-2.42+h/2,z);trunk.castShadow=true;landscape.add(trunk);const crown=new T.Mesh(new T.IcosahedronGeometry(3.8+(i%3)*.8,2),i%2?leafA:leafB);crown.scale.set(1,1.22,.9);crown.position.set(x,h+1,z);crown.castShadow=true;landscape.add(crown);});
  const personMat=new T.MeshStandardMaterial({color:0x8a7380,roughness:.85});[[-26,-46],[-16,-50],[18,-44],[31,-38],[-66,-30],[67,-24]].forEach(([x,z])=>{const body=new T.Mesh(new T.CapsuleGeometry(.26,1.15,4,8),personMat);body.position.set(x,-1.42,z);body.castShadow=true;scene.add(body);});
  architecture.updateMatrixWorld(true);const architectureBounds=new T.Box3().setFromObject(architecture);
  scene.userData.profile=source.profile;scene.userData.architectureBounds=architectureBounds.isEmpty()?null:architectureBounds.clone();return scene;
}

/* The fifty Meshy assets are the morphology database for this mode. Their
   meshes are normalised, twisted by height, shifted in horizontal slices and
   fused with slabs, cores and circulation. The result keeps the source
   silhouettes while reading as one inhabitable architectural body. */
let sculptureLoaderPromise=null;
const sculptureModelCache=new Map();
function sculptureLoader(){
  if(!sculptureLoaderPromise)sculptureLoaderPromise=Promise.all([import("./vendor/three/GLTFLoader.js"),import("./vendor/three/DRACOLoader.js")]).then(([gltfModule,dracoModule])=>{const draco=new dracoModule.DRACOLoader();draco.setDecoderPath("./vendor/three/draco/");const loader=new gltfModule.GLTFLoader();loader.setDRACOLoader(draco);return loader;});
  return sculptureLoaderPromise;
}
function sculptureAssetIds(){
  let chosen=[];try{chosen=JSON.parse(localStorage.getItem("beyond1618-sculptures")||"[]");}catch(error){chosen=[];}
  chosen=chosen.filter(id=>/^S-0(?:[0-4]\d|50)$/.test(id));
  const target=Math.max(2,Math.min(5,state.sculptureCount)),offset=(state.selected*7+state.variant*3+state.sculptureSeed*11)%50;
  for(let i=0;chosen.length<target&&i<50;i++){const id=`S-${String((offset+i*13)%50+1).padStart(3,"0")}`;if(!chosen.includes(id))chosen.push(id);}
  return chosen.slice(0,target);
}
function blenderAssetIds(){
  const pool=["S-001","S-002","S-005","S-007","S-011","S-014","S-017","S-020","S-023","S-029","S-034","S-045"],offset=(state.selected*3+state.variant+state.sculptureSeed)%pool.length;
  return pool.map((_,index)=>pool[(index+offset)%pool.length]);
}
function loadSculptureTemplate(id){
  if(!sculptureModelCache.has(id))sculptureModelCache.set(id,sculptureLoader().then(loader=>new Promise((resolve,reject)=>loader.load(`assets/sculpture/models-web/${id}.glb`,gltf=>resolve(gltf.scene),undefined,reject))));
  return sculptureModelCache.get(id);
}
function loadBlenderFusion(url){
  if(!sculptureModelCache.has(url))sculptureModelCache.set(url,sculptureLoader().then(loader=>new Promise((resolve,reject)=>loader.load(url,gltf=>resolve(gltf.scene),undefined,reject))));
  return sculptureModelCache.get(url);
}
function liftGeneratedMaterial(material,accent=0x969dcc){
  const T=window.THREE,clone=material.clone();
  if(clone.color){
    const hsl={h:0,s:0,l:0};clone.color.getHSL(hsl);
    if(hsl.l<.22){clone.color.setHex(accent);clone.map=null;clone.needsUpdate=true;}
    else if(hsl.l<.42)clone.color.setHSL(hsl.h,Math.max(.2,hsl.s),.52);
  }
  if("emissive" in clone){const luminance=clone.color?.getHSL({h:0,s:0,l:0}).l||.5;if(luminance<.58){clone.emissive=new T.Color(accent).multiplyScalar(.12);clone.emissiveIntensity=.28;}}
  if("roughness" in clone)clone.roughness=Math.max(.4,clone.roughness||0);
  if("metalness" in clone)clone.metalness=Math.min(.16,clone.metalness||0);
  clone.side=T.DoubleSide;return clone;
}
function removeBlackMaterials(root){
  const T=window.THREE;if(!root||!T)return;
  root.traverse(object=>{
    if(!object.isMesh||!object.material)return;
    const source=Array.isArray(object.material)?object.material:[object.material];
    const materials=source.map((material,index)=>{
      if(material.userData?.noBlackApplied)return material;
      const clone=material.clone(),hsl={h:0,s:0,l:0};
      clone.userData={...(clone.userData||{}),noBlackApplied:true};
      const sourcePalette=artworks[state.selected]?.palette||["#d98772","#72aeb2","#d9ad64","#9b8ac5"],fallback=new T.Color(sourcePalette[(object.id+index)%sourcePalette.length]),fallbackHsl={h:0,s:0,l:0};fallback.getHSL(fallbackHsl);if(fallbackHsl.l<.42)fallback.setHSL(fallbackHsl.h,Math.max(.24,fallbackHsl.s),.48);
      if(clone.color){clone.color.getHSL(hsl);if(hsl.l<.28)clone.color.copy(fallback);else if(hsl.l<.4)clone.color.setHSL(hsl.h,Math.max(.18,hsl.s),.48);}
      if(clone.map&&"emissive" in clone){clone.emissive=fallback.clone().multiplyScalar(.42);clone.emissiveIntensity=.34;}
      if("roughness" in clone)clone.roughness=Math.max(.36,clone.roughness||0);
      if("metalness" in clone)clone.metalness=Math.min(.5,clone.metalness||0);
      clone.needsUpdate=true;return clone;
    });
    object.material=Array.isArray(object.material)?materials:materials[0];
  });
}
function buildBlenderFusionScene(){
  const T=window.THREE,scene=new T.Scene();
  scene.background=new T.Color(0xf7f8f6);scene.fog=new T.FogExp2(0xf1f3f0,.0012);scene.add(new T.HemisphereLight(0xffffff,0xaeb8bd,3.1));
  const sun=new T.DirectionalLight(0xfff0dc,5.4);sun.position.set(-70,110,-55);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=95;sun.shadow.camera.bottom=-65;scene.add(sun);
  const fill=new T.DirectionalLight(0xb9d8ff,1.8);fill.position.set(72,42,84);scene.add(fill);
  const architecture=new T.Group(),sourcePalette=artworks[state.selected]?.palette||["#d98772","#72aeb2","#d9ad64","#9b8ac5"];architecture.name="MESHY_SCULPTURE_FUSION_ARCHITECTURE";scene.add(architecture);
  const ground=new T.Mesh(new T.PlaneGeometry(220,185),new T.MeshStandardMaterial({color:0xeff0ed,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.06;ground.receiveShadow=true;scene.add(ground);
  const url=state.blenderModelUrl;scene.userData.profile={type:"meshy-generative-fusion",models:[...state.blenderSourceIds],engine:"Meshy 7.1"};
  loadBlenderFusion(url).then(template=>{
    if(realScene!==scene)return;
    const group=template.clone(true);group.traverse(object=>{if(!object.isMesh)return;object.castShadow=true;object.receiveShadow=true;const source=Array.isArray(object.material)?object.material:[object.material];const materials=source.map((material,index)=>liftGeneratedMaterial(material,new T.Color(sourcePalette[(object.id+index)%sourcePalette.length]).getHex()));object.material=Array.isArray(object.material)?materials:materials[0];});
    group.updateMatrixWorld(true);const initial=new T.Box3().setFromObject(group),size=initial.getSize(new T.Vector3()),scale=50/Math.max(.001,size.y);group.scale.setScalar(scale);group.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(group),centre=bounds.getCenter(new T.Vector3());group.position.set(-centre.x,-bounds.min.y,-centre.z);architecture.add(group);architecture.updateMatrixWorld(true);const loadedBounds=new T.Box3().setFromObject(architecture);scene.userData.architectureBounds=loadedBounds.clone();scene.userData.modelsReady=true;renderRealArchitecture();const preview=document.getElementById("blenderPreviewStill");if(preview)preview.hidden=true;
  }).catch(error=>{
    scene.userData.modelError=error;console.error("Sculpture fusion failed to load",error);
    if(realScene!==scene)return;
    state.blenderModelUrl=null;realSceneKey=null;renderRealArchitecture();
  });
  scene.userData.architectureBounds=new T.Box3(new T.Vector3(-32,0,-26),new T.Vector3(32,52,26));return scene;
}
function deformSculptureModel(root,index,accent){
  const T=window.THREE,twist=state.sculptureTwist,slice=state.sculptureSlice,sliceBands=4+Math.round(slice*7);
  root.traverse(object=>{
    if(!object.isMesh||!object.geometry?.attributes?.position)return;
    object.geometry=object.geometry.clone();object.geometry.computeBoundingBox();
    const bounds=object.geometry.boundingBox,position=object.geometry.attributes.position,minY=bounds.min.y,height=Math.max(.001,bounds.max.y-minY);
    for(let i=0;i<position.count;i++){
      let x=position.getX(i),y=position.getY(i),z=position.getZ(i),t=(y-minY)/height,band=Math.min(sliceBands-1,Math.floor(t*sliceBands));
      const angle=(t-.5)*Math.PI*(.35+twist*1.45)+Math.sin(t*Math.PI*2+index*.9)*twist*.16,radial=1+Math.sin(t*Math.PI)*(.08+twist*.22),cos=Math.cos(angle),sin=Math.sin(angle),nx=(x*cos-z*sin)*radial,nz=(x*sin+z*cos)*radial,shift=(band%2?1:-1)*slice*(.024+index*.006)*height;
      x=nx+shift*(.72+Math.sin(index*1.7));z=nz+shift*(.48+Math.cos(index*1.3));y+=Math.sin((t+index*.17)*Math.PI*2)*twist*.012*height;
      position.setXYZ(i,x,y,z);
    }
    position.needsUpdate=true;object.geometry.computeVertexNormals();object.geometry.computeBoundingBox();object.geometry.computeBoundingSphere();
    const source=Array.isArray(object.material)?object.material:[object.material];
    const materials=source.map(material=>{const clone=liftGeneratedMaterial(material,new T.Color(accent).getHex());if(clone.color)clone.color.lerp(new T.Color(accent),.18+index*.025);return clone;});
    object.material=Array.isArray(object.material)?materials:materials[0];object.castShadow=true;object.receiveShadow=true;
  });
  return root;
}
function buildSculptureArchitectureScene(){
  const T=window.THREE,artwork=artworks[state.selected],gene=selectedGenome().v,scene=new T.Scene(),random=seededRandom((state.selected+3)*81811+(state.variant+5)*13007+state.sculptureSeed*997);
  scene.background=new T.Color(0xf7f8f6);scene.fog=new T.FogExp2(0xf1f3f0,.00155);scene.add(new T.HemisphereLight(0xffffff,0xaeb8bd,2.9));
  const sun=new T.DirectionalLight(0xfff1dc,5.1);sun.position.set(-72,118,-64);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-100;sun.shadow.camera.right=100;sun.shadow.camera.top=110;sun.shadow.camera.bottom=-75;scene.add(sun);
  const fill=new T.DirectionalLight(0xb6d7ff,1.9);fill.position.set(76,38,88);scene.add(fill);
  const palette=artwork.palette||["#d88469","#7197c8","#dcc093"],architecture=new T.Group(),modelRoot=new T.Group();architecture.name="MESHY_SCULPTURE_ARCHITECTURE";modelRoot.name="DEFORMED_SOURCE_MODELS";architecture.add(modelRoot);scene.add(architecture);
  const concrete=new T.MeshStandardMaterial({color:0xe6e1da,roughness:.78,metalness:.02}),stone=new T.MeshStandardMaterial({color:0xbcb6ae,roughness:.9}),metal=new T.MeshStandardMaterial({color:0x8da5ac,roughness:.34,metalness:.46}),glass=new T.MeshPhysicalMaterial({color:new T.Color(palette[1]),roughness:.14,metalness:.03,transparent:true,opacity:.42,transmission:.34,thickness:.7,side:T.DoubleSide,depthWrite:false}),accent=new T.MeshStandardMaterial({color:new T.Color(palette[0]),roughness:.48,metalness:.08,side:T.DoubleSide});
  const add=(geometry,material,x,y,z,rotation=[0,0,0])=>{const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.rotation.set(...rotation);mesh.castShadow=true;mesh.receiveShadow=true;architecture.add(mesh);return mesh;};
  const box=(x,y,z,w,h,d,material=concrete,rotation=[0,0,0])=>add(new T.BoxGeometry(w,h,d),material,x,y,z,rotation);

  /* A level architectural datum keeps the hybrid usable even when the source
     sculptures are aggressively distorted. */
  box(0,1.2,0,92,2.4,62,stone);box(0,4.1,0,78,1.1,52,concrete);
  [-31,0,31].forEach((x,index)=>{const core=add(new T.CylinderGeometry(4.2+index*.45,5.3,42+index*5,20),index===1?glass:concrete,x,23+index*2,-2+index*3);core.rotation.z=(index-1)*.045;});
  [12,24,36].forEach((y,index)=>{const slab=box((index-1)*4,y,1,72-index*9,1.05,43-index*5,index===1?glass:concrete,[0,(index-1)*.055,0]);slab.castShadow=true;});
  const rampPoints=[];for(let i=0;i<15;i++){const t=i/14,a=t*Math.PI*2.15-.55,r=31-t*8;rampPoints.push(new T.Vector3(Math.cos(a)*r,6+t*32,Math.sin(a)*r*.68));}
  add(new T.TubeGeometry(new T.CatmullRomCurve3(rampPoints),120,1.35,10,false),accent,0,0,0);
  for(let i=0;i<8;i++){const x=-39+i*11.2,z=24-Math.sin(i*.9)*8;box(x,8+i*2.2,z,8.8,.8,12,metal,[0,-.18+i*.045,.05]);}
  const canopyShape=new T.Shape();canopyShape.moveTo(-48,-9);canopyShape.bezierCurveTo(-24,-24,9,-18,48,-6);canopyShape.bezierCurveTo(35,8,7,15,-17,11);canopyShape.bezierCurveTo(-35,9,-46,1,-48,-9);const canopy=new T.ExtrudeGeometry(canopyShape,{depth:1.2,bevelEnabled:true,bevelSize:.42,bevelThickness:.35,bevelSegments:2,curveSegments:24});canopy.rotateX(Math.PI/2);add(canopy,glass,0,49,0,[0,.08,0]);

  const ids=sculptureAssetIds(),layouts=[[0,4,0,0,1.22,1,.86],[-25,5,4,-.22,1.55,.76,.72],[25,7,-4,.28,.98,1.16,1.38],[2,28,1,.06,1.36,.72,.86],[-4,12,18,-.18,1.72,.58,.68]],targetHeights=[48,33,38,27,24];state.sculptureAssets=ids;
  Promise.all(ids.map((id,index)=>loadSculptureTemplate(id).then(template=>({id,index,template})))).then(items=>{
    if(realScene!==scene)return;
    items.forEach(({id,index,template})=>{
      const group=deformSculptureModel(template.clone(true),index,palette[index%palette.length]),layout=layouts[index],initial=new T.Box3().setFromObject(group),size=initial.getSize(new T.Vector3()),baseScale=targetHeights[index]/Math.max(.001,size.y);
      group.scale.set(baseScale*layout[4],baseScale*layout[5],baseScale*layout[6]);group.rotation.y=layout[3];group.updateMatrixWorld(true);
      const scaled=new T.Box3().setFromObject(group);group.position.set(layout[0]-scaled.getCenter(new T.Vector3()).x,layout[1]-scaled.min.y,layout[2]-scaled.getCenter(new T.Vector3()).z);group.name=`${id}_ARCHITECTURAL_MORPH`;modelRoot.add(group);
    });
    architecture.updateMatrixWorld(true);const loadedBounds=new T.Box3().setFromObject(architecture);scene.userData.architectureBounds=loadedBounds.isEmpty()?null:loadedBounds.clone();scene.userData.modelsReady=true;scene.userData.profile.models=ids;renderRealArchitecture();
  }).catch(error=>{scene.userData.modelError=error;console.error("Sculpture architecture models failed to load",error);});

  const ground=new T.Mesh(new T.PlaneGeometry(270,220),new T.MeshStandardMaterial({color:0xf1f2ef,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.05;ground.receiveShadow=true;scene.add(ground);
  architecture.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(architecture);scene.userData.architectureBounds=bounds.isEmpty()?null:bounds.clone();scene.userData.profile={type:"meshy-silhouette-fusion",models:ids,objects:ids.length,twist:state.sculptureTwist,slice:state.sculptureSlice};return scene;
}
function drawSculptureFallback(){
  const canvas=document.getElementById("realThreeCanvas"),rect=canvas.getBoundingClientRect(),width=Math.max(320,Math.round(rect.width)),height=Math.max(260,Math.round(rect.height)),ctx=canvas.getContext("2d");if(!ctx)return;
  canvas.width=width;canvas.height=height;ctx.fillStyle="#f7f8f6";ctx.fillRect(0,0,width,height);
  if(state.blenderModelUrl){
    const paintPreview=image=>{ctx.fillStyle="#f7f8f6";ctx.fillRect(0,0,width,height);const scale=Math.min(width/image.naturalWidth,height/image.naturalHeight),w=image.naturalWidth*scale,h=image.naturalHeight*scale;ctx.drawImage(image,(width-w)/2,(height-h)/2,w,h);ctx.fillStyle="#535b62";ctx.font="12px monospace";ctx.fillText("MESHY 7.1 / SCULPTURE-FUSION ARCHITECTURE",24,height-24);};
    const work=SCULPTURE_FUSION_WORKS[state.sculptureWork]||SCULPTURE_FUSION_WORKS[0],cacheKey=`fusionPreview${work.id}`;let image=window[cacheKey];if(!image){image=new Image();window[cacheKey]=image;image.onload=()=>paintPreview(image);image.src=work.thumb;}else if(image.complete&&image.naturalWidth)paintPreview(image);else image.onload=()=>paintPreview(image);return;
  }
  const artwork=artworks[state.selected],palette=artwork.palette||["#d88469","#7197c8","#dcc093"],colors=[palette[0],palette[1],palette[2],"#807ed0","#ef9d79","#b9c7c2","#e8ded1"],random=seededRandom((state.selected+3)*81811),s=Math.min(width/760,height/510)*state.zoom;
  ctx.save();ctx.translate(width/2,height*.73);ctx.scale(s,s);ctx.rotate(state.orbitYaw*.028);ctx.shadowColor="rgba(42,50,58,.16)";ctx.shadowBlur=16;ctx.shadowOffsetY=9;
  ctx.fillStyle="#dfe2df";ctx.beginPath();ctx.ellipse(0,22,260,56,0,0,Math.PI*2);ctx.fill();
  for(let i=0;i<34;i++){const level=i/33,a=i*2.399,r=(155-level*78)*(.4+random()*.65),x=Math.cos(a)*r,y=-25-level*310+(random()-.5)*54,w=42+random()*76,h=35+random()*82;ctx.save();ctx.translate(x,y);ctx.rotate((random()-.5)*1.3);ctx.beginPath();for(let j=0;j<10;j++){const p=j/10*Math.PI*2,rr=j%2?1:.72;const px=Math.cos(p)*w*.52*rr,py=Math.sin(p)*h*.52*rr;j?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();const g=ctx.createLinearGradient(-w/2,-h/2,w/2,h/2);g.addColorStop(0,"#f4eee7");g.addColorStop(1,colors[i%colors.length]);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle="rgba(48,54,60,.28)";ctx.lineWidth=1.4;ctx.stroke();ctx.restore();}
  const frame=(x,y,w,h,color,rot)=>{ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.strokeStyle=color;ctx.lineWidth=12;ctx.strokeRect(-w/2,-h/2,w,h);ctx.restore();};frame(-92,-102,78,112,colors[4],-.18);frame(78,-176,68,134,colors[1],.24);frame(8,-274,58,96,colors[3],-.09);
  for(let i=0;i<7;i++){ctx.fillStyle=colors[(i+2)%colors.length];ctx.fillRect(-205+i*31,-20-i*10,54,9);}
  ctx.strokeStyle="#849fa7";ctx.lineWidth=15;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-205,-52);ctx.bezierCurveTo(-82,-142,36,-64,202,-218);ctx.stroke();
  ctx.restore();ctx.fillStyle="#555d65";ctx.font="12px monospace";ctx.fillText("3D / CITY · SCULPTURE FRAGMENT RECONSTRUCTION",24,height-24);
}

function ensureRealArchitecture() {
  const canvas=document.getElementById("realThreeCanvas"),T=window.THREE;if(!canvas||!T)return false;
  if(realRenderer===false)return false;
  if(!realRenderer){try{realRenderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});realRenderer.setPixelRatio(Math.min(devicePixelRatio||1,2));realRenderer.shadowMap.enabled=true;realRenderer.shadowMap.type=T.PCFSoftShadowMap;realRenderer.outputColorSpace=T.SRGBColorSpace;realRenderer.toneMapping=T.ACESFilmicToneMapping;realRenderer.toneMappingExposure=1.08;realCamera=new T.PerspectiveCamera(58,1,.1,600);}catch(error){realRenderer=false;return false;}}
  const sceneKey=[state.view,state.selected,state.twin,state.third,state.mixMode,state.scheme,state.variant,state.prototype,[...state.active].join("-"),theoryWeight.value,conflictWeight.value,densityWeight.value,state.sculptureCount,state.sculptureTwist,state.sculptureSlice,state.sculptureSeed,state.blenderModelUrl||"live"].join("/");
  if(!realScene||realSceneKey!==sceneKey){if(realScene)realScene.traverse(object=>{object.geometry?.dispose?.();if(object.material){const materials=Array.isArray(object.material)?object.material:[object.material];materials.forEach(material=>material.dispose?.());}});realScene=state.view==="sculpture"?(state.blenderModelUrl?buildBlenderFusionScene():buildSculptureArchitectureScene()):buildFidelityScene();realSceneKey=sceneKey;}
  return true;
}

function renderRealArchitecture() {
  if(!ensureRealArchitecture()){drawSculptureFallback();return;}
  const canvas=document.getElementById("realThreeCanvas"),rect=canvas.getBoundingClientRect(),width=Math.max(320,rect.width),height=Math.max(260,rect.height),T=window.THREE;
  removeBlackMaterials(realScene);
  realRenderer.setSize(width,height,false);realCamera.aspect=width/height;realCamera.updateProjectionMatrix();
  if(state.view==="walk"){
    realCamera.fov=68;realCamera.near=.08;realCamera.far=600;realCamera.position.set(state.walkX,state.walkZ,state.walkY);const cp=Math.cos(state.walkPitch),target=new T.Vector3(state.walkX+Math.sin(state.walkYaw)*cp,state.walkZ+Math.sin(state.walkPitch),state.walkY+Math.cos(state.walkYaw)*cp);realCamera.lookAt(target);
  }else{
    realCamera.fov=45;const bounds=realScene.userData.architectureBounds,sphere=bounds?bounds.getBoundingSphere(new T.Sphere()):new T.Sphere(new T.Vector3(0,31,2),78),verticalFov=T.MathUtils.degToRad(realCamera.fov),horizontalFov=2*Math.atan(Math.tan(verticalFov/2)*realCamera.aspect),limitingFov=Math.min(verticalFov,horizontalFov),fitDistance=sphere.radius/Math.sin(limitingFov/2)*1.22,distance=fitDistance/Math.max(.55,state.zoom),pitch=Math.max(.08,state.orbitPitch),target=sphere.center.clone();
    target.y+=sphere.radius*.075;realCamera.position.set(target.x+Math.sin(state.orbitYaw)*Math.cos(pitch)*distance,target.y+Math.sin(pitch)*distance,target.z+Math.cos(state.orbitYaw)*Math.cos(pitch)*distance);realCamera.near=Math.max(.08,distance-sphere.radius*1.7);realCamera.far=Math.max(600,distance+sphere.radius*3);realCamera.lookAt(target);
  }
  realCamera.updateProjectionMatrix();realRenderer.render(realScene,realCamera);
}

let walkthroughRenderer=null,walkthroughCamera=null,walkthroughAnimation=0,walkthroughLastTime=0,walkthroughYaw=Math.PI,walkthroughPitch=0,walkthroughDrag=null,walkthroughModelKey="";
const walkthroughKeys=new Set(),walkthroughPresets=[[.5,.18,.18],[.28,.28,.42],[.7,.36,.52],[.42,.52,.72],[.72,.68,.28],[.24,.72,.7]];
let sculptureRecordMap=new Map(),sculptureRecordPromise=null;
function loadSculptureRecords(){
  if(!sculptureRecordPromise)sculptureRecordPromise=fetch("data/sculptures.json").then(response=>response.json()).then(data=>{sculptureRecordMap=new Map((data.records||[]).map(record=>[record.id,record]));return sculptureRecordMap;}).catch(()=>sculptureRecordMap);
  return sculptureRecordPromise;
}
function walkthroughWork(){return SCULPTURE_FUSION_WORKS[state.sculptureWork]||SCULPTURE_FUSION_WORKS[0];}
function ensureWalkthroughRenderer(){
  const canvas=document.getElementById("walkthroughCanvas"),T=window.THREE;if(!canvas||!T)return false;
  if(!walkthroughRenderer){walkthroughRenderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});walkthroughRenderer.setPixelRatio(Math.min(devicePixelRatio||1,2));walkthroughRenderer.shadowMap.enabled=true;walkthroughRenderer.shadowMap.type=T.PCFSoftShadowMap;walkthroughRenderer.outputColorSpace=T.SRGBColorSpace;walkthroughRenderer.toneMapping=T.ACESFilmicToneMapping;walkthroughRenderer.toneMappingExposure=1.05;walkthroughCamera=new T.PerspectiveCamera(68,1,.08,600);}
  return true;
}
function walkthroughBounds(){
  const T=window.THREE,bounds=realScene?.userData?.architectureBounds;if(bounds&&!bounds.isEmpty())return bounds;
  return new T.Box3(new T.Vector3(-28,0,-22),new T.Vector3(28,50,22));
}
function resetWalkthroughPose(){
  if(!walkthroughCamera)return;const bounds=walkthroughBounds(),size=bounds.getSize(new THREE.Vector3()),centre=bounds.getCenter(new THREE.Vector3());walkthroughCamera.position.set(centre.x,bounds.min.y+Math.max(2.3,size.y*.055),centre.z+size.z*.28);walkthroughYaw=Math.PI;walkthroughPitch=0;walkthroughLastTime=0;
}
function hotspotWorldPosition(index){
  const bounds=walkthroughBounds(),size=bounds.getSize(new THREE.Vector3()),preset=walkthroughPresets[index%walkthroughPresets.length];return new THREE.Vector3(bounds.min.x+size.x*preset[0],bounds.min.y+Math.max(2.2,size.y*preset[1]),bounds.min.z+size.z*preset[2]);
}
function openWalkthroughSource(index){
  const work=walkthroughWork(),sourceId=work.sources[index%work.sources.length],record=sculptureRecordMap.get(sourceId),card=document.getElementById("walkthroughSourceCard"),traits=["孔洞转化为可穿行拱口","侵蚀表面转化为多孔外壳","衣褶转化为连续承重曲面","轮廓转化为塔状垂直体","底座转化为公共平台","肢体张力转化为桥接构件"];
  card.hidden=false;document.getElementById("walkthroughSourceId").textContent=`${sourceId} / ${work.id}`;document.getElementById("walkthroughSourceTitle").textContent=record?.title||"历史雕塑样本";document.getElementById("walkthroughSourceMeta").textContent=record?`${record.year} · ${record.era} · ${record.medium}`:"雕塑数据库中的 Meshy 三维样本";document.getElementById("walkthroughSourceTrait").textContent=traits[index%traits.length];const image=document.getElementById("walkthroughSourceImage");image.src=record?.image||`assets/sculpture/corpus-cutout/${sourceId}.webp`;image.alt=record?.title||sourceId;document.getElementById("walkthroughSourceLink").href=`sculpture-corpus.html?sculpture=${sourceId}`;
}
function buildWalkthroughHotspots(){
  const layer=document.getElementById("walkthroughHotspots"),work=walkthroughWork(),sources=work.sources.slice(0,6);layer.replaceChildren(...sources.map((sourceId,index)=>{const button=document.createElement("button");button.type="button";button.dataset.hotspot=String(index);button.innerHTML=`<i aria-hidden="true"></i><b>${String(index+1).padStart(2,"0")}</b><span>${sourceId}<small>SCULPTURE TRACE</small></span>`;button.setAttribute("aria-label",`查看 ${sourceId} 雕塑来源`);button.addEventListener("click",event=>{event.stopPropagation();openWalkthroughSource(index);});return button;}));document.getElementById("walkthroughArtwork").textContent=`${artworks[state.selected].code} / ${artworks[state.selected].name}`;document.getElementById("walkthroughFusion").textContent=`${work.id} / ${work.inheritance}`;document.getElementById("walkthroughCount").textContent=`${sources.length} 个溯源标记`;document.getElementById("walkthroughModelLabel").textContent=`${artworks[state.selected].code} → ${work.id}`;
}
function updateWalkthroughHotspots(){
  if(!walkthroughCamera)return;const viewport=document.getElementById("walkthroughViewport"),rect=viewport.getBoundingClientRect(),bounds=walkthroughBounds(),radius=bounds.getBoundingSphere(new THREE.Sphere()).radius,maxDistance=Math.max(32,radius*.95);document.querySelectorAll("[data-hotspot]").forEach(button=>{const index=Number(button.dataset.hotspot),world=hotspotWorldPosition(index),screen=world.clone().project(walkthroughCamera),distance=walkthroughCamera.position.distanceTo(world),visible=screen.z>-1&&screen.z<1&&distance<maxDistance;button.hidden=!visible;if(!visible)return;button.style.left=`${(screen.x*.5+.5)*rect.width}px`;button.style.top=`${(-screen.y*.5+.5)*rect.height}px`;button.style.setProperty("--proximity",String(Math.max(.35,1-distance/maxDistance)));button.classList.toggle("near",distance<maxDistance*.48);button.title=`${walkthroughWork().sources[index]} · ${distance.toFixed(1)}m`;});
}
function renderWalkthroughFrame(time=0){
  if(currentFlowStage!==6||!walkthroughRenderer||!walkthroughCamera){walkthroughAnimation=0;return;}const T=window.THREE,viewport=document.getElementById("walkthroughViewport"),canvas=document.getElementById("walkthroughCanvas"),rect=viewport.getBoundingClientRect(),dt=Math.min(.05,walkthroughLastTime?(time-walkthroughLastTime)/1000:0);walkthroughLastTime=time;
  const speed=9.5*dt,forward=new T.Vector3(Math.sin(walkthroughYaw),0,Math.cos(walkthroughYaw)),right=new T.Vector3(Math.cos(walkthroughYaw),0,-Math.sin(walkthroughYaw));if(walkthroughKeys.has("w")||walkthroughKeys.has("arrowup"))walkthroughCamera.position.addScaledVector(forward,speed);if(walkthroughKeys.has("s")||walkthroughKeys.has("arrowdown"))walkthroughCamera.position.addScaledVector(forward,-speed);if(walkthroughKeys.has("a")||walkthroughKeys.has("arrowleft"))walkthroughCamera.position.addScaledVector(right,-speed);if(walkthroughKeys.has("d")||walkthroughKeys.has("arrowright"))walkthroughCamera.position.addScaledVector(right,speed);
  const bounds=walkthroughBounds(),size=bounds.getSize(new T.Vector3()),margin=Math.max(3,Math.min(size.x,size.z)*.08);walkthroughCamera.position.x=Math.max(bounds.min.x-margin,Math.min(bounds.max.x+margin,walkthroughCamera.position.x));walkthroughCamera.position.z=Math.max(bounds.min.z-margin,Math.min(bounds.max.z+margin,walkthroughCamera.position.z));walkthroughCamera.position.y=bounds.min.y+Math.max(2.3,size.y*.055);
  const direction=new T.Vector3(Math.sin(walkthroughYaw)*Math.cos(walkthroughPitch),Math.sin(walkthroughPitch),Math.cos(walkthroughYaw)*Math.cos(walkthroughPitch));walkthroughCamera.lookAt(walkthroughCamera.position.clone().add(direction));const width=Math.max(320,rect.width),height=Math.max(320,rect.height);walkthroughRenderer.setSize(width,height,false);walkthroughCamera.aspect=width/height;walkthroughCamera.updateProjectionMatrix();if(realScene)walkthroughRenderer.render(realScene,walkthroughCamera);updateWalkthroughHotspots();document.getElementById("walkthroughPosition").textContent=`X ${walkthroughCamera.position.x.toFixed(1)} · Z ${walkthroughCamera.position.z.toFixed(1)}`;walkthroughAnimation=requestAnimationFrame(renderWalkthroughFrame);
}
function startWalkthrough(){
  if(!ensureWalkthroughRenderer())return;syncSculptureWorkToArtwork(state.selected);state.view="sculpture";ensureRealArchitecture();const modelKey=`${state.selected}/${state.sculptureWork}/${state.blenderModelUrl}`;if(modelKey!==walkthroughModelKey){walkthroughModelKey=modelKey;resetWalkthroughPose();buildWalkthroughHotspots();document.getElementById("walkthroughSourceCard").hidden=true;}loadSculptureRecords().then(()=>buildWalkthroughHotspots());if(!walkthroughAnimation)walkthroughAnimation=requestAnimationFrame(renderWalkthroughFrame);
}
function stopWalkthrough(){if(walkthroughAnimation){cancelAnimationFrame(walkthroughAnimation);walkthroughAnimation=0;}walkthroughKeys.clear();walkthroughLastTime=0;}
function initializeWalkthroughControls(){
  const canvas=document.getElementById("walkthroughCanvas");if(!canvas)return;canvas.addEventListener("pointerdown",event=>{walkthroughDrag={x:event.clientX,y:event.clientY,yaw:walkthroughYaw,pitch:walkthroughPitch};canvas.setPointerCapture(event.pointerId);});canvas.addEventListener("pointermove",event=>{if(!walkthroughDrag)return;walkthroughYaw=walkthroughDrag.yaw-(event.clientX-walkthroughDrag.x)*.006;walkthroughPitch=Math.max(-.75,Math.min(.75,walkthroughDrag.pitch-(event.clientY-walkthroughDrag.y)*.004));});canvas.addEventListener("pointerup",event=>{walkthroughDrag=null;canvas.releasePointerCapture(event.pointerId);});canvas.addEventListener("pointercancel",()=>{walkthroughDrag=null;});
  document.addEventListener("keydown",event=>{const key=event.key.toLowerCase();if(currentFlowStage!==6||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)||!["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(key))return;walkthroughKeys.add(key);event.preventDefault();});document.addEventListener("keyup",event=>walkthroughKeys.delete(event.key.toLowerCase()));document.querySelectorAll("[data-walk-key]").forEach(button=>{const key=button.dataset.walkKey;button.addEventListener("pointerdown",event=>{walkthroughKeys.add(key);button.setPointerCapture(event.pointerId);event.preventDefault();});["pointerup","pointercancel","pointerleave"].forEach(type=>button.addEventListener(type,()=>walkthroughKeys.delete(key)));});document.getElementById("walkthroughReset").addEventListener("click",()=>{resetWalkthroughPose();document.getElementById("walkthroughSourceCard").hidden=true;});
}
let collectiveRenderer=null,collectiveScene=null,collectiveCamera=null,collectiveRoot=null,collectivePath=null,collectiveAnimation=0,collectiveLoaded=0,collectiveSelected=0,collectiveVisibleCount=15,collectiveLayoutMode="spiral";
let collectiveYaw=-.78,collectivePitch=.52,collectiveDistance=172,collectiveDrag=null;
const collectiveGroups=[],collectiveTarget={x:0,y:8,z:0};
function collectivePosition(index,mode=collectiveLayoutMode){
  if(mode==="chronology")return new THREE.Vector3((index-7)*12.5,0,Math.sin(index*.72)*13+(index%2?4:-4));
  if(index===0)return new THREE.Vector3(0,0,0);const angle=index*Math.PI*2/(PHI*PHI)-.42,radius=13+index*5.35;return new THREE.Vector3(Math.cos(angle)*radius,0,Math.sin(angle)*radius);
}
function collectiveYear(index){const raw=artworks[index]?.year||"—",match=String(raw).match(/\d{3,4}/);return match?Number(match[0]):index;}
function rebuildCollectivePath(){
  if(!collectiveScene||!window.THREE)return;const T=window.THREE;if(collectivePath){collectiveScene.remove(collectivePath);collectivePath.geometry.dispose();collectivePath.material.dispose();}
  const points=SCULPTURE_FUSION_WORKS.slice(0,collectiveVisibleCount).map((_,index)=>collectivePosition(index).clone().setY(.12));if(points.length<2)return;const curve=new T.CatmullRomCurve3(points,false,"centripetal",.45),geometry=new T.TubeGeometry(curve,Math.max(80,points.length*14),.22,7,false),material=new T.MeshStandardMaterial({color:0xc7a85c,roughness:.72,metalness:.05,transparent:true,opacity:.7});collectivePath=new T.Mesh(geometry,material);collectivePath.receiveShadow=true;collectiveScene.add(collectivePath);
}
function updateCollectiveInfo(index){
  collectiveSelected=Math.max(0,Math.min(SCULPTURE_FUSION_WORKS.length-1,index));const work=SCULPTURE_FUSION_WORKS[collectiveSelected],artwork=artworks[work.artworkIndex]||artworks[0],position=collectivePosition(collectiveSelected);
  document.getElementById("collectiveWorkId").textContent=`${work.id} / ${work.artworkCode}`;document.getElementById("collectiveWorkTitle").textContent=artwork.original||artwork.name;document.getElementById("collectiveWorkYear").textContent=artwork.year||"—";document.getElementById("collectiveWorkSources").textContent=`${work.sources.length} sculpture models`;document.getElementById("collectiveWorkInheritance").textContent=work.inheritance;document.getElementById("collectiveWorkPosition").textContent=collectiveLayoutMode==="spiral"?`φ-${String(collectiveSelected+1).padStart(2,"0")} / R ${Math.hypot(position.x,position.z).toFixed(1)}`:`Sequence ${String(collectiveSelected+1).padStart(2,"0")} / ${collectiveYear(collectiveSelected)}`;
  const image=document.getElementById("collectiveWorkImage");image.src=artwork.image;image.alt=`${artwork.original||artwork.name}, source artwork for ${work.id}`;updateSonicSelection(collectiveSelected);
}
function setCollectiveLayout(mode){collectiveLayoutMode=mode;collectiveGroups.forEach((entry,index)=>entry?.target.copy(collectivePosition(index,mode)));document.querySelectorAll("[data-collective-layout]").forEach(button=>{const active=button.dataset.collectiveLayout===mode;button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));});rebuildCollectivePath();updateCollectiveInfo(collectiveSelected);renderSonicScore();}
function syncEnsembleControls(count){
  const value=Math.max(1,Math.min(15,Number(count)||15)),timeline=document.getElementById("collectiveTimeline"),ensemble=document.getElementById("ensembleCount");if(timeline)timeline.value=String(value);if(ensemble)ensemble.value=String(value);const timelineOutput=document.getElementById("collectiveTimelineOutput"),ensembleOutput=document.getElementById("ensembleCountOutput"),fraction=document.getElementById("ensembleCountFraction");if(timelineOutput)timelineOutput.textContent=`${value} / 15`;if(ensembleOutput)ensembleOutput.textContent=String(value);if(fraction)fraction.textContent=`${value} / 15`;document.querySelectorAll("[data-ensemble-count]").forEach(button=>{const active=Number(button.dataset.ensembleCount)===value;button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));});
}
function setCollectiveVisibleCount(count){collectiveVisibleCount=Math.max(1,Math.min(15,Number(count)||15));syncEnsembleControls(collectiveVisibleCount);collectiveGroups.forEach((entry,index)=>{if(entry)entry.container.visible=index<collectiveVisibleCount;});if(collectiveSelected>=collectiveVisibleCount)updateCollectiveInfo(collectiveVisibleCount-1);rebuildCollectivePath();renderSonicScore();}
function ensureCollectiveSpace(){
  const canvas=document.getElementById("collectiveCanvas"),T=window.THREE;if(!canvas||!T)return false;if(collectiveRenderer)return true;
  collectiveRenderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});collectiveRenderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));collectiveRenderer.outputColorSpace=T.SRGBColorSpace;collectiveRenderer.toneMapping=T.ACESFilmicToneMapping;collectiveRenderer.toneMappingExposure=1.08;collectiveRenderer.shadowMap.enabled=true;collectiveRenderer.shadowMap.type=T.PCFSoftShadowMap;
  collectiveScene=new T.Scene();collectiveScene.background=new T.Color(0xf7f8f6);collectiveScene.fog=new T.FogExp2(0xf1f3f1,.0018);collectiveCamera=new T.PerspectiveCamera(42,1,.1,700);collectiveRoot=new T.Group();collectiveScene.add(collectiveRoot);collectiveScene.add(new T.HemisphereLight(0xffffff,0x9fa9a8,2.8));const sun=new T.DirectionalLight(0xfff0dc,4.2);sun.position.set(-90,135,-70);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-120;sun.shadow.camera.right=120;sun.shadow.camera.top=120;sun.shadow.camera.bottom=-120;collectiveScene.add(sun);const fill=new T.DirectionalLight(0xb9dce5,1.45);fill.position.set(90,60,110);collectiveScene.add(fill);
  const ground=new T.Mesh(new T.CircleGeometry(128,96),new T.MeshStandardMaterial({color:0xe9ebe7,roughness:.95}));ground.rotation.x=-Math.PI/2;ground.position.y=-.08;ground.receiveShadow=true;collectiveScene.add(ground);[[-46,-33,22,0xddecef],[-4,53,28,0xf3dce9],[58,28,20,0xf2e5bf],[48,-58,17,0xdde7d8],[-72,35,15,0xe6dff0]].forEach(([x,z,r,color])=>{const island=new T.Mesh(new T.CircleGeometry(r,52),new T.MeshStandardMaterial({color,roughness:1,transparent:true,opacity:.72}));island.rotation.x=-Math.PI/2;island.position.set(x,.01,z);collectiveScene.add(island);});
  const modelLoads=SCULPTURE_FUSION_WORKS.map((work,index)=>loadBlenderFusion(work.model).then(template=>{const container=new T.Group(),model=template.clone(true),artwork=artworks[work.artworkIndex]||artworks[0],palette=artwork.palette||["#d98772","#72aeb2","#d9ad64","#9b8ac5"];model.traverse(object=>{if(!object.isMesh)return;object.castShadow=index<5;object.receiveShadow=true;object.userData.collectiveIndex=index;const source=Array.isArray(object.material)?object.material:[object.material];const materials=source.map((material,materialIndex)=>liftGeneratedMaterial(material,new T.Color(palette[materialIndex%palette.length]).getHex()));object.material=Array.isArray(object.material)?materials:materials[0];});model.updateMatrixWorld(true);const sourceBounds=new T.Box3().setFromObject(model),size=sourceBounds.getSize(new T.Vector3()),targetHeight=10.5+((CORPUS_RECORDS[work.artworkIndex]?.v?.[0]||70)/100)*7.5,scale=targetHeight/Math.max(.001,size.y);model.scale.setScalar(scale);model.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(model),centre=bounds.getCenter(new T.Vector3());model.position.set(-centre.x,-bounds.min.y,-centre.z);container.add(model);const base=new T.Mesh(new T.CircleGeometry(Math.max(3.2,Math.min(7,targetHeight*.32)),36),new T.MeshStandardMaterial({color:index%3===0?0xf1dce8:index%3===1?0xd9ecee:0xf2e4c5,roughness:.9,transparent:true,opacity:.86}));base.rotation.x=-Math.PI/2;base.position.y=.04;base.receiveShadow=true;container.add(base);container.userData.collectiveIndex=index;container.position.set(0,0,0);const target=collectivePosition(index);collectiveGroups[index]={container,target,height:targetHeight};collectiveRoot.add(container);container.visible=index<collectiveVisibleCount;collectiveLoaded++;document.getElementById("collectiveLoadStatus").textContent=collectiveLoaded===15?"15 / 15 models ready":`Loading ${collectiveLoaded} / 15 models`;return container;}).catch(error=>{console.error(`Collective model ${work.id} failed`,error);collectiveLoaded++;document.getElementById("collectiveLoadStatus").textContent=`${collectiveLoaded} / 15 models processed`;}));
  Promise.allSettled(modelLoads).then(()=>{if(currentFlowStage===7)startCollectiveSpace();});rebuildCollectivePath();updateCollectiveInfo(0);return true;
}
function updateCollectiveCamera(){const horizontal=Math.cos(collectivePitch)*collectiveDistance;collectiveCamera.position.set(collectiveTarget.x+Math.sin(collectiveYaw)*horizontal,collectiveTarget.y+Math.sin(collectivePitch)*collectiveDistance,collectiveTarget.z+Math.cos(collectiveYaw)*horizontal);collectiveCamera.lookAt(collectiveTarget.x,collectiveTarget.y,collectiveTarget.z);}
function renderCollectiveFrame(){
  if(currentFlowStage!==7||!collectiveRenderer){collectiveAnimation=0;return;}const canvas=document.getElementById("collectiveCanvas"),rect=canvas.getBoundingClientRect(),width=Math.max(320,Math.round(rect.width)),height=Math.max(360,Math.round(rect.height));collectiveRenderer.setSize(width,height,false);collectiveCamera.aspect=width/height;collectiveCamera.updateProjectionMatrix();collectiveGroups.forEach((entry,index)=>{if(!entry)return;entry.container.position.lerp(entry.target,.075);const targetScale=index===collectiveSelected?1.1:1;entry.container.scale.lerp(new THREE.Vector3(targetScale,targetScale,targetScale),.1);});updateCollectiveCamera();collectiveRenderer.render(collectiveScene,collectiveCamera);collectiveAnimation=requestAnimationFrame(renderCollectiveFrame);
}
function collectivePick(event){if(!collectiveRenderer||!collectiveCamera)return;const rect=collectiveRenderer.domElement.getBoundingClientRect(),pointer=new THREE.Vector2((event.clientX-rect.left)/rect.width*2-1,-((event.clientY-rect.top)/rect.height)*2+1),raycaster=new THREE.Raycaster();raycaster.setFromCamera(pointer,collectiveCamera);const hit=raycaster.intersectObjects(collectiveRoot.children,true).find(intersection=>{let node=intersection.object;while(node&&node!==collectiveRoot){if(Number.isInteger(node.userData.collectiveIndex))return true;node=node.parent;}return false;});if(!hit)return;let node=hit.object;while(node&&node!==collectiveRoot&&!Number.isInteger(node.userData.collectiveIndex))node=node.parent;if(node&&Number.isInteger(node.userData.collectiveIndex))playSonicBuilding(node.userData.collectiveIndex);}
function resetCollectiveView(){collectiveYaw=-.78;collectivePitch=.52;collectiveDistance=172;collectiveTarget.x=0;collectiveTarget.y=8;collectiveTarget.z=0;}
function initializeCollectiveControls(){
  const canvas=document.getElementById("collectiveCanvas");if(!canvas)return;canvas.addEventListener("pointerdown",event=>{collectiveDrag={x:event.clientX,y:event.clientY,yaw:collectiveYaw,pitch:collectivePitch,moved:false};canvas.setPointerCapture(event.pointerId);});canvas.addEventListener("pointermove",event=>{if(!collectiveDrag)return;const dx=event.clientX-collectiveDrag.x,dy=event.clientY-collectiveDrag.y;collectiveDrag.moved=collectiveDrag.moved||Math.hypot(dx,dy)>4;collectiveYaw=collectiveDrag.yaw+dx*.006;collectivePitch=Math.max(.14,Math.min(1.18,collectiveDrag.pitch+dy*.0045));});canvas.addEventListener("pointerup",event=>{const drag=collectiveDrag;collectiveDrag=null;canvas.releasePointerCapture(event.pointerId);if(drag&&!drag.moved)collectivePick(event);});canvas.addEventListener("pointercancel",()=>{collectiveDrag=null;});canvas.addEventListener("wheel",event=>{event.preventDefault();collectiveDistance=Math.max(72,Math.min(270,collectiveDistance+(event.deltaY<0?-9:9)));},{passive:false});canvas.addEventListener("dblclick",resetCollectiveView);document.querySelectorAll("[data-collective-layout]").forEach(button=>button.addEventListener("click",()=>setCollectiveLayout(button.dataset.collectiveLayout)));document.getElementById("collectiveTimeline").addEventListener("input",event=>setCollectiveVisibleCount(event.target.value));document.getElementById("collectiveReset").addEventListener("click",resetCollectiveView);document.getElementById("collectiveIsolate").addEventListener("click",()=>{const work=SCULPTURE_FUSION_WORKS[collectiveSelected];state.selected=work.artworkIndex;selectSculptureWork(collectiveSelected);});document.getElementById("collectiveEnter").addEventListener("click",()=>{const work=SCULPTURE_FUSION_WORKS[collectiveSelected];state.selected=work.artworkIndex;selectSculptureWork(collectiveSelected);setFlowStage(6);});
}
function startCollectiveSpace(){renderSonicScore();if(!ensureCollectiveSpace())return;if(!collectiveAnimation)collectiveAnimation=requestAnimationFrame(renderCollectiveFrame);}
function stopCollectiveSpace(){if(collectiveAnimation){cancelAnimationFrame(collectiveAnimation);collectiveAnimation=0;}collectiveDrag=null;}

const SONIC_SCALES={pentatonic:[0,2,4,7,9],dorian:[0,2,3,5,7,9,10],whole:[0,2,4,6,8,10]};
const SONIC_NOTE_NAMES=["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"];
const sonicState={context:null,master:null,delay:null,timer:0,playing:false,step:0,selected:0,nodes:[],energy:Array(15).fill(0),animation:0};
function sonicVoiceCount(){return Math.max(1,Math.min(15,Number(document.getElementById("ensembleCount")?.value)||collectiveVisibleCount||15));}
function sonicDescriptor(index){
  const work=SCULPTURE_FUSION_WORKS[index]||SCULPTURE_FUSION_WORKS[0],signature=CORPUS_RECORDS[work.artworkIndex]?.v||[70,60,60,60,60,60],scaleName=document.getElementById("sonicScale")?.value||"pentatonic",scale=SONIC_SCALES[scaleName],position=collectivePosition(index),radius=Math.hypot(position.x,position.z),degree=(index+Math.round(signature[4]/22))%scale.length,octave=Math.min(2,Math.floor(radius/27)),midi=48+scale[degree]+octave*12+(signature[0]>88?12:0),note=`${SONIC_NOTE_NAMES[midi%12]}${Math.floor(midi/12)-1}`;
  return {work,signature,position,radius,midi,note,frequency:440*Math.pow(2,(midi-69)/12),pan:Math.max(-1,Math.min(1,position.x/82)),duration:.55+signature[3]/115,rule:index===0?"Core anchor / centred field":`φ radius ${radius.toFixed(1)} / pan ${position.x<0?"left":"right"} ${Math.abs(position.x/82*100).toFixed(0)}%`};
}
function updateSonicSelection(index){
  if(!document.getElementById("sonicScoreCanvas"))return;sonicState.selected=Math.max(0,Math.min(14,index));const descriptor=sonicDescriptor(sonicState.selected);document.getElementById("sonicVoiceId").textContent=`${descriptor.work.id} / ${descriptor.work.artworkCode}`;document.getElementById("sonicPitch").textContent=`${descriptor.note} · R ${descriptor.radius.toFixed(1)}`;document.getElementById("sonicRule").textContent=descriptor.rule;renderSonicScore();
}
function renderSonicScore(){
  const canvas=document.getElementById("sonicScoreCanvas");if(!canvas)return;const rect=canvas.getBoundingClientRect(),width=Math.max(320,Math.round(rect.width||900)),height=Math.max(300,Math.round(rect.height||440)),ratio=Math.min(devicePixelRatio||1,2),pixelWidth=Math.round(width*ratio),pixelHeight=Math.round(height*ratio),ctx=canvas.getContext("2d");if(canvas.width!==pixelWidth||canvas.height!==pixelHeight){canvas.width=pixelWidth;canvas.height=pixelHeight;}ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
  const count=sonicVoiceCount(),descriptors=SCULPTURE_FUSION_WORKS.slice(0,count).map((_,index)=>sonicDescriptor(index)),xs=descriptors.map(item=>item.position.x),zs=descriptors.map(item=>item.position.z),minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs),pad=58,scale=Math.min((width-pad*2)/Math.max(1,maxX-minX),(height-pad*2)/Math.max(1,maxZ-minZ));
  sonicState.nodes=descriptors.map((item,index)=>({index,x:width/2+(item.position.x-(minX+maxX)/2)*scale,y:height/2+(item.position.z-(minZ+maxZ)/2)*scale,...item}));
  ctx.strokeStyle="rgba(55,143,153,.28)";ctx.lineWidth=1;ctx.setLineDash([3,7]);ctx.beginPath();sonicState.nodes.forEach((node,index)=>index?ctx.lineTo(node.x,node.y):ctx.moveTo(node.x,node.y));ctx.stroke();ctx.setLineDash([]);
  sonicState.nodes.forEach(node=>{const selected=node.index===sonicState.selected,energy=sonicState.energy[node.index]||0,color=node.index%3===0?"#d84b9b":node.index%3===1?"#3b9faa":"#d6a748";if(energy>.01){ctx.beginPath();ctx.arc(node.x,node.y,15+energy*32,0,Math.PI*2);ctx.strokeStyle=color;ctx.globalAlpha=energy*.55;ctx.lineWidth=2;ctx.stroke();ctx.globalAlpha=1;}ctx.beginPath();ctx.arc(node.x,node.y,selected?11:7,0,Math.PI*2);ctx.fillStyle=selected?color:"#ffffff";ctx.strokeStyle=color;ctx.lineWidth=selected?3:1.4;ctx.fill();ctx.stroke();ctx.fillStyle=selected?"#151719":"#4f5962";ctx.font=`${selected?600:500} 11px ui-monospace,monospace`;ctx.fillText(`${node.work.id}  ${node.note}`,node.x+15,node.y+4);});
}
function animateSonicScore(){
  sonicState.animation=0;let active=false;sonicState.energy=sonicState.energy.map(value=>{const next=Math.max(0,value-.025);active=active||next>.01;return next;});renderSonicScore();if(active||sonicState.playing)sonicState.animation=requestAnimationFrame(animateSonicScore);
}
async function ensureSonicAudio(){
  const AudioEngine=window.AudioContext||window.webkitAudioContext;if(!AudioEngine){document.getElementById("sonicNowPlaying").textContent="AUDIO UNAVAILABLE IN THIS BROWSER";return null;}if(!sonicState.context){const context=new AudioEngine(),master=context.createGain(),compressor=context.createDynamicsCompressor(),delay=context.createDelay(1.2),feedback=context.createGain();master.gain.value=.26;compressor.threshold.value=-18;compressor.ratio.value=4;delay.delayTime.value=.24;feedback.gain.value=.24;delay.connect(feedback);feedback.connect(delay);delay.connect(master);master.connect(compressor);compressor.connect(context.destination);Object.assign(sonicState,{context,master,delay});}if(sonicState.context.state==="suspended")await sonicState.context.resume();return sonicState.context;
}
async function playSonicBuilding(index){
  const context=await ensureSonicAudio();if(!context)return;const descriptor=sonicDescriptor(index),now=context.currentTime,filter=context.createBiquadFilter(),gain=context.createGain(),panner=context.createStereoPanner?context.createStereoPanner():context.createGain(),oscillator=context.createOscillator(),halo=context.createOscillator();filter.type="lowpass";filter.frequency.value=620+descriptor.signature[5]*19;filter.Q.value=1.2+descriptor.signature[2]/35;gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.12,now+.045);gain.gain.exponentialRampToValueAtTime(.0001,now+descriptor.duration);if("pan" in panner)panner.pan.value=descriptor.pan;oscillator.type=document.getElementById("sonicScale").value==="whole"?"sine":"triangle";oscillator.frequency.value=descriptor.frequency;halo.type="sine";halo.frequency.value=descriptor.frequency*(descriptor.signature[4]>65?1.5:2);oscillator.connect(filter);halo.connect(filter);filter.connect(gain);gain.connect(panner);panner.connect(sonicState.master);panner.connect(sonicState.delay);oscillator.start(now);halo.start(now);oscillator.stop(now+descriptor.duration+.05);halo.stop(now+descriptor.duration+.05);sonicState.energy[index]=1;updateCollectiveInfo(index);document.getElementById("sonicNowPlaying").textContent=`${descriptor.work.id} / ${descriptor.note} / ${Math.round(descriptor.frequency)} HZ`;if(!sonicState.animation)sonicState.animation=requestAnimationFrame(animateSonicScore);
}
function sonicSequence(){
  if(!sonicState.playing)return;const count=sonicVoiceCount(),order=Array.from({length:count},(_,index)=>index);if(collectiveLayoutMode==="chronology")order.sort((a,b)=>collectiveYear(a)-collectiveYear(b));const index=order[sonicState.step%order.length];playSonicBuilding(index);sonicState.step++;const tempo=Number(document.getElementById("sonicTempo").value)||82;sonicState.timer=setTimeout(sonicSequence,60000/tempo);
}
async function playSonicAtlas(){
  if(sonicState.playing)return;const context=await ensureSonicAudio();if(!context)return;sonicState.playing=true;sonicState.step=0;document.getElementById("sonicPlay").disabled=true;document.getElementById("sonicPlay").setAttribute("aria-pressed","true");document.getElementById("sonicStop").disabled=false;sonicSequence();
}
function stopSonicAtlas(){
  sonicState.playing=false;clearTimeout(sonicState.timer);sonicState.timer=0;const play=document.getElementById("sonicPlay"),stop=document.getElementById("sonicStop");if(play){play.disabled=false;play.setAttribute("aria-pressed","false");}if(stop)stop.disabled=true;const status=document.getElementById("sonicNowPlaying");if(status)status.textContent=`PAUSED / ${SCULPTURE_FUSION_WORKS[sonicState.selected].id} SELECTED`;renderSonicScore();
}
function initializeSonicAtlas(){
  const canvas=document.getElementById("sonicScoreCanvas"),ensemble=document.getElementById("ensembleCount");if(!canvas||!ensemble)return;document.getElementById("sonicPlay").addEventListener("click",playSonicAtlas);document.getElementById("sonicStop").addEventListener("click",stopSonicAtlas);document.getElementById("sonicStep").addEventListener("click",()=>playSonicBuilding(sonicState.selected));document.getElementById("sonicTempo").addEventListener("input",event=>{document.getElementById("sonicTempoOutput").textContent=`${event.target.value} BPM`;if(sonicState.playing){clearTimeout(sonicState.timer);sonicState.timer=setTimeout(sonicSequence,60000/Number(event.target.value));}});ensemble.addEventListener("input",event=>setCollectiveVisibleCount(event.target.value));document.querySelectorAll("[data-ensemble-count]").forEach(button=>button.addEventListener("click",()=>setCollectiveVisibleCount(button.dataset.ensembleCount)));document.getElementById("sonicScale").addEventListener("change",()=>updateSonicSelection(sonicState.selected));canvas.addEventListener("click",event=>{const rect=canvas.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top,node=sonicState.nodes.reduce((best,current)=>Math.hypot(current.x-x,current.y-y)<Math.hypot(best.x-x,best.y-y)?current:best,sonicState.nodes[0]);if(node&&Math.hypot(node.x-x,node.y-y)<38)playSonicBuilding(node.index);});new ResizeObserver(renderSonicScore).observe(canvas.parentElement);syncEnsembleControls(collectiveVisibleCount);updateSonicSelection(0);
}

function drawSpace() {
  const artwork=artworks[state.selected],ctx=createSpaceContext(),group=document.getElementById("spaceGeometry"),canvas=document.getElementById("threeCanvas"),realCanvas=document.getElementById("realThreeCanvas"),svg=document.getElementById("spaceCanvas"),orbitHint=document.getElementById("orbitHint"),blenderPreview=document.getElementById("blenderPreviewStill");
  group.replaceChildren();
  const random=seededRandom((state.selected+1)*92821+(state.variant+1)*673);
  let rules=[],caption="";
  const isModel=state.view==="model",isAnalytic=state.view==="analytic",isSculpture=state.view==="sculpture",isCanvasView=isModel||isAnalytic||isSculpture,isArchitecture=isModel||isAnalytic||isSculpture;
  if(blenderPreview)blenderPreview.hidden=true;
  canvas.hidden=!isAnalytic;
  realCanvas.hidden=!(isModel||isSculpture);
  svg.hidden=isCanvasView;
  orbitHint.hidden=!isCanvasView;
  orbitHint.textContent="拖动旋转 · 滚轮缩放 · 双击复位";
  if(!isCanvasView){
    svg.removeAttribute("hidden");
    svg.style.display="block";
    svg.setAttribute("viewBox","0 0 720 560");
  }else{
    svg.style.removeProperty("display");
  }
  if(state.view==="model") { rules=["Material geometry reads the analytical model face by face rather than substituting a simplified pavilion.","Curved shells, pneumatic volumes, ramps, slabs and trusses retain the same coordinate relationships.","Analytical surfaces are thickened and translated into glass, resin, metal and concrete.","Drag the model to inspect overall form, structural connections and roof continuity."];caption="EXACT 3D MATERIALISATION / SAME GENERATIVE BODY";requestAnimationFrame(renderRealArchitecture); }
  if(state.view==="analytic") { rules=["Pink and cyan surfaces expose the full analytical relationship between component families.","Composition DNA controls shells, volumes, ramps, slabs, cores and truss geometry.","Wireframes reveal hidden structure while translucent surfaces describe the spatial envelope.","Switch to Material Reconstruction to compare generative and material states of the same geometry."];caption="GENERATIVE 3D / ANALYTICAL MODEL";requestAnimationFrame(renderPerspectiveModel); }
  if(state.view==="plan") { rules=state.ensembleMode&&state.ensemble.length?drawEnsemblePlan(group):drawPlanView(group,ctx,artwork,random);caption=state.ensembleMode&&state.ensemble.length?"MULTI-BUILDING NETWORK / PLAN":"GENERATED DRAWING / PLAN"; }
  if(state.view==="section") { rules=drawSectionView(group,ctx,artwork,random);caption="GENERATED DRAWING / LONG SECTION"; }
  if(state.view==="sculpture") { const work=SCULPTURE_FUSION_WORKS[state.sculptureWork]||SCULPTURE_FUSION_WORKS[0];state.sculptureAssets=sculptureAssetIds();rules=state.blenderModelUrl?[`${artwork.code} composition fingerprint matches ${work.id}; ${work.sources.join(" + ")} provide the morphological source material.`,"Identifiable faces and bodies are removed while sculptural voids, erosion, folds and weight are retained.","A continuous shell forms arches, bridges, towers, deep windows and inhabitable internal spaces.","The material palette derives from limestone, sandstone, terracotta, bronze and blue-grey patina in the sculpture samples."]:["Read the source Meshy GLB models directly rather than substituting generic primitives.","Twist each model along its height axis and displace slices at golden intervals while retaining its silhouette.","Fuse two to five non-uniformly scaled, intersecting and suspended models into one continuous mass.","Generate a continuous textured architectural mesh from the selected sculpture sources."];caption=state.blenderModelUrl?`${work.id} / MESHY SCULPTURE-FUSION ARCHITECTURE`:"MESHY GLB → MORPHOLOGY → FUSION";requestAnimationFrame(renderRealArchitecture); }
  if(state.view==="site") { rules=drawSiteView(group,ctx,artwork,random);caption="REAL SITE / PLACEMENT STUDY"; }
  document.getElementById("spaceName").textContent=state.ensembleMode&&state.ensemble.length?`组合空间 / ${state.ensemble.length} 座建筑 / ${state.ensembleLayout.toUpperCase()}`:`${artwork.code} × ${artworks[state.twin].code}${state.mixMode==="triple"?` × ${artworks[state.third].code}`:""} / ${state.scheme} / ${state.view.toUpperCase()} / V${state.variant+1}`;
  document.getElementById("sceneCaption").textContent=caption;
  document.getElementById("ruleList").innerHTML=rules.map(rule=>`<li>${rule}</li>`).join("");
  document.getElementById("siteControls").hidden=state.view!=="site";
  document.getElementById("sculptureMorphControls").hidden=state.view!=="sculpture";
  document.getElementById("walkHelp").hidden=true;
  document.getElementById("exportSvgButton").textContent=isCanvasView?"导出当前视角 PNG":"导出当前图纸 SVG";
  const badge=document.getElementById("modelModeBadge");
  if(badge){const item=COMPONENT_TYPES.find(entry=>entry.id===state.prototype),work=SCULPTURE_FUSION_WORKS[state.sculptureWork]||SCULPTURE_FUSION_WORKS[0];badge.querySelector("strong").textContent=isSculpture?`${work.id} / 抽象雕塑建筑`:isAnalytic?"生成三维":state.ensembleMode&&state.ensemble.length?"建筑组合场":item?item.name:"完整建筑";badge.querySelector("span").textContent=isSculpture?(state.blenderModelUrl?`${artwork.code} → ${work.id} / MESHY 7.1`: `${state.sculptureAssets.join(" + ")} / LIVE PREVIEW`):isAnalytic?"原始构件关系 / 分析模型":state.ensembleMode&&state.ensemble.length?`${state.ensemble.length} 座建筑 / ${state.ensembleLayout} 布局`:item?item.source:"八类构件 / 统一密度场";badge.hidden=!isArchitecture;}
  const signature=document.getElementById("geometrySignature"),dna=selectedGenome().v,topology=state.scheme==="A"?"轴向骨架":state.scheme==="B"?"放射中庭":"斜向连续";
  if(signature){signature.hidden=!isArchitecture;signature.innerHTML=isSculpture?(state.blenderModelUrl?`<span>建模引擎<b>MESHY 7.1</b></span><span>形态处理<b>SCULPTURE FUSION</b></span><span>颜色来源<b>AGED SCULPTURE</b></span><span>拓扑结果<b>POROUS SHELL</b></span>`:`<span>形态母体<b>${state.sculptureAssets.length} GLB</b></span><span>扭曲强度<b>${Math.round(state.sculptureTwist*100)}%</b></span><span>切片错位<b>${Math.round(state.sculptureSlice*100)}%</b></span><span>状态<b>PREVIEW</b></span>`):state.ensembleMode&&state.ensemble.length?`<span>空间模式<b>多建筑</b></span><span>建筑数量<b>${state.ensemble.length}</b></span><span>组织方式<b>${state.ensembleLayout}</b></span><span>连接网络<b>${Math.max(0,state.ensemble.length-1)}</b></span>`:`<span>选定方案<b>${state.scheme} / ${SCHEMES[state.scheme].label}</b></span><span>拓扑类型<b>${topology}</b></span><span>主体跨度<b>${Math.round(48+dna[2]*.72)}m</b></span><span>最高标高<b>${Math.round(24+dna[1]*.68)}m</b></span>`;}
  document.querySelectorAll("#viewButtons button").forEach(button=>{const active=button.dataset.view===state.view;button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));});
  syncAssemblyUI();
  renderValidation();
  updateEvidenceUI();
  applyZoom();
}

function applyZoom() {
  if(state.view==="analytic"){document.getElementById("zoomOutput").textContent=`${Math.round(state.zoom*100)}%`;renderPerspectiveModel();return;}
  if(state.view==="model"||state.view==="sculpture"){document.getElementById("zoomOutput").textContent=`${Math.round(state.zoom*100)}%`;renderRealArchitecture();return;}
  const width=720/state.zoom,height=560/state.zoom,x=(720-width)/2,y=(560-height)/2;
  document.getElementById("spaceCanvas").setAttribute("viewBox",`${x} ${y} ${width} ${height}`);
  document.getElementById("zoomOutput").textContent=`${Math.round(state.zoom*100)}%`;
}

function renderAll(reason="初始化完整研究链") { recomputePipeline(reason,true); }

const FLOW_STAGES=[
  {title:"Scraped Datasets & Primary Artwork",short:"Scraped Datasets",code:"600 CONNECTED RECORDS",deck:"Inspect the acquired, cleaned and normalised artwork and sculpture corpora, then select the primary sample for the live workflow.",parent:"archive"},
  {title:"Visual Analysis & φ Extraction",short:"Visual Analysis",code:"ANALYSIS",deck:"Keep the source artwork unmarked while extracting golden relations, saliency, contours, movement and visual anchors on a separate analytical layer.",parent:"comparison",show:["heading","extraction","metrics"]},
  {title:"Composition Synthesis Interface",short:"Composition Interface",code:"INTERFACE / SYNTHESIS",deck:"Retrieve a compositional twin or blend three works, then compress their weighted relations into one calculable spatial DNA.",parent:"comparison",show:["mix","triple","composite"]},
  {title:"Component Translation Interface",short:"Translation Interface",code:"INTERFACE / COMPONENTS",deck:"Translate the same composition DNA into paths, slabs, walls, roofs, rooms, trusses, cores and facades as eight inspectable families.",parent:"translation",show:["translationHeading","component"]},
  {title:"Scheme Comparison Interface",short:"Scheme Interface",code:"INTERFACE / CANDIDATES",deck:"Compare three architectural candidates generated from one DNA, prioritising structure, public space or continuous curvature.",parent:"translation",show:["scheme"]},
  {title:"Live 3D Generative Process",short:"Live 3D Process",code:"REAL-TIME OUTPUT",deck:"Watch artwork choice, blend weights, component selection and scheme parameters update the rotatable 3D architecture in real time.",parent:"translation",show:["output"]},
  {title:"Immersive Sculpture Trace",short:"Immersive Interface",code:"LIVE FIRST-PERSON",deck:"Enter the sculpture-derived architecture and reveal which historical object produced each spatial fragment through interactive trace markers.",parent:"translation",show:["output"]},
  {title:"Final Outcomes: Atlas & Sonic Field",short:"Final Outcomes",code:"MODEL / WALK / ATLAS / SOUND",deck:"Compare the complete model, sculpture fusion, first-person trace, collective atlas and live architectural score as one traceable family of outcomes.",parent:"translation",show:["output"]}
];
let currentFlowStage=0;
const flowAnchors=[...document.querySelectorAll("[data-flow-anchor]")].sort((a,b)=>Number(a.dataset.flowAnchor)-Number(b.dataset.flowAnchor));
function updateEvidenceUI(){
  const evidenceGroup=currentFlowStage===0?0:currentFlowStage===1?1:currentFlowStage<=4?2:currentFlowStage<=6?5:7;
  document.querySelectorAll("[data-evidence-stage]").forEach(button=>{const active=Number(button.dataset.evidenceStage)===evidenceGroup;button.classList.toggle("active",active);button.setAttribute("aria-current",active?"step":"false");});
  const primary=artworks[state.selected],twin=artworks[state.twin];
  const values={monitorPrimary:`${primary.code} / ${primary.name}`,monitorTwin:state.mixMode==="triple"?`${twin.code} + ${artworks[state.third].code}`:`${twin.code} / ${Math.round(state.blend*100)}%`,monitorComponents:`${state.components.size} / 8 ACTIVE`,monitorScheme:`${state.scheme} / ${state.scheme==="A"?"STRUCTURE":state.scheme==="B"?"SPACE":"CURVATURE"}`,monitorView:state.view.toUpperCase()};
  Object.entries(values).forEach(([id,value])=>{const node=document.getElementById(id);if(node)node.textContent=value;});
}
function updateFlowLineage(){
  const primary=artworks[state.selected],twin=artworks[state.twin],scheme=SCHEMES[state.scheme],inheritance=document.getElementById("inheritanceScore")?.textContent||"—";
  const input=document.getElementById("lineageInput"),mix=document.getElementById("lineageMix"),schemeNode=document.getElementById("lineageScheme"),output=document.getElementById("lineageOutput");
  if(input)input.textContent=`${primary.code} / ${primary.name}`;
  if(mix)mix.textContent=state.mixMode==="triple"?`${twin.code} + ${artworks[state.third].code}`:`${twin.code} / ${Math.round(state.blend*100)}%`;
  if(schemeNode)schemeNode.textContent=`${state.scheme} / ${scheme.label}`;
  if(output)output.textContent=currentFlowStage===7?"COLLECTIVE / 15 BUILDINGS":currentFlowStage===6?"IMMERSIVE / SCULPTURE TRACE":`${state.view.toUpperCase()} / INHERITANCE ${inheritance}`;
  updateEvidenceUI();
}
function syncFlowChrome(index){
  const stage=FLOW_STAGES[index];currentFlowStage=index;document.body.dataset.flowStage=String(index);
  applyFlowVisibility(index);
  document.querySelectorAll("[data-flow-stage]").forEach(button=>{const value=Number(button.dataset.flowStage);button.classList.toggle("active",value===index);button.classList.toggle("complete",value<index);button.setAttribute("aria-current",value===index?"step":"false");});
  const previous=document.getElementById("flowPrevious"),nextButton=document.getElementById("flowNext");previous.disabled=index===0;nextButton.disabled=index===FLOW_STAGES.length-1;
  document.getElementById("flowPreviousLabel").textContent=index?FLOW_STAGES[index-1].short:"—";document.getElementById("flowNextLabel").textContent=index<FLOW_STAGES.length-1?FLOW_STAGES[index+1].short:"Complete";
  document.getElementById("flowCounter").textContent=`${String(index+1).padStart(2,"0")} / ${String(FLOW_STAGES.length).padStart(2,"0")}`;document.getElementById("flowCurrentTitle").textContent=stage.title;document.getElementById("flowProgressBar").style.width=`${(index+1)/FLOW_STAGES.length*100}%`;
  const hero=document.querySelector(".flow-hero");hero.dataset.ghost=String(index+1).padStart(2,"0");hero.style.setProperty("--stage-angle",String(index*7-14));document.getElementById("flowHeroEyebrow").textContent=`CHAPTER ${String(index+1).padStart(2,"0")} / ${stage.code}`;document.getElementById("flowHeroTitle").textContent=stage.title;document.getElementById("flowHeroDeck").textContent=stage.deck;document.getElementById("flowHeroCode").textContent=String(index+1).padStart(2,"0");
  document.title=`${String(index+1).padStart(2,"0")} · ${stage.title} · Beyond 1.618`;
  flowAnchors.forEach(anchor=>anchor.classList.toggle("flow-active",Number(anchor.dataset.flowAnchor)===index));updateFlowLineage();
}
function applyFlowVisibility(index){
  const archive=document.getElementById("archivePanel"),comparison=document.querySelector(".comparison-panel"),translation=document.querySelector(".translation-panel");
  const managed=[archive,comparison,translation,document.querySelector(".comparison-panel > .section-heading"),document.getElementById("extractionStage"),document.querySelector(".comparison-panel > .metrics"),document.getElementById("mixStage"),document.querySelector(".triple-mixer"),document.getElementById("compositeStage"),document.querySelector(".translation-panel > .section-heading"),document.getElementById("componentStage"),document.getElementById("schemeStage"),document.getElementById("outputStage"),document.getElementById("walkthroughStage"),document.getElementById("collectiveStage")].filter(Boolean);
  managed.forEach(element=>element.classList.add("flow-managed"));
  archive.hidden=index!==0;
  comparison.hidden=index!==1&&index!==2;
  translation.hidden=index<3;
  document.querySelector(".comparison-panel > .section-heading").hidden=index!==1&&index!==2;
  document.getElementById("extractionStage").hidden=index!==1;
  document.querySelector(".comparison-panel > .metrics").hidden=index!==1;
  document.getElementById("mixStage").hidden=index!==2;
  document.querySelector(".triple-mixer").hidden=index!==2;
  document.getElementById("compositeStage").hidden=index!==2;
  document.querySelector(".translation-panel > .section-heading").hidden=index!==3;
  document.getElementById("componentStage").hidden=index!==3;
  document.getElementById("schemeStage").hidden=index!==4;
  const output=document.getElementById("outputStage");output.hidden=index!==5&&index!==6&&index!==7;
  const outputMain=[...output.children].filter(element=>!element.matches("#walkthroughStage,#collectiveStage"));
  outputMain.forEach(element=>{element.classList.add("flow-managed");element.hidden=index!==5;});
  document.getElementById("walkthroughStage").hidden=index!==6;
  document.getElementById("collectiveStage").hidden=index!==7;
}
function setFlowStage(next,{updateHash=true,scroll=true}={}){
  const index=Math.max(0,Math.min(FLOW_STAGES.length-1,Number(next)||0)),anchor=flowAnchors[index];syncFlowChrome(index);
  if(index!==7)stopSonicAtlas();
  if(updateHash)history.pushState({flowStage:index},"",`#stage-${index+1}`);
  if(scroll){const target=index===0?document.querySelector(".flow-hero"):anchor;target?.scrollIntoView({behavior:"smooth",block:"start"});if(anchor){anchor.classList.remove("flow-pulse");void anchor.offsetWidth;anchor.classList.add("flow-pulse");}}
  if(index===7){stopWalkthrough();requestAnimationFrame(startCollectiveSpace);}else{stopCollectiveSpace();if(index>=5)requestAnimationFrame(()=>{drawSpace();applyZoom();if(index===6)startWalkthrough();else stopWalkthrough();});else stopWalkthrough();}
}
function initializeFlow(){
  document.querySelectorAll("[data-flow-stage]").forEach(button=>button.addEventListener("click",()=>setFlowStage(button.dataset.flowStage)));
  document.querySelectorAll("[data-evidence-stage]").forEach(button=>button.addEventListener("click",()=>setFlowStage(button.dataset.evidenceStage)));
  document.querySelector("[data-corpus-jump='artworks']")?.addEventListener("click",()=>{document.getElementById("sampleGrid")?.scrollIntoView({behavior:"smooth",block:"start"});window.setTimeout(()=>document.getElementById("artworkSearch")?.focus(),450);});
  document.querySelector("[data-corpus-view-all='artworks']")?.addEventListener("click",openArtworkDatabaseOverview);
  document.getElementById("viewAllArtworks")?.addEventListener("click",openArtworkDatabaseOverview);
  document.getElementById("closeArtworkOverview")?.addEventListener("click",closeArtworkDatabaseOverview);
  document.addEventListener("keydown",event=>{if(event.key==="Escape")closeArtworkDatabaseOverview();});
  document.querySelectorAll("[data-outcome-target]").forEach(button=>button.addEventListener("click",()=>{
    const target=button.dataset.outcomeTarget;
    if(target==="architecture"){state.view="model";setFlowStage(5);}
    else if(target==="sculpture"){state.view="sculpture";syncSculptureWorkToArtwork(state.selected);setFlowStage(5);}
    else if(target==="walk")setFlowStage(6);
    else if(target==="atlas")setFlowStage(7);
    else if(target==="sound"){setFlowStage(7);window.setTimeout(()=>document.querySelector(".sonic-field")?.scrollIntoView({behavior:"smooth",block:"start"}),520);}
  }));
  document.getElementById("flowPrevious").addEventListener("click",()=>setFlowStage(currentFlowStage-1));document.getElementById("flowNext").addEventListener("click",()=>setFlowStage(currentFlowStage+1));
  const match=location.hash.match(/^#stage-(\d)$/),initial=match?Number(match[1])-1:0;setFlowStage(initial,{updateHash:false,scroll:false});
  window.addEventListener("popstate",event=>{const hash=location.hash.match(/^#stage-(\d)$/);setFlowStage(event.state?.flowStage??(hash?Number(hash[1])-1:0),{updateHash:false});});
  let auraFrame=0;document.addEventListener("pointermove",event=>{if(auraFrame)return;auraFrame=requestAnimationFrame(()=>{document.body.style.setProperty("--cursor-x",`${event.clientX}px`);document.body.style.setProperty("--cursor-y",`${event.clientY}px`);auraFrame=0;});},{passive:true});
}

document.querySelectorAll(".layer-button").forEach(button => {
  button.addEventListener("click", () => {
    const layer=document.getElementById(button.dataset.layer),visible=!layer.hasAttribute("hidden");
    layer.toggleAttribute("hidden",visible);button.classList.toggle("active",!visible);button.setAttribute("aria-pressed",String(!visible));
  });
});

document.getElementById("confirmArtworkButton").addEventListener("click",()=>setFlowStage(1));

const theoryWeight=document.getElementById("theoryWeight"),conflictWeight=document.getElementById("conflictWeight"),densityWeight=document.getElementById("densityWeight"),orbitWeight=document.getElementById("orbitWeight");
theoryWeight.value=SCHEMES[state.scheme].theory;conflictWeight.value=SCHEMES[state.scheme].conflict;densityWeight.value=SCHEMES[state.scheme].density;document.getElementById("blendWeight").value=Math.round(state.blend*100);document.getElementById("thirdWeight").value=Math.round(state.thirdBlend*100);
function updateControls(event){document.getElementById("theoryOutput").textContent=`${theoryWeight.value}%`;document.getElementById("conflictOutput").textContent=`${conflictWeight.value}%`;document.getElementById("densityOutput").textContent=`${densityWeight.value}%`;document.getElementById("orbitOutput").textContent=`${orbitWeight.value}°`;if(event&&event.target!==orbitWeight)markAssemblyDirty();drawPrototype();renderDensityMap();drawSpace();renderPipelineState(event?.target===orbitWeight?"观察视角已更新":"建筑生成参数已更新");}
[theoryWeight,conflictWeight,densityWeight,orbitWeight].forEach(input=>input.addEventListener("input",updateControls));
document.getElementById("captureFeedbackButton")?.addEventListener("click",captureHumanFeedback);
document.querySelectorAll(".scheme-grid button").forEach(button=>button.addEventListener("click",()=>{
  state.scheme=button.dataset.scheme;const scheme=SCHEMES[state.scheme];state.variant=scheme.variant;state.prototype="all";state.view="model";state.ensembleMode=false;
  theoryWeight.value=scheme.theory;conflictWeight.value=scheme.conflict;densityWeight.value=scheme.density;
  recomputePipeline(`已选择方案 ${state.scheme} / ${scheme.label}`);updateControls();
}));
document.querySelectorAll("[data-mix-mode]").forEach(button=>button.addEventListener("click",()=>{
  state.mixMode=button.dataset.mixMode;markAssemblyDirty("合成构图基因已更新。 ");recomputePipeline(state.mixMode==="triple"?"已启用三幅画混合":"已切换为孪生混合");
}));
document.getElementById("thirdSelect").addEventListener("change",event=>{state.third=Number(event.target.value);recomputePipeline(`第三画作切换为 ${artworks[state.third].code}`);});
document.getElementById("thirdWeight").addEventListener("input",event=>{state.thirdBlend=Number(event.target.value)/100;recomputePipeline(`第三画作权重更新为 ${Math.round(state.thirdBlend*100)}%`);});
["goldenFieldWeight","saliencyFieldWeight","pathFieldWeight"].forEach(id=>document.getElementById(id).addEventListener("input",()=>{renderDensityMap();markAssemblyDirty("密度场权重已变化，请重新组合建筑。 ");}));
document.getElementById("regenerateButton").addEventListener("click",()=>{state.variant=(state.variant+1)%7;markAssemblyDirty("已生成新的构件变体。 ");recomputePipeline(`构件变体更新为 V${state.variant+1}`);});
document.getElementById("assembleButton").addEventListener("click",()=>{state.assembled=true;state.prototype="all";state.view="model";state.ensembleMode=false;state.zoom=1;renderPrototypeControls();renderEnsembleControls();drawSpace();syncAssemblyUI();document.querySelector(".space-stage").scrollIntoView({behavior:"smooth",block:"center"});});

document.getElementById("twinSelect").addEventListener("change",event=>{state.twin=Number(event.target.value);markAssemblyDirty("孪生画作已变化。 ");recomputePipeline(`孪生画作切换为 ${artworks[state.twin].code}`);});
document.getElementById("findTwinButton").addEventListener("click",()=>{state.twin=closestTwinIndex(state.selected);markAssemblyDirty("已匹配新的构图孪生。 ");recomputePipeline(`相似度搜索匹配 ${artworks[state.twin].code}`);});
document.getElementById("blendWeight").addEventListener("input",event=>{state.blend=Number(event.target.value)/100;markAssemblyDirty("混合权重已变化。 ");recomputePipeline(`孪生权重更新为 ${Math.round(state.blend*100)}%`);});
const sculptureCountControl=document.getElementById("sculptureCount"),sculptureTwistControl=document.getElementById("sculptureTwist"),sculptureSliceControl=document.getElementById("sculptureSlice");
function resetBlenderFusion(){state.blenderModelUrl=null;realSceneKey=null;}
sculptureCountControl.addEventListener("change",event=>{state.sculptureCount=Number(event.target.value);resetBlenderFusion();drawSpace();});
sculptureTwistControl.addEventListener("input",event=>{state.sculptureTwist=Number(event.target.value)/100;document.getElementById("sculptureTwistOutput").textContent=`${event.target.value}%`;resetBlenderFusion();drawSpace();});
sculptureSliceControl.addEventListener("input",event=>{state.sculptureSlice=Number(event.target.value)/100;document.getElementById("sculptureSliceOutput").textContent=`${event.target.value}%`;resetBlenderFusion();drawSpace();});
document.getElementById("remixSculptureButton").addEventListener("click",()=>{state.sculptureSeed=(state.sculptureSeed+1)%50;state.view="sculpture";state.zoom=1;resetBlenderFusion();drawSpace();renderPipelineState(`已换用 ${state.sculptureCount} 个雕塑模型并重新组合建筑`);});
const blenderStatus=document.getElementById("blenderStatus"),blenderFuseButton=document.getElementById("blenderFuseButton");
function setBlenderStatus(label,status){blenderStatus.textContent=label;blenderStatus.dataset.state=status;blenderFuseButton.disabled=status!=="ready";}
async function checkBlenderConnection(){setBlenderStatus("MESHY 7.1 · 模型已生成","ready");}
blenderFuseButton.addEventListener("click",()=>selectSculptureWork(state.sculptureWork));
function renderSculptureWorkStrip(){
  const strip=document.getElementById("sculptureWorkStrip");if(!strip)return;strip.replaceChildren(...SCULPTURE_FUSION_WORKS.map((work,index)=>{const button=document.createElement("button");button.type="button";button.classList.toggle("active",index===state.sculptureWork);button.style.backgroundImage=`url('${work.thumb}')`;button.setAttribute("aria-label",`${work.id} 对应 ${work.artworkCode} ${work.artworkName}`);button.innerHTML=`<b>${String(index+1).padStart(2,"0")}</b>`;button.addEventListener("click",()=>selectSculptureWork(index));return button;}));
  const work=SCULPTURE_FUSION_WORKS[state.sculptureWork];document.getElementById("sculptureWorkTitle").textContent=`${work.artworkCode} / ${work.artworkName}`;document.getElementById("sculptureWorkSources").textContent=`${work.id} ← ${work.sources.join(" + ")} / ${work.inheritance}`;
}
function fusionIndexForArtwork(index){
  if(index<0||index>=artworks.length)return 0;
  if(index<SCULPTURE_FUSION_WORKS.length)return index;
  let bestIndex=0,bestScore=-Infinity;
  SCULPTURE_FUSION_WORKS.forEach((work,workIndex)=>{const score=compositionSimilarity(artworks[index],artworks[work.artworkIndex]);if(score>bestScore){bestScore=score;bestIndex=workIndex;}});
  return bestIndex;
}
function syncSculptureWorkToArtwork(index){
  if(index<0||index>=artworks.length)return false;const mappedIndex=fusionIndexForArtwork(index),work=SCULPTURE_FUSION_WORKS[mappedIndex];state.sculptureWork=mappedIndex;state.blenderSourceIds=[...work.sources];state.blenderModelUrl=work.model;realSceneKey=null;if(document.getElementById("sculptureWorkStrip"))renderSculptureWorkStrip();return true;
}
function selectSculptureWork(index){
  const mappedIndex=Math.max(0,Math.min(SCULPTURE_FUSION_WORKS.length-1,index)),work=SCULPTURE_FUSION_WORKS[mappedIndex];state.sculptureWork=mappedIndex;state.blenderSourceIds=[...work.sources];state.blenderModelUrl=work.model;realSceneKey=null;state.view="sculpture";state.zoom=.86;state.orbitYaw=-.72;state.orbitPitch=.38;renderSculptureWorkStrip();setBlenderStatus(`MESHY 7.1 · ${artworks[state.selected].code} → ${work.id}`,"ready");setFlowStage(5);drawSpace();renderPipelineState(`已按 ${artworks[state.selected].code} 的构图指纹载入 ${work.id}：${work.sources.join(" + ")} → 形态继承 → 抽象建筑融合`);
}
renderSculptureWorkStrip();
document.getElementById("viewBlenderSample").addEventListener("click",()=>{
  selectSculptureWork(fusionIndexForArtwork(state.selected));
});
document.getElementById("generateBlenderCurrent").addEventListener("click",async()=>{
  await checkBlenderConnection();state.view="sculpture";state.zoom=1;setFlowStage(5);drawSpace();if(!blenderFuseButton.disabled)blenderFuseButton.click();
});
checkBlenderConnection();
document.querySelectorAll("#viewButtons button").forEach(button=>button.addEventListener("click",()=>{state.view=button.dataset.view;state.zoom=1;drawSpace();}));
document.getElementById("zoomInButton").addEventListener("click",()=>{state.zoom=Math.min(4,state.zoom+.25);applyZoom();});
document.getElementById("zoomOutButton").addEventListener("click",()=>{state.zoom=Math.max(ZOOM_MIN,state.zoom-.25);applyZoom();});
document.getElementById("resetViewButton").addEventListener("click",()=>{state.zoom=1;state.orbitYaw=-.72;state.orbitPitch=.38;state.walkX=0;state.walkY=-42;state.walkZ=3.4;state.walkYaw=0;state.walkPitch=0;drawSpace();});
document.getElementById("expandViewButton").addEventListener("click",event=>{const stage=document.querySelector(".space-stage"),expanded=stage.classList.toggle("detail-mode");event.target.textContent=expanded?"退出全屏":"全屏细节";setTimeout(applyZoom,0);});
document.getElementById("spaceCanvas").addEventListener("wheel",event=>{event.preventDefault();state.zoom=Math.max(ZOOM_MIN,Math.min(4,state.zoom+(event.deltaY<0?.18:-.18)));applyZoom();},{passive:false});
const threeCanvas=document.getElementById("threeCanvas"),realThreeCanvas=document.getElementById("realThreeCanvas");
let orbitDrag=null;
function renderActiveArchitecture(){if(state.view==="analytic")renderPerspectiveModel();else renderRealArchitecture();}
function bindArchitectureCanvas(viewCanvas){
  viewCanvas.addEventListener("pointerdown",event=>{orbitDrag={x:event.clientX,y:event.clientY,mode:state.view,yaw:state.view==="walk"?state.walkYaw:state.orbitYaw,pitch:state.view==="walk"?state.walkPitch:state.orbitPitch};viewCanvas.setPointerCapture(event.pointerId);});
  viewCanvas.addEventListener("pointermove",event=>{if(!orbitDrag)return;if(orbitDrag.mode==="walk"){state.walkYaw=orbitDrag.yaw+(event.clientX-orbitDrag.x)*.006;state.walkPitch=Math.max(-.7,Math.min(.7,orbitDrag.pitch-(event.clientY-orbitDrag.y)*.004));}else{state.orbitYaw=orbitDrag.yaw+(event.clientX-orbitDrag.x)*.009;state.orbitPitch=Math.max(.05,Math.min(1.15,orbitDrag.pitch+(event.clientY-orbitDrag.y)*.007));}renderActiveArchitecture();});
  viewCanvas.addEventListener("pointerup",event=>{orbitDrag=null;viewCanvas.releasePointerCapture(event.pointerId);});
  viewCanvas.addEventListener("pointercancel",()=>{orbitDrag=null;});
  viewCanvas.addEventListener("dblclick",()=>{if(state.view==="walk"){state.walkX=0;state.walkY=-42;state.walkZ=3.4;state.walkYaw=0;state.walkPitch=0;}else{state.orbitYaw=-.72;state.orbitPitch=.38;state.zoom=1;}applyZoom();});
  viewCanvas.addEventListener("wheel",event=>{event.preventDefault();if(state.view==="walk"){const step=event.deltaY<0?2.4:-2.4;state.walkX+=Math.sin(state.walkYaw)*step;state.walkY+=Math.cos(state.walkYaw)*step;renderRealArchitecture();}else{state.zoom=Math.max(ZOOM_MIN,Math.min(3.2,state.zoom+(event.deltaY<0?.12:-.12)));applyZoom();}},{passive:false});
}
[threeCanvas,realThreeCanvas].forEach(bindArchitectureCanvas);
new ResizeObserver(()=>{if(state.view==="analytic"||state.view==="model"||state.view==="sculpture")renderActiveArchitecture();}).observe(document.querySelector(".viewport-shell"));
document.getElementById("siteType").addEventListener("change",event=>{state.siteType=event.target.value;drawSpace();renderSiteMatcher();});
document.getElementById("siteUpload").addEventListener("change",event=>{const file=event.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{state.siteImage=reader.result;state.view="site";drawSpace();};reader.readAsDataURL(file);});
document.addEventListener("keydown",event=>{if(state.view!=="walk"||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;const key=event.key.toLowerCase(),step=2.2,fx=Math.sin(state.walkYaw),fy=Math.cos(state.walkYaw),rx=Math.cos(state.walkYaw),ry=-Math.sin(state.walkYaw);if(key==="w"){state.walkX+=fx*step;state.walkY+=fy*step;}if(key==="s"){state.walkX-=fx*step;state.walkY-=fy*step;}if(key==="a"){state.walkX-=rx*step;state.walkY-=ry*step;}if(key==="d"){state.walkX+=rx*step;state.walkY+=ry*step;}if(key==="q")state.walkZ=Math.max(1.7,state.walkZ-.6);if(key==="e")state.walkZ=Math.min(24,state.walkZ+.6);if("wasdqe".includes(key)){event.preventDefault();renderRealArchitecture();}});

function downloadText(content,filename,type) {
  const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download=filename;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}

document.getElementById("exportSvgButton").addEventListener("click",()=>{
  if(state.view==="analytic"){document.getElementById("threeCanvas").toBlob(blob=>{const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="crooked-twin-generative-3d.png";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);},"image/png");return;}
  if(state.view==="model"||state.view==="sculpture"){document.getElementById("realThreeCanvas").toBlob(blob=>{const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download=state.view==="sculpture"?"sculpture-derived-architecture.png":"crooked-twin-material-model.png";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);},"image/png");return;}
  const clone=document.getElementById("spaceCanvas").cloneNode(true);clone.removeAttribute("hidden");clone.setAttribute("xmlns",ns);downloadText(new XMLSerializer().serializeToString(clone),`crooked-twin-${state.view}.svg`,"image/svg+xml");
});
document.getElementById("exportObjButton").addEventListener("click",()=>{
  if(state.ensembleMode&&state.ensemble.length){const scene=composeEnsembleScene(),lines=["# 1.618之外 / multi-building ensemble","o BuildingEnsemble"];let vertexIndex=1;scene.faces.forEach(face=>{face.points.forEach(point=>lines.push(`v ${point.x.toFixed(4)} ${point.y.toFixed(4)} ${point.z.toFixed(4)}`));lines.push(`f ${face.points.map((_,index)=>vertexIndex+index).join(" ")}`);vertexIndex+=face.points.length;});downloadText(lines.join("\n"),"crooked-twin-ensemble.obj","text/plain");return;}
  const ctx=createSpaceContext(),artwork=artworks[state.selected],random=seededRandom((state.selected+1)*92821+(state.variant+1)*673),sections=buildingSections(artwork,ctx,random),lines=["# 1.618之外 / generated architectural model","o CrookedTwin"];
  sections.forEach(section=>[[section.left.x,section.left.y,0],[section.right.x,section.right.y,0],[section.right.x,section.right.y,section.height],[section.left.x,section.left.y,section.height]].forEach(vertex=>lines.push(`v ${vertex.map(value=>value.toFixed(4)).join(" ")}`)));
  for(let i=0;i<sections.length-1;i++){const a=i*4+1,b=(i+1)*4+1;lines.push(`f ${a} ${b} ${b+3} ${a+3}`);lines.push(`f ${a+1} ${a+2} ${b+2} ${b+1}`);lines.push(`f ${a+3} ${b+3} ${b+2} ${a+2}`);}
  lines.push("f 1 2 3 4");const last=(sections.length-1)*4+1;lines.push(`f ${last} ${last+3} ${last+2} ${last+1}`);downloadText(lines.join("\n"),"crooked-twin-model.obj","text/plain");
});
initializeWalkthroughControls();
initializeCollectiveControls();
initializeSonicAtlas();
initializeFlow();
renderAll();
