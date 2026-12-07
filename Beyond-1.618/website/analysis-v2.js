(() => {
  const {paintings,music,categories,partSets,architectureArchive,nearestMusic,playMusic}=window.PhiData;
  const params=new URLSearchParams(location.search),work=paintings.find(p=>p.id===params.get('art'))||paintings[0];
  const musicIndices=nearestMusic(work);let selectedMusic=Math.max(0,musicIndices.findIndex(i=>music[i].id===params.get('music')));if(selectedMusic<0)selectedMusic=0;
  const esc=s=>String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  document.title=`${work.title} · 黄金构图分析`;document.getElementById('analysisHeader').textContent=`${work.code} / ${work.en.toUpperCase()}`;document.getElementById('workTitle').textContent=work.title;document.getElementById('workMeta').textContent=`${work.artist} · ${work.year} · ${work.era}`;
  ['workImage','analysisImage'].forEach(id=>{const img=document.getElementById(id);img.src=work.image;img.alt=work.title;});const source=document.getElementById('workSource');source.href=work.source;

  function renderPhi(){
    const svg=document.getElementById('phiOverlay'),fx=work.focus[0]*1000,fy=work.focus[1]*760,p=work.profile;
    const wave=Array.from({length:8},(_,i)=>`${40+i*130},${Math.round(500-Math.sin((i+p[3]*4)*.9)*90-p[i%p.length]*110)}`).join(' ');
    svg.innerHTML=`<defs><filter id="g"><feGaussianBlur stdDeviation="5"/></filter></defs><g class="phi-grid"><rect x="1" y="1" width="998" height="758"/><line x1="382" y1="0" x2="382" y2="760"/><line x1="618" y1="0" x2="618" y2="760"/><line x1="0" y1="290" x2="1000" y2="290"/><line x1="0" y1="470" x2="1000" y2="470"/><rect x="382" y="290" width="236" height="180"/></g><path class="phi-spiral-glow" d="M618 290C618 80 950 80 950 290C950 670 382 670 382 240C382 30 50 30 50 340"/><path class="phi-spiral" d="M618 290C618 80 950 80 950 290C950 670 382 670 382 240C382 30 50 30 50 340"/><polyline class="phi-wave" points="${wave}"/><g class="phi-focus"><circle cx="${fx}" cy="${fy}" r="42"/><circle cx="${fx}" cy="${fy}" r="8"/><line x1="${fx-70}" y1="${fy}" x2="${fx+70}" y2="${fy}"/><line x1="${fx}" y1="${fy-70}" x2="${fx}" y2="${fy+70}"/></g><g class="phi-labels"><text x="394" y="28">V38</text><text x="630" y="28">V62</text><text x="18" y="280">H38</text><text x="18" y="460">H62</text><text x="${Math.min(fx+24,860)}" y="${Math.max(fy-28,40)}">FOCAL ${Math.round(work.focus[0]*100)}:${Math.round(work.focus[1]*100)}</text></g>`;
  }

  const shapePaths=[
    i=>`M15 ${115-i*3} C55 ${28+i*4},125 ${145-i*2},215 ${42+i*4}`,
    i=>`M18 ${105-i*2} L82 ${62+i*3} L145 ${78-i*2} L218 ${40+i*3} L218 130 L18 130Z`,
    i=>`M25 135 Q${95+i*5} ${25+i*4} 215 72 L205 142 L30 142Z`,
    i=>`M18 122 C54 ${20+i*3},175 ${22-i*2},220 118 L210 137 L30 137Z`,
    i=>`M45 135 L45 ${62-i*2} Q120 ${18+i*4} 195 ${62-i*2} L195 135Z`,
    i=>`M18 135 L218 38 M18 38 L218 135 M65 135 L120 38 L175 135`,
    i=>`M75 140 L75 50 Q120 ${20+i*2} 165 50 L165 140 M96 140 L96 70 L144 70 L144 140`,
    i=>`M25 140 L25 48 L215 48 L215 140Z M55 140V72H92V140 M118 140V72H185V140`
  ];
  function renderShapes(){
    document.getElementById('shapeAtlas').innerHTML=categories.map((cat,i)=>{const score=Math.round(62+work.profile[i]*34);return `<article class="shape-card"><div class="shape-code">${String(i+1).padStart(2,'0')} / ${cat.id.toUpperCase()}</div><svg viewBox="0 0 240 160"><path d="${shapePaths[i](Math.round(work.profile[i]*10))}"/></svg><h3>${cat.name}</h3><p>${cat.metric}</p><span>目标强度 <b>${score}</b></span></article>`;}).join('');
  }
  function partSvg(i,value){const p=shapePaths[i](Math.round(value*10));return `<svg viewBox="0 0 240 160"><defs><linearGradient id="pg${i}" x2="1" y2="1"><stop stop-color="${work.palette[0]}"/><stop offset="1" stop-color="${work.palette[1]}"/></linearGradient></defs><path class="part-shadow" d="${p}" transform="translate(7 9)"/><path class="part-body" style="fill:url(#pg${i})" d="${p}"/>${i===5?'<circle cx="120" cy="86" r="24"/>':''}</svg>`;}
  function renderComponents(){const set=partSets[work.style],archive=architectureArchive[work.style];document.getElementById('componentMatches').innerHTML=categories.map((cat,i)=>{const match=Math.round(70+work.profile[(i+2)%8]*27),part=archive[i];return `<article class="component-row"><div class="target-mini"><span>${String(i+1).padStart(2,'0')}</span><svg viewBox="0 0 240 160"><path d="${shapePaths[i](Math.round(work.profile[i]*10))}"/></svg><small>目标形状 / ${cat.metric}</small></div><div class="match-line"><i style="width:${match}%"></i><b>${match}%</b><small>轮廓 · 曲率 · 比例 · 方向</small></div><a class="part-cutout real-part mask-${i}" href="${part.source}" target="_blank" rel="noreferrer" aria-label="查看 ${part.name} 原始资料"><img src="${part.image}" alt="${part.name}" style="object-position:${part.position}"><em>REAL ARCHIVE FRAGMENT</em></a><div class="part-meta"><span>${cat.name} · 真实建筑局部</span><h3>${part.name}</h3><p>${part.building}<br>${part.year} · ${part.place}</p><a href="${part.source}" target="_blank" rel="noreferrer">WIKIMEDIA COMMONS / 查看来源</a><small>抽象后用于：${set[i]}</small></div></article>`;}).join('');}
  function renderMusic(){const host=document.getElementById('musicCandidates');host.innerHTML=musicIndices.map((mi,rank)=>{const m=music[mi],active=rank===selectedMusic;return `<article class="music-card ${active?'selected':''}" data-rank="${rank}"><button class="play-button" data-play="${mi}" type="button" aria-label="试听 ${esc(m.title)}">▶</button><div><span>${String(rank+1).padStart(2,'0')} / ${m.era}</span><h3>${esc(m.title)}</h3><p>${esc(m.composer)} · ${m.year}</p></div><dl><div><dt>BPM</dt><dd>${m.bpm}</dd></div><div><dt>MODE</dt><dd>${m.mode}</dd></div></dl><button class="choose-music" type="button">${active?'已选为组合语法':'用于组合'}</button></article>`;}).join('');
    host.querySelectorAll('[data-play]').forEach(b=>b.addEventListener('click',()=>playMusic(Number(b.dataset.play),b)));
    host.querySelectorAll('.choose-music').forEach((b,i)=>b.addEventListener('click',()=>{selectedMusic=i;renderMusic();renderAssembly();}));
  }
  function renderAssembly(){
    const m=music[musicIndices[selectedMusic]],svg=document.getElementById('assemblySvg'),p=work.profile,set=partSets[work.style],roofY=155-p[3]*48,coreH=180+p[6]*150;
    svg.innerHTML=`<defs><linearGradient id="glass" x2="1" y2="1"><stop stop-color="${work.palette[1]}" stop-opacity=".34"/><stop offset="1" stop-color="${work.palette[2]}" stop-opacity=".12"/></linearGradient><linearGradient id="solid" x2="0" y2="1"><stop stop-color="${work.palette[0]}" stop-opacity=".78"/><stop offset="1" stop-color="${work.palette[0]}" stop-opacity=".28"/></linearGradient></defs><path class="ground" d="M80 510L445 325L820 500L450 595Z"/><g class="building"><path class="floor" d="M140 475L440 322L760 460L450 625Z"/><path class="glass" d="M210 430L440 312L690 421L452 548Z"/><path class="solid" d="M210 430V300L440 185V312Z"/><path class="glass" d="M440 185L690 292V421L440 312Z"/><path class="core" d="M365 350V${350-coreH}L455 ${145-coreH*.15}V312Z"/><path class="core-side" d="M455 ${145-coreH*.15}L520 ${178-coreH*.11}V350L455 312Z"/><path class="roof" d="M175 290 Q430 ${roofY} 720 290 L690 320 Q430 ${roofY+36} 205 325Z"/><path class="bridge" d="M95 390 C260 ${360-p[0]*80},520 ${410-p[4]*120},805 315"/><g class="ribs">${Array.from({length:8},(_,i)=>`<path d="M${250+i*48} ${410-i%2*8}V${274-i%3*18}"/>`).join('')}</g></g><g class="assembly-label"><text x="82" y="548">PAINTING / ${work.code}</text><text x="82" y="568">MUSIC / ${m.code} · ${m.bpm} BPM</text><text x="650" y="548">8 MATCHED PARTS</text></g>`;
    document.getElementById('assemblyName').textContent=`${work.en} / ${m.title}`;document.getElementById('assemblyScore').textContent=`INHERITANCE ${Math.round(74+p.reduce((a,b)=>a+b,0)/8*22)}%`;
    document.getElementById('assemblyText').textContent=`${work.title}决定黄金骨架与八类目标形状；${m.title}以 ${m.bpm} BPM 控制构件重复、空间停顿与组装次序。`;
    document.getElementById('lineageList').innerHTML=categories.slice(0,4).map((cat,i)=>`<div><span>${cat.name}</span><i></i><b>${set[i]}</b></div>`).join('');
  }
  renderPhi();renderShapes();renderComponents();renderMusic();renderAssembly();
})();
