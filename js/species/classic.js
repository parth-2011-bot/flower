// Classic 6 Flower Species: Exact Reference Colors & Geometry + Live Color Editing
// Stargazer Lily, Garden Rose, Red Spider Lily, Sunflower, English Lavender, Mophead Hydrangea

import {
  TAU, rand, rnd, smooth, mix3, norm, cross, LIGHT,
  PTS, HAIR, FIL, surfSamples, put, frame, petalSurface
} from '../math.js';
import { deriveFloralPalette } from '../colors.js';
import { addStem, addLeaf, addConnections } from './foliage.js';

function isDefaultHex(opts, defPrimary, defAccent) {
  const p = (opts.primary || defPrimary).toLowerCase();
  const a = (opts.accent || defAccent).toLowerCase();
  return p === defPrimary.toLowerCase() && a === defAccent.toLowerCase();
}

// ============================================================================
// 1. STARGAZER LILY (Exact Reference Palette when default)
// ============================================================================
function addLilyPetal(fr, o, mode, nPts, nHair, pal, useRef) {
  const C = useRef
    ? {
        crimson: [0.82, 0.07, 0.27],
        pink: [0.95, 0.33, 0.52],
        pale: [1.0, 0.86, 0.91],
        deep: [0.46, 0.01, 0.14],
        nectar: [0.90, 0.82, 0.22],
        backPink: [0.80, 0.42, 0.55],
        backGreen: [0.66, 0.70, 0.34],
        wiltY: [0.88, 0.76, 0.26],
        wiltP: [0.74, 0.40, 0.50]
      }
    : {
        crimson: pal.main,
        pink: mix3(pal.main, pal.rim, 0.35),
        pale: pal.rim,
        deep: pal.deep,
        nectar: [0.90, 0.82, 0.22],
        backPink: pal.back,
        backGreen: [0.66, 0.70, 0.34],
        wiltY: [0.88, 0.76, 0.26],
        wiltP: mix3(pal.main, [0.74, 0.40, 0.50], 0.45)
      };

  const S = petalSurface(o);
  const spots = [];
  for (let i = 0; i < (mode === 'lily' ? 105 : 40); i++) {
    spots.push([0.07 + 0.62 * Math.pow(rand(), 1.25), rnd(-0.8, 0.8), rnd(0.004, 0.011) * o.L]);
  }
  for (let i = 0; i < nPts; i++) {
    const u = Math.pow(rand(), 0.85);
    const v = rnd(-1, 1);
    const av = Math.abs(v);
    const P = S.pos(u, v);
    const e = 0.004;
    const Pu = S.pos(u + e, v);
    const Pv = S.pos(u, v + e);
    let nl = norm(
      cross(
        [Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]],
        [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]
      )
    );
    const ni = S.inner(u);
    if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
    let n = fr.dir(nl);
    const W = fr.pt(P);
    const front = n[2] > 0;
    if (!front) n = [-n[0], -n[1], -n[2]];

    let c;
    if (mode === 'wilt') {
      c = mix3(C.wiltY, C.wiltP, smooth(0.25, 0.9, av) * 0.8 + 0.15 * Math.sin(u * 9 + v * 3));
      c = mix3(c, C.pale, smooth(0.86, 1, av) * 0.8);
    } else if (front) {
      c = mix3(C.crimson, C.pink, smooth(0.3, 0.85, av));
      if (av < 0.12 && u > 0.25) c = mix3(c, C.deep, 0.35 * (1 - av / 0.12));
      c = mix3(c, C.pale, Math.max(smooth(0.8, 1.0, av), smooth(0.86, 1, u) * 0.6));
      const nect = (1 - smooth(0.12, 0.5, u)) * (1 - smooth(0.08, 0.3 + 0.2 * (1 - u), av));
      c = mix3(c, C.nectar, nect);
    } else {
      c = mix3(C.backPink, C.backGreen, (1 - smooth(0.0, 0.35, av)) * 0.75);
      c = mix3(c, C.pale, smooth(0.8, 1, av) * 0.7);
    }
    if (front || mode === 'wilt') {
      const w = S.width(u);
      for (let s = 0; s < spots.length; s++) {
        const sp = spots[s];
        const du = (u - sp[0]) * o.L;
        const dv = (v - sp[1]) * w;
        if (du * du * 0.5 + dv * dv < sp[2] * sp[2]) {
          c = mix3(c, C.deep, mode === 'lily' ? 0.9 : 0.5);
          break;
        }
      }
    }
    const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    let sh = (0.36 + 0.8 * diff) * (0.55 + 0.45 * smooth(0, 0.3, u)) * (0.84 + 0.3 * rand());
    if (rand() < 0.04) sh *= 1.5;
    c = [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)];
    put(PTS, W, c, n, rand(), 0.42);
    if (i % 15 === 0) surfSamples.push(W);
  }
  for (let i = 0; i < nHair; i++) {
    const u = 0.06 + 0.94 * Math.pow(rand(), 0.8);
    const v = rand() < 0.5 ? -1 : 1;
    const P = S.pos(u, v);
    const Q = S.pos(Math.min(1.02, u + 0.03 * rnd(-1, 2)), v * 1.3);
    let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
    d = norm([d[0] + rnd(-0.45, 0.45), d[1] + rnd(-0.45, 0.45), d[2] + rnd(-0.45, 0.45)]);
    const len = o.L * rnd(0.025, 0.072) * (rand() < 0.08 ? 2.1 : 1);
    const W = fr.pt(P);
    const V = fr.dir(d).map((x) => x * len);
    const base = mode === 'wilt' ? [0.95, 0.88, 0.6] : useRef ? [0.97, 0.8, 0.86] : mix3(pal.main, pal.rim, 0.55);
    const seed = rand();
    put(HAIR, W, base, V, seed, 0);
    put(HAIR, W, useRef ? [1, 0.95, 0.96] : pal.rim, V, seed, 1);
  }
}

