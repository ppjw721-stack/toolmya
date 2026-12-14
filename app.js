// 툴먀 홈 · 도구 목록, 검색, 분류, 즐겨찾기, 주소 관리
const bird=(extra,face)=>`<svg viewBox="0 0 120 104" aria-hidden="true">${extra[0]||''}<path d="M78 60 L110 80 L105 87 L73 68Z" fill="#3B3A44"/><ellipse cx="54" cy="62" rx="38" ry="34" fill="#fff"/><path d="M62 60 Q80 55 84 70 Q74 84 60 78Z" fill="#DCC6C1"/>${face}<ellipse cx="35" cy="65" rx="5" ry="3" fill="#F6C3CE"/><ellipse cx="67" cy="65" rx="5" ry="3" fill="#F6C3CE"/>${extra[1]||''}</svg>`;
const beak='<path d="M48 61 L53 61 L50.5 64Z" fill="#22252B"/>';
const tools=[
 {id:'clean',name:'메타데이터 지우개',category:'정리·변환',desc:'이미지 속 정보를 지우고, 프롬프트를 꺼내고, 포맷을 바꿔요.',tags:['메타데이터','프롬프트','포맷 변환'],url:'nai-clean/',color:'pink',
  art:bird(['','<g transform="rotate(-20 20 78)"><rect x="6" y="70" width="30" height="16" rx="4" fill="#F28FA6"/><rect x="6" y="70" width="11" height="16" rx="4" fill="#7FA6D8"/></g>'],'<circle cx="42" cy="56" r="3.6" fill="#22252B"/><circle cx="59" cy="56" r="3.6" fill="#22252B"/>'+beak)},
 {id:'card',name:'말풍선·썸네일 편집',category:'꾸미기',desc:'컷에 말풍선과 글자를 넣고, 캐릭터 카드와 썸네일을 만들어요.',tags:['말풍선','캐릭터 카드','썸네일'],url:'cut-and-card/',color:'mint',
  art:bird(['<g transform="translate(-16 6)"><rect x="72" y="6" width="44" height="28" rx="14" fill="#fff" stroke="#9CCBB5" stroke-width="2.5"/><path d="M82 32 L78 42 L91 33" fill="#fff" stroke="#9CCBB5" stroke-width="2.5" stroke-linejoin="round"/><circle cx="85" cy="20" r="2.5" fill="#5E9A80"/><circle cx="94" cy="20" r="2.5" fill="#5E9A80"/><circle cx="103" cy="20" r="2.5" fill="#5E9A80"/></g>'],'<circle cx="42" cy="56" r="3.6" fill="#22252B"/><circle cx="59" cy="56" r="3.6" fill="#22252B"/><ellipse cx="50.5" cy="64" rx="3.5" ry="3" fill="#22252B"/>')},
 {id:'mist',name:'흐림 브러시',category:'꾸미기',desc:'흰색·검은색 브러시로 원하는 부분만 부드럽게 덮어요.',tags:['브러시','부분 가림'],url:'mist-brush/',color:'lilac',
  art:bird(['','<g transform="rotate(-35 22 40)"><rect x="19" y="20" width="6" height="40" rx="3" fill="#B08D74"/><path d="M16 20 Q22 4 28 20Z" fill="#fff" stroke="#B7A8D6" stroke-width="2"/></g><circle cx="12" cy="22" r="9" fill="#fff"/><circle cx="24" cy="14" r="6" fill="#fff"/>'],'<path d="M38 56 q4 -5 8 0 M55 56 q4 -5 8 0" stroke="#22252B" stroke-width="3" fill="none" stroke-linecap="round"/>'+beak)},
 {id:'reveal',name:'반전 이미지 만들기',category:'효과',desc:'썸네일과 원본이 다르게 보이는 PNG를 만들어요.',tags:['ICC PNG','반전 효과'],url:'image-reveal/',color:'butter',
  art:bird(['<circle cx="100" cy="22" r="14" fill="#fff" stroke="#E5C77F" stroke-width="2.5"/><path d="M100 8 A14 14 0 0 0 100 36Z" fill="#E5C77F"/>','<path d="M14 30 l3 6 l6 1 l-5 4 l1 6 l-5 -3 l-5 3 l1 -6 l-5 -4 l6 -1Z" fill="#E5C77F"/>'],'<circle cx="42" cy="56" r="3.6" fill="#22252B"/><path d="M55 56 q4 -4 8 0" stroke="#22252B" stroke-width="3" fill="none" stroke-linecap="round"/>'+beak)},
 {id:'match',name:'일괄 색감 맞추기',category:'꾸미기',desc:'여러 사진의 밝기와 색감을 맞추고 한 번에 저장해요.',tags:['색온도','채도','조명','색조','밝기','색보정','ZIP'],url:'color-match/',color:'match-art',
  art:bird(['','<g transform="translate(65 65) rotate(-15)"><rect width="48" height="31" rx="7" fill="white" stroke="#475970" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="#ed9493"/><circle cx="25" cy="12" r="6" fill="#f3c26b"/><circle cx="38" cy="12" r="6" fill="#71bbaa"/><path d="M8 23h32" stroke="#9d8ae1" stroke-width="4" stroke-linecap="round"/></g>'],'<path d="M38 56 q4 -5 8 0 M55 56 q4 -5 8 0" stroke="#22252B" stroke-width="3" fill="none" stroke-linecap="round"/>'+beak)}
];
const heart='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
const $=s=>document.querySelector(s);
function read(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
let fav=read('toolmya-favorites',[]);if(!Array.isArray(fav))fav=[];
let urls=read('toolmya-urls',{});if(!urls||typeof urls!=='object'||Array.isArray(urls))urls={};
let filter='all';
function safeUrl(s){if(typeof s!=='string'||!s.trim())return null;try{const u=new URL(s,location.href);return /^https?:$/.test(u.protocol)?u.href:null}catch{return null}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{toast('브라우저에서 저장을 허용하지 않아 임시로 적용했어요.');return false}}
function toast(s){$('#toast').textContent=s;$('#toast').classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2500)}
function render(){
 const q=$('#search').value.trim().toLowerCase();
 const selected=tools.filter(t=>(filter==='all'||(filter==='fav'?fav.includes(t.id):t.category===filter))&&[t.name,t.category,t.desc,...t.tags].join(' ').toLowerCase().includes(q));
 $('#grid').replaceChildren();
 selected.forEach(t=>{
  const on=fav.includes(t.id),card=document.createElement('article');card.className='card';
  card.innerHTML=`<div class="card-art ${t.color}">${t.art}<button class="favorite" type="button" aria-label="${t.name} 즐겨찾기" aria-pressed="${on}">${heart}</button></div><div class="card-body"><span class="category">${t.category}</span><h3>${t.name}</h3><p>${t.desc}</p><div class="tags">${t.tags.map(x=>`<span>${x}</span>`).join('')}</div></div><a class="open ${t.color}" target="_blank" rel="noopener noreferrer">열기 <span aria-hidden="true">→</span></a>`;
  const a=card.querySelector('a');a.href=safeUrl(urls[t.id])||t.url;a.setAttribute('aria-label',t.name+' 새 탭에서 열기');
  card.querySelector('.favorite').onclick=()=>{fav=fav.includes(t.id)?fav.filter(x=>x!==t.id):[...fav,t.id];save('toolmya-favorites',fav);render()};
  $('#grid').append(card)});
 $('#count').textContent='도구 '+selected.length+'개';$('#empty').hidden=selected.length!==0}
