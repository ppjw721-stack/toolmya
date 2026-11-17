// Bundled faces are shared by the editor, preview and image exporter.
const studioFonts = [
  ['nanumgothic', '나눔고딕'], ['nanummyeongjo', '나눔명조'],
  ['nanumpenscript', '나눔손글씨 펜'], ['nanumbrushscript', '나눔손글씨 붓'],
  ['blackhansans', '검은고딕']
];
const effectKinds = [
  ['sparkles','반짝임'], ['snow','눈발'], ['bokeh','빛망울'],
  ['rays','집중선'], ['dots','망점'], ['vignette','비네트']
];
const loadedFaces = new Map();
function ensureFace(family) {
  if (!studioFonts.some(([key]) => key === family)) return Promise.resolve();
  if (!loadedFaces.has(family)) {
    const face = new FontFace(family, 'url(fonts/' + family + '.woff)');
    const promise = face.load().then(loaded => document.fonts.add(loaded)).catch(error => {
      loadedFaces.delete(family);
      throw error;
    });
    loadedFaces.set(family, promise);
  }
  return loadedFaces.get(family);
}
function readyProjectFonts(project) {
  return Promise.all([...new Set(project.elements.map(element => element.font))].map(ensureFace));
}
function previewFont(element) {
  const sample = document.querySelector('#font-sample');
  if (sample) {
    sample.textContent = (element.text || '눈 너머의 작은 이야기').split('\n')[0].slice(0, 26);
    sample.style.fontFamily = element.font;
  }
  ensureFace(element.font).then(draw).catch(() => toast('글꼴을 불러오지 못했어요. 다시 선택해 주세요.'));
}
function drawGlyph(context, element, letter, x, y) {
  if (element.outline) {
    context.lineWidth = element.outline;
    context.strokeStyle = element.outlineColor || '#ffffff';
    context.lineJoin = 'round';
    context.strokeText(letter, x, y);
  }
  context.fillText(letter, x, y);
}
function setLetterEffect(context, element) {
  if (!['shadow','glow'].includes(element.letterEffect)) return;
  const scale = Math.hypot(context.getTransform().a, context.getTransform().b);
  const radius = (element.fxPower ?? 6) * scale;
  context.shadowColor = element.fxColor || '#364456';
  context.shadowBlur = element.letterEffect === 'glow' ? radius * 2 : radius;
  context.shadowOffsetX = element.letterEffect === 'shadow' ? radius * .55 : 0;
  context.shadowOffsetY = element.letterEffect === 'shadow' ? radius * .75 : 0;
}
function randomSequence(seed) {
  let state = Math.floor(seed) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
function paintDecoration(context, element) {
  const { w, h, fill, kind } = element;
  const density = Math.min(200, Math.max(4, element.density || 48));
  const size = Math.min(8, Math.max(.2, element.fxScale || 1));
  const random = randomSequence(element.seed || 1);
  const opacity = context.globalAlpha;
  context.beginPath();
  context.rect(0, 0, w, h);
  context.clip();
  context.fillStyle = fill;
  if (kind === 'vignette') {
    context.save();
    context.scale(w / 2, h / 2);
    const fade = context.createRadialGradient(1, 1, .1, 1, 1, 1.42);
    fade.addColorStop(0, fill + '00');
    fade.addColorStop(Math.min(.94, .50 / size), fill + '00');
    fade.addColorStop(1, fill);
    context.fillStyle = fade;
    context.fillRect(0, 0, 2, 2);
    context.restore();
    return;
  }
  if (kind === 'dots') {
    const step = Math.max(5, Math.sqrt(w * h / (density * 8)));
    const radius = Math.min(step * .48, step * .20 * size);
    for (let y=step/2, row=0; y<h+radius; y+=step, row++) {
      for (let x=(row%2)*step/2; x<w+radius; x+=step) {
        context.beginPath(); context.arc(x,y,radius,0,2*Math.PI); context.fill();
      }
    }
    return;
  }
  for (let index = 0; index < density; index++) {
    const x = random()*w, y = random()*h;
    const r = (2 + random()*8)*size;
    context.globalAlpha = opacity * (.35 + random()*.65);
    context.beginPath();
    if (kind === 'rays') {
      const angle = 2*Math.PI*(index+random()*.55)/density;
      const inner = .53+random()*.42, spread = .0025*size;
      context.moveTo(w/2 + Math.cos(angle)*w/2*inner,h/2 + Math.sin(angle)*h/2*inner);
      for (const side of [-spread,spread]) {
        context.lineTo(w/2 + Math.cos(angle+side)*w,h/2 + Math.sin(angle+side)*h);
      }
      context.closePath();
    } else if (kind === 'sparkles') {
      for (let i=0;i<8;i++) {
        const angle=i*Math.PI/4, length=i%2 ? r*.22 : r;
        context.lineTo(x+Math.cos(angle)*length, y+Math.sin(angle)*length*1.35);
      }
      context.closePath();
    } else if (kind === 'bokeh') {
      const glow=context.createRadialGradient(x,y,0,x,y,r*3);
      glow.addColorStop(0,fill); glow.addColorStop(.7,fill+'68'); glow.addColorStop(1,fill+'00');
      context.fillStyle=glow; context.arc(x,y,r*3,0,2*Math.PI);
    } else {
      context.arc(x,y,r*.55,0,2*Math.PI);
    }
    context.fill();
  }
}
const swatchColors = ['#ffffff','#f6f1e4','#c7d3d6','#858c99','#374454','#171a20','#000000','#fedce5','#f096b0','#ae4975','#c5b7ee','#77649b','#494179','#b4d6ff','#628cb8','#294b75','#c2e6dc','#629c8a','#42634f','#ffe59a','#d8ad62','#976a4d','#f4b09a','#b6534a'];
function installColorPicker() {
  const dialog = document.createElement('dialog');
  dialog.innerHTML = '<h2>색 선택</h2><div class="color-controls"><label>직접 선택<input id="studio-color" type="color"></label><label>HEX 코드<input id="studio-hex" maxlength="7" placeholder="#FFFFFF"></label></div><div class="swatches" id="swatches"></div><div id="recent-swatches"></div><div class="dialog-actions"><button id="cancel-color">취소</button><button id="apply-color" class="primary">적용</button></div>';
  document.body.append(dialog);
  let target;
  const native = $('studio-color'), hex = $('studio-hex');
  let recent = [];
  try { recent = JSON.parse(localStorage.getItem('cutcardRecentColors') || '[]').filter(v => /^#[a-f0-9]{6}$/i.test(v)).slice(0,8); } catch {}
  function select(color) { native.value=color; hex.value=color.toUpperCase(); hex.setCustomValidity(''); }
  function swatch(color) {
    const button=document.createElement('button');
    button.style.background=color; button.title=color; button.setAttribute('aria-label',color);
    button.onclick=()=>select(color);
    return button;
  }
  $('swatches').append(...swatchColors.map(swatch));
  native.oninput=()=>select(native.value);
  hex.oninput=()=>{ hex.setCustomValidity(''); const value=normalizeHex(hex.value); if(value)native.value=value; };
  document.addEventListener('click', event => {
    const input=event.target;
    if (!input.matches('input[type=color]') || input===native || input.disabled) return;
    event.preventDefault(); target=input; select(input.value);
    const box=$('recent-swatches'); box.replaceChildren();
    if(recent.length) {
      const label=document.createElement('p'); label.textContent='최근 사용한 색';
      const row=document.createElement('div');row.className='swatches';row.append(...recent.map(swatch));box.append(label,row);
    }
    dialog.showModal();
  });
  $('cancel-color').onclick=()=>dialog.close();
  $('apply-color').onclick=()=>{
    const color=normalizeHex(hex.value);
    if (!color) { hex.setCustomValidity('3자리 또는 6자리 HEX 색상을 입력해 주세요.'); hex.reportValidity();return; }
    target.value=color;target.dispatchEvent(new Event('change',{bubbles:true}));
    recent=[color,...recent.filter(c=>c!==color)].slice(0,8);
    try {localStorage.setItem('cutcardRecentColors',JSON.stringify(recent));}catch{}
    dialog.close();
  };
}
function normalizeHex(raw) {
  const hex=raw.trim().replace(/^#/,'').toLowerCase();
  if (/^[a-f0-9]{3}$/.test(hex)) return '#'+[...hex].map(v=>v+v).join('');
  return /^[a-f0-9]{6}$/.test(hex) ? '#'+hex : null;
}
