// Custom 3D Bouquet Atelier: Collision-Free Tiered Floral Dome Packing,
// Ferns, Eucalyptus, Dense Silk Ribbon Bow & Opaque Stratified Paper Wrapper

import {
  TAU, rand, rnd, clamp, smooth, mix3, norm, LIGHT,
  PTS, surfSamples, put
} from './math.js';
import { hexToRgb01 } from './colors.js';
import { addStem, addLeaf, addFernFrond, addEucalyptusSprig, addConnections } from './species/foliage.js';
import {
  addLily, addRose, addSpiderUmbel, addSunflower, addLavenderSpike, addHydrangeaHead
} from './species/classic.js';
import {
  addPeony, addOrchidBloom, addTulip, addDahlia, addSakuraSpray, addBabysBreathCloud
} from './species/exotic.js';

export const BOUQUET_PRESETS = {
  signature: {
    flowers: {
      lily: 1,
      rose: 2,
      peony: 1,
      tulip: 1,
      lavender: 2,
      hydrangea: 1,
      babysbreath: 1
    },
    ferns: 4,
    eucalyptus: 3,
    leaves: 4
  },
  romantic: {
    flowers: {
      rose: 3,
      peony: 2,
      orchid: 1,
      sakura: 1,
      babysbreath: 2
    },
    ferns: 3,
    eucalyptus: 4,
    leaves: 4
  },
  woodland: {
    flowers: {
      orchid: 2,
      lily: 1,
      spider: 1,
      lavender: 2,
      dahlia: 1
    },
    ferns: 6,
    eucalyptus: 4,
    leaves: 5
  },
  sunrise: {
    flowers: {
      sunflower: 2,
      tulip: 2,
      dahlia: 2,
      rose: 1,
      babysbreath: 1
    },
    ferns: 4,
    eucalyptus: 2,
    leaves: 4
  }
};

