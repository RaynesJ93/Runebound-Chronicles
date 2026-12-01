// The title screen (v0.71.0): pick a save slot, or make a new character.
//
// chooseSlot() resolves with { slot, create } where create is
// { name, look } for a brand-new character, or null to load the slot.
// Reloading the page in the same tab goes straight back into the slot you
// were playing (so imports and resets that reload don't bounce you here).
// `?slot=2` in the address does the same, for testing.

import { SLOT_COUNT, slotInfo, loadGame, saveGame, wipeSave } from '../core/save.js';
import { HEROES, TUNICS, HAIRS, DEFAULT_LOOK, heroById, tunicById, hairById, cleanName } from '../../data/heroes.js';
import { heroArt } from '../render/art.js';

const SESSION_KEY = 'rbc.slot.session';
const LAST_SLOT = 'rbc.slot.last';

const get = (store, k) => { try { return store.getItem(k); } catch { return null; } };
const put = (store, k, v) => { try { store.setItem(k, v); } catch { /* ignore */ } };

// Forget the slot this tab is playing, so the next load shows the title screen.
export function leaveSlot() {
  try { sessionStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
}

// The art settings for a look: which hero sheet, and the tunic recolour.
export function heroLook(look) {
  const t = tunicById(look?.tunic), hr = hairById(look?.hair);
  const tint = (o) => (o.hue === undefined ? null : { hue: o.hue, sat: o.sat, light: o.light });
  return { art: heroById(look?.hero).art, tint: tint(t), hair: tint(hr) };
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const playTime = (secs) => {
  const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60);
  return h ? `${h} h ${m} min` : `${m} min`;
};

export function chooseSlot() {
  const fromUrl = parseInt(new URLSearchParams(location.search).get('slot'), 10);
  if (fromUrl >= 1 && fromUrl <= SLOT_COUNT) return Promise.resolve({ slot: fromUrl, create: null });
  const session = parseInt(get(sessionStorage, SESSION_KEY), 10);
  if (session >= 1 && session <= SLOT_COUNT) return Promise.resolve({ slot: session, create: null });

  return new Promise((resolve) => {
    const root = document.getElementById('loading');
    root.classList.add('choosing');
    document.getElementById('loading-text')?.classList.add('hidden');
    const box = document.createElement('div');
    box.className = 'title-menu panel';
    root.appendChild(box);
    let stopPreview = () => {};

    const start = (slot, create) => {
      stopPreview();
      put(sessionStorage, SESSION_KEY, String(slot));
      put(localStorage, LAST_SLOT, String(slot));
      box.remove();
      root.classList.remove('choosing');
      const t = document.getElementById('loading-text');
      if (t) { t.textContent = 'Loading…'; t.classList.remove('hidden'); }
      resolve({ slot, create });
    };

    // ---- The slot list ----
    function showSlots() {
      stopPreview();
      const last = parseInt(get(localStorage, LAST_SLOT), 10) || 1;
      let html = '<h2>Choose your adventure</h2><div class="slots">';
      for (let n = 1; n <= SLOT_COUNT; n++) {
        const info = slotInfo(n);
        if (!info) {
          html += `<button class="slot-card empty" data-new="${n}"><canvas width="24" height="28" class="slot-face hidden"></canvas>
            <span class="slot-text"><b>Slot ${n}</b><small>Empty · start a new adventure</small></span><span class="slot-go">＋</span></button>`;
          continue;
        }
        html += `<div class="slot-card${n === last ? ' last' : ''}" data-slot="${n}">
          <button class="slot-main" data-play="${n}"><canvas width="24" height="28" class="slot-face" data-face="${n}"></canvas>
          <span class="slot-text"><b>${esc(info.name || 'Adventurer')}</b>
          <small>Total level ${info.total} · ${playTime(info.playTimeSec)}</small></span><span class="slot-go">▶</span></button>
          <div class="slot-tools"><button class="chip" data-edit="${n}">Edit look</button><button class="chip danger" data-erase="${n}">Erase</button></div>
        </div>`;
      }
      box.innerHTML = `${html}</div>`;
      for (let n = 1; n <= SLOT_COUNT; n++) {
        const c = box.querySelector(`[data-face="${n}"]`);
        if (c) drawStill(c, slotInfo(n).look);
      }
      box.onclick = (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.play) start(+b.dataset.play, null);
        else if (b.dataset.new) showCreator(+b.dataset.new, null);
        else if (b.dataset.edit) {
          const info = slotInfo(+b.dataset.edit);
          showCreator(+b.dataset.edit, { name: info.name, look: info.look });
        } else if (b.dataset.erase) {
          if (b.dataset.armed !== '1') {
            b.dataset.armed = '1';
            b.textContent = 'Tap again to erase';
            return;
          }
          wipeSave(+b.dataset.erase);
          showSlots();
        }
      };
    }

    // ---- Making (or editing) a character ----
    function showCreator(slot, existing) {
      stopPreview();
      const look = { ...DEFAULT_LOOK, ...(existing?.look || {}) };
      box.innerHTML = `
        <h2>${existing ? 'Edit your hero' : 'Create your hero'}</h2>
        <div class="creator">
          <div class="preview-wrap"><canvas width="24" height="28" class="preview"></canvas></div>
          <label class="field"><span>Name</span>
            <input id="hero-name" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Adventurer" value="${esc(existing?.name || '')}"></label>
          <div class="field"><span>Hero</span><div class="hero-pick">${HEROES.map((h) => `<button class="hero-opt" data-hero="${h.id}"><canvas width="24" height="28"></canvas><small>${esc(h.name)}</small></button>`).join('')}</div></div>
          <div class="field"><span>Hair colour</span><div class="tunic-pick">${HAIRS.map((t) => `<button class="tunic-opt" data-hair="${t.id}" style="--sw:${t.swatch}" aria-label="${t.name}" title="${t.name}"></button>`).join('')}</div></div>
          <div class="field"><span>Tunic</span><div class="tunic-pick">${TUNICS.map((t) => `<button class="tunic-opt" data-tunic="${t.id}" style="--sw:${t.swatch}" aria-label="${t.name}" title="${t.name}"></button>`).join('')}</div></div>
          <div class="creator-btns"><button class="btn" data-back>Back</button><button class="btn go" data-go>${existing ? 'Save changes' : 'Begin adventure'}</button></div>
        </div>`;
      const preview = box.querySelector('.preview');
      const nameEl = box.querySelector('#hero-name');
      const sync = () => {
        for (const b of box.querySelectorAll('.hero-opt')) {
          b.classList.toggle('on', b.dataset.hero === look.hero);
          drawStill(b.querySelector('canvas'), { ...look, hero: b.dataset.hero });
        }
        for (const b of box.querySelectorAll('[data-tunic]')) b.classList.toggle('on', b.dataset.tunic === look.tunic);
        for (const b of box.querySelectorAll('[data-hair]')) b.classList.toggle('on', b.dataset.hair === look.hair);
      };
      sync();
      stopPreview = animate(preview, () => look);
      box.onclick = (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.hero) { look.hero = b.dataset.hero; sync(); }
        else if (b.dataset.tunic) { look.tunic = b.dataset.tunic; sync(); }
        else if (b.dataset.hair) { look.hair = b.dataset.hair; sync(); }
        else if ('back' in b.dataset) showSlots();
        else if ('go' in b.dataset) {
          const name = cleanName(nameEl.value);
          if (!existing) { start(slot, { name, look: { ...look } }); return; }
          const { state } = loadGame(slot);
          state.player.name = name;
          state.player.look = { ...look };
          saveGame(state, slot);
          showSlots();
        }
      };
    }

    showSlots();
  });
}

// Frames differ in size, so each is drawn by its feet into a fixed box.
const BOX_W = 24, BOX_H = 28;
function drawFrame(canvas, f) {
  if (canvas.width !== BOX_W) { canvas.width = BOX_W; canvas.height = BOX_H; }
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, BOX_W, BOX_H);
  if (f) g.drawImage(f.img, Math.round(BOX_W / 2 - f.ax), BOX_H - 2 - f.ay);
}

// One standing frame, facing down.
function drawStill(canvas, look) {
  drawFrame(canvas, heroArt('chars:player', heroLook(look))?.[0]);
}

// The big preview walks on the spot, turning every couple of seconds.
function animate(canvas, getLook) {
  let raf = 0;
  const t0 = performance.now();
  const order = [0, 6, 3, 9]; // down, left, up, right
  const tick = (now) => {
    const t = (now - t0) / 1000;
    const frames = heroArt('chars:player', heroLook(getLook()));
    if (frames) {
      const dir = order[Math.floor(t / 2) % 4];
      const step = [0, 1, 0, 2][Math.floor(t * 4) % 4];
      drawFrame(canvas, frames[dir + step]);
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}
