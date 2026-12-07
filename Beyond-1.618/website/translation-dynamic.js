const ATLAS_ARTS=[
  {id:"birth-of-venus",type:"venus",code:"W-01",name:"维纳斯的诞生",artist:"Sandro Botticelli",year:"c. 1485",image:"assets/artworks/birth-of-venus.jpg",accent:"#d64e9a",secondary:"#65b9c2",logic:"水平展开、贝壳放射与人物中轴",transform:"translate(-18 18) scale(1.10 .88)",relations:{path:"贝壳放射与风神动线",floor:"海平线与 H38 / H62",wall:"人物和海岸轮廓",roof:"披风及海岸上缘包络",room:"人物、贝壳与岸线焦点",truss:"风向对角线与贝壳射线",core:"人物中轴与两侧竖向黄金线",facade:"贝壳扇面与递归黄金矩形"}},
  {id:"mona-lisa",type:"mona",code:"W-02",name:"蒙娜丽莎",artist:"Leonardo da Vinci",year:"c. 1503–1519",image:"assets/artworks/mona-lisa.jpg",accent:"#a27945",secondary:"#718c82",logic:"中心人物、金字塔构图与面部焦点",transform:"translate(48 -16) scale(.78 1.12)",relations:{path:"河流曲线与视线回环",floor:"肩线、手部与 H38 / H62",wall:"人物金字塔及身体轮廓",roof:"头部包络与远景山脊",room:"面部、双手和背景焦点",truss:"金字塔斜边与风景透视",core:"面部中轴与 V38 / V62",facade:"窗景分层与递归黄金矩形"}},
  {id:"school-of-athens",type:"athens",code:"W-03",name:"雅典学院",artist:"Raphael",year:"1509–1511",image:"assets/artworks/school-of-athens.jpg",accent:"#b5578d",secondary:"#5a9ca8",logic:"中央消失点、拱券序列与对称轴",transform:"translate(5 18) scale(.98 .90)",relations:{path:"中央透视轴与人物群动线",floor:"台阶序列与 H38 / H62",wall:"拱券边界与侧廊轮廓",roof:"连续穹顶与拱顶包络",room:"哲学家群组与中央焦点",truss:"透视射线与拱券对角线",core:"中央对称轴与两侧柱列",facade:"拱券模数与递归黄金矩形"}},
  {id:"great-wave",type:"wave",code:"W-04",name:"神奈川冲浪里",artist:"Katsushika Hokusai",year:"c. 1831",image:"assets/artworks/great-wave.jpg",accent:"#356fa2",secondary:"#d65a83",logic:"巨浪曲率、富士焦点与强烈对角运动",transform:"translate(-8 38) rotate(-7 210 165) scale(1.04 .82)",relations:{path:"浪峰旋涡与船体动线",floor:"海平线与船体层级",wall:"浪体轮廓与富士边界",roof:"浪尖包络与泡沫开口",room:"浪心、富士和船体焦点",truss:"浪势对角线与船体方向",core:"富士中轴与黄金竖向线",facade:"泡沫颗粒与递归黄金矩形"}}
];

const ATLAS_ENGLISH_NAMES={
  "birth-of-venus":"The Birth of Venus","mona-lisa":"Mona Lisa","school-of-athens":"The School of Athens","great-wave":"The Great Wave off Kanagawa",
  "last-supper":"The Last Supper","las-meninas":"Las Meninas","girl-pearl":"Girl with a Pearl Earring","night-watch":"The Night Watch",
  "liberty":"Liberty Leading the People","sunrise":"Impression, Sunrise","starry-night":"The Starry Night","scream":"The Scream",
  "kiss":"The Kiss","composition":"Composition with Red, Blue and Yellow","guernica":"Guernica","broadway":"Broadway Boogie Woogie"
};

