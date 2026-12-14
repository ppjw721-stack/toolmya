'use strict';
(()=>{
 const mq=matchMedia('(max-width: 1000px), (pointer:coarse) and (max-width:1366px)');
 const body=document.body, vp=$('viewport'), main=document.querySelector('main');
 const shell=document.createElement('div');shell.id='mobile-ui';
 shell.innerHTML=`
 <div id="mobile-top"><a aria-label="툴먀 홈" id="m-home"></a><button data-run="undo" aria-label="실행 취소">↶</button><button data-run="redo" aria-label="다시 실행">↷</button><button id="focus-mode" aria-label="편집 화면 확대">⛶</button><button data-run="save">저장</button><button class="primary" data-run="export">내보내기</button><button data-pane="file" aria-label="프로젝트 메뉴">•••</button></div>
 <div id="toolsheet" hidden><div id="handle"><b></b><button id="fold" aria-label="패널 높이 변경">↕</button><button id="done">완료</button></div>
 <div id="tray"><div id="file-pane"><label>프로젝트 이름</label><div id="project-links"><button data-run="open">프로젝트 열기</button><button data-run="save">프로젝트 저장</button><button data-run="export">이미지 내보내기</button><button data-pane="add">캔버스 설정</button></div></div>
 <div id="add-pane"></div><div id="edit-pane"><div id="quick"><button data-run="replace">이미지 교체</button><button id="edit-word">내용 수정</button><button data-run="duplicate">복제</button><button data-run="delete">삭제</button></div></div>
 <div id="layers-pane"></div></div></div>
 <nav id="dock" aria-label="편집 도구">
 <button data-run="starters"><i>▥</i>템플릿</button><button data-run="upload"><i>▧</i>이미지</button><button data-add-m="text"><i>T</i>글자</button><button data-add-m="bubble"><i>◯</i>말풍선</button><button data-pane="add"><i>＋</i>추가</button><button data-pane="edit"><i>☷</i>속성</button><button data-pane="layers"><i>▤</i>레이어</button></nav>`;
 body.append(shell);
 const home=document.querySelector('.brand');$('m-home').href=home.href;$('m-home').append(home.querySelector('svg').cloneNode(true));
 const welcome=document.createElement('div');welcome.id='welcome';
 welcome.innerHTML='<b>첫 장을 어떻게 시작할까요?</b><button class="primary" data-run="starters">✦ 기본 템플릿</button><button data-run="upload">＋ 이미지 불러오기</button><small>두 손가락으로 확대하거나 화면을 옮겨요.</small>';main.append(welcome);
 const head=document.createElement('div');head.id='m-info';head.innerHTML='<button id="pan-mode" aria-pressed="false">✥ 이동</button><span id="m-size"></span>';document.querySelector('.workbar').prepend(head);
 const anchors=[];
 function move(node,parent){
   const pin=document.createComment('studio');node.before(pin);anchors.push([node,pin]);parent.append(node);
 }
 let pane='',mobile=false,pan=false,customHeight=0;
 const normalFit=fit,normalLayers=layers;
 function indicators(){
   if(!mobile)return;
   $('welcome').hidden=doc.elements.length>0||!!pane;
   $('m-size').textContent=doc.w+' × '+doc.h;
   for(const b of shell.querySelectorAll('[data-run]'))b.disabled=!$(b.dataset.run)||$(b.dataset.run).disabled;
   $('quick').hidden=!current();
   $('quick').firstElementChild.hidden=!$('replace');
   $('edit-word').hidden=!document.querySelector('[data-key="text"]');
   $('handle').querySelector('b').textContent=({file:'프로젝트',add:'도구와 캔버스 설정',edit:current()?.name||'속성',layers:'레이어 · '+doc.elements.length})[pane]||'';
 }
 layers=function(){normalLayers();indicators()};
 function show(key=''){
   pane=key;body.dataset.sheet=key;$('toolsheet').hidden=!key;
   for(const e of $('tray').children)e.hidden=e.id!==key+'-pane';
   for(const b of shell.querySelectorAll('[data-pane]'))b.classList.toggle('active',b.dataset.pane===key);
   $('tray').scrollTop=0;indicators();requestAnimationFrame(revealSelection);
 }
 // Leave room to scroll the last panel above the editor, even with the keyboard open.
 const sheet=$('toolsheet');
 function revealSelection(){
   if(!mobile||!pane){vp.style.paddingBottom='';return}
   const r=vp.getBoundingClientRect(),top=sheet.getBoundingClientRect().top;
   vp.style.paddingBottom=Math.max(14,r.bottom-top+14)+'px';
   const e=current();
   if(pane!=='edit'||!e||e.h*zoom>top-r.top-20)return;
   const y=cv.getBoundingClientRect().top+e.y*zoom;
   if(y<r.top)vp.scrollTop+=y-r.top-10;
   else if(y+e.h*zoom>top)vp.scrollTop+=y+e.h*zoom-top+10;
 }
 new ResizeObserver(revealSelection).observe(sheet);
 function setHeight(value){
   customHeight=clamp(value,105,Math.max(108,innerHeight*.7));
   $('toolsheet').style.height=customHeight+'px';
 }
 $('fold').onclick=()=>setHeight($('toolsheet').offsetHeight>innerHeight*.48?innerHeight*.33:innerHeight*.65);
 $('done').onclick=()=>show();
 let grip=null;
 $('handle').onpointerdown=e=>{if(!e.target.closest('button')){grip=e.clientY+$('toolsheet').offsetHeight;$('handle').setPointerCapture(e.pointerId)}};
 $('handle').onpointermove=e=>{if(grip!==null)setHeight(grip-e.clientY)};
 $('handle').onpointerup=$('handle').onpointercancel=()=>grip=null;
 $('focus-mode').onclick=()=>{show();body.classList.toggle('studio-focus')};
 $('pan-mode').onclick=()=>{pan=!pan;$('pan-mode').setAttribute('aria-pressed',pan);$('pan-mode').classList.toggle('active',pan)};
 function editText(){
   show('edit');const area=document.querySelector('#properties textarea');
   if(area&&!area.disabled){area.focus({preventScroll:true});area.select();area.scrollIntoView({block:'nearest'})}
 }
 $('edit-word').onclick=editText;
 function route(ev){
   const b=ev.target.closest('button');if(!b)return;
   if(b.dataset.pane){show(pane===b.dataset.pane?'':b.dataset.pane);return}
   if(b.dataset.addM){show();add(b.dataset.addM);editText();return}
   const id=b.dataset.run;
   if(id){
     if(['undo','redo','starters','upload','open','export'].includes(id))show();
     $(id)?.click();if(id==='delete')show();
   }
 }
 shell.addEventListener('click',route);welcome.addEventListener('click',route);
 $('add-pane').onclick=e=>{if(e.target.closest('[data-add]'))show('edit');else if(e.target.closest('#upload,#open-ornaments,#starters,#comic,#card,#thumbnail-size,#blank,#arrange'))show()};
 $('layers-pane').onclick=e=>{if(e.target.closest('.name')&&!multiMode)show('edit')};
 document.addEventListener('starter-applied',()=>{if(mobile){show('edit');fit()}});
 const originalImport=importImages;
 importImages=async files=>{const old=selected;await originalImport(files);if(mobile&&selected!==old&&current()){show();fit();vp.scrollTop=Math.max(0,current().y*zoom-25)}};
 function limitZoom(z){return clamp(z,Math.min(.05,(vp.clientWidth-24)/doc.w),Math.min(3,15000/doc.h,15000/doc.w,Math.sqrt(15000000/(doc.w*doc.h))))}
 fit=function(){
   if(!mobile)return normalFit();
   zoom=limitZoom(Math.min(1,(vp.clientWidth-28)/doc.w,doc.mode==='card'?(vp.clientHeight-28)/doc.h:Infinity));
   draw();vp.scrollLeft=0;indicators();
 };
 const oldPlus=$('plus').onclick,oldMinus=$('minus').onclick;
 function place(z,anchor,x,y){
   zoom=limitZoom(z);draw();
   const rect=cv.getBoundingClientRect();vp.scrollBy(rect.left+anchor.x*zoom-x,rect.top+anchor.y*zoom-y);
 }
 for(const [id,factor,old] of [['plus',1.2,oldPlus],['minus',1/1.2,oldMinus]])$(id).onclick=()=>{
   if(!mobile)return old();
   const r=vp.getBoundingClientRect(),clientX=r.left+r.width/2,clientY=r.top+r.height/2;
   place(zoom*factor,point({clientX,clientY}),clientX,clientY);
 };
 $('fit').onclick=()=>fit();
 function viewportSize(){
   const v=window.visualViewport;
   body.style.setProperty('--vh',(v?.height||innerHeight)+'px');
   body.style.setProperty('--offset',(v?.offsetTop||0)+'px');
   if(mobile&&pane&&document.activeElement.matches('input,textarea'))document.activeElement.scrollIntoView({block:'nearest'});
 }
 function switchMode(){
   mobile=mq.matches;body.classList.toggle('compact',mobile);body.classList.remove('studio-focus');
   if(mobile){
     move($('title'),$('file-pane').querySelector('label'));move(document.querySelector('.guide-link'),$('project-links'));
     move(document.querySelector('.left'),$('add-pane'));move($('properties'),$('edit-pane'));
     const right=document.querySelector('.right');move(right,$('layers-pane'));
     for(const node of [bar,groupBar])move(node,$('layers-pane'));
     viewportSize();
   }else{
     for(const [el,pin] of anchors.splice(0))pin.replaceWith(el);
   }
   show();refresh();fit();
 }
 // Recovery can be inserted asynchronously next to the selection toolbar.
 const recovery=()=>{const b=document.querySelector('.recovery-banner');if(b&&b.parentElement!==main)main.prepend(b)};
 new MutationObserver(recovery).observe($('layers-pane'),{childList:true});
 mq.addEventListener('change',switchMode);window.visualViewport?.addEventListener('resize',viewportSize);
 window.visualViewport?.addEventListener('scroll',viewportSize);
 let lastWidth=innerWidth;
 window.addEventListener('resize',()=>{if(mobile){viewportSize();if(lastWidth!==innerWidth){if(customHeight)setHeight(customHeight);fit()}}lastWidth=innerWidth});
 switchMode();recovery();
 // Use one pointer for editing; two pointers always navigate, without committing a stray move.
 const fingers=new Map();
 let gesture=null,lastTap=null,longTimer;
 const midpoint=()=>{
   const [a,b]=[...fingers.values()];return {clientX:(a.x+b.x)/2,clientY:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
 };
 function rollback(g){if(g?.moved&&g.items){for(const [e,x,y,w,h] of g.items)Object.assign(e,{x,y,w,h});draw()}}
 function active(e){return mobile&&e.button===0}
 vp.addEventListener('pointerdown',ev=>{
   if(!active(ev))return;
   ev.stopPropagation();ev.preventDefault();document.activeElement.blur();
   const x=ev.clientX,y=ev.clientY;vp.setPointerCapture(ev.pointerId);fingers.set(ev.pointerId,{x,y});
   clearTimeout(longTimer);
   if(fingers.size>1){
     rollback(gesture);const mid=midpoint();gesture={kind:'pinch',mid,zoom,anchor:point(mid)};lastTap=null;return;
   }
   const p=point(ev),e=current(),q=e&&localPoint(p,e);
   const resize=!pan&&picked().length===1&&e&&!e.hidden&&!e.locked&&Math.abs(q.x-e.w)*zoom<21&&Math.abs(q.y-e.h)*zoom<21;
   const hit=pan?null:resize?e:[...doc.elements].reverse().find(a=>{
     if(a.hidden||a.locked)return false;
     const pos=localPoint(p,a);return pos.x>=0&&pos.x<=a.w&&pos.y>=0&&pos.y<=a.h;
   });
   const g=gesture={x,y,hit,p,kind:!hit?'scroll':resize?'resize':'move',left:vp.scrollLeft,top:vp.scrollTop};
   if(!hit)return;
   if(!selectionIds.has(hit.id)&&!multiMode)choose(hit);
   if(!multiMode){
     g.items=moveSet(picked()).map(a=>[a,a.x,a.y,a.w,a.h]);
     longTimer=setTimeout(()=>{if(gesture===g&&!g.moved){g.held=true;show('edit')}},530);
   }
 },true);
 vp.addEventListener('pointermove',ev=>{
   if(!mobile||!fingers.has(ev.pointerId))return;
   ev.stopPropagation();fingers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
   const g=gesture;if(!g||g.held)return;
   if(g.kind==='pinch'){
     if(fingers.size>=2){const m=midpoint();place(g.zoom*m.d/g.mid.d,g.anchor,m.clientX,m.clientY)}
     return;
   }
   const dx=ev.clientX-g.x,dy=ev.clientY-g.y;
   if(!g.moved&&Math.hypot(dx,dy)<6)return;
   clearTimeout(longTimer);g.moved=true;
   if(g.kind==='scroll'||!g.items){vp.scrollTo(g.left-dx,g.top-dy);return}
   g.before??=snapshot();
   if(g.kind==='resize'){
     const item=g.items.find(a=>a[0]===g.hit);if(!item)return;
     const q=localPoint(point(ev),g.hit),a=-g.hit.rotation*Math.PI/180;
     g.hit.w=Math.max(20,item[3]+(dx*Math.cos(a)-dy*Math.sin(a))/zoom);
     g.hit.h=Math.max(10,item[4]+(dx*Math.sin(a)+dy*Math.cos(a))/zoom);
   }else{
     let mx=dx/zoom,my=dy/zoom;
     const origin=g.items.find(a=>a[0]===g.hit);
     if(origin){
       const sx=(doc.w-origin[3])/2-origin[1],sy=(doc.h-origin[4])/2-origin[2];
       if(Math.abs(mx-sx)*zoom<4)mx=sx;
       if(Math.abs(my-sy)*zoom<4)my=sy;
     }
     for(const [e,x,y] of g.items){e.x=Math.round(x+mx);e.y=Math.round(y+my)}
   }
   draw();
 },true);
 function end(ev){
   if(!mobile||!fingers.delete(ev.pointerId))return;
   ev.stopPropagation();clearTimeout(longTimer);
   const g=gesture;if(fingers.size||!g)return;gesture=null;
   if(ev.type==='pointercancel'){rollback(g);return}
   if(g.kind==='pinch'||g.held)return;
   if(g.moved){
     if(g.before){history.push(g.before);if(history.length>35)history.shift();future=[];dirty=true;scheduleRecovery();refresh()}
     return;
   }
   if(pan)return;
   if(!g.hit){selected=null;show();refresh();return}
   if(multiMode){choose(g.hit,true);return}
   const twice=lastTap?.id===g.hit.id&&performance.now()-lastTap.time<380;
   lastTap={time:performance.now(),id:g.hit.id};
   if(twice&&['bubble','text'].includes(g.hit.type))editText();
   else if(twice&&g.hit.type==='image')$('replace')?.click();
   else if(!body.classList.contains('studio-focus'))show('edit');
 }
 vp.addEventListener('pointerup',end,true);vp.addEventListener('pointercancel',end,true);
})();
