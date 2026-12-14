'use strict';
(()=>{
  // Draw original placeholder art locally so exported projects are self-contained.
  const scenes=new Map();
  function picture(kind){
    if(scenes.has(kind))return scenes.get(kind);
    const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
    canvas.width=600;canvas.height=kind===0||kind===1?900:540;
    const h=canvas.height;
    const [sky,light,far,near,ink]=[
      ['#182345','#fcad9c','#695577','#3c365c','#161e3e'],
      ['#91c5e5','#fff6e5','#90b8c7','#557b94','#214363'],
      ['#e99079','#ffe5b2','#cd7164','#953e51','#482843'],
      ['#558ea9','#fce4bc','#78989f','#3a676e','#173d50']
    ][kind];
    const gradient=c.createLinearGradient(0,0,0,h*.75);
    gradient.addColorStop(0,sky);gradient.addColorStop(1,light);c.fillStyle=gradient;c.fillRect(0,0,600,h);
    function oval(x,y,w,r,color){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,r,0,0,2*Math.PI);c.fill();
    }
    function polygon(color,...pts){
      c.fillStyle=color;c.beginPath();for(const p of pts)c.lineTo(...p);c.closePath();c.fill();
    }
    const x=kind===2?165:433;
    oval(x,h*.32,73,73,'#fff2cb');
    if(kind===0)oval(x-20,h*.32-15,66,66,'#755d81');
    for(let j=0;j<3;j++){
      const y=h*(.45+j*.105),points=[[0,h]];
      for(let u=0;u<=600;u+=20)points.push([u,y+44*Math.sin(.011*u+kind+j*3)+18*Math.cos(.027*u+j)]);
      polygon([far,near,ink][j],...points,[600,h]);
    }
    c.fillStyle=near;c.fillRect(0,h*.74,600,h*.26);
    for(let i=0;i<50;i++){
      c.fillStyle=i%3?'#ffffff42':'#ffe3b774';c.fillRect((i*91)%598,h*.75+i*4%Math.floor(h*.24),20+i%8*7,2);
    }
    for(let i=0;i<22;i++){
      const a=(i%2)?(i*47)%147:600-(i*61)%125,b=h*.76,t=55+i*37%134;
      polygon(ink,[a-32,b],[a,b-t],[a+32,b]);
    }
    if(kind!==2){
      const y=h*.62;
      polygon(ink,[302,y+25],[472,y+100],[453,y+115],[314,y+76]);
      oval(280,y,98,87,'#fffdf6');oval(350,y+26,30,34,'#c5d7e4');
      for(const a of [240,283])oval(a,y-9,8,8,'#29273a');
      for(const a of [222,301])oval(a,y+12,13,7,'#ffd5d5');
      polygon('#312b42',[254,y+5],[269,y+5],[262,y+14]);
      c.lineCap='round';c.strokeStyle=kind===1?'#bf4958':'#f4ab78';c.lineWidth=21;
      c.beginPath();c.moveTo(192,y+34);c.quadraticCurveTo(260,y+70,356,y+32);c.lineTo(387,y+81);c.stroke();
    }
    for(let i=0;i<89;i++)oval((i*137)%600,(i*83)%h,1+i%4,1+i%4,'#ffffffaa');
    const src=canvas.toDataURL();scenes.set(kind,src);return src;
  }
  function build(key,title,w,h){
    const elements=[];
    function put(type,name,x,y,w,h,attrs={}){
      const e=el(type,{x,y,w,h,name,...attrs});elements.push(e);return e;
    }
    const photo=(name,k,...pos)=>put('image',name,...pos,{src:picture(k),fit:'cover',cropZoom:1,cropX:.5,cropY:.5});
    const block=(x,y,w,h,fill)=>put('rect','컬러 패널',x,y,w,h,{sw:0,fill});
    const text=(name,t,x,y,w,size,color,font='nanumgothic',align='center')=>
      put('text',name,x,y,w,Math.ceil(size*1.45+10),{text:t,size,color,font,align,lineHeight:1.25});
    const bubble=(t,x,y,w,h,parent,tail)=>put('bubble','대사',x,y,w,h,{text:t,font:'nanumgothic',size:32,tail,parent:parent.id,sw:3,stroke:'#24374a'});
    let bg='#fffaf2';
    if(key==='night'){
      photo('표지 그림',0,0,0,w,h);
      put('gradient','제목 배경',0,0,w,540,{fill:'#111934',vertical:true,opacity:.83,locked:true});
      text('회차','S T O R Y    /    0 1',40,113,1000,32,'#ffd4a9');
      text('제목','달빛이 머무는 밤',30,205,1020,111,'#fff8e9','nanummyeongjo');
      text('부제','작은 날개가 데려온 이야기',60,390,960,40,'#ffffff');
      block(440,490,200,4,'#fff5dc');
    }else if(key==='day'){
      photo('썸네일 그림',1,46,44,988,1120);
      text('분류','W I N T E R    N O T E S',48,1220,984,32,'#b74952');
      text('제목','눈이 내리면',24,1300,1032,126,'#274658','blackhansans');
      text('부제','첫눈을 기다리는 작은 친구',52,1490,976,41,'#496479');
    }else if(key==='profile'){
      bg='#182c3a';photo('프로필 그림',3,32,32,630,836);
      text('분류','C H A R A C T E R   /   0 1',713,121,455,23,'#95dccf','nanumgothic','left');
      text('이름','하 루',705,196,460,98,'#fff7db','nanummyeongjo','left');
      block(719,370,400,3,'#8bc6bf');
      ['작은 숲의 기록자','좋아하는 것  ·  첫눈','사는 곳  ·  북쪽 언덕'].forEach((t,i)=>text('소개 '+(i+1),t,715,437+80*i,461,32,'#ffffff','nanumgothic','left'));
      text('한마디','“오늘도 같이 걸을래?”',695,719,475,46,'#f8ca9e','nanumpenscript');
    }else{
      const count=+$('panel-count').value,gap=clamp(Math.round(+$('panel-gap').value),0,600);
      bg=$('panel-bg').value;h=100+count*720+(count-1)*gap;title=count+'컷 웹툰';
      for(let i=0;i<count;i++){
        const y=50+i*(720+gap);
        const shot=photo((i+1)+'번 컷',i%2?3:2,34,y,732,720);
        if($('panel-speech').checked)bubble(i===0?'어디쯤 왔어?':i===1?'여기야!':'대사를 적어 주세요',i%2?70:346,y+44,380,142,shot,i%2?70:32);
      }
    }
    return {version:1,title,w,h,bg,mode:key==='comic'?'comic':'card',elements,fonts:[]};
  }
  const list=[['night','감성 표지',1080,1620],['day','세로 썸네일',1080,1620],['profile','캐릭터 소개',1200,900],['comic','웹툰',800,2000]];
  async function ready(d){
    validate(d);await readyProjectFonts(d);
    await Promise.all(d.elements.filter(e=>e.type==='image').map(e=>loadImage(e.src)));
  }
  async function install(info){
    const d=build(...info);
    await ready(d);
    if(doc.elements.length&&!confirm('현재 디자인을 기본 템플릿으로 바꿀까요? 실행 취소로 돌아갈 수 있어요. 중요한 작업은 프로젝트로 먼저 저장해 주세요.'))return;
    remember();doc=d;if(d.mode==='comic')$('gap').value=clamp(Math.round(+$('panel-gap').value),0,600);selected=d.elements.find(e=>e.type==='image').id;
    selectionIds.clear();multiMode=false;$('multi-select').setAttribute('aria-pressed','false');$('multi-select').classList.remove('active');
    $('gallery').close();refresh();fit();$('viewport').scrollTo(0,0);
    document.dispatchEvent(new Event('starter-applied'));
    toast('그림을 선택했어요. 이미지 교체로 내 사진을 넣어 보세요.');
  }
  $('gallery-close').onclick=()=>$('gallery').close();
  for(let i=1;i<=20;i++)$('panel-count').add(new Option(i+'컷',i,false,i===2));
  function setup(){
    const d=build(...list[3]);
    $('make-comic').textContent=d.title+' 시작하기 · 800 × '+d.h;
    if($('examples').children.length)renderTile($('examples').lastElementChild,list[3]);
  }
  for(const color of ['#ffffff','#fffaf2','#fce7ed','#e6f2ff','#222838','#000000']){
    const b=document.createElement('button');b.style.background=color;b.setAttribute('aria-label','웹툰 배경 '+color);
    b.onclick=()=>{$('panel-bg').value=color;setup()};$('paper-colors').append(b);
  }
  $('panel-count').onchange=$('panel-speech').onchange=$('panel-bg').onchange=$('panel-gap').oninput=setup;
  $('panel-gap').onchange=()=>{$('panel-gap').value=clamp(Math.round(+$('panel-gap').value),0,600);setup()};
  $('make-comic').onclick=()=>install(list[3]).catch(()=>{$('gallery-info').textContent='웹툰을 열지 못했어요. 글꼴을 확인해 주세요.'});
  $('starters').onclick=()=>{
    $('gallery').showModal();
    setup();if($('examples').children.length)return;
    for(const info of list){
      const tile=document.createElement('div');
      $('examples').append(tile);renderTile(tile,info);
    }
  };
  function renderTile(tile,info){
      const d=build(...info);
      tile.innerHTML='<button class="starter-pick"><canvas></canvas><b>'+d.title+'</b><small>'+d.w+' × '+d.h+'</small></button><button class="starter-file">프로젝트 파일 받기 ↓</button>';
      tile.lastElementChild.onclick=()=>download(new Blob([JSON.stringify(d)],{type:'application/json'}),d.title+'.cutcard.json');
      tile.firstElementChild.onclick=()=>install(info).catch(()=>{$('gallery-info').textContent='글꼴이나 그림을 읽지 못했어요. 다시 시도해 주세요.'});
      const c=tile.querySelector('canvas'),ctx=c.getContext('2d'),s=Math.min(338/d.w,404/Math.min(d.h,1960));
      c.width=Math.round(d.w*s);c.height=Math.round(Math.min(d.h,1960)*s);ctx.scale(s,s);
      ready(d).then(()=>{ctx.fillStyle=d.bg;ctx.fillRect(0,0,d.w,d.h);d.elements.forEach(e=>drawElement(ctx,e))})
        .catch(()=>{$('gallery-info').textContent='일부 미리보기를 불러오지 못했어요.'});
  }
})();
