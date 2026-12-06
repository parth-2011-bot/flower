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
  addPeony, addOrchidBloom, addTulip, addDahlia, addSakuraSpray, addBabysBreathCloud,
  addCallaLily, addLotus, addBluebellSpray, addIris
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
      rose: 2,
      peony: 2,
      lotus: 1,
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
      iris: 1,
      orchid: 2,
      calla: 1,
      bluebell: 2,
      lavender: 1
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

  const yBot = -2.36;
  const yTop = 0.72;
  const waistY = waistCenter[1];
  const uWaist = (waistY - yBot) / (yTop - yBot);
  const collarExpand = 0.96 * Math.max(1.0, domeRadius * 0.96);

  // Stratified 2D grid coverage eliminates Poisson transparency holes!
  const uSteps = Math.round(182 * Math.sqrt(qualityScale));
  const thSteps = Math.round(390 * Math.sqrt(qualityScale));

  for (let ui = 0; ui < uSteps; ui++) {
    for (let ti = 0; ti < thSteps; ti++) {
      const u = (ui + rand()) / uSteps;
      const y = yBot + u * (yTop - yBot);
      const th = -Math.PI * 0.95 + ((ti + rand()) / thSteps) * (Math.PI * 2.18);

      let r;
      if (u < uWaist) {
        const s = (uWaist - u) / uWaist;
        r = 0.23 + 0.30 * Math.pow(s, 1.08);
      } else {
        const s = (u - uWaist) / (1.0 - uWaist);
        r = 0.23 + collarExpand * Math.pow(s, 0.88);
      }

      // Tailored V-cut front opening framing the blooms + crisp side wings
      const zFront = Math.sin(th);
      if (u > 0.50 && zFront > 0.04) {
        const cutThreshold = 0.50 + 0.42 * Math.pow(1.0 - zFront, 0.85);
        if (u > cutThreshold) continue;
      }

      // Sculpted paper pleats + diagonal florist wrap overlap
      const wingFlare = 0.055 * Math.pow(Math.max(0, Math.abs(Math.cos(th)) - 0.35), 1.4) * smooth(0.45, 0.95, u);
      const pleat = 0.026 * Math.abs(Math.sin(th * 6.0 + u * 1.6)) * (0.35 + 0.65 * Math.abs(u - uWaist));
      const overlapOffset = th > Math.PI * 0.50 ? 0.024 : 0.0;
      const rad = r + pleat + overlapOffset + wingFlare;

      const p = [
        waistCenter[0] + Math.cos(th) * rad,
        y,
        waistCenter[2] + Math.sin(th) * rad * 0.86
      ];
      const n = norm([Math.cos(th), -0.18, Math.sin(th)]);

      const grain = 0.94 + 0.06 * Math.sin(p[0] * 48.0 + p[1] * 35.0);
      const creaseShade = 0.82 + 0.28 * Math.abs(Math.sin(th * 6.0 + u * 1.6));
      let c = mix3(dark, base, 0.36 + 0.64 * u);
      if (u > 0.90 || Math.abs(th - Math.PI * 0.50) < 0.08) c = mix3(c, lite, 0.46);
      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const sh = (0.45 + 0.70 * diff) * grain * creaseShade;
      put(PTS, p, c.map((x) => Math.min(1, x * sh)), n, rand(), 0.26);
      if ((ui * thSteps + ti) % 45 === 0) surfSamples.push(p);
    }
  }

  // Dense inner lining / backing on front pocket & base so stems never peek through
  const linU = Math.round(85 * Math.sqrt(qualityScale));
  const linT = Math.round(145 * Math.sqrt(qualityScale));
  for (let ui = 0; ui < linU; ui++) {
    for (let ti = 0; ti < linT; ti++) {
      const u = (ui + rand()) / linU;
      if (u > 0.52) continue;
      const y = yBot + u * (yTop - yBot);
      const th = ((ti + rand()) / linT) * TAU;
      const s = u < uWaist ? (uWaist - u) / uWaist : (u - uWaist) / (1.0 - uWaist);
      const r = u < uWaist ? 0.21 + 0.27 * Math.pow(s, 1.08) : 0.21 + collarExpand * Math.pow(s, 0.88);
      const p = [
        waistCenter[0] + Math.cos(th) * (r - 0.018),
        y,
        waistCenter[2] + Math.sin(th) * (r - 0.018) * 0.86
      ];
      put(PTS, p, dark, norm([Math.cos(th), 0, Math.sin(th)]), rand(), 0.15);
    }
  }

  // 2. Layered Inner Cream Tissue Paper Collar Peeking Behind Blooms
  const tissueCol = [0.96, 0.94, 0.89];
  const tissueShade = [0.76, 0.72, 0.66];
  const tisU = Math.round(80 * Math.sqrt(qualityScale));
  const tisT = Math.round(190 * Math.sqrt(qualityScale));
  for (let ui = 0; ui < tisU; ui++) {
    for (let ti = 0; ti < tisT; ti++) {
      const u = (ui + rand()) / tisU;
      const th = -Math.PI * 0.98 + ((ti + rand()) / tisT) * (Math.PI * 1.18);
      const y = 0.18 + u * 0.72 + 0.07 * Math.sin(th * 8.0);
      const rad = (0.82 + 0.42 * u + 0.05 * Math.sin(th * 10.0 + u * 4.0)) * Math.max(1.0, domeRadius * 0.94);
      const p = [
        waistCenter[0] + Math.cos(th) * rad,
        y,
        waistCenter[2] + Math.sin(th) * rad * 0.76 - 0.14
      ];
      const n = norm([Math.cos(th), 0.15, Math.sin(th)]);
      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const c = mix3(tissueShade, tissueCol, 0.42 + 0.58 * diff);
      put(PTS, p, c, n, rand(), 0.38);
    }
  }

  // 3. Twine Cord Tied Around Wrapper Waist
  const twineA = [0.72, 0.60, 0.42];
  const twineB = [0.42, 0.33, 0.20];
  for (let wrap = 0; wrap < 3; wrap++) {
    const wy = waistY - 0.035 + wrap * 0.034;
    const nTwine = Math.round(1500 * qualityScale);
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
  sunflower: 0.54,
  lily: 0.54,
  lotus: 0.51,
  iris: 0.50,
  peony: 0.49,
  hydrangea: 0.48,
  orchid: 0.48,
  dahlia: 0.46,
  rose: 0.44,
  calla: 0.42,
  tulip: 0.38,
  spider: 0.50,
  sakura: 0.44,
  bluebell: 0.38,
  lavender: 0.34,
  babysbreath: 0.42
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

  const focalOrder = ['sunflower', 'lotus', 'hydrangea', 'lily', 'peony', 'iris', 'rose', 'dahlia', 'calla', 'tulip', 'orchid'];
  const accentOrder = ['spider', 'bluebell', 'lavender', 'sakura'];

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
  const bloomScale = clamp(1.02 - totalStems * 0.022, 0.62, 0.96);
  const detail = clamp((totalStems > 11 ? 0.52 : totalStems > 7 ? 0.66 : 0.84) * qualityScale, 0.30, 1.05);

  // 1. 3D Dome-Space Collision Solver (Zero Interpenetration, Zero Wide Gaps)
  const domeR = 0.62 + Math.min(0.88, Math.max(0, focals.length - 1) * 0.085);
  const golden = 2.3999632;

  const placedFocals = focals.map((item, i) => {
    const t = (i + 0.30) / Math.max(1, focals.length);
    const r = focals.length === 1 ? 0.0 : domeR * Math.sqrt(t);
    const th = i * golden + 0.45;
    return {
      spId: item.spId,
      x: Math.cos(th) * r,
      y: Math.sin(th) * r * 0.82,
      rad: (BLOOM_FOOTPRINT[item.spId] || 0.44) * bloomScale
    };
  });

  const domePos = (x, y) => {
    const rNorm = clamp(Math.hypot(x, y) / Math.max(0.85, domeR * 1.25), 0, 1.35);
    return [x, 0.56 + y, 0.48 - 0.38 * rNorm * rNorm];
  };

  // Phase A (0..27): gentle inward pull + separation; Phase B (28..43): strict zero-overlap pass
  for (let iter = 0; iter < 44; iter++) {
    for (let i = 0; i < placedFocals.length; i++) {
      for (let j = i + 1; j < placedFocals.length; j++) {
        const a = placedFocals[i];
        const b = placedFocals[j];
        const pa = domePos(a.x, a.y);
        const pb = domePos(b.x, b.y);
        let dx = pb[0] - pa[0];
        let dy = pb[1] - pa[1];
        const dz = pb[2] - pa[2];
        let d3 = Math.hypot(dx, dy, dz * 0.85);
        const minDist = (a.rad + b.rad) * 1.02;

        if (d3 < minDist) {
          let d2 = Math.hypot(dx, dy);
          if (d2 < 1e-4) {
            dx = Math.cos(i * 1.7 + j);
            dy = Math.sin(i * 1.7 + j);
            d2 = 1;
            d3 = 0;
          }
          const push = (minDist - d3) * 0.52;
          const nx = dx / d2;
          const ny = dy / d2;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
        }
      }
    }
    if (iter < 28) {
      for (const f of placedFocals) {
        f.x *= 0.990;
        f.y *= 0.990;
      }
    }
    for (const f of placedFocals) {
      // Keep lower blooms gracefully above the wrapper/ribbon waist
      if (f.y < -0.78) f.y = -0.78 + (f.y + 0.78) * 0.3;
    }
  }

  let actualCrownR = 0.72;
  placedFocals.forEach((f, idx) => {
    const [headX, headY, baseZ] = domePos(f.x, f.y);
    const headZ = baseZ + (idx % 2 === 0 ? 0.025 : -0.015);
    const headPos = [headX, headY, headZ];
    actualCrownR = Math.max(actualCrownR, Math.hypot(f.x, f.y) + f.rad);

    // Tilt each flower slightly outward along the dome normal so wide petals never intersect neighbors
    const axis = norm([headX * 0.60, (headY - 0.34) * 0.52 + 0.16, 0.78]);

    const th = Math.atan2(f.y, f.x) + 0.8;
    const waistCross = [waist[0] + Math.cos(th) * 0.11, waist[1], waist[2] + Math.sin(th) * 0.09];
    const stemEnd = [root[0] - Math.cos(th) * 0.15, root[1] + rnd(-0.08, 0.08), root[2] - Math.sin(th) * 0.11];
    const col = { ...(colors[f.spId] || {}), detail };

    addStem(headPos, waistCross, stemEnd, 0.024, Math.round(1600 * qualityScale));
    const L = bloomScale;
    if (f.spId === 'lily') addLily(headPos, axis, 0.88 * L, { n: Math.round(6400 * detail), ...col });
    else if (f.spId === 'rose') addRose(headPos, axis, 0.78 * L, { petals: 18, ...col });
    else if (f.spId === 'peony') addPeony(headPos, axis, 0.82 * L, { petals: 26, ...col });
    else if (f.spId === 'orchid') addOrchidBloom(headPos, axis, 0.78 * L, col);
    else if (f.spId === 'tulip') addTulip(headPos, axis, 0.84 * L, col);
    else if (f.spId === 'dahlia') addDahlia(headPos, axis, 0.78 * L, { florets: 52, ...col });
    else if (f.spId === 'sunflower') addSunflower(headPos, axis, 0.82 * L, { rays: 24, ...col });
    else if (f.spId === 'hydrangea') addHydrangeaHead(headPos, axis, 0.60 * L, { florets: 24, ...col });
    else if (f.spId === 'calla') addCallaLily(headPos, axis, 0.92 * L, col);
    else if (f.spId === 'lotus') addLotus(headPos, axis, 0.84 * L, col);
    else if (f.spId === 'iris') addIris(headPos, axis, 0.82 * L, col);
  });

  // 2. Upper & Outer Accent Halo (Collision-Checked Against Focal Dome & Peers)
  const placedAccents = accents.map((item, i) => {
    const frac = accents.length === 1 ? 0.5 : i / (accents.length - 1);
    const arcAng = -Math.PI * 0.88 + frac * Math.PI * 0.76;
    const haloR = Math.max(0.86, actualCrownR * 0.92) + (i % 2) * 0.14;
    return {
      spId: item.spId,
      arcAng,
      x: Math.cos(arcAng) * haloR,
      y: 0.74 + Math.sin(-arcAng) * 0.40,
      z: -0.06 + (i % 2) * 0.12,
      rad: (BLOOM_FOOTPRINT[item.spId] || 0.40) * bloomScale
    };
  });

  // Push accents outside focal bloom footprints and away from each other
  for (let pass = 0; pass < 16; pass++) {
    for (const ac of placedAccents) {
      for (const f of placedFocals) {
        const fp = domePos(f.x, f.y);
        let dx = ac.x - fp[0];
        let dy = ac.y - fp[1];
        const dz = ac.z - fp[2];
        const d3 = Math.hypot(dx, dy, dz * 0.8);
        const minD = f.rad + ac.rad * 0.85;
        if (d3 < minD) {
          let d2 = Math.hypot(dx, dy);
          if (d2 < 1e-4) {
            dx = Math.cos(ac.arcAng);
            dy = Math.sin(-ac.arcAng);
            d2 = 1;
          }
          const push = (minD - d3) * 0.65;
          ac.x += (dx / d2) * push;
          ac.y += (dy / d2) * push;
        }
      }
    }
    for (let i = 0; i < placedAccents.length; i++) {
      for (let j = i + 1; j < placedAccents.length; j++) {
        const a = placedAccents[i];
        const b = placedAccents[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        const d2 = Math.hypot(dx, dy) || 1e-4;
        const minD = (a.rad + b.rad) * 0.95;
        if (d2 < minD) {
          const push = (minD - d2) * 0.45;
          a.x -= (dx / d2) * push;
          a.y -= (dy / d2) * push;
          b.x += (dx / d2) * push;
          b.y += (dy / d2) * push;
        }
      }
    }
  }

  placedAccents.forEach((ac) => {
    const headX = ac.x;
    const headY = ac.y;
    const headZ = ac.z;
    const waistCross = [waist[0] + Math.cos(ac.arcAng) * 0.10, waist[1], waist[2] + Math.sin(ac.arcAng) * 0.08];
    const stemEnd = [root[0] - Math.cos(ac.arcAng) * 0.14, root[1] + rnd(-0.07, 0.07), root[2] - Math.sin(ac.arcAng) * 0.10];
    const col = { ...(colors[ac.spId] || {}), detail };

    if (ac.spId === 'sakura') {
      addSakuraSpray(waistCross, [headX * 1.04, headY + 0.40, headZ], [headX * 0.74, headY + 0.06, headZ + 0.05], {
        blossoms: 8,
        ...col
      });
      addStem(waistCross, [(waistCross[0] + stemEnd[0]) * 0.5, -1.9, waistCross[2]], stemEnd, 0.020, Math.round(900 * qualityScale));
    } else if (ac.spId === 'lavender') {
      const spkBase = [headX * 0.76, headY - 0.46, headZ - 0.02];
      const spkTop = [headX * 1.06, headY + 0.48, headZ + 0.04];
      const spkMid = [(spkBase[0] + spkTop[0]) * 0.5, (spkBase[1] + spkTop[1]) * 0.5, spkBase[2] + 0.05];
      addStem(spkBase, waistCross, stemEnd, 0.016, Math.round(1400 * qualityScale), [0.20, 0.32, 0.22], [0.42, 0.56, 0.42]);
      addStem(spkTop, spkMid, spkBase, 0.014, Math.round(800 * qualityScale), [0.24, 0.34, 0.28], [0.46, 0.58, 0.48]);
      addLavenderSpike(spkBase, spkTop, spkMid, 1.02, col);
    } else if (ac.spId === 'bluebell') {
      const tip = [headX * 1.04, headY + 0.42, headZ + 0.06];
      const ctrl = [headX * 0.66, headY - 0.14, headZ - 0.02];
      addStem(ctrl, waistCross, stemEnd, 0.016, Math.round(1200 * qualityScale), [0.16, 0.30, 0.16], [0.34, 0.52, 0.26]);
      addBluebellSpray(waistCross, tip, ctrl, 0.88, { bells: 9, ...col });
    } else if (ac.spId === 'spider') {
      const pos = [headX, headY - 0.06, headZ + 0.10];
      const axis = norm([headX * 0.48, 0.46, 0.75]);
      addStem(pos, waistCross, stemEnd, 0.022, Math.round(1600 * qualityScale));
      addSpiderUmbel(pos, axis, { count: 5, L: 0.52 * bloomScale, pedicel: 0.13, ptsPerTepal: Math.round(1200 * detail), ...col });
    }
  });

  // 3. Airy Baby's Breath Clouds Placed Cleanly Around Outer Rim (Outside Focal Cores)
  fillers.forEach((item, i) => {
    const ang = -Math.PI * 0.78 + ((i + 0.5) / Math.max(1, fillers.length)) * Math.PI * 1.56;
    const r = Math.max(0.84, actualCrownR * 0.94);
    let cx = Math.cos(ang) * r;
    let cy = 0.34 + Math.sin(ang * 2) * 0.26;
    const cz = -0.02 + Math.sin(ang) * 0.14;
    for (const f of placedFocals) {
      const fp = domePos(f.x, f.y);
      const dx = cx - fp[0];
      const dy = cy - fp[1];
      const d2 = Math.hypot(dx, dy) || 1e-4;
      const minD = f.rad + 0.24;
      if (d2 < minD) {
        cx += (dx / d2) * (minD - d2);
        cy += (dy / d2) * (minD - d2);
      }
    }
    const crown = [cx, cy, cz];
    const stemEnd = [root[0] - Math.cos(ang) * 0.1, root[1], root[2]];
    addBabysBreathCloud(stemEnd, crown, 0.44, { sprigs: 22, ...(colors.babysbreath || {}), detail });
  });

  // 4. Ferns Framing the Bouquet Collar & Silhouette
  const fernReach = Math.max(1.32, actualCrownR + 0.30);
  for (let f = 0; f < ferns; f++) {
    const fAng = -Math.PI * 0.92 + (f / Math.max(1, ferns - 1 || 1)) * Math.PI * 0.84 + (ferns === 1 ? Math.PI * 0.42 : 0);
    const sideX = Math.cos(fAng) * fernReach;
    const archY = 0.76 + 0.46 * Math.sin(-fAng);
    const backZ = -0.32 + 0.16 * Math.abs(Math.cos(fAng));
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
    const tip = [side * (Math.max(0.95, actualCrownR * 0.92) + tier * 0.20), 0.72 - tier * 0.38, -0.18 + tier * 0.12];
    const ctrl = [side * 0.48, -0.10, -0.04];
    addEucalyptusSprig(origin, tip, ctrl, { pairs: 9, detail: Math.min(1, detail + 0.12) });
  }

  // 6. Broad Collar Leaves around Waist
  for (let l = 0; l < leaves; l++) {
    const az = (l * TAU) / Math.max(1, leaves) + 0.4;
    addLeaf(
      [waist[0] + Math.cos(az) * 0.08, waist[1] + 0.28, waist[2] + Math.sin(az) * 0.08],
      norm([Math.cos(az) * 0.66, 0.52, Math.sin(az) * 0.54 + 0.25]),
      az,
      0.74,
      0.29,
      [0.08, 0.24, 0.07],
      [0.24, 0.46, 0.14],
      Math.round(2300 * detail)
    );
  }

  // 7. Presentation: Mutually Exclusive Silk Ribbon vs. Opaque Paper Wrapper
  if (wrapMode === 'wrapper') {
    addPaperWrapper(waist, wrapperColor, qualityScale, Math.max(0.92, actualCrownR * 0.88));
  } else {
    addSilkRibbon(waist, ribbonColor, qualityScale);
  }

  addConnections(Math.round(3800 * qualityScale), [1.0, 0.95, 0.94]);

  return {
    noteAnchor: [waist[0] + 0.04, waist[1] + 0.12, waist[2] + 0.44],
    camSpanX: Math.max(2.90, actualCrownR * 2.15),
    camSpanY: Math.max(3.25, 2.95 + actualCrownR * 0.36)
  };
}
