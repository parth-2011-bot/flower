// Botanica Studio Controller: State Management, Shareable Links, Performance/Looks Toggle,
// UI Bindings, Camera Orbit & Animation Loop

import { clamp, seedRng, clearBuffers } from './math.js';
import {
  SPECIES_CATALOG, RIBBON_PALETTES, WRAPPER_PALETTES, NOTE_PALETTES,
  BG_SOLIDS, BG_GRADIENTS, hexLuminance, getSpeciesMeta
} from './colors.js';
import { BotanicalRenderer } from './renderer.js';
import {
  buildLilyScene, buildRoseScene, buildSpiderLilyScene,
  buildSunflowerScene, buildLavenderScene, buildHydrangeaScene
} from './species/classic.js';
import {
  buildPeonyScene, buildOrchidScene, buildTulipScene,
  buildDahliaScene, buildSakuraScene, buildBabysBreathScene,
  buildCallaScene, buildLotusScene, buildBluebellScene, buildIrisScene
} from './species/exotic.js';
import { buildCustomBouquetScene, BOUQUET_PRESETS } from './bouquet.js';

const SPECIES_BUILDERS = {
  lily: { camW: 6.2, camY: 0.24, spanY: 2.15, spanX: 1.95, build: buildLilyScene },
  rose: { camW: 7.2, camY: 0.26, spanY: 2.65, spanX: 2.45, build: buildRoseScene },
  peony: { camW: 7.2, camY: 0.26, spanY: 2.65, spanX: 2.45, build: buildPeonyScene },
  orchid: { camW: 7.5, camY: 0.28, spanY: 2.85, spanX: 2.45, build: buildOrchidScene },
  tulip: { camW: 7.2, camY: 0.26, spanY: 2.75, spanX: 2.35, build: buildTulipScene },
  dahlia: { camW: 7.2, camY: 0.26, spanY: 2.65, spanX: 2.45, build: buildDahliaScene },
  spider: { camW: 7.6, camY: 0.28, spanY: 2.85, spanX: 2.65, build: buildSpiderLilyScene },
  sunflower: { camW: 7.4, camY: 0.26, spanY: 2.75, spanX: 2.55, build: buildSunflowerScene },
  hydrangea: { camW: 7.2, camY: 0.26, spanY: 2.65, spanX: 2.45, build: buildHydrangeaScene },
  lavender: { camW: 7.4, camY: 0.26, spanY: 2.75, spanX: 2.45, build: buildLavenderScene },
  sakura: { camW: 7.4, camY: 0.26, spanY: 2.75, spanX: 2.55, build: buildSakuraScene },
  babysbreath: { camW: 7.4, camY: 0.26, spanY: 2.75, spanX: 2.55, build: buildBabysBreathScene },
  calla: { camW: 7.4, camY: 0.26, spanY: 2.75, spanX: 2.5, build: buildCallaScene },
  lotus: { camW: 7.4, camY: 0.26, spanY: 2.75, spanX: 2.5, build: buildLotusScene },
  bluebell: { camW: 7.4, camY: 0.26, spanY: 2.75, spanX: 2.5, build: buildBluebellScene },
  iris: { camW: 7.4, camY: 0.26, spanY: 2.75, spanX: 2.5, build: buildIrisScene }
};

const BOUQUET_META = {
  camW: 8.2,
  camY: 0.30,
  spanY: 3.15,
  spanX: 2.85,
  budAnchor: [0.02, -2.54, -0.06]
};

const isPhoneLike =
  typeof window !== 'undefined' &&
  (window.innerWidth <= 900 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches));

function isCompactViewport() {
  return typeof window !== 'undefined' && window.innerWidth <= 900;
}

// Studio State
const state = {
  mode: 'specimen', // 'specimen' | 'bouquet'
  sharedViewer: false, // True when opened via a shared #s= link: shows only flower, BG & zoom/rotate rail
  qualityMode: isPhoneLike ? 'performance' : 'looks', // 'performance' | 'looks'
  currentSpecies: 'lily',
  breeze: 1.0,
  glow: 1.05,
  paused: false,
  panelOpen: !isPhoneLike,
  specimenMobileSheetOpen: false,
  colors: Object.fromEntries(
    SPECIES_CATALOG.map((s) => [s.id, { primary: s.defaultPrimary, accent: s.defaultAccent }])
  ),
  bouquet: {
    preset: 'signature',
    flowers: { ...BOUQUET_PRESETS.signature.flowers },
    ferns: BOUQUET_PRESETS.signature.ferns,
    eucalyptus: BOUQUET_PRESETS.signature.eucalyptus,
    leaves: BOUQUET_PRESETS.signature.leaves,
    wrapMode: 'ribbon', // 'ribbon' | 'wrapper'
    ribbonColor: RIBBON_PALETTES[0].hex,
    wrapperColor: WRAPPER_PALETTES[0].hex,
    noteText: '',
    noteColor: NOTE_PALETTES[0].hex,
    noteInk: NOTE_PALETTES[0].ink,
    bgMode: 'default', // 'default' | 'solid' | 'gradient'
    bgColor: '#0b1220',
    bgGradA: '#04060c',
    bgGradB: '#16223b'
  },
  lastNoteAnchor: [0.06, -1.12, 0.48]
};

function isValidHex(str) {
  return typeof str === 'string' && /^#[0-9a-f]{6}$/i.test(str);
}

// ============================================================================
// SHAREABLE LINK SERIALIZATION (#s=...)
// ============================================================================
function encodeStateToHash() {
  const activeColors = {};
  for (const sp of SPECIES_CATALOG) {
    const c = state.colors[sp.id];
    if (
      c.primary.toLowerCase() !== sp.defaultPrimary.toLowerCase() ||
      c.accent.toLowerCase() !== sp.defaultAccent.toLowerCase()
    ) {
      activeColors[sp.id] = [c.primary, c.accent];
    }
  }

  let payload;
  if (state.mode === 'bouquet') {
    payload = {
      m: 'b',
      f: state.bouquet.flowers,
      g: [state.bouquet.ferns, state.bouquet.eucalyptus, state.bouquet.leaves],
      wm: state.bouquet.wrapMode === 'wrapper' ? 'w' : 'r',
      rc: state.bouquet.ribbonColor,
      wc: state.bouquet.wrapperColor,
      nt: state.bouquet.noteText,
      nc: NOTE_PALETTES.findIndex((p) => p.hex.toLowerCase() === state.bouquet.noteColor.toLowerCase()),
      c: activeColors
    };
    if (state.bouquet.bgMode === 'solid') {
      payload.bgm = 's';
      payload.bgc = state.bouquet.bgColor;
    } else if (state.bouquet.bgMode === 'gradient') {
      payload.bgm = 'g';
      payload.bga = state.bouquet.bgGradA;
      payload.bgb = state.bouquet.bgGradB;
    }
  } else {
    payload = {
      m: 's',
      sp: state.currentSpecies,
      c: activeColors
    };
  }

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${window.location.origin}${window.location.pathname}#s=${b64}`;
}