// ============================================================================
// 3D SILK RIBBON BAND + DOUBLE-LOOP BOW + DRAPING TAILS (DENSE STRATIFIED)
// ============================================================================
function addSilkRibbon(waistCenter, hexColor, qualityScale = 1.0) {
  const base = hexToRgb01(hexColor);
  const dark = mix3(base, [0.02, 0.01, 0.02], 0.56);
  const highlight = mix3(base, [1.0, 0.96, 0.94], 0.42);
  const waistR = 0.22;
  const bandH = 0.26;

  // 1. Dense stratified ribbon wrap around gathered stems
  const rows = Math.round(54 * Math.sqrt(qualityScale));
  const cols = Math.round(180 * Math.sqrt(qualityScale));
  for (let rIdx = 0; rIdx < rows; rIdx++) {
    for (let cIdx = 0; cIdx < cols; cIdx++) {
      const u = (rIdx + rand()) / rows;
      const th = ((cIdx + rand()) / cols) * TAU;
      const y = waistCenter[1] + (u - 0.5) * bandH;
      const pinch = 1.0 - 0.10 * Math.exp(-Math.pow((u - 0.5) * 4.2, 2));
      const r = (waistR + 0.014 * Math.sin(th * 3.0 + u * 4.0)) * pinch;
      const p = [waistCenter[0] + Math.cos(th) * r, y, waistCenter[2] + Math.sin(th) * r];
      const n = norm([Math.cos(th), (u - 0.5) * 0.25, Math.sin(th)]);

      const edge = smooth(0.38, 0.5, Math.abs(u - 0.5));
      const pleat = 0.5 + 0.5 * Math.sin(u * 26.0 + th * 2.0);
      let c = mix3(dark, base, 0.35 + 0.65 * pleat);
      c = mix3(c, highlight, edge * 0.45);
      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const sh = 0.48 + 0.68 * diff;
      put(PTS, p, c.map((x) => Math.min(1, x * sh)), n, rand(), 0.92);
      if ((rIdx * cols + cIdx) % 28 === 0) surfSamples.push(p);
    }
  }

  const bowC = [waistCenter[0], waistCenter[1] + 0.01, waistCenter[2] + waistR + 0.03];

  // 2. Central pinched satin knot
  const nKnot = Math.round(2200 * qualityScale);
  for (let i = 0; i < nKnot; i++) {
    const u = rnd(-1, 1);
    const v = rnd(-1, 1);
    const bulge = Math.sqrt(Math.max(0.05, 1.0 - u * u * 0.55));
    const p = [
      bowC[0] + u * 0.072,
      bowC[1] + v * 0.060 * bulge,
      bowC[2] + 0.048 * bulge * (1.0 - 0.35 * v * v)
    ];
    const n = norm([u * 0.5, v * 0.4, 0.9]);
    const c = mix3(dark, highlight, 0.35 + 0.55 * Math.max(0, 1 - Math.abs(u)));
    put(PTS, p, c, n, rand(), 0.94);
  }

  // 3. Left & Right Sculpted Satin Bow Loops
  for (const sgn of [-1, 1]) {
    for (let layer = 0; layer < 2; layer++) {
      const nLoop = Math.round((layer === 0 ? 4400 : 2800) * qualityScale);
      const loopLen = layer === 0 ? 0.38 : 0.27;
      const loopW = layer === 0 ? 0.145 : 0.105;
      const tiltY = layer === 0 ? 0.08 : 0.17;

      for (let i = 0; i < nLoop; i++) {
        const t = rand();
        const w = rnd(-1, 1);
        const ang = t * TAU;
        const loopR = loopLen * Math.sin(t * Math.PI);
        const lx = sgn * (0.04 + loopR);
        const ly =
          Math.sin(ang) * 0.075 +
          tiltY * Math.sin(t * Math.PI) +
          w * loopW * (0.35 + 0.65 * Math.sin(t * Math.PI));
        const lz = 0.055 * Math.sin(t * Math.PI) + Math.cos(ang) * 0.038 + 0.02 * w * w;
        const p = [bowC[0] + lx, bowC[1] + ly, bowC[2] + lz];
        const n = norm([sgn * Math.cos(ang) * 0.3, Math.sin(ang) * 0.65, 0.72]);

        const edge = smooth(0.75, 1.0, Math.abs(w));
        let c = mix3(dark, base, 0.30 + 0.70 * Math.sin(t * Math.PI));
        c = mix3(c, highlight, edge * 0.5 + 0.25 * Math.pow(Math.sin(t * Math.PI), 2));
        const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
        const sh = 0.45 + 0.75 * diff;
        put(PTS, p, c.map((x) => Math.min(1, x * sh)), n, rand(), 0.95);
      }
    }
  }

  // 4. Two Graceful Draping Ribbon Tails with V-notched ends
  for (const sgn of [-1, 1]) {
    const tailLen = sgn < 0 ? 0.90 : 0.80;
    const spreadX = sgn * (sgn < 0 ? 0.25 : 0.21);
    const nTail = Math.round(4200 * qualityScale);
    for (let i = 0; i < nTail; i++) {
      const u = Math.pow(rand(), 0.92);
      const w = rnd(-1, 1);
      if (u > 0.92 && Math.abs(w) < ((u - 0.92) / 0.08) * 0.65) continue;

      const ribbonW = 0.058 + 0.026 * u;
      const sway = Math.sin(u * 4.5 + sgn) * 0.045 * u;
      const waveZ = Math.cos(u * 5.2) * 0.035 * u;
      const cx = bowC[0] + spreadX * Math.pow(u, 0.82) + sway;
      const cy = bowC[1] - 0.04 - u * tailLen;
      const cz = bowC[2] + 0.03 - 0.08 * u + waveZ;

      const twist = sgn * 0.45 * u;
      const p = [cx + Math.cos(twist) * w * ribbonW, cy, cz + Math.sin(twist) * w * ribbonW];
      const n = norm([sgn * 0.25, 0.15, 0.95]);
      const edge = smooth(0.76, 1.0, Math.abs(w));
      let c = mix3(dark, base, 0.4 + 0.55 * (1 - 0.35 * u));
      c = mix3(c, highlight, edge * 0.48 + 0.22 * Math.max(0, Math.sin(u * 6.0)));
      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const sh = 0.48 + 0.72 * diff;
      put(PTS, p, c.map((x) => Math.min(1, x * sh)), n, rand(), 0.94);
    }
  }
}