$('.filters').onclick=e=>{const b=e.target.closest('button');if(!b)return;filter=b.dataset.filter;document.querySelectorAll('.filters button').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});render()};
$('#search').oninput=render;
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)&&!$('#settings').open){e.preventDefault();$('#search').focus()}});
function fields(){const root=$('#url-fields');root.replaceChildren();tools.forEach(t=>{const label=document.createElement('label');label.textContent=t.name;const input=document.createElement('input');input.type='url';input.required=true;input.name=t.id;input.value=safeUrl(urls[t.id])||new URL(t.url,location.href).href;input.setAttribute('aria-label',t.name+' 주소');label.append(input);root.append(label)})}
$('#manage').onclick=()=>{fields();$('#settings').showModal()};
$('#close').onclick=()=>$('#settings').close();
$('#settings-form').onsubmit=e=>{e.preventDefault();const next={};for(const t of tools){const input=e.target.elements[t.id];const url=safeUrl(input.value);if(!url){input.setCustomValidity('http 또는 https 주소를 입력해 주세요.');input.reportValidity();input.oninput=()=>input.setCustomValidity('');return}next[t.id]=url}urls=next;const ok=save('toolmya-urls',urls);render();$('#settings').close();if(ok)toast('도구 주소를 저장했어요.')};
$('#reset').onclick=()=>{urls={};const ok=save('toolmya-urls',urls);fields();render();if(ok)toast('기본 주소로 되돌렸어요.')};
render();