function hydrateStateFromHash() {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#s=')) return false;
  try {
    let b64 = hash.slice(3).replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const payload = JSON.parse(new TextDecoder().decode(bytes));

    if (payload.c && typeof payload.c === 'object') {
      for (const [id, pair] of Object.entries(payload.c)) {
        if (state.colors[id] && Array.isArray(pair) && pair.length >= 2) {
          state.colors[id] = { primary: pair[0], accent: pair[1] };
        }
      }
    }

    if (payload.m === 'b') {
      state.mode = 'bouquet';
      state.sharedViewer = true;
      state.panelOpen = false;
      state.bouquet.preset = null;
      if (payload.f && typeof payload.f === 'object') state.bouquet.flowers = { ...payload.f };
      if (Array.isArray(payload.g)) {
        state.bouquet.ferns = clamp(Number(payload.g[0]) || 0, 0, 8);
        state.bouquet.eucalyptus = clamp(Number(payload.g[1]) || 0, 0, 6);
        state.bouquet.leaves = clamp(Number(payload.g[2]) || 0, 0, 6);
      }
      state.bouquet.wrapMode = payload.wm === 'w' ? 'wrapper' : 'ribbon';
      if (isValidHex(payload.rc)) state.bouquet.ribbonColor = payload.rc;
      if (isValidHex(payload.wc)) state.bouquet.wrapperColor = payload.wc;
      if (typeof payload.nt === 'string') state.bouquet.noteText = payload.nt.slice(0, 120);
      if (typeof payload.nc === 'number' && NOTE_PALETTES[payload.nc]) {
        state.bouquet.noteColor = NOTE_PALETTES[payload.nc].hex;
        state.bouquet.noteInk = NOTE_PALETTES[payload.nc].ink;
      }
      if (payload.bgm === 's' && isValidHex(payload.bgc)) {
        state.bouquet.bgMode = 'solid';
        state.bouquet.bgColor = payload.bgc;
      } else if (payload.bgm === 'g' && isValidHex(payload.bga) && isValidHex(payload.bgb)) {
        state.bouquet.bgMode = 'gradient';
        state.bouquet.bgGradA = payload.bga;
        state.bouquet.bgGradB = payload.bgb;
      } else {
        state.bouquet.bgMode = 'default';
      }
      return true;
    }

    if (payload.m === 's' && payload.sp && SPECIES_BUILDERS[payload.sp]) {
      state.mode = 'specimen';
      state.sharedViewer = true;
      state.currentSpecies = payload.sp;
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

async function copyShareLink(btnEl) {
  const url = encodeStateToHash();
  try {
    window.history.replaceState(null, '', url);
  } catch {
    // ignore in restricted contexts
  }

  let copied = false;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(url);
      copied = true;
    } catch {
      copied = false;
    }
  }
  if (!copied) {
    const ta = document.createElement('textarea');
    ta.value = url;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
    document.body.removeChild(ta);
  }

  const original = btnEl.dataset.origLabel || btnEl.textContent;
  btnEl.dataset.origLabel = original;
  btnEl.textContent = copied ? 'Link Copied' : 'URL Updated';
  btnEl.classList.add('is-copied');
  setTimeout(() => {
    btnEl.textContent = original;
    btnEl.classList.remove('is-copied');
  }, 2200);
}

// DOM Elements
const canvas = document.getElementById('gl');
const fallbackEl = document.getElementById('webgl-fallback');
const captionNameEl = document.getElementById('caption-name');
const captionLatinEl = document.getElementById('caption-latin');
const studioPanel = document.getElementById('studio-panel');
const panelSpecimen = document.getElementById('panel-specimen');
const panelBouquet = document.getElementById('panel-bouquet');
const specimenDock = document.getElementById('specimen-dock');
const speciesBar = document.getElementById('species-bar');

hydrateStateFromHash();

const renderer = new BotanicalRenderer(canvas, (lost) => {
  fallbackEl.hidden = !lost;
  if (!lost) rebuildCurrentGeometry(false);
});

const bloom = {
  phase: 'opening',
  progress: 0.0,
  dir: 1.0,
  pendingAction: null
};

function currentMeta() {
  if (state.mode === 'bouquet') return BOUQUET_META;
  return SPECIES_BUILDERS[state.currentSpecies] || SPECIES_BUILDERS.lily;
}

function qualityScaleFactor() {
  return state.qualityMode === 'performance' ? 0.56 : 1.0;
}

function updateCaption() {
  if (state.mode === 'bouquet') {
    const totalFlowers = Object.values(state.bouquet.flowers).reduce((a, b) => a + b, 0);
    const wrapLabel = state.bouquet.wrapMode === 'wrapper' ? 'Paper Wrapper & Note' : 'Ribbon Tie';
    captionNameEl.textContent = 'Custom Bouquet';
    captionLatinEl.textContent = `${totalFlowers} Flowers · ${state.bouquet.ferns} Ferns · ${wrapLabel}`;
    document.getElementById('bouquet-summary').textContent =
      `${totalFlowers} Flowers · ${state.bouquet.ferns} Ferns · ${wrapLabel}`;
  } else {
    const sp = getSpeciesMeta(state.currentSpecies);
    captionNameEl.textContent = sp.name;
    captionLatinEl.textContent = sp.latin;
  }
}

function syncStickyNoteOverlay() {
  const showNote = state.mode === 'bouquet' && state.bouquet.wrapMode === 'wrapper';
  renderer.setStickyNote(showNote, {
    anchor: state.lastNoteAnchor,
    width: 0.84,
    height: 0.84,
    tiltZ: -0.05,
    tiltY: 0.06,
    text: state.bouquet.noteText,
    paperHex: state.bouquet.noteColor,
    inkHex: state.bouquet.noteInk
  });
}

function rebuildCurrentGeometry(animateUnfurl = false, dir = 1.0) {
  if (animateUnfurl) {
    bloom.dir = dir;
    bloom.pendingAction = () => executeBuild();
    if (bloom.phase !== 'closing') bloom.phase = 'closing';
    return;
  }
  executeBuild();
}

function executeBuild() {
  seedRng(20261110);
  clearBuffers();

  const qScale = qualityScaleFactor();

  if (state.mode === 'bouquet') {
    const res = buildCustomBouquetScene({
      flowers: state.bouquet.flowers,
      colors: state.colors,
      ferns: state.bouquet.ferns,
      eucalyptus: state.bouquet.eucalyptus,
      leaves: state.bouquet.leaves,
      wrapMode: state.bouquet.wrapMode,
      ribbonColor: state.bouquet.ribbonColor,
      wrapperColor: state.bouquet.wrapperColor,
      qualityScale: qScale
    });
    state.lastNoteAnchor = res.noteAnchor;
    BOUQUET_META.spanX = res.camSpanX;
    BOUQUET_META.spanY = res.camSpanY;
  } else {
    const builder = SPECIES_BUILDERS[state.currentSpecies] || SPECIES_BUILDERS.lily;
    builder.build({ ...state.colors[state.currentSpecies], detail: qScale });
  }

  renderer.uploadSceneBuffers();
  syncStickyNoteOverlay();
  updateCaption();
}

// ============================================================================
// UI POPULATION & HANDLERS
// ============================================================================
function renderSpeciesBar() {
  speciesBar.innerHTML = '';
  for (const sp of SPECIES_CATALOG) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `species-btn${sp.id === state.currentSpecies ? ' active' : ''}`;
    btn.dataset.flower = sp.id;
    btn.textContent = sp.name;
    btn.addEventListener('click', () => {
      if (state.currentSpecies === sp.id && state.mode === 'specimen') return;
      const curIdx = SPECIES_CATALOG.findIndex((x) => x.id === state.currentSpecies);
      const nextIdx = SPECIES_CATALOG.findIndex((x) => x.id === sp.id);
      state.currentSpecies = sp.id;
      syncSpecimenUI();
      rebuildCurrentGeometry(true, nextIdx >= curIdx ? 1.0 : -1.0);
    });
    speciesBar.appendChild(btn);
  }
}