// ============================================================================
// 3D OPAQUE STRATIFIED PAPER WRAPPER CONE + TISSUE COLLAR + TWINE TIE
// ============================================================================
function addPaperWrapper(waistCenter, hexColor, qualityScale = 1.0, domeRadius = 1.0) {
  const base = hexToRgb01(hexColor);
  const dark = mix3(base, [0.05, 0.04, 0.03], 0.54);
  const lite = mix3(base, [1.0, 0.98, 0.94], 0.34);

  const yBot = -2.32;
  const yTop = 0.52;
  const waistY = waistCenter[1];
  const uWaist = (waistY - yBot) / (yTop - yBot);
  const collarExpand = 0.86 * Math.max(1.0, domeRadius * 0.95);

  // Stratified 2D grid coverage eliminates Poisson transparency holes!
  const uSteps = Math.round(175 * Math.sqrt(qualityScale));
  const thSteps = Math.round(380 * Math.sqrt(qualityScale));

  for (let ui = 0; ui < uSteps; ui++) {
    for (let ti = 0; ti < thSteps; ti++) {
      const u = (ui + rand()) / uSteps;
      const y = yBot + u * (yTop - yBot);
      const th = -Math.PI * 0.92 + ((ti + rand()) / thSteps) * (Math.PI * 2.12);

      let r;
      if (u < uWaist) {
        const s = (uWaist - u) / uWaist;
        r = 0.24 + 0.28 * Math.pow(s, 1.12);
      } else {
        const s = (u - uWaist) / (1.0 - uWaist);
        r = 0.24 + collarExpand * Math.pow(s, 0.90);
      }

      const zFront = Math.sin(th);
      if (u > 0.56 && zFront > 0.12) {
        const cutThreshold = 0.56 + 0.38 * (1.0 - zFront);
        if (u > cutThreshold) continue;
      }

      const pleat = 0.030 * Math.abs(Math.sin(th * 5.0 + u * 1.4)) * (0.35 + 0.65 * Math.abs(u - uWaist));
      const overlapOffset = th > Math.PI * 0.52 ? 0.026 : 0.0;
      const rad = r + pleat + overlapOffset;

      const p = [
        waistCenter[0] + Math.cos(th) * rad,
        y,
        waistCenter[2] + Math.sin(th) * rad * 0.88
      ];
      const n = norm([Math.cos(th), -0.18, Math.sin(th)]);

      const grain = 0.94 + 0.06 * Math.sin(p[0] * 48.0 + p[1] * 35.0);
      const creaseShade = 0.82 + 0.28 * Math.abs(Math.sin(th * 5.0 + u * 1.4));
      let c = mix3(dark, base, 0.38 + 0.62 * u);
      if (u > 0.88 || Math.abs(th - Math.PI * 0.52) < 0.08) c = mix3(c, lite, 0.42);
      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const sh = (0.44 + 0.68 * diff) * grain * creaseShade;
      put(PTS, p, c.map((x) => Math.min(1, x * sh)), n, rand(), 0.26);
      if ((ui * thSteps + ti) % 45 === 0) surfSamples.push(p);
    }
  }

  // Dense inner lining / backing on front collar so stems never peek through paper folds
  const linU = Math.round(80 * Math.sqrt(qualityScale));
  const linT = Math.round(140 * Math.sqrt(qualityScale));
  for (let ui = 0; ui < linU; ui++) {
    for (let ti = 0; ti < linT; ti++) {
      const u = (ui + rand()) / linU;
      if (u > 0.54) continue;
      const y = yBot + u * (yTop - yBot);
      const th = ((ti + rand()) / linT) * TAU;
      const s = u < uWaist ? (uWaist - u) / uWaist : (u - uWaist) / (1.0 - uWaist);
      const r = u < uWaist ? 0.22 + 0.26 * Math.pow(s, 1.12) : 0.22 + collarExpand * Math.pow(s, 0.90);
      const p = [
        waistCenter[0] + Math.cos(th) * (r - 0.018),
        y,
        waistCenter[2] + Math.sin(th) * (r - 0.018) * 0.88
      ];
      put(PTS, p, dark, norm([Math.cos(th), 0, Math.sin(th)]), rand(), 0.15);
    }
  }

  // 2. Dense Inner Cream Tissue Paper Collar Peeking Behind Blooms
  const tissueCol = [0.95, 0.93, 0.88];
  const tissueShade = [0.76, 0.72, 0.66];
  const tisU = Math.round(75 * Math.sqrt(qualityScale));
  const tisT = Math.round(180 * Math.sqrt(qualityScale));
  for (let ui = 0; ui < tisU; ui++) {
    for (let ti = 0; ti < tisT; ti++) {
      const u = (ui + rand()) / tisU;
      const th = -Math.PI * 0.96 + ((ti + rand()) / tisT) * (Math.PI * 1.12);
      const y = 0.14 + u * 0.64 + 0.06 * Math.sin(th * 7.0);
      const rad = (0.78 + 0.38 * u + 0.045 * Math.sin(th * 9.0 + u * 4.0)) * Math.max(1.0, domeRadius * 0.92);
      const p = [
        waistCenter[0] + Math.cos(th) * rad,
        y,
        waistCenter[2] + Math.sin(th) * rad * 0.76 - 0.14
      ];
      const n = norm([Math.cos(th), 0.15, Math.sin(th)]);
      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const c = mix3(tissueShade, tissueCol, 0.4 + 0.6 * diff);
      put(PTS, p, c, n, rand(), 0.38);
    }
  }

  // 3. Natural Jute Twine Cord Tied Around Wrapper Waist
  const twineA = [0.70, 0.58, 0.40];
  const twineB = [0.42, 0.33, 0.20];
  for (let wrap = 0; wrap < 3; wrap++) {
    const wy = waistY - 0.035 + wrap * 0.034;
    const nTwine = Math.round(1400 * qualityScale);
    for (let i = 0; i < nTwine; i++) {
      const th = rnd(0, TAU);
      const r = 0.268 + 0.015 * Math.sin(th * 5.0);
      const p = [
        waistCenter[0] + Math.cos(th) * r,
        wy + Math.sin(th * 18.0) * 0.004,
        waistCenter[2] + Math.sin(th) * r * 0.9
      ];
      const n = norm([Math.cos(th), 0, Math.sin(th)]);
      const c = mix3(twineB, twineA, rand());
      put(PTS, p, c, n, rand(), 0.25);
    }
  }
}