export function addLily(center, axis, L, opts = {}) {
  const useRef = isDefaultHex(opts, '#d92458', '#ffe3ec');
  const pal = deriveFloralPalette(opts.primary || '#d92458', opts.accent || '#ffe3ec');
  const fr = frame(center, axis);
  const base = rnd(0, TAU);
  const droop = !!opts.wilt;
  const n = opts.n || 11500;
  const hairN = Math.round((droop ? 320 : 540) * (opts.detail ?? 1));

  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < 3; i++) {
      const az = base + (i * TAU) / 3 + (k ? TAU / 6 : 0) + rnd(-0.12, 0.12);
      const o = {
        L: L * rnd(0.9, 1.06),
        W: L * (k ? rnd(0.2, 0.235) : rnd(0.15, 0.18)),
        az,
        phi0: droop ? rnd(0.05, 0.25) : rnd(0.7, 0.9),
        a1: droop ? rnd(0.3, 0.7) : rnd(0.9, 1.25),
        a2: droop ? rnd(0.2, 1.2) : rnd(1.2, 2.3),
        tw: rnd(-1.0, 1.0),
        bend: rnd(-0.18, 0.18),
        k: rnd(0.22, 0.4),
        ruf: rnd(0.16, 0.3),
        fr: rnd(16, 26),
        ph: rnd(0, TAU)
      };
      addLilyPetal(fr, o, droop ? 'wilt' : 'lily', k ? n : (n * 0.8) | 0, hairN, pal, useRef);
    }
  }
  if (!droop) {
    const sb = rnd(0, TAU);
    for (let i = 0; i < 7; i++) {
      const pist = i === 6;
      const a = pist ? rnd(0, TAU) : sb + (i * TAU) / 6 + rnd(-0.25, 0.25);
      const len = L * (pist ? 0.78 : rnd(0.55, 0.68));
      const spread = pist ? 0.12 : rnd(0.28, 0.42);
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const at = (t) => {
        const r = spread * len * t * t;
        const z = len * t * (1 - 0.15 * t);
        return [ca * r, sa * r, z];
      };
      for (let k = 0; k < 420; k++) {
        const t = rand();
        const p = at(t);
        const j = 0.007 * L;
        const c = pist ? [0.72, 0.8, 0.42] : mix3([0.80, 0.86, 0.36], [0.97, 0.80, 0.2], t);
        const sh = rnd(0.7, 1.15);
        put(
          PTS,
          fr.pt([p[0] + rnd(-j, j), p[1] + rnd(-j, j), p[2] + rnd(-j, j)]),
          c.map((x) => Math.min(1, x * sh)),
          fr.dir([ca, sa, 0.3]),
          rand(),
          0.35
        );
      }
      const tip = at(1);
      const t0 = at(0.96);
      const ax = norm([tip[0] - t0[0], tip[1] - t0[1], tip[2] - t0[2]]);
      const side = norm(cross(ax, [ca, sa, 0.3]));
      for (let k = 0; k < (pist ? 140 : 340); k++) {
        const s = rnd(-1, 1);
        const th = rnd(0, TAU);
        const rr = (pist ? 0.022 : 0.02) * L * Math.sqrt(1 - s * s);
        const along = pist ? ax : side;
        const o2 = cross(along, pist ? side : ax);
        const hl = (pist ? 0.02 : 0.075) * L;
        const p = [0, 1, 2].map(
          (q) =>
            tip[q] +
            along[q] * s * hl +
            (o2[q] * Math.cos(th) + (pist ? side[q] : ax[q]) * Math.sin(th)) * rr
        );
        const c = pist ? [0.45, 0.5, 0.22] : mix3([0.55, 0.2, 0.05], [0.9, 0.5, 0.15], rand());
        put(PTS, fr.pt(p), c, fr.dir(ax), rand(), 0.72);
      }
    }
  }
}

function addLilyBud(center, axis, L) {
  const fr = frame(center, axis);
  for (let i = 0; i < 7200; i++) {
    const s = rand();
    const th = rnd(0, TAU);
    const rib = Math.cos(3 * th);
    const rad = 0.17 * L * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.72)), 0.8) * (1 + 0.1 * rib);
    const p = fr.pt([rad * Math.cos(th), rad * Math.sin(th), s * L]);
    let n = fr.dir(norm([Math.cos(th), Math.sin(th), 0.25 - s * 0.5]));
    if (n[2] < 0) n = n.map((x) => -x);
    let c = mix3([0.28, 0.46, 0.14], [0.88, 0.84, 0.3], smooth(0.05, 0.55, s));
    if (rib < -0.75) c = mix3(c, [0.3, 0.4, 0.1], 0.6);
    const sh = (0.3 + 0.8 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2])) * rnd(0.85, 1.15);
    put(PTS, p, c.map((x) => Math.min(1, x * sh)), n, rand(), 0.45);
    if (i % 15 === 0) surfSamples.push(p);
    if (i % 24 === 0) {
      const d = fr.dir(norm([Math.cos(th) + rnd(-0.4, 0.4), Math.sin(th) + rnd(-0.4, 0.4), rnd(-0.3, 0.5)])).map(
        (x) => x * L * rnd(0.02, 0.05)
      );
      const seed = rand();
      put(HAIR, p, [0.9, 0.88, 0.5], d, seed, 0);
      put(HAIR, p, [1, 1, 0.85], d, seed, 1);
    }
  }
}

export function buildLilyScene(colorCfg) {
  const root = [0.12, -2.5, -0.35];
  const F = [
    { c: [-0.52, 0.80, 0.0], a: [-0.72, 0.28, 0.63], L: 1.15 },
    { c: [0.52, 0.18, 0.28], a: [0.3, 0.02, 0.95], L: 1.2 },
    { c: [-0.6, -0.85, 0.12], a: [-0.42, -0.5, 0.75], L: 1.18 }
  ];
  const wilt = { c: [0.78, -0.8, -0.1], a: [0.22, -0.95, 0.2], L: 0.95 };
  const bud = { c: [0.34, 1.2, -0.3], a: [0.25, 0.95, 0.15], L: 0.72 };
  for (const f of [...F, wilt, bud]) {
    const ax = norm(f.a);
    const back = [f.c[0] - ax[0] * 0.7, f.c[1] - ax[1] * 0.7 - 0.3, f.c[2] - ax[2] * 0.7];
    addStem(f.c, back, root, 0.032, 3600, [0.14, 0.30, 0.11], [0.28, 0.50, 0.18]);
  }
  addLeaf([0.05, 0.75, -0.3], [0.2, 0.9, 0.3], 0.3, 0.9, 0.14, [0.10, 0.26, 0.08], [0.32, 0.52, 0.18], 5200);
  addLeaf([0.1, -0.2, -0.3], [-0.1, 0.9, 0.3], 2.6, 0.85, 0.14, [0.10, 0.26, 0.08], [0.32, 0.52, 0.18], 5200);
  addLeaf([0.2, -0.5, -0.35], [0.5, 0.7, 0.3], 0.0, 0.95, 0.14, [0.10, 0.26, 0.08], [0.32, 0.52, 0.18], 5200);
  addLeaf([0.1, -1.4, -0.3], [-0.5, 0.6, 0.4], 3.3, 0.8, 0.14, [0.10, 0.26, 0.08], [0.32, 0.52, 0.18], 5200);
  addLeaf([0.55, 0.9, -0.4], [0.6, 0.6, 0.2], 0.4, 0.7, 0.14, [0.10, 0.26, 0.08], [0.32, 0.52, 0.18], 5200);
  addLilyBud(bud.c, bud.a, bud.L);
  addLily(wilt.c, wilt.a, wilt.L, { wilt: true, n: 7500, ...colorCfg });
  for (const f of F) addLily(f.c, f.a, f.L, { n: 11500, ...colorCfg });
  addConnections(5600, [1.0, 0.95, 0.93]);
}