function syncQualityUI() {
  document.querySelectorAll('.seg-btn[data-quality]').forEach((btn) => {
    const active = btn.dataset.quality === state.qualityMode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-checked', String(active));
  });
}

function syncSpecimenUI() {
  const sp = getSpeciesMeta(state.currentSpecies);
  const activeCol = state.colors[sp.id];

  document.getElementById('spec-panel-title').textContent = sp.name;
  document.getElementById('spec-panel-sub').textContent = sp.subtitle;

  const pInput = document.getElementById('spec-primary-color');
  const aInput = document.getElementById('spec-accent-color');
  pInput.value = activeCol.primary;
  aInput.value = activeCol.accent;
  document.getElementById('spec-primary-hex').textContent = activeCol.primary.toUpperCase();
  document.getElementById('spec-accent-hex').textContent = activeCol.accent.toUpperCase();

  const swatchGrid = document.getElementById('spec-swatches');
  swatchGrid.innerHTML = '';
  for (const cv of sp.cultivars) {
    const isMatch =
      cv.primary.toLowerCase() === activeCol.primary.toLowerCase() &&
      cv.accent.toLowerCase() === activeCol.accent.toLowerCase();
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `swatch-chip${isMatch ? ' active' : ''}`;
    const dot = document.createElement('span');
    dot.className = 'swatch-dot';
    dot.style.background = `linear-gradient(135deg, ${cv.primary} 55%, ${cv.accent} 100%)`;
    const lbl = document.createElement('span');
    lbl.textContent = cv.name;
    chip.append(dot, lbl);
    chip.addEventListener('click', () => {
      state.colors[sp.id] = { primary: cv.primary, accent: cv.accent };
      syncSpecimenUI();
      syncBouquetFlowerList();
      rebuildCurrentGeometry(false);
    });
    swatchGrid.appendChild(chip);
  }

  document.getElementById('mobile-primary-color').value = activeCol.primary;
  updateSpecimenBouquetCount();

  speciesBar.querySelectorAll('.species-btn').forEach((btn) => {
    const active = btn.dataset.flower === sp.id;
    btn.classList.toggle('active', active);
    if (active) btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  });
}

function updateSpecimenBouquetCount() {
  const total = Object.values(state.bouquet.flowers).reduce((a, b) => a + b, 0);
  const el = document.getElementById('specimen-bouquet-count');
  if (el) el.textContent = String(total);
}

function syncBouquetFlowerList() {
  const listEl = document.getElementById('bouquet-flower-list');
  listEl.innerHTML = '';

  for (const sp of SPECIES_CATALOG) {
    const count = state.bouquet.flowers[sp.id] || 0;
    const row = document.createElement('div');
    row.className = `stem-row${count > 0 ? ' is-active' : ''}`;

    const colInput = document.createElement('input');
    colInput.type = 'color';
    colInput.className = 'stem-color-input';
    colInput.value = state.colors[sp.id].primary;
    colInput.title = `Edit ${sp.name} color`;
    colInput.addEventListener('input', (e) => {
      state.colors[sp.id].primary = e.target.value;
      syncSpecimenUI();
      if (state.mode === 'bouquet' && (state.bouquet.flowers[sp.id] || 0) > 0) {
        rebuildCurrentGeometry(false);
      }
    });

    const info = document.createElement('div');
    info.className = 'stem-info';
    const nameEl = document.createElement('span');
    nameEl.className = 'stem-name';
    nameEl.textContent = sp.name;
    const roleEl = document.createElement('span');
    roleEl.className = 'stem-role';
    roleEl.textContent = sp.role === 'focal' ? 'Main Flower' : sp.role === 'accent' ? 'Accent Flower' : 'Filler';
    info.append(nameEl, roleEl);

    const stepper = document.createElement('div');
    stepper.className = 'stepper';
    const decBtn = document.createElement('button');
    decBtn.type = 'button';
    decBtn.className = 'step-btn';
    decBtn.textContent = '−';
    decBtn.setAttribute('aria-label', `Remove ${sp.name}`);
    decBtn.addEventListener('click', () => {
      const cur = state.bouquet.flowers[sp.id] || 0;
      if (cur <= 0) return;
      state.bouquet.flowers[sp.id] = cur - 1;
      clearPresetHighlight();
      syncBouquetFlowerList();
      rebuildCurrentGeometry(false);
    });

    const cntEl = document.createElement('span');
    cntEl.className = 'step-count';
    cntEl.textContent = String(count);

    const incBtn = document.createElement('button');
    incBtn.type = 'button';
    incBtn.className = 'step-btn';
    incBtn.textContent = '+';
    incBtn.setAttribute('aria-label', `Add ${sp.name}`);
    incBtn.addEventListener('click', () => {
      const cur = state.bouquet.flowers[sp.id] || 0;
      if (cur >= 5) return;
      state.bouquet.flowers[sp.id] = cur + 1;
      clearPresetHighlight();
      syncBouquetFlowerList();
      rebuildCurrentGeometry(false);
    });

    stepper.append(decBtn, cntEl, incBtn);
    row.append(colInput, info, stepper);
    listEl.appendChild(row);
  }
}