function atlasProxy(meta,index){const [a,b,c]=meta.palette,v=meta.v,blocks=5+index%4;let shapes="";for(let i=0;i<blocks;i++){const x=25+(i*91+v[5]*2)%550,y=35+(i*57+v[2])%235,w=55+v[(i+1)%6]%82,h=38+v[(i+3)%6]%86;shapes+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${index%3?v[4]/8:0}" fill="${i%2?b:c}" opacity="${.15+(i%3)*.1}"/>`;}const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 340"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="640" height="340" fill="url(#g)"/>${shapes}<path d="M18 ${255-index%3*22}C${90+v[1]} ${35+index*10} ${390-v[4]} ${300-v[0]} 620 ${65+v[3]/2}" fill="none" stroke="${c}" stroke-width="${5+v[5]/20}" opacity=".8"/><text x="22" y="30" fill="white" font-family="Arial" font-size="12" letter-spacing="3">${meta.code} / DATA PROXY</text><text x="22" y="318" fill="white" font-family="Arial" font-size="18">${meta.name}</text></svg>`;return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;}

const ATLAS_EXTRA=[
  {id:"last-supper",code:"W-05",name:"最后的晚餐",artist:"Leonardo da Vinci",year:"c. 1495–1498",type:"athens",palette:["#80664f","#c8b28c","#6f8791"],v:[89,92,96,45,28,63]},
  {id:"las-meninas",code:"W-06",name:"宫娥",artist:"Diego Velázquez",year:"1656",type:"athens",palette:["#332c27","#a28768","#b8aa98"],v:[76,74,62,58,41,72]},
  {id:"girl-pearl",code:"W-07",name:"戴珍珠耳环的少女",artist:"Johannes Vermeer",year:"c. 1665",type:"mona",palette:["#18202a","#bd9b63","#527b86"],v:[83,91,78,36,30,48]},
  {id:"night-watch",code:"W-08",name:"夜巡",artist:"Rembrandt",year:"1642",type:"wave",palette:["#241d19","#c18b42","#7c3130"],v:[69,63,52,77,59,84]},
  {id:"liberty",code:"W-09",name:"自由引导人民",artist:"Eugène Delacroix",year:"1830",type:"wave",palette:["#4b4b49","#b99a65","#884741"],v:[74,79,68,88,61,86]},
  {id:"sunrise",code:"W-10",name:"日出·印象",artist:"Claude Monet",year:"1872",type:"venus",palette:["#6d8d99","#e4875c","#b8b4a0"],v:[56,48,35,69,72,67]},
  {id:"starry-night",code:"W-11",name:"星月夜",artist:"Vincent van Gogh",year:"1889",type:"wave",palette:["#183c72","#d6b64b","#6d8eb5"],v:[63,71,42,91,96,88]},
  {id:"scream",code:"W-12",name:"呐喊",artist:"Edvard Munch",year:"1893",type:"wave",palette:["#d47a4c","#31536e","#d1b77e"],v:[58,82,39,94,89,79]},
  {id:"kiss",code:"W-13",name:"吻",artist:"Gustav Klimt",year:"1908",type:"venus",palette:["#b99032","#6c5630","#d6b781"],v:[81,86,75,53,62,91]},
  {id:"composition",code:"W-14",name:"红黄蓝的构成",artist:"Piet Mondrian",year:"1930",type:"athens",palette:["#ece8d8","#c9322b","#22558e"],v:[92,54,88,28,12,44]},
  {id:"guernica",code:"W-15",name:"格尔尼卡",artist:"Pablo Picasso",year:"1937",type:"wave",palette:["#d8d7d2","#363636","#8a8986"],v:[67,64,48,97,55,98]},
  {id:"broadway",code:"W-16",name:"百老汇爵士乐",artist:"Piet Mondrian",year:"1943",type:"athens",palette:["#e0bc25","#d33b2e","#2f6395"],v:[88,46,72,86,18,93]}
];
ATLAS_EXTRA.forEach((meta,index)=>{const base=ATLAS_ARTS.find(art=>art.type===meta.type);ATLAS_ARTS.push({...meta,image:atlasProxy(meta,index),accent:meta.palette[1],secondary:meta.palette[2],logic:`${meta.name} / 六维构图指纹 ${meta.v.join("·")}`,transform:base.transform,relations:{...base.relations}});});

const atlasSvg=body=>`<svg viewBox="0 0 420 330" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const innerSvg=markup=>markup.replace(/^<svg[^>]*>/,"").replace(/<\/svg>$/,"");

function artworkOverlay(art,id){
  const common=`<image href="${art.image}" x="30" y="42" width="360" height="220" preserveAspectRatio="xMidYMid slice" opacity=".27"/><rect x="30" y="42" width="360" height="220" stroke="#aaa"/>`;
  const golden=`<g stroke="${art.accent}" stroke-width="2"><line x1="167.5" y1="42" x2="167.5" y2="262"/><line x1="252.5" y1="42" x2="252.5" y2="262"/><line x1="30" y1="126" x2="390" y2="126"/><line x1="30" y1="178" x2="390" y2="178"/></g>`;
  let signature="";
  if(art.type==="venus")signature=`<path d="M42 218C102 72 170 235 231 112S340 91 382 157" stroke="${art.secondary}" stroke-width="4"/><path d="M210 68V244" stroke="${art.accent}" stroke-dasharray="5 5"/>`;
  if(art.type==="mona")signature=`<path d="M210 61L112 239H308Z" stroke="${art.secondary}" stroke-width="4"/><path d="M210 91C268 91 268 169 210 169C144 169 144 251 230 251" stroke="${art.accent}" stroke-width="4"/>`;
  if(art.type==="athens")signature=`<g stroke="${art.secondary}" stroke-width="3"><path d="M30 252L210 126L390 252"/><path d="M76 42L210 126L344 42"/><path d="M30 150H390"/></g><circle cx="210" cy="126" r="10" fill="${art.accent}" stroke="white"/>`;
  if(art.type==="wave")signature=`<path d="M44 228C64 86 190 40 304 94C375 128 354 218 272 211C199 205 199 133 257 124" stroke="${art.accent}" stroke-width="5"/><path d="M52 242L356 69M96 260L387 122" stroke="${art.secondary}" stroke-width="2"/>`;
  let emphasis="";
  if(id==="floor")emphasis=`<path d="M30 126H390M30 178H390" stroke="${art.secondary}" stroke-width="8" opacity=".55"/>`;
  if(id==="core")emphasis=`<path d="M167.5 42V262M252.5 42V262" stroke="${art.secondary}" stroke-width="8" opacity=".55"/>`;
  if(id==="room")emphasis=`<g fill="${art.accent}" stroke="white"><circle cx="168" cy="126" r="13"/><circle cx="253" cy="126" r="20"/><circle cx="210" cy="178" r="10"/></g>`;
  if(id==="truss")emphasis=`<path d="M30 42L390 262M30 262L390 42" stroke="${art.secondary}" stroke-width="4" opacity=".75"/>`;
  if(id==="facade")emphasis=`<g fill="none" stroke="${art.secondary}" stroke-width="3"><rect x="30" y="42" width="222" height="136"/><rect x="252" y="42" width="138" height="84"/><rect x="30" y="178" width="137" height="84"/></g>`;
  if(id==="path")emphasis=`<path d="M48 238C120 88 176 252 244 110S352 83 382 164" stroke="${art.accent}" stroke-width="9" opacity=".38"/>`;
  if(id==="wall")emphasis=`<path d="M55 238C98 92 163 248 225 108S338 86 374 149" stroke="${art.accent}" stroke-width="11" opacity=".34"/>`;
  if(id==="roof")emphasis=`<path d="M45 175C118 35 183 174 238 69S346 48 386 121" stroke="${art.secondary}" stroke-width="10" opacity=".4"/>`;
  return atlasSvg(`${common}${golden}${signature}${emphasis}<text x="30" y="290" fill="#555" stroke="none" font-size="11">${art.code} / ${art.relations[id]}</text><text x="30" y="309" fill="#888" stroke="none" font-size="10">SELECTED ARTWORK EXTRACTION</text>`);
}

function variedDiagram(markup,art,id,phase){
  const label=phase==="process"?`${art.type.toUpperCase()} / OFFSET · LIFT · LOFT`:`${art.code} / ${art.relations[id]}`;
  const extra=art.type==="mona"?`<path d="M210 35V285" stroke="${art.secondary}" stroke-dasharray="4 5" opacity=".5"/>`:art.type==="athens"?`<path d="M38 270L210 135L382 270" stroke="${art.secondary}" opacity=".45"/>`:art.type==="wave"?`<path d="M40 245C95 74 285 46 380 172" stroke="${art.accent}" opacity=".42"/>`:`<path d="M40 235Q210 55 380 218" stroke="${art.secondary}" opacity=".4"/>`;
  return atlasSvg(`<g transform="${art.transform}">${innerSvg(markup)}</g>${extra}<rect x="16" y="294" width="388" height="24" fill="rgba(255,255,255,.88)" stroke="none"/><text x="24" y="310" fill="#666" stroke="none" font-size="10">${label}</text>`);
}

function renderDynamicAtlas(art){
  const englishName=ATLAS_ENGLISH_NAMES[art.id]||art.name;
  document.documentElement.style.setProperty("--pink",art.accent);
  document.documentElement.style.setProperty("--cyan",art.secondary);
  document.title=`${englishName} · Component Generative Atlas`;
  document.querySelector("#atlasTitle").textContent=`${englishName}: Golden Relations to Architecture`;
  document.querySelector("#artContext").textContent=`${art.code} / ${art.artist} / ${art.year} / ${art.logic}`;
  document.querySelector("#atlasIntro").textContent=`This page uses only the composition data of ${englishName}. Golden relations and artwork-specific visual structures are extracted on the left, transformed geometrically in the centre, and translated into eight architectural components on the right.`;
  document.querySelector("#footerCopy").textContent=`The eight component families for ${englishName} are confirmed. Return to the lab to assemble them into a complete architecture using the same artwork parameters.`;
  document.querySelector("#backLink").href=`lab.html?art=${encodeURIComponent(art.id)}`;
  document.querySelector("#assemblyLink").href=`lab.html?art=${encodeURIComponent(art.id)}#assembly-title`;
  document.querySelector("#atlas").innerHTML=items.map((item,index)=>`<article class="plate" id="${item.id}"><div class="plate-head"><div><span class="step">${String(index+1).padStart(2,"0")} / ${art.code} COMPONENT</span><h2>${item.n}</h2></div><p>Relation extracted from ${englishName}: ${art.relations[item.id]}. ${item.d}</p></div><div class="diagram"><div class="cell"><div class="cell-title"><b>INPUT / ${art.code}</b><span>${art.relations[item.id]}</span></div>${artworkOverlay(art,item.id)}</div><div class="cell process"><div class="cell-title"><b>OPERATION</b><span>${art.logic}</span></div>${variedDiagram(process(item.id),art,item.id,"process")}</div><div class="cell result"><div class="cell-title"><b>OUTPUT</b><span>${item.n}</span></div>${variedDiagram(result(item.id),art,item.id,"result")}</div></div></article>`).join("");
}

function selectAtlasArtwork(id){
  const art=ATLAS_ARTS.find(candidate=>candidate.id===id)||ATLAS_ARTS[0];
  localStorage.setItem("phiSelectedArtwork",art.id);
  try{const pipeline=JSON.parse(localStorage.getItem("phiPipelineState")||"{}");pipeline.selectedId=art.id;localStorage.setItem("phiPipelineState",JSON.stringify(pipeline));}catch(error){}
  const url=new URL(location.href);url.searchParams.set("art",art.id);history.replaceState(null,"",url);
  renderDynamicAtlas(art);
}

const initialAtlasId=new URLSearchParams(location.search).get("art")||localStorage.getItem("phiSelectedArtwork")||ATLAS_ARTS[0].id;
selectAtlasArtwork(initialAtlasId);