// ============================================================================
// 2. GARDEN CABBAGE ROSE
// ============================================================================
export function addRose(center, axis, L, opts = {}) {
  const useRef = isDefaultHex(opts, '#c91233', '#ff96a8');
  const customPal = deriveFloralPalette(opts.primary || '#c91233', opts.accent || '#ff96a8');
  const fr = frame(center, axis);
  const nPetals = opts.petals || 22;
  const variant = opts.variant || 'crimson';
  const baseAz = rnd(0, TAU);
  const goldenAngle = 2.3999632;
  const detail = opts.detail ?? 1.0;

  const pal = !useRef
    ? { heart: customPal.heart, mid: customPal.main, rim: customPal.rim, dark: customPal.deep }
    : variant === 'blush'
    ? { heart: [0.76, 0.16, 0.30], mid: [0.96, 0.56, 0.66], rim: [1.00, 0.88, 0.90], dark: [0.46, 0.06, 0.16] }
    : variant === 'coral'
    ? { heart: [0.72, 0.08, 0.14], mid: [0.95, 0.28, 0.32], rim: [1.00, 0.64, 0.58], dark: [0.38, 0.02, 0.06] }
    : { heart: [0.44, 0.01, 0.08], mid: [0.84, 0.05, 0.18], rim: [0.98, 0.36, 0.48], dark: [0.24, 0.00, 0.04] };

  for (let i = 0; i < Math.round(1100 * detail); i++) {
    const s = rand();
    const th = rnd(0, TAU);
    const rad = (0.04 + 0.11 * Math.sin(Math.PI * Math.pow(s, 0.7))) * L;
    const p = fr.pt([rad * Math.cos(th), rad * Math.sin(th), (s - 1.0) * 0.16 * L]);
    const c = mix3([0.14, 0.30, 0.10], [0.32, 0.52, 0.18], rand());
    put(PTS, p, c, fr.dir([Math.cos(th), Math.sin(th), -0.3]), rand(), 0.28);
  }

  for (let s = 0; s < 5; s++) {
    const saz = baseAz + (s * TAU) / 5;
    addLeaf(
      fr.pt([0, 0, -0.02 * L]),
      fr.dir([0, 0, -1]),
      saz,
      L * 0.46,
      0.22,
      [0.14, 0.32, 0.10],
      [0.34, 0.54, 0.20],
      Math.round(750 * detail)
    );
  }

  for (let k = 0; k < Math.round(520 * detail); k++) {
    const th = rnd(0, TAU);
    const r = 0.085 * L * Math.sqrt(rand());
    const z = (0.06 + 0.14 * rand()) * L;
    const p = fr.pt([r * Math.cos(th), r * Math.sin(th), z]);
    const c = rand() < 0.6 ? [0.98, 0.82, 0.22] : [0.82, 0.44, 0.10];
    put(PTS, p, c, fr.dir([0, 0, 1]), rand(), 0.75);
  }

  for (let idx = 0; idx < nPetals; idx++) {
    const t = idx / Math.max(1, nPetals - 1);
    const az = baseAz + idx * goldenAngle;
    const pL = L * (0.48 + 0.54 * Math.pow(t, 0.72));
    const pW = pL * (0.64 + 0.28 * t);
    const o = {
      L: pL,
      W: pW,
      az,
      r0: 0.03 + 0.14 * t,
      wp1: 0.52,
      wp2: 0.48,
      phi0: 0.18 + 0.92 * Math.pow(t, 1.15),
      a1: 0.25 + 0.45 * t,
      a2: -0.15 + 1.05 * Math.pow(t, 1.5),
      tw: rnd(-0.22, 0.22),
      bend: rnd(-0.08, 0.08),
      k: 0.42 - 0.14 * t,
      ruf: 0.06 + 0.08 * t,
      fr: rnd(9, 14),
      ph: rnd(0, TAU),
      keel: 0.02
    };

    const S = petalSurface(o);
    const nPts = Math.round((2400 + 1800 * t) * detail);
    for (let i = 0; i < nPts; i++) {
      const u = Math.pow(rand(), 0.85);
      const v = rnd(-1, 1);
      const av = Math.abs(v);
      const P = S.pos(u, v);
      const e = 0.004;
      const Pu = S.pos(u + e, v);
      const Pv = S.pos(u, v + e);
      let nl = norm(
        cross(
          [Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]],
          [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]
        )
      );
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
      let n = fr.dir(nl);
      const W = fr.pt(P);
      if (n[2] < 0) n = [-n[0], -n[1], -n[2]];

      let c = mix3(pal.heart, pal.mid, smooth(0.10, 0.72, u) * (0.45 + 0.55 * t));
      c = mix3(c, pal.dark, (1.0 - t) * (1.0 - smooth(0.35, 0.95, u)) * 0.65);
      const rimMask = Math.max(smooth(0.76, 1.0, u), smooth(0.78, 1.0, av) * 0.75);
      c = mix3(c, pal.rim, rimMask * (0.45 + 0.45 * t));

      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      let sh = (0.38 + 0.80 * diff) * (0.52 + 0.48 * smooth(0.0, 0.40, u)) * (0.86 + 0.28 * rand());
      if (rimMask > 0.45 && rand() < 0.07) sh *= 1.45;
      put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], n, rand(), 0.34);
      if (i % 18 === 0) surfSamples.push(W);
    }

    const nHair = Math.round((95 + 85 * t) * detail);
    for (let i = 0; i < nHair; i++) {
      const u = 0.25 + 0.75 * Math.pow(rand(), 0.75);
      const v = rnd(-1, 1);
      if (u < 0.82 && Math.abs(v) < 0.85) continue;
      const P = S.pos(u, v);
      const Q = S.pos(Math.min(1.02, u + 0.03), v * 1.15);
      let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
      d = norm([d[0] + rnd(-0.4, 0.4), d[1] + rnd(-0.4, 0.4), d[2] + rnd(-0.4, 0.4)]);
      const W = fr.pt(P);
      const V = fr.dir(d).map((x) => x * pL * rnd(0.025, 0.065));
      const seed = rand();
      put(HAIR, W, pal.rim, V, seed, 0);
      put(HAIR, W, [1.0, 0.92, 0.94], V, seed, 1);
    }
  }
}

export function buildRoseScene(colorCfg) {
  const root = [0.04, -2.55, -0.25];
  const blooms = [
    { c: [-0.04, 0.26, 0.36], a: [-0.04, 0.34, 0.94], L: 1.02, petals: 24, variant: 'crimson' },
    { c: [-0.66, 0.72, 0.05], a: [-0.46, 0.48, 0.75], L: 0.86, petals: 21, variant: 'blush' },
    { c: [0.68, 0.56, 0.12], a: [0.46, 0.42, 0.78], L: 0.88, petals: 22, variant: 'coral' },
    { c: [-0.56, -0.68, 0.18], a: [-0.42, -0.18, 0.89], L: 0.84, petals: 20, variant: 'crimson' },
    { c: [0.6, -0.62, 0.14], a: [0.44, -0.16, 0.88], L: 0.82, petals: 20, variant: 'blush' }
  ];
  for (const b of blooms) {
    const ax = norm(b.a);
    const ctrl = [b.c[0] - ax[0] * 0.75, b.c[1] - ax[1] * 0.75 - 0.35, b.c[2] - ax[2] * 0.75 - 0.12];
    addStem(b.c, ctrl, root, 0.03, 3400, [0.12, 0.26, 0.09], [0.26, 0.46, 0.15]);
    addRose(b.c, b.a, b.L, { ...b, ...colorCfg });
  }
  addLeaf([-0.12, -1.25, -0.22], [-0.55, 0.72, 0.42], 3.1, 0.82, 0.26);
  addLeaf([0.14, -1.18, -0.2], [0.55, 0.72, 0.42], 0.1, 0.82, 0.26);
  addLeaf([-0.08, -0.45, -0.28], [-0.62, 0.65, 0.44], 2.8, 0.76, 0.25);
  addLeaf([0.12, -0.38, -0.26], [0.62, 0.65, 0.44], 0.3, 0.76, 0.25);
  addLeaf([0.0, -1.65, -0.16], [0.02, 0.82, 0.56], 1.5, 0.74, 0.25);
  addConnections(5400, [1.0, 0.92, 0.93]);
}