function syncBouquetGreeneryList() {
  const listEl = document.getElementById('bouquet-greenery-list');
  listEl.innerHTML = '';

  const items = [
    { key: 'ferns', name: 'Sword Ferns', sub: 'Arching Fronds', max: 8, dot: '#3e7330' },
    { key: 'eucalyptus', name: 'Silver Eucalyptus', sub: 'Leafy Sprigs', max: 6, dot: '#62857b' },
    { key: 'leaves', name: 'Foliage Leaves', sub: 'Collar Leaves', max: 6, dot: '#2d5c21' }
  ];

  for (const item of items) {
    const row = document.createElement('div');
    row.className = `stem-row${state.bouquet[item.key] > 0 ? ' is-active' : ''}`;

    const dot = document.createElement('span');
    dot.className = 'swatch-dot';
    dot.style.background = item.dot;
    dot.style.marginLeft = '4px';

    const info = document.createElement('div');
    info.className = 'stem-info';
    const nameEl = document.createElement('span');
    nameEl.className = 'stem-name';
    nameEl.textContent = item.name;
    const subEl = document.createElement('span');
    subEl.className = 'stem-role';
    subEl.textContent = item.sub;
    info.append(nameEl, subEl);

    const stepper = document.createElement('div');
    stepper.className = 'stepper';
    const decBtn = document.createElement('button');
    decBtn.type = 'button';
    decBtn.className = 'step-btn';
    decBtn.textContent = '−';
    decBtn.addEventListener('click', () => {
      if (state.bouquet[item.key] <= 0) return;
      state.bouquet[item.key] -= 1;
      syncBouquetGreeneryList();
      rebuildCurrentGeometry(false);
    });

    const cntEl = document.createElement('span');
    cntEl.className = 'step-count';
    cntEl.textContent = String(state.bouquet[item.key]);

    const incBtn = document.createElement('button');
    incBtn.type = 'button';
    incBtn.className = 'step-btn';
    incBtn.textContent = '+';
    incBtn.addEventListener('click', () => {
      if (state.bouquet[item.key] >= item.max) return;
      state.bouquet[item.key] += 1;
      syncBouquetGreeneryList();
      rebuildCurrentGeometry(false);
    });

    stepper.append(decBtn, cntEl, incBtn);
    row.append(dot, info, stepper);
    listEl.appendChild(row);
  }
}

function clearPresetHighlight() {
  state.bouquet.preset = null;
  document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
}

function syncWrapModeUI() {
  const isWrapper = state.bouquet.wrapMode === 'wrapper';
  document.querySelectorAll('.seg-btn[data-wrap-mode]').forEach((btn) => {
    const active = btn.dataset.wrapMode === state.bouquet.wrapMode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-checked', String(active));
  });

  document.getElementById('ribbon-options').hidden = isWrapper;
  document.getElementById('wrapper-options').hidden = !isWrapper;
}

function renderWrappingSwatches() {
  const ribEl = document.getElementById('ribbon-swatches');
  ribEl.innerHTML = '';
  for (const p of RIBBON_PALETTES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `dot-swatch${p.hex.toLowerCase() === state.bouquet.ribbonColor.toLowerCase() ? ' active' : ''}`;
    b.style.background = p.hex;
    b.title = p.name;
    b.addEventListener('click', () => {
      state.bouquet.ribbonColor = p.hex;
      document.getElementById('ribbon-custom-color').value = p.hex;
      renderWrappingSwatches();
      if (state.mode === 'bouquet') rebuildCurrentGeometry(false);
    });
    ribEl.appendChild(b);
  }

  const wrapEl = document.getElementById('wrapper-swatches');
  wrapEl.innerHTML = '';
  for (const p of WRAPPER_PALETTES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `dot-swatch${p.hex.toLowerCase() === state.bouquet.wrapperColor.toLowerCase() ? ' active' : ''}`;
    b.style.background = p.hex;
    b.title = p.name;
    b.addEventListener('click', () => {
      state.bouquet.wrapperColor = p.hex;
      document.getElementById('wrapper-custom-color').value = p.hex;
      renderWrappingSwatches();
      if (state.mode === 'bouquet') rebuildCurrentGeometry(false);
    });
    wrapEl.appendChild(b);
  }

  const noteEl = document.getElementById('note-swatches');
  noteEl.innerHTML = '';
  for (const p of NOTE_PALETTES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `dot-swatch${p.hex.toLowerCase() === state.bouquet.noteColor.toLowerCase() ? ' active' : ''}`;
    b.style.background = p.hex;
    b.title = p.name;
    b.addEventListener('click', () => {
      state.bouquet.noteColor = p.hex;
      state.bouquet.noteInk = p.ink;
      renderWrappingSwatches();
      syncStickyNoteOverlay();
    });
    noteEl.appendChild(b);
  }
}

function applyBackground() {
  if (state.mode !== 'bouquet' || state.bouquet.bgMode === 'default') {
    document.body.style.background = '#000000';
    document.body.classList.remove('light-bg');
    return;
  }
  if (state.bouquet.bgMode === 'solid') {
    document.body.style.background = state.bouquet.bgColor;
    document.body.classList.toggle('light-bg', hexLuminance(state.bouquet.bgColor) > 0.52);
    return;
  }
  const a = state.bouquet.bgGradA;
  const b = state.bouquet.bgGradB;
  document.body.style.background = `linear-gradient(160deg, ${a} 0%, ${b} 100%)`;
  const avgLum = (hexLuminance(a) + hexLuminance(b)) * 0.5;
  document.body.classList.toggle('light-bg', avgLum > 0.52);
}

