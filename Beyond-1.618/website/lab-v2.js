(() => {
  const {paintings,music,samples,nearestMusic,playMusic}=window.PhiData;
  const paintingGrid=document.getElementById('paintingGrid'),ledger=document.getElementById('sampleLedger'),search=document.getElementById('sampleSearch'),filter=document.getElementById('eraFilter'),count=document.getElementById('sampleCount');
  const esc=s=>String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  paintingGrid.innerHTML=paintings.map((work,index)=>`<a class="painting-card" href="analysis.html?art=${work.id}"><div class="painting-image"><img src="${work.image}" alt="${esc(work.title)}"><span>${work.code}</span></div><div class="painting-card-copy"><small>${work.year} · ${work.era}</small><h3>${esc(work.title)}</h3><p>${esc(work.artist)}</p><div><b>5</b> SONIC MATCHES <i>${String(index*5+1).padStart(2,'0')}—${String(index*5+5).padStart(2,'0')}</i></div></div></a>`).join('');
  [...new Set(paintings.map(p=>p.era))].forEach(era=>{const option=document.createElement('option');option.value=era;option.textContent=era;filter.append(option);});
  function renderLedger(){
    const term=search.value.trim().toLowerCase(),era=filter.value;
    const visible=samples.filter(sample=>{const w=paintings.find(p=>p.id===sample.workId),m=music.find(x=>x.id===sample.musicId);return(era==='all'||w.era===era)&&`${w.title} ${w.en} ${w.artist} ${m.title} ${m.composer} ${w.era}`.toLowerCase().includes(term);});
    count.textContent=`${visible.length} / 50`;
    ledger.innerHTML=visible.map(sample=>{const w=paintings.find(p=>p.id===sample.workId),mi=music.findIndex(x=>x.id===sample.musicId),m=music[mi];return `<article class="sample-row"><a class="sample-work" href="analysis.html?art=${w.id}&music=${m.id}"><span>${sample.id}</span><img src="${w.image}" alt=""><div><b>${esc(w.title)}</b><small>${w.year} · ${w.era}</small></div></a><div class="sample-connector"><i style="width:${sample.score}%"></i><span>${sample.score}%</span></div><div class="sample-music"><button class="play-button" type="button" data-music="${mi}" aria-label="试听 ${esc(m.title)}">▶</button><div><b>${esc(m.title)}</b><small>${esc(m.composer)} · ${m.bpm} BPM</small></div></div><div class="sample-rule"><span>组合规则</span><b>${sample.rank===1?'时代邻近':sample.rank===2?'节奏互补':sample.rank===3?'结构对照':'跨时实验'}</b></div></article>`;}).join('');
    ledger.querySelectorAll('[data-music]').forEach(button=>button.addEventListener('click',()=>playMusic(Number(button.dataset.music),button)));
  }
  search.addEventListener('input',renderLedger);filter.addEventListener('change',renderLedger);renderLedger();
})();