// ============================================================================
// 3. RED SPIDER LILY (LYCORIS RADIATA)
// ============================================================================
function addSpiderFloret(center, axis, L, umbelUpWorld, nPtsPerTepal, pal, useRef) {
  const fr = frame(center, axis);
  const baseAz = rnd(0, TAU);
  const C = useRef
    ? {
        scarlet: [0.88, 0.06, 0.18],
        crimson: [0.68, 0.02, 0.12],
        maroon: [0.42, 0.01, 0.08],
        coralRim: [1.0, 0.34, 0.42],
        rubyGlow: [1.0, 0.20, 0.28],
        throatGrn: [0.46, 0.58, 0.20],
        filament: [0.92, 0.07, 0.17],
        filTip: [1.0, 0.28, 0.32],
        anther: [0.98, 0.78, 0.22],
        pollen: [1.0, 0.94, 0.54]
      }
    : {
        scarlet: pal.main,
        crimson: pal.heart,
        maroon: pal.deep,
        coralRim: pal.rim,
        rubyGlow: mix3(pal.main, [1.0, 0.95, 0.95], 0.22),
        throatGrn: [0.46, 0.58, 0.20],
        filament: pal.main,
        filTip: pal.rim,
        anther: [0.98, 0.78, 0.22],
        pollen: [1.0, 0.94, 0.54]
      };

  for (let i = 0; i < 260; i++) {
    const t = rand();
    const th = rnd(0, TAU);
    const rad = (0.022 + 0.015 * t) * L;
    const p = fr.pt([rad * Math.cos(th), rad * Math.sin(th), -0.05 * L * (1 - t)]);
    put(PTS, p, mix3([0.28, 0.52, 0.20], C.crimson, smooth(0.32, 1.0, t)), fr.dir([Math.cos(th), Math.sin(th), 0]), rand(), 0.35);
  }

  for (let i = 0; i < 6; i++) {
    const az = baseAz + (i * TAU) / 6 + rnd(-0.10, 0.10);
    const o = {
      L: L * rnd(0.92, 1.08),
      W: L * rnd(0.064, 0.076),
      az,
      r0: 0.014,
      wp1: 0.72,
      wp2: 0.62,
      phi0: rnd(0.76, 0.98),
      a1: rnd(1.30, 1.65),
      a2: rnd(0.75, 1.25),
      tw: rnd(-0.55, 0.55),
      bend: rnd(-0.15, 0.15),
      k: -rnd(0.28, 0.42),
      ruf: rnd(0.28, 0.42),
      fr: rnd(28, 42),
      ph: rnd(0, TAU),
      keel: 0.15
    };
    const S = petalSurface(o);
    for (let j = 0; j < nPtsPerTepal; j++) {
      const u = Math.pow(rand(), 0.88);
      const v = rnd(-1, 1);
      const av = Math.abs(v);
      const P = S.pos(u, v);
      const e = 0.0032;
      const Pu = S.pos(u + e, v);
      const Pv = S.pos(u, v + e);
      let nl = norm(
        cross(
          [Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]],
          [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]
        )
      );
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
      let n = fr.dir(nl);
      const W = fr.pt(P);
      if (n[2] < 0) n = [-n[0], -n[1], -n[2]];

      const ruffleCrest = 0.5 + 0.5 * Math.sin(u * o.fr + o.ph + v * 1.55);
      let c = mix3(C.crimson, C.scarlet, 0.30 + 0.62 * smooth(0.10, 0.85, u));
      if (av < 0.24) c = mix3(c, C.rubyGlow, 0.56 * (1.0 - av / 0.24));
      c = mix3(c, C.maroon, (1.0 - ruffleCrest) * smooth(0.28, 0.96, av) * 0.68);
      const crestMask = smooth(0.58, 1.0, av) * (0.42 + 0.58 * ruffleCrest);
      c = mix3(c, C.coralRim, Math.max(crestMask, smooth(0.84, 1.0, u) * 0.52) * 0.74);
      c = mix3(c, C.throatGrn, (1.0 - smooth(0.0, 0.14, u)) * 0.72);

      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      let sh = (0.42 + 0.78 * diff) * (0.64 + 0.36 * smooth(0.0, 0.20, u)) * (0.86 + 0.28 * rand());
      if (crestMask > 0.45 && rand() < 0.11) sh *= 1.58;
      put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], n, rand(), 0.46);
      if (j % 18 === 0) surfSamples.push(W);
    }
    for (let j = 0; j < 150; j++) {
      const u = 0.06 + 0.94 * Math.pow(rand(), 0.80);
      const v = rand() < 0.5 ? -1 : 1;
      const P = S.pos(u, v);
      const Q = S.pos(Math.min(1.02, u + 0.03 * rnd(-1, 2)), v * 1.35);
      let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
      d = norm([d[0] + rnd(-0.46, 0.46), d[1] + rnd(-0.46, 0.46), d[2] + rnd(-0.46, 0.46)]);
      const W = fr.pt(P);
      const V = fr.dir(d).map((x) => x * o.L * rnd(0.03, 0.08));
      const seed = rand();
      put(HAIR, W, useRef ? [1.0, 0.38, 0.44] : C.coralRim, V, seed, 0);
      put(HAIR, W, [1.0, 0.86, 0.88], V, seed, 1);
    }
  }

  const sb = rnd(0, TAU);
  const worldSky = norm([umbelUpWorld[0] * 0.25, 0.96, umbelUpWorld[2] * 0.25 + 0.12]);
  const eX = fr.dir([1, 0, 0]);
  const eY = fr.dir([0, 1, 0]);
  const eZ = fr.dir([0, 0, 1]);
  const upLocal = norm([
    worldSky[0] * eX[0] + worldSky[1] * eX[1] + worldSky[2] * eX[2],
    worldSky[0] * eY[0] + worldSky[1] * eY[1] + worldSky[2] * eY[2],
    worldSky[0] * eZ[0] + worldSky[1] * eZ[1] + worldSky[2] * eZ[2]
  ]);
  for (let i = 0; i < 7; i++) {
    const isStyle = i === 6;
    const a = isStyle ? rnd(0, TAU) : sb + (i * TAU) / 6 + rnd(-0.14, 0.14);
    const len = L * (isStyle ? rnd(2.5, 2.8) : rnd(2.1, 2.6));
    const spread = isStyle ? rnd(0.24, 0.34) : rnd(0.38, 0.54);
    const upLift = isStyle ? rnd(0.56, 0.70) : rnd(0.42, 0.62);
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const at = (t) => {
      const r = spread * len * Math.pow(t, 1.08);
      const z = len * (0.68 * t - 0.28 * t * t);
      const lift = upLift * len * Math.pow(t, 1.95);
      return [ca * r + upLocal[0] * lift, sa * r + upLocal[1] * lift, z + upLocal[2] * lift];
    };
    const filSeed = rand();
    for (let s = 0; s < 22; s++) {
      const t0 = s / 22;
      const t1 = (s + 1) / 22;
      const c0 = mix3(C.crimson, C.filament, smooth(0.0, 0.45, t0));
      const c1 = mix3(c0, C.filTip, smooth(0.55, 1.0, t1));
      put(FIL, fr.pt(at(t0)), t0 > 0.92 ? mix3(c0, C.anther, (t0 - 0.92) / 0.08) : c0, [0, 0, 0], filSeed, t0 * 0.25);
      put(FIL, fr.pt(at(t1)), t1 > 0.92 ? mix3(c1, C.anther, (t1 - 0.92) / 0.08) : c1, [0, 0, 0], filSeed, t1 * 0.25);
    }
    for (let k = 0; k < 340; k++) {
      const t = Math.pow(rand(), 0.94);
      const p = at(t);
      const j = 0.0034 * L * (1 - 0.3 * t);
      const c = mix3(mix3(C.crimson, C.filament, smooth(0, 0.45, t)), C.filTip, smooth(0.65, 1, t));
      put(PTS, fr.pt([p[0] + rnd(-j, j), p[1] + rnd(-j, j), p[2] + rnd(-j, j)]), c, fr.dir([ca, sa, 0.5]), rand(), 0.55);
    }
    const tip = at(1);
    const tPrev = at(0.95);
    const tangent = norm([tip[0] - tPrev[0], tip[1] - tPrev[1], tip[2] - tPrev[2]]);
    const side = norm(cross(tangent, [ca, sa, 0.25]));
    const ortho = cross(tangent, side);
    if (!isStyle) {
      const halfArc = 0.056 * L;
      for (let k = 0; k < 260; k++) {
        const s = rnd(-1, 1);
        const th = rnd(0, TAU);
        const rad = 0.014 * L * Math.sqrt(Math.max(0.05, 1 - 0.78 * s * s));
        const curveBack = -0.020 * L * s * s;
        const ap = [
          tip[0] + side[0] * s * halfArc + tangent[0] * curveBack + (ortho[0] * Math.cos(th) + tangent[0] * Math.sin(th)) * rad,
          tip[1] + side[1] * s * halfArc + tangent[1] * curveBack + (ortho[1] * Math.cos(th) + tangent[1] * Math.sin(th)) * rad,
          tip[2] + side[2] * s * halfArc + tangent[2] * curveBack + (ortho[2] * Math.cos(th) + tangent[2] * Math.sin(th)) * rad
        ];
        put(PTS, fr.pt(ap), rand() < 0.48 ? C.pollen : C.anther, fr.dir(tangent), rand(), 0.78);
      }
    }
  }
}

