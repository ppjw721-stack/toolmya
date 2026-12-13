// Bundled faces are shared by the editor, preview and image exporter.
const studioFonts = [
  ['nanumgothic', '나눔고딕'], ['nanummyeongjo', '나눔명조'],
  ['nanumpenscript', '나눔손글씨 펜'], ['nanumbrushscript', '나눔손글씨 붓'],
  ['blackhansans', '검은고딕']
];
const effectKinds = [
  ['sparkles','반짝임'], ['snow','눈발'], ['bokeh','빛망울'],
  ['rays','집중선'], ['dots','망점'], ['vignette','비네트'],
  ['grid','격자'], ['corners','모서리 꺾쇠']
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
  if (element.letterEffect === 'drip' && letter.trim()) return drawMeltedGlyph(context, element, letter, x, y);
  paintGlyph(context, element, letter, x, y, null);
}
function paintGlyph(context, element, letter, x, y, drips) {
  if (element.outline) {
    context.lineWidth = element.outline;
    context.strokeStyle = element.outlineColor || '#ffffff';
    context.lineJoin = 'round';
    if (drips) context.stroke(drips);
    context.strokeText(letter, x, y);
  }
  if (drips) {
    // Melted part fades from the letter colour into the effect colour, like water.
    const fade = context.createLinearGradient(0, y + element.size * .55, 0, y + element.size * 1.15 + (element.fxPower ?? 6) * 5);
    fade.addColorStop(0, element.color);
    fade.addColorStop(.35, element.fxColor || element.color);
    fade.addColorStop(1, element.fxColor || element.color);
    const ink = context.fillStyle;
    context.fillStyle = fade;
    context.fill(drips);
    context.fillStyle = ink;
  }
  context.fillText(letter, x, y);
}
// The whole glyph sags: it is drawn off-screen, wobbled sideways in rows, then each column is
// stretched downward by a smooth, seeded amount. Results are cached per glyph and pixel scale.
const meltedGlyphs = new Map();
function drawMeltedGlyph(context, element, letter, x, y) {
  const transform = context.getTransform();
  const scale = Math.max(.05, Math.hypot(transform.a, transform.b));
  const size = element.size, length = (element.fxPower ?? 6) * 5;
  const pad = size * .35 + (element.outline || 0), sag = size * .2, dip = size * .07;
  const key = [letter, element.font, element.bold, size, element.color, element.fxColor, element.outline, element.outlineColor,
    length, Math.round(x / size * 8), Math.round(y / size * 8), scale.toFixed(3), document.fonts.check(context.font, letter)].join('|');
  let melted = meltedGlyphs.get(key);
  if (!melted) {
    const advance = context.measureText(letter).width;
    const width = Math.ceil((advance + pad * 2) * scale), height = Math.ceil((size * 1.4 + pad * 2 + length + sag + dip) * scale);
    const source = document.createElement('canvas');
    source.width = width; source.height = height;
    const c = source.getContext('2d');
    c.scale(scale, scale);
    c.font = context.font; c.textBaseline = context.textBaseline; c.fillStyle = element.color;
    const drips = dripPath(element, letter, pad, pad, x, y);
    paintGlyph(c, element, letter, pad, pad, drips);
    const random = randomSequence(meltSeed(letter, x, y, size) ^ 0x5bd1e995);
    const waves = [0, 1, 2].map(i => [random() * 6.28, (1.2 + random() * 1.8) * (i + 1)]);
    const ripples = [0, 1, 2].map(() => [random() * 6.28, 5 + random() * 6]);
    const wobble = document.createElement('canvas');
    wobble.width = width; wobble.height = height;
    const w = wobble.getContext('2d'), band = 2, top = pad * scale, body = size * 1.1 * scale;
    for (let row = 0; row < height; row += band) {
      const t = Math.max(0, Math.min(1, (row - top) / body));
      const dx = Math.sin(row / (size * scale) * 7 + waves[0][0]) * size * .045 * scale * t;
      w.drawImage(source, 0, row, width, band, dx, row, width, band);
    }
    melted = document.createElement('canvas');
    melted.width = width; melted.height = height;
    const m = melted.getContext('2d'), stretchBase = height - (sag + dip) * scale;
    for (let col = 0; col < width; col++) {
      const u = col / (size * scale);
      const noise = waves.reduce((sum, [phase, freq]) => sum + Math.sin(u * freq + phase), 0) / 3;
      const drop = sag * scale * (.45 + .55 * noise);
      // Top edges run down in uneven dips, like wet paint sliding off the strokes.
      const ripple = Math.max(0, ripples.reduce((sum, [phase, freq]) => sum + Math.sin(u * freq + phase), 0) / 2);
      const top = dip * scale * Math.min(1, ripple ** 1.6);
      m.drawImage(wobble, col, 0, 1, stretchBase, col, top, 1, stretchBase + Math.max(0, drop));
    }
    melted.pad = pad; melted.scale = scale;
    if (meltedGlyphs.size > 80) meltedGlyphs.clear();
    meltedGlyphs.set(key, melted);
  }
  context.drawImage(melted, x - melted.pad, y - melted.pad, melted.width / melted.scale, melted.height / melted.scale);
}
function meltSeed(letter, x, y, size) {
  let seed = Math.round(x / size * 8) * 73856093 ^ Math.round(y / size * 8) * 19349663;
  for (const ch of letter) seed = Math.imul(seed ^ ch.codePointAt(0), 2654435761);
  return seed;
}
// Melting letters: drips hang from the lowest ink of each glyph, fading into the effect colour.
// Effect strength (fxPower) sets the drip length; shapes are seeded so they stay put between redraws.
const dripMaskSize = 128, dripMasks = new Map();
function dripMask(element, letter) {
  const font = (element.bold ? 'bold ' : '') + dripMaskSize + 'px ' + element.font;
  const key = font + '|' + letter + '|' + document.fonts.check(font, letter);
  if (dripMasks.has(key)) return dripMasks.get(key);
  const canvas = document.createElement('canvas');
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.font = font;
  const width = Math.max(1, Math.ceil(c.measureText(letter).width + dripMaskSize * .2));
  const height = Math.ceil(dripMaskSize * 1.6);
  canvas.width = width; canvas.height = height;
  c.font = font; c.textBaseline = 'top'; c.fillStyle = '#000';
  c.fillText(letter, 0, 0);
  const data = c.getImageData(0, 0, width, height).data;
  const ink = (x, y) => data[(y * width + x) * 4 + 3] > 127;
  const columns = [];
  for (let x = 0; x < width; x++) {
    let bottom = -1;
    for (let y = height - 1; y >= 0; y--) if (ink(x, y)) { bottom = y; break; }
    if (bottom < 0) continue;
    let top = bottom; while (top > 0 && ink(x, top - 1)) top--;
    let left = x, right = x;
    while (left > 0 && ink(left - 1, bottom)) left--;
    while (right < width - 1 && ink(right + 1, bottom)) right++;
    columns.push({ x, bottom, thick: bottom - top + 1, span: right - left + 1, room: Math.min(x - left, right - x) + 1 });
  }
  const lowest = Math.max(-1, ...columns.map(col => col.bottom));
  const mask = columns.filter(col => col.bottom >= lowest - dripMaskSize * .28 && col.thick >= 3)
    .map(col => ({ x: col.x / dripMaskSize, y: (col.bottom + 1) / dripMaskSize, thick: col.thick / dripMaskSize, span: col.span / dripMaskSize, room: col.room / dripMaskSize }));
  if (dripMasks.size > 400) dripMasks.clear();
  dripMasks.set(key, mask);
  return mask;
}
function dripPath(element, letter, x, y, seedX = x, seedY = y) {
  const candidates = dripMask(element, letter);
  const length = (element.fxPower ?? 6) * 5;
  if (!candidates.length || length <= 0) return null;
  const size = element.size;
  const random = randomSequence(meltSeed(letter, seedX, seedY, size));
  const count = 1 + (random() < .55 ? 1 : 0) + (random() < .2 ? 1 : 0);
  const path = new Path2D(), used = [];
  for (let tries = 0; used.length < count && tries < 12; tries++) {
    const pick = candidates[Math.floor(random() * candidates.length)];
    if (used.some(u => Math.abs(u - pick.x) < .2)) continue;
    used.push(pick.x);
    const cx = x + pick.x * size, base = y + pick.y * size;
    const w = Math.max(1.2, Math.min(pick.span * .6, .06) * size * (.7 + random() * .4));
    const lift = Math.min(w * .6, pick.thick * size * .8);
    const top = base - lift, bulb = w * (.55 + random() * .2);
    const end = base + length * (.25 + random() * .75) - bulb;
    const neck = w * (.3 + random() * .1), spread = Math.min(w * (1.6 + random() * .8), Math.max(w * .6, pick.room * size * 1.1));
    const sway = w * (.25 + random() * .45) * (random() < .5 ? -1 : 1), phase = random() * 6.28;
    const left = [], right = [];
    for (let i = 0, steps = 16; i <= steps; i++) {
      const t = i / steps, yy = top + Math.max(0, end - top) * t;
      const centre = cx + sway * Math.sin(t * 2.4 + phase) * t;
      const half = neck * (1 + .22 * Math.sin(t * 9 + phase)) + (spread - neck) * Math.pow(1 - t, 3.2);
      left.push([centre - half, yy]); right.push([centre + half, yy]);
    }
    const outline = [...left, ...right.reverse()];
    path.moveTo(outline[0][0], outline[0][1]);
    for (let i = 1; i < outline.length - 1; i++) {
      const [px, py] = outline[i], [nx, ny] = outline[i + 1];
      path.quadraticCurveTo(px, py, (px + nx) / 2, (py + ny) / 2);
    }
    path.lineTo(...outline[outline.length - 1]);
    path.closePath();
    const tipX = (left[left.length - 1][0] + outline[left.length][0]) / 2;
    path.moveTo(tipX + bulb, end);
    path.ellipse(tipX, end, bulb, bulb * 1.18, 0, 0, Math.PI * 2, true);
  }
  return path;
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
  if (kind === 'grid') {
    // Faint viewfinder grid that fades out toward the bottom of the box.
    const step = 64 * size, fade = context.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, fill); fade.addColorStop(1, fill + '00');
    context.fillStyle = fade;
    for (let x = step / 4; x < w; x += step) context.fillRect(x, 0, 1, h);
    for (let y = step / 4; y < h; y += step) context.fillRect(0, y, w, 1);
    return;
  }
  if (kind === 'corners') {
    // Camera viewfinder brackets on the four corners of the box.
    const arm = Math.min(w, h) * .045 * size, line = Math.max(2, arm * .06);
    for (const [x, y, sx, sy] of [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]]) {
      context.fillRect(sx > 0 ? x : x - arm, sy > 0 ? y : y - line, arm, line);
      context.fillRect(sx > 0 ? x : x - line, sy > 0 ? y : y - arm, line, arm);
    }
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

