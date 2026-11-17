'use strict';
// Stable IDs keep saved projects compatible as new assets are added.
const ornamentCatalog=[
 ['snowflake','결정 눈꽃','계절·자연'],['snowstar','별 눈꽃','계절·자연'],['flower','다섯 잎 꽃','계절·자연'],['daisy','데이지','계절·자연'],['petal','꽃잎','계절·자연'],['leaf','나뭇잎','계절·자연'],['branch','잎사귀 가지','계절·자연'],['laurel','월계수','계절·자연'],
 ['sparkle','네 갈래 빛','별·심볼'],['star','다섯 갈래 별','별·심볼'],['burst','태양 문양','별·심볼'],['moon','초승달','별·심볼'],['heart','하트','별·심볼'],['diamond','다이아몬드','별·심볼'],['sparkleCluster','반짝임 묶음','별·심볼'],
 ['swoosh','감싸는 곡선','선·문양'],['swirl','소용돌이 곡선','선·문양'],['wave','물결 밑줄','선·문양'],['divider','보석 구분선','선·문양'],['flourish','덩굴 구분선','선·문양'],['arrow','손그림 화살표','선·문양'],['corner','장식 모서리','선·문양'],
 ['ribbon','접힌 리본','라벨·창'],['banner','깃발 라벨','라벨·창'],['ticket','티켓','라벨·창'],['seal','봉인 배지','라벨·창'],['panel','둥근 대화창','라벨·창'],['game','게임 대화창','라벨·창'],['scroll','두루마리','라벨·창'],
 ['doubleframe','이중 테두리','프레임'],['royalframe','클래식 문양 틀','프레임'],['ovalframe','타원 액자','프레임'],['brackets','모서리 프레임','프레임']
].map(([id,name,category])=>({id,name,category}));
function paintOrnament(c,e){
 c.save();c.scale(e.w/200,e.h/200);c.fillStyle=e.fill;c.strokeStyle=e.fill;c.lineWidth=(e.sw||2)*200/Math.max(40,Math.min(e.w,e.h));c.lineCap='round';c.lineJoin='round';
 const path=(d,fill=false)=>{let p=new Path2D(d);fill?c.fill(p):c.stroke(p)};
 const line=(x,y,a,b)=>{c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()};
 const circle=(x,y,r,fill=false)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);fill?c.fill():c.stroke()};
 const star=(x,y,r,n=4,inner=.25)=>{c.beginPath();for(let i=0;i<n*2;i++){let a=i*Math.PI/n-Math.PI/2,rr=i%2?r*inner:r;i?c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):c.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath();c.fill()};
 const leaf=(x,y,a,s=1)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);path('M0 0 Q-25 -30 0 -55 Q25 -30 0 0',true);c.restore()};
 switch(e.motif){
 case 'snowflake':case 'snowstar':for(let i=0;i<6;i++){c.save();c.translate(100,100);c.rotate(i*Math.PI/3);line(0,0,0,-85);for(let y of [-35,-60]){line(0,y,-16,y-15);line(0,y,16,y-15)}if(e.motif==='snowstar'){line(0,-30,26,-15);line(26,-15,26,15)}c.restore()}break;
 case 'flower':case 'daisy':{let n=e.motif==='flower'?5:10;for(let i=0;i<n;i++){c.save();c.translate(100,100);c.rotate(i*2*Math.PI/n);c.beginPath();c.ellipse(0,-42,n===5?30:15,42,0,0,Math.PI*2);c.fill();c.restore()}c.fillStyle=e.stroke;circle(100,100,19,true);break}
 case 'petal':path('M30 170 Q-15 20 160 20 Q195 135 30 170',true);break;
 case 'leaf':leaf(100,185,0,3);c.strokeStyle=e.stroke;path('M100 170 Q120 100 100 40');break;
 case 'branch':path('M35 185 Q115 100 145 15');for(let i=0;i<5;i++){leaf(50+i*19,160-i*28,-.8,.65);leaf(53+i*19,157-i*28,.95,.65)}break;
 case 'laurel':for(let side of [-1,1]){c.save();c.translate(100,180);c.scale(side,1);path('M0 0 Q-100 -65 -35 -150');for(let i=0;i<5;i++){leaf(-25-25*Math.sin(i*.6),-15-i*26,-.8,.6);leaf(-25-25*Math.sin(i*.6),-15-i*26,.8,.55)}c.restore()}break;
 case 'sparkle':star(100,100,88);break;
 case 'star':star(100,105,88,5,.46);break;
 case 'burst':star(100,100,88,16,.75);break;
 case 'diamond':star(100,100,85,4,.65);break;
 case 'sparkleCluster':star(85,100,65);star(153,45,25);star(150,155,20);circle(35,40,5,true);break;
 case 'moon':path('M140 15 A88 88 0 1 0 180 145 A82 82 0 0 1 140 15',true);break;
 case 'heart':path('M100 180 C-45 85 30 -5 100 55 C170 -5 245 85 100 180',true);break;
 case 'swoosh':path('M175 12 C-30 75 -20 130 170 188');break;
 case 'swirl':path('M15 160 C180 195 220 30 100 25 C20 20 25 110 90 110 C130 110 140 65 110 65');break;
 case 'wave':path('M5 100 Q30 60 55 100 T105 100 T155 100 T195 100');break;
 case 'divider':line(5,100,78,100);line(122,100,195,100);star(100,100,18,4,.6);circle(65,100,4,true);circle(135,100,4,true);break;
 case 'flourish':path('M8 100 Q50 100 65 65 C85 30 105 90 70 100 C35 110 45 155 70 135 M192 100 Q150 100 135 65 C115 30 95 90 130 100 C165 110 155 155 130 135');star(100,100,12);break;
 case 'arrow':path('M10 150 Q60 30 180 65 M145 30 L185 65 L152 100');break;
 case 'corner':path('M20 180 L20 20 L180 20 M35 150 L35 35 L150 35 M20 60 C100 80 80 100 60 20');circle(50,50,12);break;
 case 'ribbon':c.fillStyle=e.stroke;path('M5 55 L40 55 L40 145 L5 145 L20 100 Z M160 55 L195 55 L180 100 L195 145 L160 145 Z',true);c.fillStyle=e.fill;path('M25 40 H175 V130 H25 Z',true);break;
 case 'banner':path('M10 40 H190 L165 100 L190 160 H10 L35 100 Z',true);break;
 case 'ticket':path('M15 40 H185 V75 C160 75 160 125 185 125 V160 H15 V125 C40 125 40 75 15 75 Z',true);c.strokeStyle=e.stroke;c.setLineDash([3,5]);line(55,50,55,150);line(145,50,145,150);break;
 case 'seal':star(100,100,90,20,.88);c.strokeStyle=e.stroke;circle(100,100,67);circle(100,100,60);break;
 case 'panel':case 'game':case 'scroll':{
 c.beginPath();c.roundRect(8,30,184,140,e.motif==='panel'?22:3);c.fill();c.strokeStyle=e.stroke;c.stroke();
 if(e.motif==='game'){c.strokeRect(17,39,166,122);c.fillStyle=e.stroke;path('M170 143 H183 L176 151 Z',true);line(25,65,80,65)}
 if(e.motif==='scroll'){c.fillStyle=e.stroke;c.fillRect(3,22,194,12);c.fillRect(3,166,194,12);circle(8,28,8,true);circle(192,172,8,true)}break;}
 case 'doubleframe':c.strokeRect(8,8,184,184);c.strokeRect(16,16,168,168);break;
 case 'royalframe':c.strokeRect(12,12,176,176);c.strokeRect(20,20,160,160);for(let [x,y] of [[22,22],[178,22],[22,178],[178,178]]){circle(x,y,9);star(x,y,14,4,.32)}break;
 case 'ovalframe':c.beginPath();c.ellipse(100,100,88,92,0,0,Math.PI*2);c.stroke();c.beginPath();c.ellipse(100,100,80,84,0,0,Math.PI*2);c.stroke();star(100,10,10);star(100,190,10);break;
 case 'brackets':for(let [x,y,a] of [[12,12,0],[188,12,Math.PI/2],[188,188,Math.PI],[12,188,-Math.PI/2]]){c.save();c.translate(x,y);c.rotate(a);path('M0 45 V0 H45');c.restore()}break;
 }c.restore();
}
const titlePresets=[['winter','겨울의 속삭임','눈꽃과 얇은 곡선'],['romance','꽃으로 쓴 편지','꽃잎과 로맨스 제목'],['fantasy','별의 기록','금빛 문양과 별'],['comic','오늘의 주인공','굵은 제목과 반짝임'],['ribbon','특별한 이야기','리본 위의 한 줄 제목'],['dialogue','캐릭터 대화창','게임 창과 이름표']];
function ornamentElement(id,values={}){const a=ornamentCatalog.find(a=>a.id===id);return el('ornament',{motif:id,name:a.name,w:160,h:160,fill:'#8ba9ce',stroke:'#33475d',sw:2,...values})}
function titleElements(id){
 const t=(text,values={})=>el('text',{name:'제목 · '+text,text,w:540,h:150,size:58,font:'nanummyeongjo',lineHeight:1.2,color:'#3a577e',...values});
 const o=(id,x,y,w,h,fill,extra={})=>ornamentElement(id,{x,y,w,h,fill,...extra});
 let a=[];
 if(id==='winter')a=[o('swoosh',5,50,100,190,'#81aed4'),o('swoosh',495,25,100,190,'#81aed4',{rotation:180}),o('snowflake',470,0,75,75,'#81aed4'),o('snowflake',55,200,42,42,'#81aed4'),o('sparkleCluster',420,195,90,65,'#81aed4'),t('눈꽃이 머무는\n우리의 이야기',{x:55,y:60,w:490,h:160,letterEffect:'shadow',fxColor:'#adc9e4',fxPower:5})];
 if(id==='romance')a=[o('branch',0,45,110,190,'#a1b89b'),o('flower',475,25,90,90,'#d99bb1',{stroke:'#f8e4a7'}),o('petal',440,195,40,45,'#d99bb1'),o('flourish',135,205,330,40,'#c58ba2'),t('너에게 쓰는\n봄의 편지',{x:55,y:55,w:490,color:'#915470'})];
 if(id==='fantasy')a=[o('royalframe',10,10,580,260,'#b49358'),o('divider',170,215,260,35,'#b49358'),o('sparkle',50,85,45,75,'#b49358'),o('sparkle',505,85,45,75,'#b49358'),t('별의 기록',{x:100,y:100,w:400,color:'#8c6931'})];
 if(id==='comic')a=[o('sparkleCluster',5,45,100,160,'#e4b442'),o('star',500,35,85,85,'#e4b442'),t('오늘의\n주인공!',{x:90,y:35,w:420,size:74,font:'blackhansans',color:'#ef906b',outline:3,outlineColor:'#fff1d8',letterEffect:'shadow',fxColor:'#3e4a6b',fxPower:8})];
 if(id==='ribbon')a=[o('ribbon',10,20,580,230,'#9cbcad',{stroke:'#4b7e6a'}),t('특별한 이야기',{x:80,y:90,w:440,size:45,color:'#ffffff'})];
 if(id==='dialogue')a=[o('game',10,5,580,270,'#23384d',{stroke:'#9cbfd7'}),el('rect',{x:45,y:37,w:160,h:44,fill:'#9cbfd7',sw:0}),t('캐릭터 이름',{x:48,y:44,w:150,h:35,size:21,font:'nanumgothic',color:'#23384d'}),t('여기에 대사를 적어주세요.\n당신의 이야기가 시작됩니다.',{x:55,y:115,w:470,h:95,size:28,font:'nanumgothic',align:'left',color:'#eef6fc'})];
 return a;
}
function installOrnaments(){
 const dialog=document.createElement('dialog');dialog.id='ornament-dialog';dialog.innerHTML='<div class="ornament-head"><div><small>DECORATION LIBRARY</small><h2>이야기를 꾸미는 소재함</h2></div><button id="close-ornaments" aria-label="소재함 닫기">✕</button></div><p>장식 하나부터 제목 한 세트까지. 추가한 뒤 색·크기·회전을 자유롭게 바꿔보세요.</p><div id="ornament-tabs" class="ornament-tabs"></div><div id="ornament-grid" class="ornament-grid"></div><p class="hint">제목 세트는 글자와 장식이 각각의 레이어로 추가됩니다. 기존 작업 위에 추가하며, 실행 취소 한 번으로 되돌릴 수 있어요.</p>';
 document.body.append(dialog);let category='전체';
 const categories=['전체',...new Set(ornamentCatalog.map(a=>a.category)),'제목 세트'];
 function render(){
 $('ornament-tabs').innerHTML=categories.map(a=>`<button class="${a===category?'active':''}" aria-pressed="${a===category}" data-cat="${a}">${a}</button>`).join('');
 $('ornament-tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{category=b.dataset.cat;render()});
 const grid=$('ornament-grid');grid.innerHTML='';
 const entries=category==='제목 세트'?titlePresets.map(([id,name,desc])=>({id,name,desc,preset:true})):ornamentCatalog.filter(a=>category==='전체'||a.category===category);
 for(const item of entries){let b=document.createElement('button');b.className='ornament-tile';b.innerHTML=`<canvas width="300" height="150" aria-hidden="true"></canvas><b>${item.name}</b><small>${item.desc||item.category}</small>`;grid.append(b);let c=b.querySelector('canvas').getContext('2d');c.fillStyle='#f2f5f7';c.fillRect(0,0,300,150);
 if(item.preset){c.scale(.45,.45);c.translate(30,20);titleElements(item.id).forEach(e=>drawElement(c,e))}else{c.translate(90,15);paintOrnament(c,{motif:item.id,w:120,h:120,fill:'#668ca5',stroke:'#d5e2ea',sw:2})}
 b.onclick=()=>{remember();const scale=Math.min(1,(doc.w-40)/600),y=clamp($('viewport').scrollTop/zoom+50,0,doc.h-280*scale);let elements;
 if(item.preset){elements=titleElements(item.id);for(const e of elements){e.x=(doc.w-600*scale)/2+e.x*scale;e.y=y+e.y*scale;e.w*=scale;e.h*=scale;e.size*=scale;} }else{const flat=['divider','flourish','wave','ribbon','banner','ticket','panel','game','scroll'].includes(item.id);elements=[ornamentElement(item.id,{x:doc.w*.25,y,w:flat?doc.w*.5:160,h:flat?100:160})]}
 doc.elements.push(...elements);selected=elements.at(-1).id;dialog.close();refresh();readyProjectFonts(doc).then(draw).catch(()=>toast('글꼴을 불러오지 못했어요.'));toast(item.preset?'제목 세트를 추가했어요. 각 레이어를 선택해 수정하세요.':'장식을 추가했어요. 오른쪽에서 색과 크기를 바꿔보세요.');};
 }
 }
 $('open-ornaments').onclick=()=>{render();dialog.showModal();Promise.all(studioFonts.map(([font])=>ensureFace(font))).then(()=>{if(dialog.open)render()}).catch(()=>{})};$('close-ornaments').onclick=()=>dialog.close();
}