export function addSpiderUmbel(center, normalAxis, opts = {}) {
  const useRef = isDefaultHex(opts, '#de142b', '#ff707a');
  const pal = deriveFloralPalette(opts.primary || '#de142b', opts.accent || '#ff707a');
  const nFlorets = opts.count || 7;
  const L = opts.L || 0.64;
  const pedLen = opts.pedicel || 0.17;
  const tiltForward = opts.forward || 0.22;
  const fr = frame(center, normalAxis);
  const startAz = rnd(0, TAU);
  for (let i = 0; i < 900; i++) {
    const s = rand();
    const th = rnd(0, TAU);
    const rad = 0.054 * Math.sin(Math.PI * Math.pow(s, 0.75)) + 0.012;
    put(
      PTS,
      fr.pt([rad * Math.cos(th), rad * Math.sin(th), (s - 0.4) * 0.09]),
      mix3([0.11, 0.28, 0.11], [0.28, 0.52, 0.20], rand()),
      fr.dir([Math.cos(th), Math.sin(th), 0.2]),
      rand(),
      0.25
    );
  }
  for (let i = 0; i < nFlorets; i++) {
    const az = startAz + (i * TAU) / nFlorets + rnd(-0.12, 0.12);
    const ca = Math.cos(az);
    const sa = Math.sin(az);
    const pedDirLocal = norm([ca * rnd(0.84, 0.98), sa * rnd(0.84, 0.98), tiltForward + rnd(-0.12, 0.14)]);
    const fcLocal = [pedDirLocal[0] * pedLen, pedDirLocal[1] * pedLen, pedDirLocal[2] * pedLen];
    const fcWorld = fr.pt(fcLocal);
    const faWorld = fr.dir(norm([pedDirLocal[0] * 0.95, pedDirLocal[1] * 0.95, pedDirLocal[2] + 0.18]));
    addStem(center, fr.pt([fcLocal[0] * 0.5, fcLocal[1] * 0.5, fcLocal[2] * 0.5 - 0.015]), fcWorld, 0.012, 420);
    addSpiderFloret(fcWorld, faWorld, L * rnd(0.92, 1.08), norm(normalAxis), opts.ptsPerTepal || 1750, pal, useRef);
  }
}

export function buildSpiderLilyScene(colorCfg) {
  const root = [0.04, -2.62, -0.18];
  const umbels = [
    { c: [0.06, 0.95, 0.08], a: [0.05, 0.88, 0.47], count: 7, L: 0.65, ptsPerTepal: 1850 },
    { c: [-0.04, 0.14, 0.44], a: [-0.04, 0.62, 0.78], count: 7, L: 0.67, ptsPerTepal: 1950 },
    { c: [-0.74, 0.54, 0.15], a: [-0.46, 0.74, 0.49], count: 6, L: 0.62, ptsPerTepal: 1700 },
    { c: [0.76, 0.46, 0.12], a: [0.48, 0.72, 0.5], count: 6, L: 0.61, ptsPerTepal: 1700 },
    { c: [-0.6, -0.44, 0.25], a: [-0.42, 0.58, 0.69], count: 6, L: 0.59, ptsPerTepal: 1650 },
    { c: [0.62, -0.48, 0.22], a: [0.44, 0.56, 0.7], count: 6, L: 0.59, ptsPerTepal: 1650 }
  ];
  for (const u of umbels) {
    const ctrl = [u.c[0] * 0.56, (u.c[1] + root[1]) * 0.52 - 0.15, u.c[2] * 0.55 - 0.08];
    addStem(u.c, ctrl, root, 0.025, 3400);
    addSpiderUmbel(u.c, u.a, { ...u, ...colorCfg });
  }
  addLeaf([0.0, -2.5, -0.16], [-0.46, 0.85, 0.26], 2.8, 0.98, 0.06, [0.07, 0.2, 0.09], [0.2, 0.4, 0.18], 2200);
  addLeaf([0.08, -2.53, -0.14], [0.48, 0.84, 0.24], 0.3, 0.92, 0.06, [0.07, 0.2, 0.09], [0.2, 0.4, 0.18], 2200);
  addConnections(5600, [1.0, 0.9, 0.91]);
}