// Photo adjustments for image layers: brightness, contrast, saturation (100 = unchanged) and sharpen (0-100).
// Applied once at the image's own resolution and cached, so redraws and exports reuse the result.
const adjustedImages = new WeakMap();
function adjustedImage(image, element) {
  const brightness = (element.brightness ?? 100) / 100, contrast = (element.contrast ?? 100) / 100;
  const saturation = (element.saturation ?? 100) / 100, sharpen = (element.sharpen ?? 0) / 100;
  if (brightness === 1 && contrast === 1 && saturation === 1 && !sharpen) return image;
  const key = [brightness, contrast, saturation, sharpen].join('|');
  let byImage = adjustedImages.get(image);
  if (!byImage) adjustedImages.set(image, byImage = new Map());
  if (byImage.has(key)) return byImage.get(key);
  const width = image.naturalWidth || image.width, height = image.naturalHeight || image.height;
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.drawImage(image, 0, 0, width, height);
  const pixels = c.getImageData(0, 0, width, height), data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    let r = data[i] * brightness, g = data[i + 1] * brightness, b = data[i + 2] * brightness;
    r = (r - 128) * contrast + 128; g = (g - 128) * contrast + 128; b = (b - 128) * contrast + 128;
    const grey = .2126 * r + .7152 * g + .0722 * b;
    data[i] = grey + (r - grey) * saturation;
    data[i + 1] = grey + (g - grey) * saturation;
    data[i + 2] = grey + (b - grey) * saturation;
  }
  if (sharpen) {
    // Unsharp mask with a 3x3 blur: pixel + amount * (pixel - blurred).
    const source = new Uint8ClampedArray(data), amount = sharpen * 2, row = width * 4;
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const i = y * row + x * 4;
        for (let ch = 0; ch < 3; ch++) {
          const j = i + ch;
          const blur = (source[j - row - 4] + source[j - row] * 2 + source[j - row + 4] + source[j - 4] * 2 + source[j] * 4 +
            source[j + 4] * 2 + source[j + row - 4] + source[j + row] * 2 + source[j + row + 4]) / 16;
          data[j] = source[j] + (source[j] - blur) * amount;
        }
      }
    }
  }
  c.putImageData(pixels, 0, 0);
  if (byImage.size > 6) byImage.clear();
  byImage.set(key, canvas);
  return canvas;
}
