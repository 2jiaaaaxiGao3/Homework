(() => {
  const paintings = [
    {id:'birth-of-venus',code:'P01',title:'维纳斯的诞生',en:'The Birth of Venus',artist:'Sandro Botticelli',year:1485,era:'文艺复兴',style:'renaissance',image:'assets/artworks/birth-of-venus.jpg',source:'https://commons.wikimedia.org/wiki/File:Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project_-_edited.jpg',profile:[.82,.61,.72,.42,.78,.54,.68,.63],focus:[.618,.382],palette:['#c65b82','#86bfc7','#d9aa4a']},
    {id:'mona-lisa',code:'P02',title:'蒙娜丽莎',en:'Mona Lisa',artist:'Leonardo da Vinci',year:1503,era:'文艺复兴',style:'renaissance',image:'assets/artworks/mona-lisa.jpg',source:'https://commons.wikimedia.org/wiki/File:Mona_Lisa,_by_Leonardo_da_Vinci,_from_C2RMF_retouched.jpg',profile:[.64,.86,.91,.57,.73,.66,.88,.59],focus:[.5,.382],palette:['#8b6a42','#738274','#b99662']},
    {id:'school-of-athens',code:'P03',title:'雅典学院',en:'The School of Athens',artist:'Raphael',year:1511,era:'文艺复兴',style:'renaissance',image:'assets/artworks/school-of-athens.jpg',source:'https://commons.wikimedia.org/wiki/File:%22The_School_of_Athens%22_by_Raffaello_Sanzio_da_Urbino.jpg',profile:[.78,.94,.96,.68,.61,.83,.92,.77],focus:[.5,.5],palette:['#ba8660','#7b9cac','#c7b191']},
    {id:'las-meninas',code:'P04',title:'宫娥',en:'Las Meninas',artist:'Diego Velázquez',year:1656,era:'巴洛克',style:'baroque',image:'assets/artworks/las-meninas.jpg',source:'https://commons.wikimedia.org/wiki/File:Las_Meninas,_by_Diego_Vel%C3%A1zquez,_from_Prado_in_Google_Earth.jpg',profile:[.59,.78,.67,.82,.55,.74,.81,.72],focus:[.382,.618],palette:['#4c4038','#a68864','#b7a48a']},
    {id:'girl-pearl',code:'P05',title:'戴珍珠耳环的少女',en:'Girl with a Pearl Earring',artist:'Johannes Vermeer',year:1665,era:'巴洛克',style:'baroque',image:'assets/artworks/girl-pearl.jpg',source:'https://commons.wikimedia.org/wiki/File:1665_Girl_with_a_Pearl_Earring.jpg',profile:[.52,.91,.84,.48,.76,.58,.73,.64],focus:[.618,.382],palette:['#243342','#c3a36d','#4c8290']},
    {id:'great-wave',code:'P06',title:'神奈川冲浪里',en:'The Great Wave off Kanagawa',artist:'Katsushika Hokusai',year:1831,era:'江户后期',style:'japanese',image:'assets/artworks/great-wave.jpg',source:'https://commons.wikimedia.org/wiki/File:The_Great_Wave_off_Kanagawa.jpg',profile:[.96,.55,.44,.92,.94,.88,.47,.91],focus:[.618,.382],palette:['#174f83','#e6ddc3','#7095a8']},
    {id:'liberty',code:'P07',title:'自由引导人民',en:'Liberty Leading the People',artist:'Eugène Delacroix',year:1830,era:'浪漫主义',style:'industrial',image:'assets/artworks/liberty.jpg',source:'https://commons.wikimedia.org/wiki/File:Eug%C3%A8ne_Delacroix_-_La_libert%C3%A9_guidant_le_peuple.jpg',profile:[.83,.72,.68,.91,.62,.86,.76,.88],focus:[.5,.382],palette:['#645e56','#b99c68','#8c4840']},
    {id:'sunrise',code:'P08',title:'日出·印象',en:'Impression, Sunrise',artist:'Claude Monet',year:1872,era:'印象主义',style:'industrial',image:'assets/artworks/sunrise.jpg',source:'https://commons.wikimedia.org/wiki/File:Monet_-_Impression,_Sunrise.jpg',profile:[.72,.48,.39,.76,.88,.52,.44,.67],focus:[.618,.618],palette:['#6d8d99','#e47d57','#b6b4a5']},
    {id:'scream',code:'P09',title:'呐喊',en:'The Scream',artist:'Edvard Munch',year:1893,era:'表现主义',style:'modern',image:'assets/artworks/scream.jpg',source:'https://commons.wikimedia.org/wiki/File:Edvard_Munch_-_The_Scream_-_Google_Art_Project.jpg',profile:[.91,.82,.43,.96,.97,.69,.58,.84],focus:[.382,.382],palette:['#d8784a','#34566d','#d4b779']},
    {id:'kiss',code:'P10',title:'吻',en:'The Kiss',artist:'Gustav Klimt',year:1908,era:'维也纳分离派',style:'modern',image:'assets/artworks/kiss.jpg',source:'https://commons.wikimedia.org/wiki/File:The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg',profile:[.68,.88,.79,.52,.82,.93,.71,.95],focus:[.618,.382],palette:['#b89134','#6e5730','#d5b77e']}
  ];

  const music = [
    {id:'ave-maria',code:'M01',title:'Ave Maria… Virgo Serena',composer:'Josquin des Prez',year:1485,era:'文艺复兴复调',bpm:58,mode:'Dorian',wave:'sine',pattern:[0,2,3,5,7,5,3,2,0,5,3,2],dur:[1,1,1,1,2,1,1,1,2,1,1,2]},
    {id:'sicut-cervus',code:'M02',title:'Sicut Cervus',composer:'Giovanni P. da Palestrina',year:1581,era:'文艺复兴复调',bpm:64,mode:'Ionian',wave:'sine',pattern:[0,4,5,7,9,7,5,4,2,0,4,7],dur:[2,1,1,2,1,1,2,1,1,2,1,2]},
    {id:'orfeo',code:'M03',title:"L'Orfeo · Toccata",composer:'Claudio Monteverdi',year:1607,era:'早期巴洛克',bpm:104,mode:'C major',wave:'square',pattern:[0,7,12,7,0,7,12,14,12,7,4,0],dur:[.5,.5,1,.5,.5,.5,1,.5,.5,1,.5,1]},
    {id:'spring',code:'M04',title:'四季 · 春',composer:'Antonio Vivaldi',year:1725,era:'巴洛克',bpm:112,mode:'E major',wave:'triangle',pattern:[0,4,7,12,11,9,7,4,5,4,2,0],dur:[.5,.5,.5,1,.5,.5,.5,.5,.5,.5,.5,1]},
    {id:'goldberg',code:'M05',title:'哥德堡变奏曲 · Aria',composer:'J. S. Bach',year:1741,era:'晚期巴洛克',bpm:72,mode:'G major',wave:'triangle',pattern:[0,4,7,11,9,7,5,4,2,4,0,-3],dur:[1,1,1,1,1,1,1,1,1,1,2,2]},
    {id:'nachtmusik',code:'M06',title:'Eine kleine Nachtmusik',composer:'W. A. Mozart',year:1787,era:'古典主义',bpm:118,mode:'G major',wave:'triangle',pattern:[0,7,0,7,0,7,11,9,7,5,4,2],dur:[.5,.5,.5,.5,.5,.5,1,.5,.5,.5,.5,1]},
    {id:'fifth',code:'M07',title:'第五交响曲 · 第一乐章',composer:'L. van Beethoven',year:1808,era:'古典—浪漫',bpm:108,mode:'C minor',wave:'sawtooth',pattern:[7,7,7,3,5,5,5,2,7,7,8,7],dur:[.5,.5,.5,2,.5,.5,.5,2,.5,.5,1,2]},
    {id:'nocturne',code:'M08',title:'夜曲 Op.9 No.2',composer:'Frédéric Chopin',year:1832,era:'浪漫主义',bpm:66,mode:'E♭ major',wave:'sine',pattern:[7,9,7,4,5,7,12,11,9,7,5,4],dur:[1.5,.5,1,1,1,1,2,.5,.5,1,1,2]},
    {id:'gymnopedie',code:'M09',title:'Gymnopédie No.1',composer:'Erik Satie',year:1888,era:'现代主义前夜',bpm:54,mode:'D major',wave:'sine',pattern:[7,9,11,9,7,4,2,4,7,5,4,2],dur:[2,1,2,1,2,1,2,1,2,1,2,2]},
    {id:'clair',code:'M10',title:'Clair de lune',composer:'Claude Debussy',year:1905,era:'印象主义音乐',bpm:58,mode:'D♭ major',wave:'sine',pattern:[0,4,7,11,14,11,9,7,5,7,4,0],dur:[1,1,2,1,1,2,1,1,1,2,1,2]}
  ];

  const categories = [
    {id:'path',name:'路径',metric:'连续曲率'}, {id:'floor',name:'楼板',metric:'水平比例'},
    {id:'wall',name:'墙体',metric:'轮廓稳定度'}, {id:'roof',name:'屋顶',metric:'上部包络'},
    {id:'room',name:'房间体量',metric:'焦点面积'}, {id:'truss',name:'桁架 / 连桥',metric:'方向冲突'},
    {id:'core',name:'核心筒',metric:'垂直聚合'}, {id:'facade',name:'立面 / 开口',metric:'边缘密度'}
  ];

  const partSets = {
    renaissance:['椭圆回廊','比例台基','连续拱墙','肋拱穹顶','中央圆厅','木桁架连桥','双跑楼梯塔','柱式窗廊'],
    baroque:['仪式轴线','层叠基座','波动曲墙','椭圆穹顶','礼拜堂体量','放射桁架','螺旋楼梯核','深窗壁龛'],
    japanese:['回游步道','缘侧平台','土壁屏风','入母屋屋顶','榻榻米间','贯木梁架','通柱核心','木格栅立面'],
    industrial:['景观坡道','铸铁平台','砖石承重墙','玻璃铁棚','公共大厅','铆接铁桁架','楼梯塔','拱窗幕墙'],
    modern:['自由流线','悬浮楼板','连续曲墙','薄壳屋顶','自由平面房间','钢桁架连桥','服务核心','玻璃表皮']
  };

  // 真实建筑局部资料库。图像均来自 Wikimedia Commons；同一建筑可通过不同裁切
  // 对应多类目标形状，匹配评分由画作的构图指纹决定。
  const architectureArchive = {
    renaissance:[
      {name:'圣母百花大教堂穹顶',building:'Cattedrale di Santa Maria del Fiore',year:'1420–1436',place:'Florence, Italy',image:'assets/architecture/ren-dome.jpg',source:'https://commons.wikimedia.org/wiki/File:Santa_Maria_del_Fiore_Cathedral_Florence_04_2024_0907.jpg',position:'50% 34%'},
      {name:'鲁切拉宫比例基座',building:'Palazzo Rucellai',year:'1446–1451',place:'Florence, Italy',image:'assets/architecture/ren-facade.jpg',source:'https://commons.wikimedia.org/wiki/File:Via_della_Vigna_Nuova_18,_palazzo_rucellai,_antica_numerazione.jpg',position:'50% 72%'},
      {name:'坦比哀多柱廊',building:'Tempietto di San Pietro',year:'c. 1502',place:'Rome, Italy',image:'assets/architecture/ren-tempietto.jpg',source:'https://commons.wikimedia.org/wiki/File:Tempietto_di_San_Pietro_in_Montorio.jpg',position:'50% 62%'},
      {name:'帕拉第奥连续拱廊',building:'Basilica Palladiana',year:'1549–1614',place:'Vicenza, Italy',image:'assets/architecture/ren-loggia.jpg',source:'https://commons.wikimedia.org/wiki/File:Basilica_Palladiana_(Vicenza)_-_facade_on_Piazza_dei_signori.jpg',position:'52% 54%'},
      {name:'坦比哀多中央圆厅',building:'Tempietto di San Pietro',year:'c. 1502',place:'Rome, Italy',image:'assets/architecture/ren-tempietto.jpg',source:'https://commons.wikimedia.org/wiki/File:Tempietto_di_San_Pietro_in_Montorio.jpg',position:'50% 38%'},
      {name:'穹顶肋架与鼓座',building:'Santa Maria del Fiore',year:'1420–1436',place:'Florence, Italy',image:'assets/architecture/ren-dome.jpg',source:'https://commons.wikimedia.org/wiki/File:Santa_Maria_del_Fiore_Cathedral_Florence_04_2024_0907.jpg',position:'50% 20%'},
      {name:'坦比哀多垂直核心',building:'Tempietto di San Pietro',year:'c. 1502',place:'Rome, Italy',image:'assets/architecture/ren-tempietto.jpg',source:'https://commons.wikimedia.org/wiki/File:Tempietto_di_San_Pietro_in_Montorio.jpg',position:'50% 52%'},
      {name:'帕拉第奥柱式窗廊',building:'Basilica Palladiana',year:'1549–1614',place:'Vicenza, Italy',image:'assets/architecture/ren-loggia.jpg',source:'https://commons.wikimedia.org/wiki/File:Basilica_Palladiana_(Vicenza)_-_facade_on_Piazza_dei_signori.jpg',position:'50% 48%'}
    ],
    baroque:[
      {name:'圣彼得广场弧形柱廊',building:"St Peter's Square",year:'1656–1667',place:'Vatican City',image:'assets/architecture/bar-colonnade.jpg',source:'https://commons.wikimedia.org/wiki/File:In_shadows_of_columns_of_St._Peters_Square_(2984988366).jpg',position:'50% 56%'},
      {name:'凡尔赛镜厅层叠地坪',building:'Galerie des Glaces',year:'1678–1684',place:'Versailles, France',image:'assets/architecture/bar-mirrors.jpg',source:'https://commons.wikimedia.org/wiki/File:Chateau_Versailles_Galerie_des_Glaces.jpg',position:'50% 76%'},
      {name:'圣卡洛波动立面',building:'San Carlo alle Quattro Fontane',year:'1665–1676',place:'Rome, Italy',image:'assets/architecture/bar-facade.jpg',source:'https://commons.wikimedia.org/wiki/File:Rome_S._Carlo_alle_Quattro_Fontane_facade.jpg',position:'50% 52%'},
      {name:'圣伊沃螺旋穹顶',building:"Sant'Ivo alla Sapienza",year:'1642–1660',place:'Rome, Italy',image:'assets/architecture/bar-lantern.jpg',source:'https://commons.wikimedia.org/wiki/File:Sant_Ivo_alla_Sapienza_lanterna_lato_Sud_Roma.jpg',position:'50% 28%'},
      {name:'凡尔赛镜厅空间单元',building:'Galerie des Glaces',year:'1678–1684',place:'Versailles, France',image:'assets/architecture/bar-mirrors.jpg',source:'https://commons.wikimedia.org/wiki/File:Chateau_Versailles_Galerie_des_Glaces.jpg',position:'50% 46%'},
      {name:'圣彼得柱列结构节奏',building:"St Peter's Square",year:'1656–1667',place:'Vatican City',image:'assets/architecture/bar-colonnade.jpg',source:'https://commons.wikimedia.org/wiki/File:In_shadows_of_columns_of_St._Peters_Square_(2984988366).jpg',position:'46% 38%'},
      {name:'圣伊沃灯塔核心',building:"Sant'Ivo alla Sapienza",year:'1642–1660',place:'Rome, Italy',image:'assets/architecture/bar-lantern.jpg',source:'https://commons.wikimedia.org/wiki/File:Sant_Ivo_alla_Sapienza_lanterna_lato_Sud_Roma.jpg',position:'50% 18%'},
      {name:'圣卡洛深窗壁龛',building:'San Carlo alle Quattro Fontane',year:'1665–1676',place:'Rome, Italy',image:'assets/architecture/bar-facade.jpg',source:'https://commons.wikimedia.org/wiki/File:Rome_S._Carlo_alle_Quattro_Fontane_facade.jpg',position:'50% 46%'}
    ],
    japanese:[
      {name:'桂离宫回游缘侧',building:'Katsura Imperial Villa',year:'17th century',place:'Kyoto, Japan',image:'assets/architecture/jap-katsura.jpg',source:'https://commons.wikimedia.org/wiki/File:%E6%A1%82%E9%9B%A2%E5%AE%AE_Katsura_Imperial_Villa_-_panoramio.jpg',position:'44% 72%'},
      {name:'桂离宫架空平台',building:'Katsura Imperial Villa',year:'17th century',place:'Kyoto, Japan',image:'assets/architecture/jap-katsura.jpg',source:'https://commons.wikimedia.org/wiki/File:%E6%A1%82%E9%9B%A2%E5%AE%AE_Katsura_Imperial_Villa_-_panoramio.jpg',position:'50% 62%'},
      {name:'姬路城白壁层叠',building:'Himeji Castle',year:'1609',place:'Hyōgo, Japan',image:'assets/architecture/jap-himeji.jpg',source:'https://commons.wikimedia.org/wiki/File:(Himeji_Castle_in_Japan)_-_DPLA_-_469a6ca05d380af2986b81909c5c4d99.jpg',position:'56% 48%'},
      {name:'姬路城入母屋屋顶',building:'Himeji Castle',year:'1609',place:'Hyōgo, Japan',image:'assets/architecture/jap-himeji.jpg',source:'https://commons.wikimedia.org/wiki/File:(Himeji_Castle_in_Japan)_-_DPLA_-_469a6ca05d380af2986b81909c5c4d99.jpg',position:'52% 28%'},
      {name:'桂离宫开敞房间',building:'Katsura Imperial Villa',year:'17th century',place:'Kyoto, Japan',image:'assets/architecture/jap-katsura.jpg',source:'https://commons.wikimedia.org/wiki/File:%E6%A1%82%E9%9B%A2%E5%AE%AE_Katsura_Imperial_Villa_-_panoramio.jpg',position:'42% 48%'},
      {name:'桂离宫木梁架',building:'Katsura Imperial Villa',year:'17th century',place:'Kyoto, Japan',image:'assets/architecture/jap-katsura.jpg',source:'https://commons.wikimedia.org/wiki/File:%E6%A1%82%E9%9B%A2%E5%AE%AE_Katsura_Imperial_Villa_-_panoramio.jpg',position:'62% 38%'},
      {name:'姬路城通柱核心',building:'Himeji Castle',year:'1609',place:'Hyōgo, Japan',image:'assets/architecture/jap-himeji.jpg',source:'https://commons.wikimedia.org/wiki/File:(Himeji_Castle_in_Japan)_-_DPLA_-_469a6ca05d380af2986b81909c5c4d99.jpg',position:'50% 54%'},
      {name:'桂离宫格栅屏风',building:'Katsura Imperial Villa',year:'17th century',place:'Kyoto, Japan',image:'assets/architecture/jap-katsura.jpg',source:'https://commons.wikimedia.org/wiki/File:%E6%A1%82%E9%9B%A2%E5%AE%AE_Katsura_Imperial_Villa_-_panoramio.jpg',position:'48% 52%'}
    ],
    industrial:[
      {name:'水晶宫连续廊道',building:'The Crystal Palace',year:'1851',place:'London, UK',image:'assets/architecture/ind-crystal.jpg',source:'https://commons.wikimedia.org/wiki/File:The_Crystal_Palace_page_xa.jpg',position:'50% 58%'},
      {name:'机器馆铸铁平台',building:'Galerie des Machines',year:'1889',place:'Paris, France',image:'assets/architecture/ind-machines.jpg',source:'https://commons.wikimedia.org/wiki/File:Louis_B%C3%A9roud_(Galerie_des_Machines_1889).jpg',position:'50% 68%'},
      {name:'圣潘克拉斯砖石墙',building:'St Pancras Station',year:'1868',place:'London, UK',image:'assets/architecture/ind-pancras.jpg',source:'https://commons.wikimedia.org/wiki/File:Barlow_train_shed,_St_Pancras_railway_station_-_DSC08182.JPG',position:'20% 54%'},
      {name:'圣潘克拉斯拱形铁棚',building:'Barlow Train Shed',year:'1868',place:'London, UK',image:'assets/architecture/ind-pancras.jpg',source:'https://commons.wikimedia.org/wiki/File:Barlow_train_shed,_St_Pancras_railway_station_-_DSC08182.JPG',position:'50% 24%'},
      {name:'机器馆大跨大厅',building:'Galerie des Machines',year:'1889',place:'Paris, France',image:'assets/architecture/ind-machines.jpg',source:'https://commons.wikimedia.org/wiki/File:Louis_B%C3%A9roud_(Galerie_des_Machines_1889).jpg',position:'50% 46%'},
      {name:'机器馆铰接拱桁架',building:'Galerie des Machines',year:'1889',place:'Paris, France',image:'assets/architecture/ind-machines.jpg',source:'https://commons.wikimedia.org/wiki/File:Louis_B%C3%A9roud_(Galerie_des_Machines_1889).jpg',position:'52% 30%'},
      {name:'水晶宫模块核心',building:'The Crystal Palace',year:'1851',place:'London, UK',image:'assets/architecture/ind-crystal.jpg',source:'https://commons.wikimedia.org/wiki/File:The_Crystal_Palace_page_xa.jpg',position:'50% 48%'},
      {name:'圣潘克拉斯玻璃端墙',building:'Barlow Train Shed',year:'1868',place:'London, UK',image:'assets/architecture/ind-pancras.jpg',source:'https://commons.wikimedia.org/wiki/File:Barlow_train_shed,_St_Pancras_railway_station_-_DSC08182.JPG',position:'78% 42%'}
    ],
    modern:[
      {name:'巴塞罗那馆自由路径',building:'Barcelona Pavilion',year:'1929',place:'Barcelona, Spain',image:'assets/architecture/mod-barcelona.jpg',source:'https://commons.wikimedia.org/wiki/File:Jfader_barca_pavillion.jpg',position:'50% 68%'},
      {name:'巴塞罗那馆悬浮基座',building:'Barcelona Pavilion',year:'1929',place:'Barcelona, Spain',image:'assets/architecture/mod-barcelona.jpg',source:'https://commons.wikimedia.org/wiki/File:Jfader_barca_pavillion.jpg',position:'50% 78%'},
      {name:'爱因斯坦塔连续曲墙',building:'Einsteinturm',year:'1919–1922',place:'Potsdam, Germany',image:'assets/architecture/mod-einstein.jpg',source:'https://commons.wikimedia.org/wiki/File:Potsdam_Telegrafenberg_asv2023-09_img4.jpg',position:'50% 54%'},
      {name:'分离派展馆穹顶',building:'Secession Building',year:'1897–1898',place:'Vienna, Austria',image:'assets/architecture/mod-secession.jpg',source:'https://commons.wikimedia.org/wiki/File:Secession_Building_Vienna.jpg',position:'50% 18%'},
      {name:'巴塞罗那馆自由空间',building:'Barcelona Pavilion',year:'1929',place:'Barcelona, Spain',image:'assets/architecture/mod-barcelona.jpg',source:'https://commons.wikimedia.org/wiki/File:Jfader_barca_pavillion.jpg',position:'48% 48%'},
      {name:'巴特罗之家骨状结构',building:'Casa Batlló',year:'1904–1906',place:'Barcelona, Spain',image:'assets/architecture/mod-batllo.jpg',source:'https://commons.wikimedia.org/wiki/File:Casa_Batllo_Barcelona_(219998303).jpeg',position:'50% 56%'},
      {name:'爱因斯坦塔垂直核心',building:'Einsteinturm',year:'1919–1922',place:'Potsdam, Germany',image:'assets/architecture/mod-einstein.jpg',source:'https://commons.wikimedia.org/wiki/File:Potsdam_Telegrafenberg_asv2023-09_img4.jpg',position:'50% 32%'},
      {name:'巴特罗之家有机立面',building:'Casa Batlló',year:'1904–1906',place:'Barcelona, Spain',image:'assets/architecture/mod-batllo.jpg',source:'https://commons.wikimedia.org/wiki/File:Casa_Batllo_Barcelona_(219998303).jpeg',position:'50% 46%'}
    ]
  };

  function nearestMusic(work) {
    return music.map((m,index)=>({m,index,d:Math.abs(m.year-work.year)})).sort((a,b)=>a.d-b.d).slice(0,5).map(x=>x.index);
  }
  const samples = paintings.flatMap(work => nearestMusic(work).map((musicIndex,rank)=>({id:`${work.code}-${music[musicIndex].code}`,workId:work.id,musicId:music[musicIndex].id,rank:rank+1,era:work.era,score:Math.max(61,96-rank*7-Math.round(Math.abs(work.year-music[musicIndex].year)/35))})));

  let ctx=null, active=[];
  function stopAudio(){active.forEach(n=>{try{n.stop()}catch(e){}});active=[];document.querySelectorAll('.play-button.playing').forEach(b=>b.classList.remove('playing'));const dock=document.getElementById('audioDock');if(dock)dock.hidden=true;}
  function playMusic(index,button){
    stopAudio(); const item=music[index]; if(!item)return;
    ctx=ctx||new (window.AudioContext||window.webkitAudioContext)(); if(ctx.state==='suspended')ctx.resume();
    const start=ctx.currentTime+.04, beat=60/item.bpm, master=ctx.createGain(); master.gain.setValueAtTime(.12,start); master.connect(ctx.destination);
    let cursor=0;
    item.pattern.forEach((step,i)=>{
      const duration=item.dur[i%item.dur.length]*beat, freq=220*Math.pow(2,step/12);
      const osc=ctx.createOscillator(), gain=ctx.createGain(); osc.type=item.wave; osc.frequency.value=freq;
      const t=start+cursor; gain.gain.setValueAtTime(.0001,t); gain.gain.exponentialRampToValueAtTime(.16,t+.035); gain.gain.exponentialRampToValueAtTime(.0001,t+Math.max(.09,duration*.92)); osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+duration);active.push(osc);
      if(i%3===0){const bass=ctx.createOscillator(),bg=ctx.createGain();bass.type='sine';bass.frequency.value=freq/2;bg.gain.setValueAtTime(.0001,t);bg.gain.exponentialRampToValueAtTime(.08,t+.04);bg.gain.exponentialRampToValueAtTime(.0001,t+duration*1.8);bass.connect(bg);bg.connect(master);bass.start(t);bass.stop(t+duration*1.85);active.push(bass);}
      cursor+=duration;
    });
    if(button)button.classList.add('playing'); const dock=document.getElementById('audioDock'),title=document.getElementById('audioTitle');if(dock)dock.hidden=false;if(title)title.textContent=`${item.title} · ${item.composer}`;
    setTimeout(()=>{if(active.length){stopAudio();}},Math.ceil(cursor*1000)+400);
  }
  document.addEventListener('click',e=>{if(e.target.closest('#stopAudio'))stopAudio();});
  window.PhiData={paintings,music,categories,partSets,architectureArchive,samples,nearestMusic,playMusic,stopAudio};
})();