// ============================================================================
// 4. GOLDEN SUNFLOWER
// ============================================================================
export function addSunflower(center, axis, L, opts = {}) {
  const useRef = isDefaultHex(opts, '#f5b814', '#ffe875');
  const pal = deriveFloralPalette(opts.primary || '#f5b814', opts.accent || '#ffe875');
  const fr = frame(center, axis);
  const discR = L * 0.46;
  const nRay = opts.rays || 28;
  const baseAz = rnd(0, TAU);
  const golden = 2.3999632;
  const detail = opts.detail ?? 1.0;

  for (let b = 0; b < 18; b++) {
    const baz = baseAz + (b * TAU) / 18 + rnd(-0.08, 0.08);
    addLeaf(
      fr.pt([Math.cos(baz) * discR * 0.85, Math.sin(baz) * discR * 0.85, -0.04 * L]),
      fr.dir([0, 0, -0.25]),
      baz,
      L * 0.48,
      0.24,
      [0.12, 0.28, 0.08],
      [0.3, 0.5, 0.16],
      Math.round(520 * detail)
    );
  }

  const nDiscPts = Math.round(14500 * detail);
  for (let i = 0; i < nDiscPts; i++) {
    const idx = rand() * 900;
    const t = Math.sqrt(idx / 900);
    const th = idx * golden + rnd(-0.18, 0.18);
    const r = discR * t;
    const domeZ = (0.14 * (1 - 0.72 * t * t) + 0.025 * Math.sin(t * 58.0)) * L;
    const p = fr.pt([r * Math.cos(th), r * Math.sin(th), domeZ]);
    const dn = fr.dir(norm([Math.cos(th) * t * 0.5, Math.sin(th) * t * 0.5, 0.9]));

    let c;
    if (t < 0.56) {
      const cell = 0.5 + 0.5 * Math.cos(t * 72.0);
      c = mix3([0.11, 0.05, 0.02], [0.32, 0.16, 0.05], cell * 0.75 + 0.25 * rand());
    } else if (t < 0.84) {
      c = mix3([0.52, 0.26, 0.04], useRef ? [0.98, 0.72, 0.12] : pal.main, smooth(0.56, 0.80, t));
    } else {
      c = mix3(useRef ? [0.96, 0.62, 0.08] : pal.main, useRef ? [1.0, 0.86, 0.22] : pal.rim, rand());
    }
    const sh = rnd(0.82, 1.22);
    put(PTS, p, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], dn, rand(), 0.26);
    if (i % 24 === 0) surfSamples.push(p);
  }

  for (let k = 0; k < nRay; k++) {
    const layer = k % 2;
    const az = baseAz + (k * TAU) / nRay + rnd(-0.04, 0.04);
    const pL = L * (layer ? rnd(0.68, 0.78) : rnd(0.74, 0.84));
    const o = {
      L: pL,
      W: pL * rnd(0.17, 0.21),
      az,
      r0: (discR * 0.92) / pL,
      wp1: 0.74,
      wp2: 0.68,
      phi0: (layer ? 1.38 : 1.52) + rnd(-0.06, 0.06),
      a1: rnd(0.12, 0.32),
      a2: rnd(-0.18, 0.25),
      tw: rnd(-0.24, 0.24),
      bend: rnd(-0.08, 0.08),
      k: rnd(0.14, 0.26),
      ruf: rnd(0.06, 0.12),
      fr: rnd(14, 22),
      ph: rnd(0, TAU),
      keel: 0.08
    };
    const S = petalSurface(o);
    const nRayPts = Math.round(1450 * detail);
    for (let i = 0; i < nRayPts; i++) {
      const u = Math.pow(rand(), 0.86);
      const v = rnd(-1, 1);
      const av = Math.abs(v);
      const P = S.pos(u, v);
      const e = 0.004;
      const Pu = S.pos(u + e, v);
      const Pv = S.pos(u, v + e);
      let nl = norm(
        cross(
          [Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]],
          [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]
        )
      );
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
      let n = fr.dir(nl);
      const W = fr.pt(P);
      if (n[2] < 0) n = [-n[0], -n[1], -n[2]];

      let c = mix3(useRef ? [0.88, 0.42, 0.04] : pal.heart, useRef ? [1.0, 0.82, 0.12] : pal.main, smooth(0.06, 0.72, u));
      c = mix3(c, useRef ? [1.0, 0.94, 0.42] : pal.rim, Math.max(smooth(0.75, 1.0, u), smooth(0.82, 1.0, av) * 0.5) * 0.65);
      const rib = 0.5 + 0.5 * Math.cos(v * 18.0);
      c = mix3(c, useRef ? [0.85, 0.54, 0.06] : pal.deep, (1.0 - rib) * 0.22);

      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      let sh = (0.44 + 0.76 * diff) * (0.68 + 0.32 * smooth(0, 0.25, u)) * (0.86 + 0.28 * rand());
      if (rand() < 0.05) sh *= 1.42;
      put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], n, rand(), 0.38);
      if (i % 20 === 0) surfSamples.push(W);
    }
    const nHair = Math.round(75 * detail);
    for (let i = 0; i < nHair; i++) {
      const u = 0.10 + 0.90 * Math.pow(rand(), 0.8);
      const v = rand() < 0.5 ? -1 : 1;
      const P = S.pos(u, v);
      const Q = S.pos(Math.min(1.02, u + 0.03), v * 1.25);
      let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
      d = norm([d[0] + rnd(-0.4, 0.4), d[1] + rnd(-0.4, 0.4), d[2] + rnd(-0.4, 0.4)]);
      const W = fr.pt(P);
      const V = fr.dir(d).map((x) => x * pL * rnd(0.025, 0.065));
      const seed = rand();
      put(HAIR, W, useRef ? [1.0, 0.86, 0.28] : pal.main, V, seed, 0);
      put(HAIR, W, useRef ? [1.0, 0.98, 0.74] : pal.rim, V, seed, 1);
    }
  }
}

export function buildSunflowerScene(colorCfg) {
  const root = [0.04, -2.58, -0.25];
  const blooms = [
    { c: [-0.14, 0.54, 0.28], a: [-0.16, 0.24, 0.96], L: 1.08, rays: 30 },
    { c: [0.64, -0.1, 0.22], a: [0.42, 0.1, 0.9], L: 0.92, rays: 26 },
    { c: [-0.62, -0.58, 0.16], a: [-0.46, -0.16, 0.87], L: 0.86, rays: 24 }
  ];
  for (const b of blooms) {
    const ax = norm(b.a);
    const ctrl = [b.c[0] - ax[0] * 0.65, b.c[1] - ax[1] * 0.65 - 0.35, b.c[2] - ax[2] * 0.65 - 0.15];
    addStem(b.c, ctrl, root, 0.038, 3800, [0.16, 0.3, 0.09], [0.34, 0.52, 0.16]);
    addSunflower(b.c, b.a, b.L, { ...b, ...colorCfg });
  }
  addLeaf([-0.1, -1.25, -0.22], [-0.55, 0.68, 0.48], 3.0, 1.05, 0.34, [0.12, 0.26, 0.08], [0.28, 0.48, 0.15], 4600);
  addLeaf([0.14, -1.15, -0.2], [0.55, 0.68, 0.48], 0.1, 1.02, 0.34, [0.12, 0.26, 0.08], [0.28, 0.48, 0.15], 4600);
  addLeaf([0.02, -1.72, -0.16], [0.05, 0.78, 0.62], 1.6, 0.92, 0.32, [0.12, 0.26, 0.08], [0.28, 0.48, 0.15], 4000);
  addConnections(5400, [1.0, 0.96, 0.86]);
}

