// Painted art from the sprite atlas (assets/art.png, made by tools/build_art.py).
//
// loadArt() runs once before the game starts. art('oak') then gives the list
// of sprite variants for a name ({ img, ax, ay, w, h }, like the code-drawn
// sprites), or null when the atlas doesn't have it, so the game falls back to
// drawing that thing in code. If the atlas fails to load at all, everything
// is drawn in code as before.

let META = null;
const cache = new Map();
let sheet = null;

export async function loadArt(version = '', base = './assets/') {
  // A phone on a weak signal (or a page opened mid-deploy) can fail to fetch
  // the 2-3 MB atlas, which used to drop the whole game back to code-drawn art
  // until a reload. Now it tries a few times, then reports the failure.
  for (let attempt = 0; attempt < 4; attempt++) {
    const v = `?v=${version}${attempt ? `&retry=${attempt}` : ''}`;
    try {
      const [meta, img] = await Promise.all([
        fetch(`${base}art.json${v}`, attempt ? { cache: 'reload' } : {}).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`art.json ${r.status}`)))),
        new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('art.png failed to load')); i.src = `${base}art.png${v}`; }),
      ]);
      if (!meta || !img.width) throw new Error('art was empty');
      sheet = img;
      META = meta;
      return true;
    } catch (err) {
      console.warn(`[art] attempt ${attempt + 1} failed:`, err);
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  console.warn('[art] using code-drawn art');
  return false;
}

function cut(x, y, w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(sheet, x, y, w, h, 0, 0, w, h);
  return c;
}

export function art(name) {
  if (HERO && (name === 'chars:player' || name.startsWith('anim:player:'))) return heroArt(name, HERO);
  return baseArt(name);
}

function baseArt(name) {
  if (!META || !META[name]) return null;
  if (!cache.has(name)) cache.set(name, META[name].map(([x, y, w, h, ax, ay]) => ({ img: cut(x, y, w, h), ax, ay, w, h })));
  return cache.get(name);
}

// ---- Your hero (character creation, v0.71.0; hair colour v0.71.1) ---------------
// setHero() swaps the player's art for the hero you picked, recoloured to your
// tunic and hair colour. look = { art: 'player' | <hero art key>,
// tint: { hue, sat, light } | null, hair: { hue, sat, light } | null }.
let HERO = null;

export function setHero(look) {
  HERO = look && (look.art !== 'player' || look.tint || look.hair) ? look : null;
}

const tintId = (t) => (t ? `${t.hue},${t.sat},${t.light}` : '-');

// The player's art for a given look (also used by the creation screen preview).
export function heroArt(name, look) {
  const key = look.art === 'player' ? name : name.replace(/^chars:player$/, `chars:${look.art}`).replace(/^anim:player:/, `anim:${look.art}:`);
  const src = baseArt(key);
  if (!src || (!look.tint && !look.hair)) return src;
  const id = `${key}|${tintId(look.tint)}|${tintId(look.hair)}`;
  if (!cache.has(id)) cache.set(id, src.map((f) => ({ ...f, img: recolour(f, look) })));
  return cache.get(id);
}

function hsl2rgb(h, s, l) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

function rgb2hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}

// Which pixels are hair: warm reddish-brown pixels flooding down from the top
// of the head (stopping above the shoulders), every warm pixel in the top six
// rows (the fringe and its highlights), then highlights mostly surrounded by
// hair. Tuned to the painted heroes' chestnut hair.
function hairMask(hsl, w, h, ay) {
  const at = (x, y) => hsl[y * w + x];
  const hairish = (p) => p && (p[0] <= 24 || p[0] >= 345) && p[2] > 0.2 && p[2] < 0.56 && p[1] > 0.3;
  const warm = (p, maxH, maxL) => p && (p[0] <= maxH || p[0] >= 345) && p[2] > 0.2 && p[2] < maxL && p[1] > 0.3;
  const m = new Uint8Array(w * h);
  if (w > h) return lyingHair(hsl, w, h, m, at, hairish, warm);
  let top = -1;
  for (let y = 0; y < h && top < 0; y++) for (let x = 0; x < w; x++) if (at(x, y)) { top = y; break; }
  if (top < 0) return m;
  const stack = [];
  for (let y = top; y < Math.min(h, top + 4); y++) for (let x = 0; x < w; x++) if (hairish(at(x, y))) { m[y * w + x] = 1; stack.push(x, y); }
  const limit = ay - 12;
  while (stack.length) {
    const y = stack.pop(), x = stack.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || ny >= limit || m[ny * w + nx] || !hairish(at(nx, ny))) continue;
      m[ny * w + nx] = 1;
      stack.push(nx, ny);
    }
  }
  for (let y = top; y < Math.min(h, top + 6); y++) for (let x = 0; x < w; x++) if (warm(at(x, y), 35, 0.8)) m[y * w + x] = 1;
  for (let pass = 0; pass < 2; pass++) {
    const add = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (m[y * w + x] || !warm(at(x, y), 32, 0.75)) continue;
      const n = (x > 0 && m[y * w + x - 1]) + (x < w - 1 && m[y * w + x + 1]) + (y > 0 && m[(y - 1) * w + x]) + (y < h - 1 && m[(y + 1) * w + x]);
      if (n >= 3) add.push(y * w + x);
    }
    for (const i of add) m[i] = 1;
  }
  return m;
}

