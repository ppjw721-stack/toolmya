import {analyze,average,plan,apply,Zip} from './engine.mjs';
const $=id=>document.getElementById(id), make=tag=>document.createElement(tag);
const rows=[],options=['sat','light','tone','mix'], zero=()=>({sat:0,light:0,temp:0});
let reference=null,busy=false,viewing=null,timer,frame;
const pause=()=>new Promise(resolve=>setTimeout(resolve,0));
function message(text,hold=false){
  clearTimeout(timer);$('status').textContent=text;$('status').hidden=false;
  if(!hold)timer=setTimeout(()=>$('status').hidden=true,4500);
}
function lock(on){
  busy=on;
  for(const id of ['grid','clear','demo','add','avg','ref',...options])$(id).inert=on;
  $('zip').disabled=on||!rows.length;
}
new ResizeObserver(()=>document.documentElement.style.setProperty('--bar',document.querySelector('footer').offsetHeight+'px')).observe(document.querySelector('footer'));
function landscape(i){
  const [sky,haze,sun,ridge,hill,trees,water]=[
    ['#bf9bca','#ffdac3','#fff2aa','#b284a4','#935e81','#523e64','#e8998a'],
    ['#83c4ee','#f5eddf','#fff4c2','#84a6c4','#50789a','#27516a','#8bcdd5'],
    ['#95c5bb','#fbebbb','#ffec9c','#89aba0','#527d75','#265858','#7eb8a4']
  ][i];
  const x=[62,190,127][i];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 192" width="1040" height="768" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="sky${i}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".68" stop-color="${haze}"/></linearGradient></defs>
  <path fill="url(#sky${i})" d="M0 0H260V192H0Z"/><circle cx="${x}" cy="50" r="26" fill="${sun}"/>
  <path fill="#fff" opacity=".64" d="M8 48q6-11 19-9q18-27 39 0q14-2 23 9ZM155 34q9-10 18-7q13-19 28-2q17-1 22 9Z"/>
  <g transform="${i===1?'translate(260 0) scale(-1 1)':''}">
  <path fill="${ridge}" d="M0 105L56 71L91 92L146 32L215 91L260 68V159H0Z"/>
  <path fill="#fffbf5" d="M111 70L146 32L189 69L159 56L151 65L141 51L130 64L126 59Z"/>
  <path fill="${hill}" d="M0 72Q45 86 83 115Q141 124 183 86T260 66V150H0Z"/>
  <path fill="${water}" d="M0 131H260V192H0Z"/>
  <path fill="none" stroke="${haze}" stroke-width="3" stroke-linecap="round" d="M45 143h34m10 0h12m24 12h70m-87 12h38m-90 8h50m12 0h5"/>
  <path fill="${trees}" d="M0 111Q80 124 105 135H0ZM260 97Q219 107 169 136H260ZM0 158L99 192H0ZM260 148L175 192H260Z"/>
  ${[4,20,43,63,81,191,211,235,251].map((a,j)=>`<path transform="translate(${a} 133) scale(${.35+Math.abs(125-a)/190+Math.sin(i+j)*.24})" fill="${trees}" d="M0-70L-13-38H-8L-19-16H-12L-22 0H22L12-16H19L8-38H13Z"/>`).join('')}</g></svg>`;
}
document.querySelector('.prints').innerHTML=landscape(0)+landscape(1);
function canvas(w,h){const c=make('canvas');c.width=w;c.height=h;return c}
async function decode(file){
  const url=URL.createObjectURL(file),img=new Image();
  try{img.src=url;await img.decode();return img}finally{URL.revokeObjectURL(url)}
}
function sample(img,limit){
  const scale=Math.min(1,limit/Math.max(img.naturalWidth,img.naturalHeight));
  const c=canvas(Math.max(1,Math.round(img.naturalWidth*scale)),Math.max(1,Math.round(img.naturalHeight*scale)));
  const ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,c.width,c.height);return c;
}
function pair(parent,original){
  const after=canvas(original.width,original.height);
  parent.replaceChildren();
  [original,after].forEach((c,i)=>{
    const f=make('figure'),cap=make('figcaption');cap.textContent=i?'보정본':'원본';
    f.append(c,cap);parent.append(f);
  });
  return after;
}
function paint(src,dest,recipe){
  const pixels=src.getContext('2d').getImageData(0,0,src.width,src.height);
  apply(pixels.data,recipe);dest.getContext('2d').putImageData(pixels,0,0);
}
const pct=v=>(100*v).toFixed(1)+'%';
function card(file,img){
  const original=sample(img,512),stats=analyze(original.getContext('2d').getImageData(0,0,original.width,original.height).data);
  const el=$('card').content.firstElementChild.cloneNode(true),q=sel=>el.querySelector(sel);
  const row={file,stats,original,after:pair(q('.pair'),original),el,trim:zero(),choose:q('.choose')};
  q('h3').textContent=file.name;q('h3').title=file.name+' · '+img.naturalWidth+' × '+img.naturalHeight;
  if(stats){
    for(const [label,value] of [['평균 채도',pct(stats.s)],['평균 밝기',pct(stats.v)],['주 색조',stats.hue===null?'무채색':stats.hue+'°']]){
      const span=make('span'),b=make('b');span.textContent=label;b.textContent=value;span.append(b);q('.stats').append(span);
    }
  }else q('.stats').textContent='분석 제외 · 중간 밝기의 픽셀이 없어요';
  row.choose.disabled=!stats;
  row.choose.onclick=()=>{reference=reference===row?null:row;refresh()};
  q('.remove').onclick=()=>{if(reference===row)reference=null;rows.splice(rows.indexOf(row),1);el.remove();refresh()};
  q('.download').onclick=()=>save(row);
  q('.pair').onclick=async()=>{
    viewing=row;$('largeName').textContent=file.name;
    const area=$('viewer').querySelector('.pair');
    function show(c){if(viewing===row)paint(c,pair(area,c),row.recipe)}
    show(original);$('viewer').showModal();
    try{const img=await decode(file);if(viewing===row)show(sample(img,1800))}catch{message('축소본으로 표시해요.')}
  };
  for(const [key,name] of [['sat','채도'],['light','밝기'],['temp','색온도']]){
    const label=make('label'),input=make('input'),out=make('output');
    label.textContent=name;Object.assign(input,{type:'range',min:-100,max:100,value:0});
    out.textContent='0';
    input.oninput=()=>{row.trim[key]=+input.value;out.textContent=(+input.value>0?'+':'')+input.value;preview(row)};
    label.append(input,out);q('.sliders').append(label);
  }
  q('.reset').onclick=()=>{row.trim=zero();el.querySelectorAll('input').forEach(x=>x.value=0);el.querySelectorAll('output').forEach(x=>x.textContent='0');preview(row)};
  rows.push(row);$('grid').append(el);
}
function preview(row){
  row.recipe=plan(row.stats,reference===row?null:target,settings(),row.trim);
  paint(row.original,row.after,row.recipe);
}
let target=null;
function settings(){return {mix:+$('mix').value,sat:$('sat').checked,light:$('light').checked,tone:$('tone').checked}}
function refresh(){
  target=reference?.stats??average(rows.map(r=>r.stats));
  $('count').textContent=rows.length;$('empty').hidden=!!rows.length;
  $('clear').disabled=!rows.length;$('zip').disabled=busy||!rows.length;
  $('avg').setAttribute('aria-pressed',!reference);$('ref').setAttribute('aria-pressed',!!reference);
  $('target').textContent=target?((reference?'기준 · '+reference.file.name:'전체 평균')+'　채도 '+pct(target.s)+'　밝기 '+pct(target.v)):(rows.length?'분석 가능한 사진이 없어 개별 미세조정만 적용돼요.':'');
  for(const row of rows){
    row.el.classList.toggle('selected',reference===row);
    row.choose.textContent=reference===row?'✓ 기준 이미지':'기준 지정';
    row.choose.setAttribute('aria-pressed',reference===row);preview(row);
  }
}
$('avg').onclick=()=>{reference=null;refresh()};
$('ref').onclick=()=>{
  reference=reference||rows.find(r=>r.stats)||null;refresh();
  message(reference?'다른 카드의 기준 지정 버튼으로 바꿀 수 있어요.':'먼저 분석할 사진을 추가해 주세요.');
};
$('clear').onclick=()=>{if(confirm('모든 사진과 조정값을 지울까요?')){rows.length=0;reference=null;$('grid').replaceChildren();refresh()}};
$('close').onclick=()=>$('viewer').close();
$('viewer').onclose=()=>{viewing=null;$('viewer').querySelector('.pair').replaceChildren()};
for(const id of options)$(id).oninput=()=>{
  $('power').textContent=$('mix').value+'%';cancelAnimationFrame(frame);frame=requestAnimationFrame(refresh);
};
async function load(files,samples=false){
  if(busy||!files.length)return;
  lock(true);let failed=0;
  try{
    for(let i=0;i<files.length;i++){
      message('분석 중 · '+(i+1)+' / '+files.length,true);
      try{
        let file=files[i];
        if(samples){
          const pic=await decode(new Blob([landscape(i)],{type:'image/svg+xml'}));
          const blob=await png(sample(pic,1040));file=new File([blob],file+'.png',{type:'image/png'});
        }
        if(!/^image\/(png|jpeg|webp)$/.test(file.type)&&!(file.type===''&&/\.(png|jpe?g|webp)$/i.test(file.name)))throw Error();
        card(file,await decode(file));
      }catch{failed++}
    }
  }finally{lock(false);refresh();message(failed?'읽을 수 없는 파일 '+failed+'개를 제외했어요.':'분석 완료 · '+files.length+'장')}
}
$('demo').onclick=()=>load(['노을','아침','숲'],true);
$('add').onclick=()=>$('files').click();
$('files').onchange=e=>{load([...e.target.files]);e.target.value=''};
window.ondragover=e=>{e.preventDefault();if(!busy)document.body.classList.add('drag')};
window.ondragleave=e=>{if(!e.relatedTarget)document.body.classList.remove('drag')};
window.ondrop=e=>{e.preventDefault();document.body.classList.remove('drag');load([...e.dataTransfer.files])};
function png(c){return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('PNG 저장 실패')),'image/png'))}
async function render(row){
  const img=await decode(row.file),c=canvas(img.naturalWidth,img.naturalHeight);
  try{
    const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
    const step=Math.max(1,Math.floor(1500000/c.width));
    for(let y=0;y<c.height;y+=step){
      const block=ctx.getImageData(0,y,c.width,Math.min(step,c.height-y));
      apply(block.data,row.recipe);ctx.putImageData(block,0,y);await pause();
    }
    return await png(c);
  }finally{c.width=c.height=1}
}
async function save(single){
  if(busy||!rows.length)return;
  lock(true);
  const batch=single?[single]:rows,zip=single?null:new Zip(),names=new Set();
  let name,blob;
  try{
    for(const [i,row] of batch.entries()){
      message('원본 크기로 저장 중 · '+(i+1)+' / '+batch.length,true);
      const base=row.file.name.replace(/\.[^.]+$/,'').replace(/[\\/]/g,'_');
      name=base+'_matched.png';
      for(let k=2;names.has(name.toLowerCase());k++)name=base+'_'+k+'_matched.png';
      names.add(name.toLowerCase());blob=await render(row);
      if(zip)await zip.add(name,blob);
    }
    const a=make('a'),url=URL.createObjectURL(zip?zip.finish():blob);
    a.href=url;a.download=zip?'toolmya_matched.zip':name;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),60000);message('다운로드 요청 완료 · '+batch.length+'장');
  }catch(e){message(e.message.includes('ZIP')?e.message:'저장 실패 · 사진 크기나 기기 메모리를 확인해 주세요.')}
  finally{lock(false)}
}
$('zip').onclick=()=>save(null);