// ============================================================================
// 5. ENGLISH LAVENDER
// ============================================================================
export function addLavenderSpike(basePt, tipPt, ctrlPt, L = 1.15, opts = {}) {
  const useRef = isDefaultHex(opts, '#7d52d6', '#dfd1ff');
  const pal = deriveFloralPalette(opts.primary || '#7d52d6', opts.accent || '#dfd1ff');
  const detail = opts.detail ?? 1.0;
  const C = useRef
    ? {
        deepViolet: [0.26, 0.10, 0.48],
        royalLav: [0.50, 0.32, 0.84],
        periwinkle: [0.68, 0.56, 0.98],
        lilacMist: [0.88, 0.82, 1.00],
        calyxSage: [0.34, 0.38, 0.42]
      }
    : {
        deepViolet: pal.deep,
        royalLav: pal.main,
        periwinkle: mix3(pal.main, pal.rim, 0.55),
        lilacMist: pal.rim,
        calyxSage: [0.34, 0.38, 0.42]
      };

  const nWhorls = 8;
  for (let w = 0; w < nWhorls; w++) {
    const wt = 0.12 + 0.86 * (w / (nWhorls - 1));
    const m = 1 - wt;
    const center = [0, 1, 2].map((q) => m * m * basePt[q] + 2 * m * wt * ctrlPt[q] + wt * wt * tipPt[q]);
    const tang = norm([0, 1, 2].map((q) => 2 * m * (ctrlPt[q] - basePt[q]) + 2 * wt * (tipPt[q] - ctrlPt[q])));
    const fr = frame(center, tang);

    const taper = 1.0 - 0.48 * Math.pow(wt, 1.3);
    const nFlorets = w === nWhorls - 1 ? 4 : 6;
    const whorlAz = w * 0.55 + rnd(-0.15, 0.15);

    for (let f = 0; f < nFlorets; f++) {
      const az = whorlAz + (f * TAU) / nFlorets + rnd(-0.16, 0.16);
      const ca = Math.cos(az);
      const sa = Math.sin(az);
      const fLen = L * 0.165 * taper * rnd(0.88, 1.14);
      const fRad = L * 0.056 * taper;
      const fDir = fr.dir(norm([ca * 0.86, sa * 0.86, 0.48 + 0.25 * wt]));
      const fCenter = fr.pt([ca * 0.025, sa * 0.025, 0]);
      const fFrame = frame(fCenter, fDir);

      const nPts = Math.round(1350 * taper * detail);
      for (let i = 0; i < nPts; i++) {
        const u = Math.pow(rand(), 0.85);
        const th = rnd(0, TAU);
        const lobeFlare = u > 0.45 ? 1.0 + 0.65 * smooth(0.45, 1.0, u) * (0.6 + 0.4 * Math.cos(2 * th)) : 0.72;
        const r = fRad * (0.45 + 0.55 * Math.sin(Math.PI * Math.pow(u, 0.65))) * lobeFlare;
        const p = fFrame.pt([r * Math.cos(th), r * Math.sin(th), u * fLen]);
        const n = fFrame.dir(norm([Math.cos(th), Math.sin(th), 0.2]));

        let c;
        if (u < 0.42) {
          c = mix3(C.calyxSage, C.deepViolet, smooth(0.15, 0.42, u));
        } else {
          c = mix3(C.deepViolet, C.royalLav, smooth(0.42, 0.78, u));
          c = mix3(c, C.periwinkle, smooth(0.72, 0.96, u) * 0.75);
          if (u > 0.86) c = mix3(c, C.lilacMist, smooth(0.86, 1.0, u) * 0.65);
        }
        const sh = rnd(0.82, 1.24);
        put(PTS, p, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], n, rand(), 0.34);
        if (i % 16 === 0) surfSamples.push(p);
      }

      const nH = Math.round(22 * detail);
      for (let h = 0; h < nH; h++) {
        const u = 0.25 + 0.75 * rand();
        const th = rnd(0, TAU);
        const r = fRad * 0.85;
        const p = fFrame.pt([r * Math.cos(th), r * Math.sin(th), u * fLen]);
        const d = fFrame.dir(norm([Math.cos(th) + rnd(-0.4, 0.4), Math.sin(th) + rnd(-0.4, 0.4), rnd(0.1, 0.7)])).map(
          (x) => x * fLen * rnd(0.18, 0.42)
        );
        const seed = rand();
        put(HAIR, p, C.periwinkle, d, seed, 0);
        put(HAIR, p, C.lilacMist, d, seed, 1);
      }
    }
  }
}

export function buildLavenderScene(colorCfg) {
  const root = [0.02, -2.55, -0.18];
  const stalks = [
    { top: [-0.04, 1.48, 0.14], mid: [-0.02, 0.22, 0.22], spkBase: [-0.03, 0.25, 0.2] },
    { top: [-0.58, 1.26, 0.04], mid: [-0.34, 0.08, 0.12], spkBase: [-0.36, 0.1, 0.1] },
    { top: [0.56, 1.3, 0.08], mid: [0.32, 0.1, 0.14], spkBase: [0.34, 0.12, 0.12] },
    { top: [-0.96, 0.88, -0.06], mid: [-0.58, -0.18, 0.02], spkBase: [-0.6, -0.15, 0.0] },
    { top: [0.94, 0.92, -0.04], mid: [0.56, -0.15, 0.04], spkBase: [0.58, -0.12, 0.02] },
    { top: [-0.28, 1.12, 0.34], mid: [-0.16, -0.06, 0.28], spkBase: [-0.18, -0.04, 0.28] },
    { top: [0.28, 1.06, 0.32], mid: [0.16, -0.08, 0.26], spkBase: [0.18, -0.06, 0.26] }
  ];

  for (const s of stalks) {
    const stemCtrl = [s.mid[0] * 0.55, (s.spkBase[1] + root[1]) * 0.5, s.mid[2] * 0.55 - 0.05];
    addStem(s.spkBase, stemCtrl, root, 0.02, 2600, [0.2, 0.32, 0.22], [0.42, 0.56, 0.42]);
    addStem(s.top, s.mid, s.spkBase, 0.016, 1400, [0.24, 0.34, 0.28], [0.46, 0.58, 0.48]);
    addLavenderSpike(s.spkBase, s.top, s.mid, 1.18, colorCfg);
  }

  const leafSpecs = [
    [-0.52, 0.82, 0.24, 2.9, 1.15],
    [0.52, 0.82, 0.24, 0.2, 1.15],
    [-0.36, 0.88, 0.32, 2.4, 1.05],
    [0.36, 0.88, 0.32, 0.7, 1.05],
    [-0.14, 0.92, 0.36, 1.8, 0.95],
    [0.16, 0.92, 0.36, 1.2, 0.95]
  ];
  for (const [ax, ay, az, rot, len] of leafSpecs) {
    addLeaf([0.02, -2.35, -0.14], [ax, ay, az], rot, len, 0.075, [0.2, 0.34, 0.24], [0.48, 0.64, 0.5], 2100);
  }
  addConnections(5400, [0.92, 0.88, 1.0]);
}