function syncBackgroundUI() {
  const mode = state.bouquet.bgMode;
  document.querySelectorAll('.seg-btn[data-bg-mode]').forEach((btn) => {
    const active = btn.dataset.bgMode === mode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-checked', String(active));
  });
  document.getElementById('bg-solid-options').hidden = mode !== 'solid';
  document.getElementById('bg-gradient-options').hidden = mode !== 'gradient';
  document.getElementById('bg-solid-custom').value = state.bouquet.bgColor;
  document.getElementById('bg-grad-a').value = state.bouquet.bgGradA;
  document.getElementById('bg-grad-b').value = state.bouquet.bgGradB;
  document.getElementById('bg-grad-a-hex').textContent = state.bouquet.bgGradA.toUpperCase();
  document.getElementById('bg-grad-b-hex').textContent = state.bouquet.bgGradB.toUpperCase();
  renderBackgroundSwatches();
}

function renderBackgroundSwatches() {
  const solidEl = document.getElementById('bg-solid-swatches');
  solidEl.innerHTML = '';
  for (const p of BG_SOLIDS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `dot-swatch${
      state.bouquet.bgMode === 'solid' && p.hex.toLowerCase() === state.bouquet.bgColor.toLowerCase() ? ' active' : ''
    }`;
    b.style.background = p.hex;
    b.title = p.name;
    b.addEventListener('click', () => {
      state.bouquet.bgMode = 'solid';
      state.bouquet.bgColor = p.hex;
      syncBackgroundUI();
      applyBackground();
    });
    solidEl.appendChild(b);
  }

  const gradEl = document.getElementById('bg-grad-swatches');
  gradEl.innerHTML = '';
  for (const p of BG_GRADIENTS) {
    const b = document.createElement('button');
    b.type = 'button';
    const match =
      state.bouquet.bgMode === 'gradient' &&
      p.a.toLowerCase() === state.bouquet.bgGradA.toLowerCase() &&
      p.b.toLowerCase() === state.bouquet.bgGradB.toLowerCase();
    b.className = `dot-swatch${match ? ' active' : ''}`;
    b.style.background = `linear-gradient(160deg, ${p.a} 0%, ${p.b} 100%)`;
    b.title = p.name;
    b.addEventListener('click', () => {
      state.bouquet.bgMode = 'gradient';
      state.bouquet.bgGradA = p.a;
      state.bouquet.bgGradB = p.b;
      syncBackgroundUI();
      applyBackground();
    });
    gradEl.appendChild(b);
  }
}

function applyModeLayout() {
  const isBouquet = state.mode === 'bouquet';
  const isShared = state.sharedViewer;
  const compact = isCompactViewport();

  document.body.classList.toggle('is-shared-viewer', isShared);

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    const active = btn.dataset.mode === state.mode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  panelSpecimen.hidden = isBouquet;
  panelBouquet.hidden = !isBouquet;

  const sheetOpen = isShared
    ? false
    : compact
      ? isBouquet
        ? state.panelOpen
        : state.specimenMobileSheetOpen
      : !isBouquet || state.panelOpen;

  studioPanel.style.transform = '';
  studioPanel.style.transition = '';
  studioPanel.classList.toggle('collapsed', !sheetOpen);

  const handleTitle = document.getElementById('sheet-handle-title');
  if (handleTitle) {
    handleTitle.textContent = isBouquet ? 'Custom Bouquet' : 'Flower Options';
  }

  specimenDock.classList.toggle('is-hidden', isShared || isBouquet || (compact && sheetOpen));
  document.getElementById('mobile-bouquet-bar').classList.toggle('is-hidden', isShared || !isBouquet || sheetOpen);

  document.getElementById('btn-share-link').hidden = isShared || !isBouquet;
  const toggleBtn = document.getElementById('btn-toggle-panel');
  toggleBtn.hidden = isShared || !isBouquet;
  toggleBtn.setAttribute('aria-expanded', String(state.panelOpen));
  toggleBtn.textContent = state.panelOpen ? 'Hide' : 'Customize';
}

function setStudioMode(mode) {
  if (state.mode === mode) return;
  state.mode = mode;
  state.sharedViewer = false;
  if (isCompactViewport()) {
    state.specimenMobileSheetOpen = false;
    if (mode === 'bouquet') state.panelOpen = false;
  }
  applyModeLayout();
  applyBackground();

  if (mode === 'bouquet') {
    syncBouquetFlowerList();
    syncBouquetGreeneryList();
    syncWrapModeUI();
    syncBackgroundUI();
  }
  rebuildCurrentGeometry(true, mode === 'bouquet' ? 1.0 : -1.0);
}

// Wire Event Listeners
document.querySelectorAll('.mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => setStudioMode(btn.dataset.mode));
});

document.querySelectorAll('.seg-btn[data-quality]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const q = btn.dataset.quality;
    if (state.qualityMode === q) return;
    state.qualityMode = q;
    syncQualityUI();
    handleResize();
    rebuildCurrentGeometry(false);
  });
});

document.getElementById('spec-primary-color').addEventListener('input', (e) => {
  const hex = e.target.value;
  state.colors[state.currentSpecies].primary = hex;
  document.getElementById('spec-primary-hex').textContent = hex.toUpperCase();
  syncSpecimenUI();
  syncBouquetFlowerList();
  rebuildCurrentGeometry(false);
});

document.getElementById('spec-accent-color').addEventListener('input', (e) => {
  const hex = e.target.value;
  state.colors[state.currentSpecies].accent = hex;
  document.getElementById('spec-accent-hex').textContent = hex.toUpperCase();
  syncSpecimenUI();
  rebuildCurrentGeometry(false);
});

document.getElementById('btn-reset-color').addEventListener('click', () => {
  const sp = getSpeciesMeta(state.currentSpecies);
  state.colors[sp.id] = { primary: sp.defaultPrimary, accent: sp.defaultAccent };
  syncSpecimenUI();
  syncBouquetFlowerList();
  rebuildCurrentGeometry(false);
});

