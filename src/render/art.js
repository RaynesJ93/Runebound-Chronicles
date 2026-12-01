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

// ---- Your hero (character creation, v0.71.0) -----------------------------------
// setHero() swaps the player's art for the hero you picked, recoloured to your
// tunic. look = { art: 'player' | <hero art key>, tint: { hue, sat, light } | null }.
let HERO = null;

export function setHero(look) {
  HERO = look && (look.art !== 'player' || look.tint) ? look : null;
}

// The player's art for a given look (also used by the creation screen preview).
export function heroArt(name, look) {
  const key = look.art === 'player' ? name : name.replace(/^chars:player$/, `chars:${look.art}`).replace(/^anim:player:/, `anim:${look.art}:`);
  const src = baseArt(key);
  if (!src || !look.tint) return src;
  const id = `${key}|${look.tint.hue},${look.tint.sat},${look.tint.light}`;
  if (!cache.has(id)) cache.set(id, src.map((f) => ({ ...f, img: recolour(f.img, look.tint) })));
  return cache.get(id);
}

// Recolours the blue cloth (hue 195-262°, not greyish) to another colour,
// keeping the shading.
function recolour(img, { hue, sat, light }) {
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height);
  const p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const r = p[i] / 255, gr = p[i + 1] / 255, b = p[i + 2] / 255;
    const mx = Math.max(r, gr, b), mn = Math.min(r, gr, b), l = (mx + mn) / 2, dl = mx - mn;
    if (!dl) continue;
    const s = dl / (1 - Math.abs(2 * l - 1));
    let h = mx === r ? ((gr - b) / dl) % 6 : mx === gr ? (b - r) / dl + 2 : (r - gr) / dl + 4;
    h = (h * 60 + 360) % 360;
    if (h < 195 || h > 262 || s <= 0.25) continue;
    const [nr, ng, nb] = hsl(hue, Math.min(1, s * sat), Math.min(1, l * light));
    p[i] = nr; p[i + 1] = ng; p[i + 2] = nb;
  }
  g.putImageData(d, 0, 0);
  return c;
}

function hsl(h, s, l) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

// A ground texture's pixels (RGBA, repeating), or null.
export function texture(name) {
  const a = art('tex:' + name);
  if (!a) return null;
  const c = a[0].img;
  return { w: c.width, h: c.height, data: c.getContext('2d').getImageData(0, 0, c.width, c.height).data };
}