// ============================================================================
// 6. MOPHEAD HYDRANGEA
// ============================================================================
function addHydrangeaFloret(center, axis, L, palette, detail = 1.0) {
  const fr = frame(center, axis);
  const baseAz = rnd(0, TAU);
  const tilt = rnd(-0.18, 0.18);

  for (let i = 0; i < Math.round(120 * detail); i++) {
    const th = rnd(0, TAU);
    const r = 0.06 * L * Math.sqrt(rand());
    const z = 0.04 * L * rand();
    put(PTS, fr.pt([r * Math.cos(th), r * Math.sin(th), z]), palette.eye, fr.dir([0, 0, 1]), rand(), 0.5);
  }

  for (let s = 0; s < 4; s++) {
    const az = baseAz + (s * TAU) / 4 + rnd(-0.08, 0.08);
    const sL = L * (s % 2 === 0 ? rnd(0.94, 1.06) : rnd(0.84, 0.96));
    const o = {
      L: sL,
      W: sL * rnd(0.68, 0.82),
      az,
      r0: 0.04,
      wp1: 0.56,
      wp2: 0.52,
      phi0: 1.32 + tilt + rnd(-0.08, 0.08),
      a1: rnd(0.18, 0.36),
      a2: rnd(-0.12, 0.18),
      tw: rnd(-0.18, 0.18),
      bend: rnd(-0.06, 0.06),
      k: rnd(0.18, 0.3),
      ruf: rnd(0.04, 0.08),
      fr: rnd(10, 15),
      ph: rnd(0, TAU),
      keel: 0.04
    };
    const S = petalSurface(o);
    const nPts = Math.round(620 * detail);
    for (let i = 0; i < nPts; i++) {
      const u = Math.pow(rand(), 0.85);
      const v = rnd(-1, 1);
      const av = Math.abs(v);
      const P = S.pos(u, v);
      const e = 0.004;
      const Pu = S.pos(u + e, v);
      const Pv = S.pos(u, v + e);
      let nl = norm(
        cross(
          [Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]],
          [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]
        )
      );
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
      let n = fr.dir(nl);
      const W = fr.pt(P);
      if (n[2] < 0) n = [-n[0], -n[1], -n[2]];

      const vein = 0.5 + 0.5 * Math.cos(v * 14.0 + u * 4.0);
      let c = mix3(palette.eye, palette.base, smooth(0.05, 0.55, u));
      c = mix3(c, palette.rim, Math.max(smooth(0.68, 1.0, u), smooth(0.75, 1.0, av) * 0.65) * 0.75);
      c = mix3(c, palette.vein, (1.0 - vein) * 0.22);

      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      let sh = (0.44 + 0.76 * diff) * (0.66 + 0.34 * smooth(0, 0.25, u)) * (0.86 + 0.28 * rand());
      if (rand() < 0.05) sh *= 1.4;
      put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], n, rand(), 0.42);
      if (i % 16 === 0) surfSamples.push(W);
    }
    const nHair = Math.round(28 * detail);
    for (let i = 0; i < nHair; i++) {
      const u = 0.15 + 0.85 * Math.pow(rand(), 0.8);
      const v = rand() < 0.5 ? -1 : 1;
      const P = S.pos(u, v);
      const Q = S.pos(Math.min(1.02, u + 0.03), v * 1.2);
      let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
      d = norm([d[0] + rnd(-0.4, 0.4), d[1] + rnd(-0.4, 0.4), d[2] + rnd(-0.4, 0.4)]);
      const W = fr.pt(P);
      const V = fr.dir(d).map((x) => x * sL * rnd(0.04, 0.09));
      const seed = rand();
      put(HAIR, W, palette.rim, V, seed, 0);
      put(HAIR, W, [0.96, 0.98, 1.0], V, seed, 1);
    }
  }
}

export function addHydrangeaHead(center, normalAxis, radius = 0.74, opts = {}) {
  const useRef = isDefaultHex(opts, '#5299f5', '#dbeeff');
  const pal = deriveFloralPalette(opts.primary || '#5299f5', opts.accent || '#dbeeff');
  const hueMode = opts.hue || 'blue';
  const detail = opts.detail ?? 1.0;
  const fr = frame(center, normalAxis);
  const nFlorets = opts.florets || 34;
  const golden = 2.3999632;

  const palettes = !useRef
    ? [
        { eye: [0.84, 0.94, 0.74], base: pal.main, rim: pal.rim, vein: pal.deep },
        { eye: [0.86, 0.92, 0.78], base: mix3(pal.main, pal.rim, 0.25), rim: pal.rim, vein: pal.heart },
        { eye: [0.82, 0.92, 0.76], base: mix3(pal.main, [0.62, 0.54, 0.94], 0.24), rim: pal.rim, vein: pal.deep }
      ]
    : hueMode === 'pink'
    ? [
        { eye: [0.86, 0.92, 0.64], base: [0.94, 0.44, 0.66], rim: [1.0, 0.82, 0.9], vein: [0.76, 0.26, 0.48] },
        { eye: [0.8, 0.88, 0.72], base: [0.82, 0.48, 0.86], rim: [0.96, 0.84, 1.0], vein: [0.62, 0.3, 0.7] }
      ]
    : [
        { eye: [0.82, 0.94, 0.72], base: [0.34, 0.64, 0.98], rim: [0.82, 0.93, 1.0], vein: [0.22, 0.46, 0.84] },
        { eye: [0.86, 0.92, 0.78], base: [0.56, 0.52, 0.96], rim: [0.9, 0.88, 1.0], vein: [0.38, 0.34, 0.82] },
        { eye: [0.84, 0.94, 0.76], base: [0.44, 0.76, 0.96], rim: [0.88, 0.96, 1.0], vein: [0.26, 0.56, 0.8] }
      ];

  for (let i = 0; i < nFlorets; i++) {
    const t = (i + 0.5) / nFlorets;
    const phi = Math.acos(1 - 0.78 * t);
    const theta = i * golden + rnd(-0.14, 0.14);
    const rShell = radius * rnd(0.92, 1.08);
    const localDir = [Math.sin(phi) * Math.cos(theta), Math.sin(phi) * Math.sin(theta), Math.cos(phi)];
    const fCenter = fr.pt([localDir[0] * rShell, localDir[1] * rShell, localDir[2] * rShell * 0.85]);
    const fAxis = fr.dir(norm([localDir[0] + rnd(-0.15, 0.15), localDir[1] + rnd(-0.15, 0.15), localDir[2] + 0.15]));
    const fPal = palettes[(rand() * palettes.length) | 0];
    addHydrangeaFloret(fCenter, fAxis, radius * rnd(0.28, 0.34), fPal, detail);
  }
}

export function buildHydrangeaScene(colorCfg) {
  const root = [0.02, -2.55, -0.22];
  const heads = [
    { c: [-0.18, 0.48, 0.24], a: [-0.14, 0.34, 0.93], r: 0.76, hue: 'blue' },
    { c: [0.58, 0.14, 0.18], a: [0.38, 0.24, 0.89], r: 0.68, hue: 'pink' },
    { c: [-0.46, -0.46, 0.2], a: [-0.34, 0.08, 0.94], r: 0.64, hue: 'blue' }
  ];
  for (const h of heads) {
    const ax = norm(h.a);
    const ctrl = [h.c[0] - ax[0] * 0.55, h.c[1] - ax[1] * 0.55 - 0.38, h.c[2] - ax[2] * 0.55 - 0.15];
    addStem(h.c, ctrl, root, 0.036, 3600, [0.14, 0.3, 0.1], [0.32, 0.54, 0.18]);
    addHydrangeaHead(h.c, h.a, h.r, { hue: h.hue, ...colorCfg });
  }
  addLeaf([-0.14, -1.15, -0.2], [-0.56, 0.66, 0.5], 3.0, 1.05, 0.36, [0.1, 0.28, 0.08], [0.28, 0.52, 0.16], 4800);
  addLeaf([0.16, -1.08, -0.18], [0.56, 0.66, 0.5], 0.1, 1.02, 0.36, [0.1, 0.28, 0.08], [0.28, 0.52, 0.16], 4800);
  addLeaf([0.02, -1.62, -0.14], [0.04, 0.78, 0.62], 1.5, 0.92, 0.34, [0.1, 0.28, 0.08], [0.28, 0.52, 0.16], 4200);
  addConnections(5400, [0.9, 0.95, 1.0]);
}