document.getElementById('rng-breeze').addEventListener('input', (e) => {
  state.breeze = parseFloat(e.target.value);
  document.getElementById('val-breeze').textContent = `${state.breeze.toFixed(1)}x`;
});

document.getElementById('rng-bloom-size').addEventListener('input', (e) => {
  state.glow = parseFloat(e.target.value);
  document.getElementById('val-bloom-size').textContent = state.glow.toFixed(2);
});

function addCurrentFlowerToBouquet(triggerBtn) {
  const id = state.currentSpecies;
  const cur = state.bouquet.flowers[id] || 0;
  state.bouquet.flowers[id] = Math.min(5, cur + 1);
  clearPresetHighlight();
  updateSpecimenBouquetCount();
  syncBouquetFlowerList();

  if (triggerBtn) {
    const orig = triggerBtn.dataset.origLabel || triggerBtn.textContent.trim();
    triggerBtn.dataset.origLabel = orig;
    const countNow = state.bouquet.flowers[id];
    const sp = getSpeciesMeta(id);
    if (triggerBtn.id === 'mobile-btn-add') {
      triggerBtn.textContent = countNow >= 5 ? 'Max (5)' : `Added (${countNow})`;
    } else {
      triggerBtn.textContent = countNow >= 5 ? `Max 5 ${sp.name} in Bouquet` : `Added · ${countNow} ${sp.name} in Bouquet`;
    }
    clearTimeout(triggerBtn._timer);
    triggerBtn._timer = setTimeout(() => {
      triggerBtn.textContent = orig;
    }, 1700);
  }
}

document.getElementById('btn-add-to-bouquet').addEventListener('click', (e) => {
  addCurrentFlowerToBouquet(e.currentTarget);
});

document.getElementById('mobile-btn-add').addEventListener('click', (e) => {
  addCurrentFlowerToBouquet(e.currentTarget);
});

document.getElementById('mobile-primary-color').addEventListener('input', (e) => {
  const hex = e.target.value;
  state.colors[state.currentSpecies].primary = hex;
  syncSpecimenUI();
  syncBouquetFlowerList();
  rebuildCurrentGeometry(false);
});

document.getElementById('btn-go-to-bouquet').addEventListener('click', () => {
  state.panelOpen = !isCompactViewport();
  setStudioMode('bouquet');
});

document.getElementById('mobile-btn-customize-spec').addEventListener('click', () => {
  state.specimenMobileSheetOpen = true;
  applyModeLayout();
});

document.getElementById('mobile-btn-open-bouquet').addEventListener('click', () => {
  state.panelOpen = true;
  applyModeLayout();
});

document.querySelectorAll('.preset-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.preset;
    const preset = BOUQUET_PRESETS[key];
    if (!preset) return;
    state.bouquet.preset = key;
    state.bouquet.flowers = { ...preset.flowers };
    state.bouquet.ferns = preset.ferns;
    state.bouquet.eucalyptus = preset.eucalyptus;
    state.bouquet.leaves = preset.leaves;
    document.querySelectorAll('.preset-btn').forEach((b) => b.classList.toggle('active', b === btn));
    syncBouquetFlowerList();
    syncBouquetGreeneryList();
    rebuildCurrentGeometry(true, 1.0);
  });
});

document.getElementById('btn-clear-bouquet').addEventListener('click', () => {
  state.bouquet.flowers = { rose: 1, lily: 1 };
  state.bouquet.ferns = 2;
  state.bouquet.eucalyptus = 1;
  state.bouquet.leaves = 2;
  clearPresetHighlight();
  syncBouquetFlowerList();
  syncBouquetGreeneryList();
  rebuildCurrentGeometry(false);
});

document.querySelectorAll('.seg-btn[data-wrap-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.wrapMode;
    if (state.bouquet.wrapMode === mode) return;
    state.bouquet.wrapMode = mode;
    syncWrapModeUI();
    rebuildCurrentGeometry(false);
  });
});

document.getElementById('ribbon-custom-color').addEventListener('input', (e) => {
  state.bouquet.ribbonColor = e.target.value;
  renderWrappingSwatches();
  if (state.mode === 'bouquet' && state.bouquet.wrapMode === 'ribbon') rebuildCurrentGeometry(false);
});

document.getElementById('wrapper-custom-color').addEventListener('input', (e) => {
  state.bouquet.wrapperColor = e.target.value;
  renderWrappingSwatches();
  if (state.mode === 'bouquet' && state.bouquet.wrapMode === 'wrapper') rebuildCurrentGeometry(false);
});

document.querySelectorAll('.seg-btn[data-bg-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.bgMode;
    if (state.bouquet.bgMode === mode) return;
    state.bouquet.bgMode = mode;
    syncBackgroundUI();
    applyBackground();
  });
});

document.getElementById('bg-solid-custom').addEventListener('input', (e) => {
  state.bouquet.bgMode = 'solid';
  state.bouquet.bgColor = e.target.value;
  syncBackgroundUI();
  applyBackground();
});

document.getElementById('bg-grad-a').addEventListener('input', (e) => {
  state.bouquet.bgMode = 'gradient';
  state.bouquet.bgGradA = e.target.value;
  syncBackgroundUI();
  applyBackground();
});

document.getElementById('bg-grad-b').addEventListener('input', (e) => {
  state.bouquet.bgMode = 'gradient';
  state.bouquet.bgGradB = e.target.value;
  syncBackgroundUI();
  applyBackground();
});

const noteTextarea = document.getElementById('sticky-note-text');
const noteCharCount = document.getElementById('note-char-count');
noteTextarea.value = state.bouquet.noteText;
noteCharCount.textContent = `${state.bouquet.noteText.length}/120`;
noteTextarea.addEventListener('input', (e) => {
  state.bouquet.noteText = e.target.value;
  noteCharCount.textContent = `${state.bouquet.noteText.length}/120`;
  syncStickyNoteOverlay();
});

const togglePanelBtn = document.getElementById('btn-toggle-panel');
togglePanelBtn.addEventListener('click', () => {
  state.panelOpen = !state.panelOpen;
  applyModeLayout();
});

function dropDownMobileSheet() {
  if (state.mode === 'bouquet') {
    state.panelOpen = false;
  } else {
    state.specimenMobileSheetOpen = false;
  }
  applyModeLayout();
}

document.getElementById('btn-sheet-drop').addEventListener('click', dropDownMobileSheet);