// ============================================================================
// COLLISION-FREE TIERED DOME PACKING + BOUQUET BUILDER
// ============================================================================
const BLOOM_FOOTPRINT = {
  sunflower: 0.62,
  hydrangea: 0.60,
  lily: 0.58,
  peony: 0.56,
  dahlia: 0.54,
  rose: 0.52,
  tulip: 0.46,
  orchid: 0.50,
  spider: 0.56,
  sakura: 0.52,
  lavender: 0.36,
  babysbreath: 0.46
};

export function buildCustomBouquetScene(config) {
  const {
    flowers = {},
    colors = {},
    ferns = 4,
    eucalyptus = 3,
    leaves = 4,
    wrapMode = 'ribbon',
    ribbonColor = '#9e1b3b',
    wrapperColor = '#b8946c',
    qualityScale = 1.0
  } = config;

  const waist = [0.02, -1.24, 0.04];
  const root = [0.02, -2.54, -0.06];

  const focalOrder = ['sunflower', 'hydrangea', 'lily', 'peony', 'rose', 'dahlia', 'tulip', 'orchid'];
  const accentOrder = ['spider', 'lavender', 'sakura'];

  const focals = [];
  const accents = [];
  const fillers = [];

  for (const spId of focalOrder) {
    const count = Math.max(0, Math.min(5, flowers[spId] || 0));
    for (let k = 0; k < count; k++) focals.push({ spId });
  }
  for (const spId of accentOrder) {
    const count = Math.max(0, Math.min(5, flowers[spId] || 0));
    for (let k = 0; k < count; k++) accents.push({ spId });
  }
  const bbCount = Math.max(0, Math.min(5, flowers.babysbreath || 0));
  for (let k = 0; k < bbCount; k++) fillers.push({ spId: 'babysbreath' });

  const totalStems = focals.length + accents.length + fillers.length;
  const bloomScale = clamp(1.04 - totalStems * 0.020, 0.66, 0.98);
  const detail = clamp((totalStems > 11 ? 0.44 : totalStems > 7 ? 0.58 : 0.78) * qualityScale, 0.25, 1.05);

  // 1. Focal Dome Layout + Spring Repulsion (Zero Clutter!)
  const domeR = 0.72 + Math.min(0.95, Math.max(0, focals.length - 1) * 0.088);
  const golden = 2.3999632;

  const placedFocals = focals.map((item, i) => {
    const t = (i + 0.35) / Math.max(1, focals.length);
    const r = focals.length === 1 ? 0.0 : domeR * Math.sqrt(t);
    const th = i * golden + 0.45;
    return {
      spId: item.spId,
      x: Math.cos(th) * r,
      y: Math.sin(th) * r * 0.78, // screen-plane dome projection before spherical lift
      rad: (BLOOM_FOOTPRINT[item.spId] || 0.52) * bloomScale
    };
  });

  // Pairwise spring repulsion in the crown plane so blooms never collide
  for (let iter = 0; iter < 16; iter++) {
    for (let i = 0; i < placedFocals.length; i++) {
      for (let j = i + 1; j < placedFocals.length; j++) {
        const a = placedFocals[i];
        const b = placedFocals[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let dist = Math.hypot(dx, dy);
        const minDist = (a.rad + b.rad) * 0.96;
        if (dist < 1e-4) {
          dx = Math.cos(i * 1.7 + j);
          dy = Math.sin(i * 1.7 + j);
          dist = 1;
        }
        if (dist < minDist) {
          const push = (minDist - dist) * 0.46;
          const nx = dx / dist;
          const ny = dy / dist;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
        }
      }
    }
  }

  // Project relaxed focal coordinates onto a sculpted 3D spherical florist dome
  placedFocals.forEach((f, idx) => {
    const rNorm = clamp(Math.hypot(f.x, f.y) / Math.max(0.85, domeR * 1.25), 0, 1.25);
    const headX = f.x;
    const headY = 0.56 + f.y * 0.62 - 0.30 * rNorm * rNorm;
    const headZ = 0.48 - 0.42 * rNorm * rNorm + (idx % 2 === 0 ? 0.04 : -0.02);
    const headPos = [headX, headY, headZ];
    const axis = norm([headX * 0.46, 0.24 + f.y * 0.28, 0.84]);

    const th = Math.atan2(f.y, f.x) + 0.8;
    const waistCross = [waist[0] + Math.cos(th) * 0.12, waist[1], waist[2] + Math.sin(th) * 0.10];
    const stemEnd = [root[0] - Math.cos(th) * 0.16, root[1] + rnd(-0.08, 0.08), root[2] - Math.sin(th) * 0.12];
    const col = { ...(colors[f.spId] || {}), detail };

    addStem(headPos, waistCross, stemEnd, 0.024, Math.round(1600 * qualityScale));
    const L = bloomScale;
    if (f.spId === 'lily') addLily(headPos, axis, 0.88 * L, { n: Math.round(6200 * detail), ...col });
    else if (f.spId === 'rose') addRose(headPos, axis, 0.76 * L, { petals: 18, ...col });
    else if (f.spId === 'peony') addPeony(headPos, axis, 0.80 * L, { petals: 26, ...col });
    else if (f.spId === 'orchid') addOrchidBloom(headPos, axis, 0.76 * L, col);
    else if (f.spId === 'tulip') addTulip(headPos, axis, 0.82 * L, col);
    else if (f.spId === 'dahlia') addDahlia(headPos, axis, 0.76 * L, { florets: 50, ...col });
    else if (f.spId === 'sunflower') addSunflower(headPos, axis, 0.80 * L, { rays: 24, ...col });
    else if (f.spId === 'hydrangea') addHydrangeaHead(headPos, axis, 0.58 * L, { florets: 24, ...col });
  });

  // 2. Upper & Outer Accent Halo (Lavender, Sakura, Spider Lily)
  accents.forEach((item, i) => {
    const frac = accents.length === 1 ? 0.5 : i / (accents.length - 1);
    const arcAng = -Math.PI * 0.86 + frac * Math.PI * 0.72; // Fan across upper-left -> top -> upper-right
    const haloR = Math.max(0.95, domeR * 1.12) + (i % 2) * 0.18;
    const headX = Math.cos(arcAng) * haloR;
    const headY = 0.78 + Math.sin(-arcAng) * 0.42;
    const headZ = -0.06 + (i % 2) * 0.16;
    const waistCross = [waist[0] + Math.cos(arcAng) * 0.10, waist[1], waist[2] + Math.sin(arcAng) * 0.08];
    const stemEnd = [root[0] - Math.cos(arcAng) * 0.14, root[1] + rnd(-0.07, 0.07), root[2] - Math.sin(arcAng) * 0.10];
    const col = { ...(colors[item.spId] || {}), detail };

    if (item.spId === 'sakura') {
      addSakuraSpray(waistCross, [headX * 1.08, headY + 0.46, headZ], [headX * 0.78, headY + 0.1, headZ + 0.05], {
        blossoms: 7,
        ...col
      });
      addStem(waistCross, [(waistCross[0] + stemEnd[0]) * 0.5, -1.9, waistCross[2]], stemEnd, 0.020, Math.round(900 * qualityScale));
    } else if (item.spId === 'lavender') {
      const spkBase = [headX * 0.72, headY - 0.52, headZ - 0.04];
      const spkTop = [headX * 1.08, headY + 0.56, headZ + 0.04];
      const spkMid = [(spkBase[0] + spkTop[0]) * 0.5, (spkBase[1] + spkTop[1]) * 0.5, spkBase[2] + 0.05];
      addStem(spkBase, waistCross, stemEnd, 0.016, Math.round(1400 * qualityScale), [0.20, 0.32, 0.22], [0.42, 0.56, 0.42]);
      addStem(spkTop, spkMid, spkBase, 0.014, Math.round(800 * qualityScale), [0.24, 0.34, 0.28], [0.46, 0.58, 0.48]);
      addLavenderSpike(spkBase, spkTop, spkMid, 1.02, col);
    } else if (item.spId === 'spider') {
      const pos = [headX, headY - 0.10, headZ + 0.12];
      const axis = norm([headX * 0.42, 0.48, 0.76]);
      addStem(pos, waistCross, stemEnd, 0.022, Math.round(1600 * qualityScale));
      addSpiderUmbel(pos, axis, { count: 5, L: 0.52 * bloomScale, pedicel: 0.13, ptsPerTepal: Math.round(1150 * detail), ...col });
    }
  });

  // 3. Airy Baby's Breath Clouds Woven Around Outer Rim
  fillers.forEach((item, i) => {
    const ang = -Math.PI * 0.78 + ((i + 0.5) / Math.max(1, fillers.length)) * Math.PI * 1.56;
    const r = Math.max(0.75, domeR * 0.88);
    const crown = [Math.cos(ang) * r, 0.32 + Math.sin(ang * 2) * 0.28, 0.10 + Math.sin(ang) * 0.18];
    const stemEnd = [root[0] - Math.cos(ang) * 0.1, root[1], root[2]];
    addBabysBreathCloud(stemEnd, crown, 0.54, { sprigs: 22, ...(colors.babysbreath || {}), detail });
  });

  // 4. Ferns Framing the Bouquet Collar & Silhouette
  const fernReach = Math.max(1.42, domeR * 1.32);
  for (let f = 0; f < ferns; f++) {
    const fAng = -Math.PI * 0.92 + (f / Math.max(1, ferns - 1 || 1)) * Math.PI * 0.84 + (ferns === 1 ? Math.PI * 0.42 : 0);
    const sideX = Math.cos(fAng) * fernReach;
    const archY = 0.78 + 0.48 * Math.sin(-fAng);
    const backZ = -0.34 + 0.16 * Math.abs(Math.cos(fAng));
    const origin = [waist[0] + Math.cos(fAng) * 0.08, waist[1] + 0.08, waist[2] - 0.06];
    const tip = [sideX, archY, backZ];
    const ctrl = [sideX * 0.55, 0.25, backZ + 0.12];
    addFernFrond(origin, tip, ctrl, { width: 0.42, pinnae: 22, detail: Math.min(1, detail + 0.15) });
  }

  // 5. Eucalyptus Sprigs
  for (let e = 0; e < eucalyptus; e++) {
    const side = e % 2 === 0 ? -1 : 1;
    const tier = Math.floor(e / 2);
    const origin = [waist[0] + side * 0.06, waist[1] + 0.05, waist[2] - 0.02];
    const tip = [side * (0.98 + tier * 0.24), 0.72 - tier * 0.42, -0.18 + tier * 0.12];
    const ctrl = [side * 0.52, -0.12, -0.05];
    addEucalyptusSprig(origin, tip, ctrl, { pairs: 9, detail: Math.min(1, detail + 0.12) });
  }

  // 6. Broad Collar Leaves around Waist
  for (let l = 0; l < leaves; l++) {
    const az = (l * TAU) / Math.max(1, leaves) + 0.4;
    addLeaf(
      [waist[0] + Math.cos(az) * 0.08, waist[1] + 0.28, waist[2] + Math.sin(az) * 0.08],
      norm([Math.cos(az) * 0.68, 0.52, Math.sin(az) * 0.55 + 0.25]),
      az,
      0.74,
      0.28,
      [0.08, 0.24, 0.07],
      [0.24, 0.46, 0.14],
      Math.round(2200 * detail)
    );
  }

  // 7. Presentation: Mutually Exclusive Silk Ribbon vs. Opaque Paper Wrapper
  if (wrapMode === 'wrapper') {
    addPaperWrapper(waist, wrapperColor, qualityScale, domeR);
  } else {
    addSilkRibbon(waist, ribbonColor, qualityScale);
  }

  addConnections(Math.round(3800 * qualityScale), [1.0, 0.95, 0.94]);

  return {
    noteAnchor: [waist[0] + 0.16, waist[1] + 0.09, waist[2] + 0.36],
    camSpanX: Math.max(2.85, domeR * 2.45),
    camSpanY: Math.max(3.15, 2.85 + domeR * 0.38)
  };
}