// Lying down (the fall frames): the head is at one end, so flood inwards from
// whichever end has more hair.
function lyingHair(hsl, w, h, m, at, hairish, warm) {
  let left = Infinity, right = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y)) { left = Math.min(left, x); right = Math.max(right, x); }
  if (right < 0) return m;
  const count = (x0, x1) => { let n = 0; for (let y = 0; y < h; y++) for (let x = x0; x <= x1; x++) if (hairish(at(x, y))) n++; return n; };
  const fromLeft = count(left, left + 6) >= count(right - 6, right);
  const lo = fromLeft ? left : right - 8, hi = fromLeft ? left + 8 : right;
  const stack = [];
  const edge0 = fromLeft ? left : right - 3, edge1 = fromLeft ? left + 3 : right;
  for (let y = 0; y < h; y++) for (let x = edge0; x <= edge1; x++) if (hairish(at(x, y))) { m[y * w + x] = 1; stack.push(x, y); }
  while (stack.length) {
    const y = stack.pop(), x = stack.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < lo || nx > hi || ny < 0 || ny >= h || m[ny * w + nx] || !hairish(at(nx, ny))) continue;
      m[ny * w + nx] = 1;
      stack.push(nx, ny);
    }
  }
  for (let y = 0; y < h; y++) for (let x = lo; x <= hi; x++) {
    if (m[y * w + x] || !warm(at(x, y), 32, 0.75)) continue;
    const n = (x > 0 && m[y * w + x - 1]) + (x < w - 1 && m[y * w + x + 1]) + (y > 0 && m[(y - 1) * w + x]) + (y < h - 1 && m[(y + 1) * w + x]);
    if (n >= 3) m[y * w + x] = 1;
  }
  return m;
}

// Recolours the blue cloth (hue 195-262°, not greyish) to the tunic colour,
// and the hair to the hair colour, keeping the shading.
function recolour(f, { tint, hair }) {
  const { img } = f;
  const c = document.createElement('canvas');
  const w = img.width, h = img.height;
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, w, h);
  const p = d.data;
  const hsl = new Array(w * h);
  for (let i = 0; i < w * h; i++) if (p[i * 4 + 3]) hsl[i] = rgb2hsl(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]);
  const mask = hair ? hairMask(hsl, w, h, f.ay ?? h - 1) : null;
  for (let i = 0; i < w * h; i++) {
    const q = hsl[i];
    if (!q) continue;
    const [hh, s, l] = q;
    let out = null;
    if (mask && mask[i]) out = hsl2rgb(hair.hue, Math.min(1, s * hair.sat), Math.min(0.95, l * hair.light));
    else if (tint && s > 0.25 && hh >= 195 && hh <= 262) out = hsl2rgb(tint.hue, Math.min(1, s * tint.sat), Math.min(1, l * tint.light));
    if (out) { p[i * 4] = out[0]; p[i * 4 + 1] = out[1]; p[i * 4 + 2] = out[2]; }
  }
  g.putImageData(d, 0, 0);
  return c;
}

// A ground texture's pixels (RGBA, repeating), or null.
export function texture(name) {
  const a = art('tex:' + name);
  if (!a) return null;
  const c = a[0].img;
  return { w: c.width, h: c.height, data: c.getContext('2d').getImageData(0, 0, c.width, c.height).data };
}