// Touch drag-down gesture on mobile bottom sheet handle
const sheetHandleBar = document.getElementById('sheet-handle-bar');
let sheetDragStartY = 0;
let sheetDragging = false;
let sheetDragDy = 0;

sheetHandleBar.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button')) return;
  if (!isCompactViewport()) return;
  sheetDragging = true;
  sheetDragStartY = e.clientY;
  sheetDragDy = 0;
  studioPanel.style.transition = 'none';
  sheetHandleBar.setPointerCapture?.(e.pointerId);
});

sheetHandleBar.addEventListener('pointermove', (e) => {
  if (!sheetDragging) return;
  sheetDragDy = Math.max(0, e.clientY - sheetDragStartY);
  studioPanel.style.transform = `translateY(${sheetDragDy}px)`;
});

function endSheetDrag() {
  if (!sheetDragging) return;
  sheetDragging = false;
  studioPanel.style.transition = '';
  if (sheetDragDy > 44) {
    dropDownMobileSheet();
  } else {
    studioPanel.style.transform = '';
  }
}

sheetHandleBar.addEventListener('pointerup', endSheetDrag);
sheetHandleBar.addEventListener('pointercancel', endSheetDrag);

const infoBtn = document.getElementById('btn-info');
const infoModal = document.getElementById('info-modal');
function setInfoOpen(open) {
  infoModal.hidden = !open;
  infoBtn.setAttribute('aria-expanded', String(open));
}
infoBtn.addEventListener('click', () => setInfoOpen(infoModal.hidden));
document.getElementById('btn-close-info').addEventListener('click', () => setInfoOpen(false));
infoModal.addEventListener('click', (e) => {
  if (e.target === infoModal) setInfoOpen(false);
});

const pauseBtn = document.getElementById('btn-pause');
function togglePause() {
  state.paused = !state.paused;
  pauseBtn.textContent = state.paused ? 'Resume' : 'Pause';
}
pauseBtn.addEventListener('click', togglePause);

function downloadPngSnapshot() {
  const out = document.createElement('canvas');
  out.width = canvas.width;
  out.height = canvas.height;
  const ctx = out.getContext('2d');

  if (state.mode === 'bouquet' && state.bouquet.bgMode === 'solid') {
    ctx.fillStyle = state.bouquet.bgColor;
    ctx.fillRect(0, 0, out.width, out.height);
  } else if (state.mode === 'bouquet' && state.bouquet.bgMode === 'gradient') {
    const rad = (160 * Math.PI) / 180;
    const dx = Math.sin(rad);
    const dy = -Math.cos(rad);
    const half = (Math.abs(out.width * dx) + Math.abs(out.height * dy)) * 0.5;
    const cx = out.width * 0.5;
    const cy = out.height * 0.5;
    const g = ctx.createLinearGradient(cx - dx * half, cy - dy * half, cx + dx * half, cy + dy * half);
    g.addColorStop(0, state.bouquet.bgGradA);
    g.addColorStop(1, state.bouquet.bgGradB);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, out.width, out.height);
  } else {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, out.width, out.height);
  }

  ctx.drawImage(canvas, 0, 0);

  const link = document.createElement('a');
  const label = state.mode === 'bouquet' ? 'bouquet' : state.currentSpecies;
  link.download = `botanica-${label}.png`;
  link.href = out.toDataURL('image/png');
  link.click();
}

document.getElementById('btn-snapshot').addEventListener('click', downloadPngSnapshot);
document.getElementById('btn-panel-png').addEventListener('click', downloadPngSnapshot);
document.getElementById('mobile-btn-png').addEventListener('click', downloadPngSnapshot);
document.getElementById('btn-share-link').addEventListener('click', (e) => copyShareLink(e.currentTarget));
document.getElementById('btn-panel-share').addEventListener('click', (e) => copyShareLink(e.currentTarget));
document.getElementById('mobile-btn-share').addEventListener('click', (e) => copyShareLink(e.currentTarget));

document.getElementById('brand-home').addEventListener('click', (e) => {
  e.preventDefault();
  resetCameraView();
});

// ============================================================================
// CAMERA 360° ORBIT, SIDE ZOOM/ROTATE CONTROLS, PINCH ZOOM & ANIMATION LOOP
// ============================================================================
const hover = { x: 0, y: 0, tx: 0, ty: 0 };
const orbit = { yaw: 0, targetYaw: 0, pitch: 0, targetPitch: 0, autoRotate: false };
const zoom = { cur: 1.0, target: 1.0 };
const camLift = { curY: 0, curZoom: 1.0 };
let isDragging = false;
let lastX = 0;
let lastY = 0;
let pinchDist = 0;

const autoRotateBtn = document.getElementById('btn-auto-rotate');
function setAutoRotate(enabled) {
  orbit.autoRotate = Boolean(enabled);
  autoRotateBtn.classList.toggle('active', orbit.autoRotate);
  autoRotateBtn.setAttribute('aria-pressed', String(orbit.autoRotate));
}

function resetCameraView() {
  hover.tx = 0;
  hover.ty = 0;
  orbit.targetYaw = 0;
  orbit.targetPitch = 0;
  zoom.target = 1.0;
  setAutoRotate(false);
}

document.getElementById('btn-rotate-reset').addEventListener('click', resetCameraView);

// Continuous hold-or-tap Zoom +/- buttons
function bindHoldRepeat(btn, stepFn) {
  let holdTimer = null;
  let repeatTimer = null;
  const clear = () => {
    clearTimeout(holdTimer);
    clearInterval(repeatTimer);
  };
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    stepFn();
    holdTimer = setTimeout(() => {
      repeatTimer = setInterval(stepFn, 75);
    }, 260);
  });
  addEventListener('pointerup', clear);
  addEventListener('pointercancel', clear);
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      stepFn();
    }
  });
}

bindHoldRepeat(document.getElementById('btn-zoom-in'), () => {
  zoom.target = clamp(zoom.target * 1.15, 0.55, 2.35);
});
bindHoldRepeat(document.getElementById('btn-zoom-out'), () => {
  zoom.target = clamp(zoom.target / 1.15, 0.55, 2.35);
});

autoRotateBtn.addEventListener('click', () => {
  setAutoRotate(!orbit.autoRotate);
});

document.getElementById('btn-rotate-step').addEventListener('click', () => {
  orbit.targetYaw += Math.PI * 0.5;
});

let viewW = innerWidth;
let viewH = innerHeight;
function handleResize() {
  const sz = renderer.resize(state.qualityMode);
  viewW = sz.w;
  viewH = sz.h;
  applyModeLayout();
}
addEventListener('resize', handleResize);
handleResize();

canvas.addEventListener('pointerdown', (e) => {
  isDragging = true;
  lastX = e.clientX;
  lastY = e.clientY;
});
addEventListener('pointerup', () => {
  isDragging = false;
});
addEventListener('pointercancel', () => {
  isDragging = false;
});
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse' && !isDragging) {
    hover.tx = (e.clientX / Math.max(1, viewW)) * 2 - 1;
    hover.ty = (e.clientY / Math.max(1, viewH)) * 2 - 1;
  } else if (isDragging) {
    const dx = (e.clientX - lastX) / Math.max(1, viewW);
    const dy = (e.clientY - lastY) / Math.max(1, viewH);
    lastX = e.clientX;
    lastY = e.clientY;
    orbit.targetYaw += dx * 4.5;
    orbit.targetPitch = clamp(orbit.targetPitch + dy * 2.8, -1.05, 1.05);
  }
});

canvas.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches.length === 2) {
      isDragging = false;
      pinchDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  },
  { passive: true }
);

canvas.addEventListener(
  'touchmove',
  (e) => {
    if (e.touches.length === 2) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      if (pinchDist > 0) {
        zoom.target = clamp(zoom.target * (d / pinchDist), 0.55, 2.35);
      }
      pinchDist = d;
    }
  },
  { passive: true }
);

canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    zoom.target = clamp(zoom.target * Math.exp(-e.deltaY * 0.0012), 0.55, 2.35);
  },
  { passive: false }
);

addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !infoModal.hidden) {
    setInfoOpen(false);
    return;
  }
  if (e.target && ['TEXTAREA', 'INPUT'].includes(e.target.tagName)) return;
  if (e.key === ' ') {
    e.preventDefault();
    togglePause();
  } else if (e.key === '+' || e.key === '=') {
    zoom.target = clamp(zoom.target * 1.15, 0.55, 2.35);
  } else if (e.key === '-' || e.key === '_') {
    zoom.target = clamp(zoom.target / 1.15, 0.55, 2.35);
  } else if (e.key === 'ArrowRight' && state.mode === 'specimen') {
    const idx = SPECIES_CATALOG.findIndex((x) => x.id === state.currentSpecies);
    const next = SPECIES_CATALOG[(idx + 1) % SPECIES_CATALOG.length];
    state.currentSpecies = next.id;
    syncSpecimenUI();
    rebuildCurrentGeometry(true, 1.0);
  } else if (e.key === 'ArrowLeft' && state.mode === 'specimen') {
    const idx = SPECIES_CATALOG.findIndex((x) => x.id === state.currentSpecies);
    const next = SPECIES_CATALOG[(idx - 1 + SPECIES_CATALOG.length) % SPECIES_CATALOG.length];
    state.currentSpecies = next.id;
    syncSpecimenUI();
    rebuildCurrentGeometry(true, -1.0);
  }
});

// Initialize UI & Initial Scene
renderSpeciesBar();
syncQualityUI();
applyModeLayout();
applyBackground();
syncSpecimenUI();
syncBouquetFlowerList();
syncBouquetGreeneryList();
renderWrappingSwatches();
syncWrapModeUI();
syncBackgroundUI();
executeBuild();

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    if (state.mode === 'bouquet' && state.bouquet.wrapMode === 'wrapper') {
      syncStickyNoteOverlay();
    }
  });
}

let t = 0;
let lastTime = performance.now();
function frameLoop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!state.paused) t += dt * Math.max(0.15, state.breeze);
  if (orbit.autoRotate && !isDragging) {
    orbit.targetYaw += dt * 0.68;
  }

  if (bloom.phase === 'closing') {
    bloom.progress = Math.max(0.0, bloom.progress - dt / 0.36);
    if (bloom.progress <= 0.0) {
      if (bloom.pendingAction) {
        bloom.pendingAction();
        bloom.pendingAction = null;
      }
      bloom.phase = 'opening';
    }
  } else if (bloom.phase === 'opening') {
    bloom.progress = Math.min(1.0, bloom.progress + dt / 1.05);
    if (bloom.progress >= 1.0) bloom.phase = 'idle';
  }

  hover.x += (hover.tx - hover.x) * 0.06;
  hover.y += (hover.ty - hover.y) * 0.06;
  orbit.yaw += (orbit.targetYaw - orbit.yaw) * 0.12;
  orbit.pitch += (orbit.targetPitch - orbit.pitch) * 0.12;
  zoom.cur += (zoom.target - zoom.cur) * 0.10;

  const ay = Math.sin(t * 0.22) * 0.07 + hover.x * 0.14 + orbit.yaw;
  const ax = Math.sin(t * 0.16 + 1.0) * 0.03 + hover.y * 0.08 + orbit.pitch;
  const cy = Math.cos(ay);
  const sy = Math.sin(ay);
  const cx = Math.cos(ax);
  const sx = Math.sin(ax);

  const R = [
    cy, sx * sy, -cx * sy,
    0, cx, sx,
    sy, -sx * cy, cx * cy
  ];

  const mobileSheetOpen = isCompactViewport() && !studioPanel.classList.contains('collapsed');
  const targetLiftY = mobileSheetOpen ? (state.mode === 'bouquet' ? 1.05 : 0.92) : 0.0;
  const targetLiftZoom = mobileSheetOpen ? 0.84 : 1.0;
  camLift.curY += (targetLiftY - camLift.curY) * 0.12;
  camLift.curZoom += (targetLiftZoom - camLift.curZoom) * 0.12;

  const baseMeta = currentMeta();
  const renderMeta =
    camLift.curY > 0.005
      ? { ...baseMeta, camY: baseMeta.camY + camLift.curY }
      : baseMeta;

  renderer.render({
    R,
    t,
    meta: renderMeta,
    zoomCur: zoom.cur * camLift.curZoom,
    bloomProgress: bloom.progress,
    bloomDir: bloom.dir,
    breeze: state.breeze,
    glow: state.glow,
    qualityMode: state.qualityMode
  });

  requestAnimationFrame(frameLoop);
}

requestAnimationFrame(frameLoop);
