// New Exotic & Garden Flower Species (6 Species):
// 7. Sarah Peony (Double Bomb)
// 8. Phalaenopsis Moth Orchid (Bilateral Labellum + Arching Raceme)
// 9. Parrot Tulip (Flamed Goblet + Fringed Margins)
// 10. Pompon Dahlia (Fibonacci Quilled Sphere)
// 11. Cherry Blossom / Sakura (5 Notched Petals + Woody Branchlets)
// 12. Baby's Breath / Gypsophila (Branching Cloud of Micro-Blossoms)

import {
  TAU, rand, rnd, smooth, mix3, norm, cross, LIGHT,
  PTS, HAIR, surfSamples, put, frame, petalSurface
} from '../math.js';
import { deriveFloralPalette } from '../colors.js';
import { addStem, addLeaf, addConnections } from './foliage.js';

// ============================================================================
// 7. SARAH PEONY (DOUBLE BOMB PAEONIA)
// ============================================================================
export function addPeony(center, axis, L, opts = {}) {
  const pal = deriveFloralPalette(opts.primary || '#e87fa2', opts.accent || '#fff0f5');
  const fr = frame(center, axis);
  const baseAz = rnd(0, TAU);
  const golden = 2.3999632;
  const detail = opts.detail ?? 1.0;
  const nPetals = opts.petals || 34;

  // Calyx & 5 rounded sepals
  for (let s = 0; s < 5; s++) {
    const saz = baseAz + (s * TAU) / 5;
    addLeaf(fr.pt([0, 0, -0.04 * L]), fr.dir([0, 0, -1]), saz, L * 0.44, 0.28, [0.12, 0.28, 0.09], [0.30, 0.50, 0.17], Math.round(480 * detail));
  }

  // Golden stamen ring nested deep inside
  for (let k = 0; k < Math.round(520 * detail); k++) {
    const th = rnd(0, TAU);
    const r = (0.06 + 0.08 * rand()) * L;
    const z = (0.14 + 0.10 * rand()) * L;
    const p = fr.pt([r * Math.cos(th), r * Math.sin(th), z]);
    const c = rand() < 0.7 ? [0.99, 0.84, 0.26] : [0.85, 0.52, 0.14];
    put(PTS, p, c, fr.dir([0, 0, 1]), rand(), 0.72);
  }

  for (let idx = 0; idx < nPetals; idx++) {
    const t = idx / Math.max(1, nPetals - 1);
    const isGuard = t > 0.68;
    const az = baseAz + idx * golden + rnd(-0.08, 0.08);
    const pL = L * (0.42 + 0.58 * Math.pow(t, 0.65));
    const pW = pL * (isGuard ? 0.82 : 0.66);

    const o = {
      L: pL,
      W: pW,
      az,
      r0: 0.05 + 0.16 * t,
      wp1: 0.58,
      wp2: 0.54,
      phi0: isGuard ? rnd(1.08, 1.38) : rnd(0.28, 0.85) * (0.4 + 0.6 * t),
      a1: isGuard ? rnd(0.22, 0.42) : rnd(0.32, 0.65),
      a2: isGuard ? rnd(0.15, 0.55) : rnd(-0.20, 0.45),
      tw: rnd(-0.32, 0.32),
      bend: rnd(-0.10, 0.10),
      k: isGuard ? 0.24 : 0.36,
      ruf: isGuard ? 0.18 : 0.24,
      fr: rnd(14, 22),
      ph: rnd(0, TAU),
      keel: 0.03
    };

    const S = petalSurface(o);
    const nPts = Math.round((1350 + 1450 * t) * detail);
    for (let i = 0; i < nPts; i++) {
      const u = Math.pow(rand(), 0.84);
      const v = rnd(-1, 1);
      const av = Math.abs(v);
      const P = S.pos(u, v);
      const e = 0.004;
      const Pu = S.pos(u + e, v);
      const Pv = S.pos(u, v + e);
      let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
      let n = fr.dir(nl);
      const W = fr.pt(P);
      if (n[2] < 0) n = [-n[0], -n[1], -n[2]];

      const crinkle = 0.5 + 0.5 * Math.sin(v * 16.0 + u * 8.0);
      let c = mix3(pal.heart, pal.main, smooth(0.08, 0.65, u) * (0.55 + 0.45 * t));
      c = mix3(c, pal.mid, crinkle * 0.28);
      const picotee = Math.max(smooth(0.76, 1.0, u), smooth(0.80, 1.0, av) * 0.72);
      c = mix3(c, pal.rim, picotee * (0.55 + 0.35 * t));

      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      let sh = (0.42 + 0.74 * diff) * (0.58 + 0.42 * smooth(0.0, 0.35, u)) * (0.86 + 0.28 * rand());
      if (picotee > 0.5 && rand() < 0.08) sh *= 1.38;
      put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], n, rand(), 0.38);
      if (i % 20 === 0) surfSamples.push(W);
    }

    const nHair = Math.round((45 + 45 * t) * detail);
    for (let i = 0; i < nHair; i++) {
      const u = 0.45 + 0.55 * rand();
      const v = rnd(-1, 1);
      if (u < 0.82 && Math.abs(v) < 0.82) continue;
      const P = S.pos(u, v);
      const Q = S.pos(Math.min(1.02, u + 0.03), v * 1.15);
      let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
      d = norm([d[0] + rnd(-0.4, 0.4), d[1] + rnd(-0.4, 0.4), d[2] + rnd(-0.4, 0.4)]);
      const W = fr.pt(P);
      const V = fr.dir(d).map((x) => x * pL * rnd(0.025, 0.06));
      const seed = rand();
      put(HAIR, W, pal.rim, V, seed, 0);
      put(HAIR, W, [1.0, 0.96, 0.98], V, seed, 1);
    }
  }
}

export function buildPeonyScene(colorCfg) {
  const root = [0.02, -2.55, -0.24];
  const blooms = [
    { c: [-0.06, 0.34, 0.34], a: [-0.05, 0.32, 0.94], L: 1.05, petals: 36 },
    { c: [-0.70, 0.64, 0.08], a: [-0.46, 0.44, 0.77], L: 0.88, petals: 30 },
    { c: [0.68, 0.48, 0.14], a: [0.46, 0.36, 0.81], L: 0.90, petals: 30 },
    { c: [0.06, -0.66, 0.26], a: [0.05, -0.14, 0.98], L: 0.84, petals: 28 }
  ];
  for (const b of blooms) {
    const ax = norm(b.a);
    const ctrl = [b.c[0] - ax[0] * 0.7, b.c[1] - ax[1] * 0.7 - 0.35, b.c[2] - ax[2] * 0.7 - 0.12];
    addStem(b.c, ctrl, root, 0.032, 3000, [0.14, 0.28, 0.10], [0.30, 0.48, 0.18]);
    addPeony(b.c, b.a, b.L, { ...b, ...colorCfg });
  }
  addLeaf([-0.14, -1.22, -0.22], [-0.58, 0.68, 0.45], 3.0, 0.88, 0.28);
  addLeaf([0.16, -1.16, -0.20], [0.58, 0.68, 0.45], 0.1, 0.88, 0.28);
  addLeaf([0.0, -1.66, -0.15], [0.02, 0.82, 0.56], 1.5, 0.80, 0.26);
  addConnections(4600, [1.0, 0.94, 0.96]);
}

// ============================================================================
// 8. PHALAENOPSIS MOTH ORCHID
// ============================================================================
export function addOrchidBloom(center, axis, L, opts = {}) {
  const pal = deriveFloralPalette(opts.primary || '#f6f2f6', opts.accent || '#c42466');
  const fr = frame(center, axis);
  const detail = opts.detail ?? 1.0;

  // 3 Outer Sepals (top dorsal + 2 lower lateral sepals)
  const sepalAz = [Math.PI * 0.5, Math.PI * 1.18, Math.PI * 1.82];
  for (const az of sepalAz) {
    const S = petalSurface({
      L: L * 0.86,
      W: L * 0.30,
      az,
      r0: 0.05,
      wp1: 0.72,
      wp2: 0.66,
      phi0: 1.24,
      a1: 0.34,
      a2: 0.18,
      tw: 0.05,
      bend: 0.0,
      k: 0.16,
      ruf: 0.03,
      fr: 10,
      ph: 0,
      keel: 0.05
    });
    const nPts = Math.round(2800 * detail);
    for (let i = 0; i < nPts; i++) {
      const u = Math.pow(rand(), 0.84);
      const v = rnd(-1, 1);
      const P = S.pos(u, v);
      const e = 0.004;
      const Pu = S.pos(u + e, v);
      const Pv = S.pos(u, v + e);
      let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
      let n = fr.dir(nl);
      if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
      const W = fr.pt(P);

      const vein = 0.5 + 0.5 * Math.cos(v * 14.0);
      let c = mix3(pal.main, pal.mid, smooth(0.2, 0.9, u));
      c = mix3(c, pal.rim, (1.0 - vein) * 0.14 + (1.0 - smooth(0.0, 0.25, u)) * 0.25);
      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const sh = (0.45 + 0.72 * diff) * rnd(0.88, 1.12);
      put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], n, rand(), 0.62);
      if (i % 18 === 0) surfSamples.push(W);
    }
  }

  // 2 Broad Sweeping Lateral Wing Petals (Signature moth silhouette)
  for (const sgn of [-1, 1]) {
    const az = sgn > 0 ? 0.16 : Math.PI - 0.16;
    const S = petalSurface({
      L: L * 0.95,
      W: L * 0.56,
      az,
      r0: 0.04,
      wp1: 0.62,
      wp2: 0.56,
      phi0: 1.32,
      a1: 0.28,
      a2: 0.12,
      tw: sgn * 0.14,
      bend: sgn * -0.08,
      k: 0.14,
      ruf: 0.05,
      fr: 12,
      ph: 0.5,
      keel: 0.02
    });
    const nPts = Math.round(4400 * detail);
    for (let i = 0; i < nPts; i++) {
      const u = Math.pow(rand(), 0.84);
      const v = rnd(-1, 1);
      const P = S.pos(u, v);
      const e = 0.004;
      const Pu = S.pos(u + e, v);
      const Pv = S.pos(u, v + e);
      let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
      let n = fr.dir(nl);
      if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
      const W = fr.pt(P);

      const radialVein = 0.5 + 0.5 * Math.cos(v * 20.0);
      let c = mix3(pal.rim, pal.main, smooth(0.08, 0.55, u));
      c = mix3(c, pal.mid, (1.0 - radialVein) * 0.18);
      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const sh = (0.46 + 0.72 * diff) * rnd(0.88, 1.12);
      put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], n, rand(), 0.65);
      if (i % 18 === 0) surfSamples.push(W);
    }
  }

  // Intricate 3-lobed Labellum (Lip) + Callus Column
  const lipS = petalSurface({
    L: L * 0.52,
    W: L * 0.34,
    az: -Math.PI * 0.5,
    r0: 0.02,
    wp1: 0.64,
    wp2: 0.60,
    phi0: 0.52,
    a1: 0.85,
    a2: 0.55,
    tw: 0,
    bend: 0,
    k: 0.52,
    ruf: 0.14,
    fr: 16,
    ph: 0,
    keel: -0.14
  });
  for (let i = 0; i < Math.round(2800 * detail); i++) {
    const u = Math.pow(rand(), 0.85);
    const v = rnd(-1, 1);
    const av = Math.abs(v);
    const W = fr.pt(lipS.pos(u, v));
    const tigerSpot = Math.sin(u * 26.0) * Math.cos(v * 18.0) > 0.58;
    let c = mix3([0.96, 0.78, 0.22], pal.rim, smooth(0.18, 0.75, u));
    if (tigerSpot && u < 0.72) c = mix3(c, pal.deep, 0.75);
    if (av > 0.72 && u > 0.55) c = mix3(c, pal.rim, 0.85);
    const sh = rnd(0.84, 1.18);
    put(PTS, W, c.map((x) => Math.min(1, x * sh)), fr.dir([0, -0.3, 0.95]), rand(), 0.75);
  }

  // Waxy Central Column + Twin Whiskers
  for (let i = 0; i < Math.round(450 * detail); i++) {
    const s = rand();
    const th = rnd(0, TAU);
    const rad = 0.052 * L * Math.sin(Math.PI * Math.pow(s, 0.65));
    const p = fr.pt([rad * Math.cos(th), rad * Math.sin(th) + 0.04 * L, s * 0.18 * L]);
    const c = mix3(pal.rim, [1.0, 0.96, 0.88], s);
    put(PTS, p, c, fr.dir([Math.cos(th), Math.sin(th), 0.6]), rand(), 0.82);
  }
}

export function buildOrchidScene(colorCfg) {
  const root = [-0.45, -2.55, -0.25];
  const apex = [0.68, 1.48, 0.16];
  const ctrl = [-0.36, 0.62, 0.18];
  addStem(apex, ctrl, root, 0.026, 3800, [0.10, 0.24, 0.11], [0.24, 0.44, 0.20]);

  const blooms = [
    { t: 0.42, off: [-0.14, 0.04, 0.18], ax: [-0.24, 0.14, 0.96], L: 0.86 },
    { t: 0.58, off: [0.16, 0.02, 0.18], ax: [0.22, 0.12, 0.97], L: 0.82 },
    { t: 0.74, off: [-0.12, 0.06, 0.18], ax: [-0.14, 0.22, 0.96], L: 0.76 },
    { t: 0.88, off: [0.14, 0.02, 0.16], ax: [0.28, 0.26, 0.92], L: 0.68 }
  ];

  for (const b of blooms) {
    const m = 1 - b.t;
    const stemPt = [0, 1, 2].map((q) => m * m * root[q] + 2 * m * b.t * ctrl[q] + b.t * b.t * apex[q]);
    const bc = [stemPt[0] + b.off[0], stemPt[1] + b.off[1], stemPt[2] + b.off[2]];
    addStem(bc, [stemPt[0] + b.off[0] * 0.4, stemPt[1] - 0.04, stemPt[2] + 0.05], stemPt, 0.012, 480);
    addOrchidBloom(bc, b.ax, b.L, colorCfg);
  }

  // Glossy broad basal orchid leaves
  addLeaf(root, [0.3, 0.7, 0.5], 0.2, 1.1, 0.34, [0.06, 0.20, 0.07], [0.22, 0.42, 0.15], 4400);
  addLeaf(root, [-0.4, 0.65, 0.55], 2.9, 1.05, 0.34, [0.06, 0.20, 0.07], [0.22, 0.42, 0.15], 4400);
  addConnections(4200, [0.98, 0.94, 0.98]);
}

// ============================================================================
// 9. PARROT TULIP
// ============================================================================
export function addTulip(center, axis, L, opts = {}) {
  const pal = deriveFloralPalette(opts.primary || '#d92938', opts.accent || '#ffd166');
  const fr = frame(center, axis);
  const baseAz = rnd(0, TAU);
  const detail = opts.detail ?? 1.0;

  // Velvety dark anthers & pale pistil inside goblet
  for (let i = 0; i < 6; i++) {
    const a = baseAz + (i * TAU) / 6;
    const r = 0.08 * L;
    for (let k = 0; k < Math.round(140 * detail); k++) {
      const s = rand();
      const th = rnd(0, TAU);
      const rad = 0.018 * L * Math.sin(Math.PI * s);
      const p = fr.pt([
        Math.cos(a) * r + Math.cos(th) * rad,
        Math.sin(a) * r + Math.sin(th) * rad,
        (0.18 + 0.34 * s) * L
      ]);
      const c = s > 0.45 ? [0.16, 0.12, 0.14] : [0.85, 0.78, 0.34];
      put(PTS, p, c, fr.dir([Math.cos(a), Math.sin(a), 0.5]), rand(), 0.70);
    }
  }

  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i < 3; i++) {
      const az = baseAz + (i * TAU) / 3 + (layer ? TAU / 6 : 0) + rnd(-0.08, 0.08);
      const o = {
        L: L * (layer ? 0.96 : 1.04),
        W: L * (layer ? 0.38 : 0.42),
        az,
        r0: layer ? 0.04 : 0.07,
        wp1: 0.62,
        wp2: 0.56,
        phi0: layer ? 0.68 : 0.88,
        a1: layer ? -0.34 : -0.24,
        a2: -0.18,
        tw: rnd(-0.14, 0.14),
        bend: rnd(-0.05, 0.05),
        k: 0.36,
        ruf: 0.15,
        fr: 18,
        ph: rnd(0, TAU),
        keel: 0.06
      };
      const S = petalSurface(o);
      const nPts = Math.round(5200 * detail);
      for (let j = 0; j < nPts; j++) {
        const u = Math.pow(rand(), 0.84);
        const v = rnd(-1, 1);
        const av = Math.abs(v);
        const P = S.pos(u, v);
        const e = 0.004;
        const Pu = S.pos(u + e, v);
        const Pv = S.pos(u, v + e);
        let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
        const ni = S.inner(u);
        if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
        let n = fr.dir(nl);
        if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
        const W = fr.pt(P);

        // Parrot feather flames along longitudinal veins + dark basal blotch
        const flame = 0.5 + 0.5 * Math.sin(v * 20.0 + u * 5.0);
        let c = mix3(pal.heart, pal.main, smooth(0.10, 0.55, u));
        c = mix3(c, pal.rim, Math.max(flame * smooth(0.45, 0.95, u) * 0.55, smooth(0.80, 1.0, av) * 0.68));
        if (u < 0.18) c = mix3(c, [0.14, 0.10, 0.18], (1.0 - u / 0.18) * 0.72);

        const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
        let sh = (0.42 + 0.76 * diff) * (0.62 + 0.38 * smooth(0, 0.3, u)) * (0.86 + 0.28 * rand());
        put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], n, rand(), 0.58);
        if (j % 20 === 0) surfSamples.push(W);
      }
    }
  }
}

export function buildTulipScene(colorCfg) {
  const root = [0.02, -2.55, -0.22];
  const blooms = [
    { c: [-0.04, 0.56, 0.24], a: [-0.04, 0.72, 0.69], L: 1.04 },
    { c: [-0.68, 0.26, 0.14], a: [-0.36, 0.66, 0.66], L: 0.92 },
    { c: [0.68, 0.18, 0.16], a: [0.36, 0.62, 0.70], L: 0.94 },
    { c: [-0.38, -0.44, 0.28], a: [-0.22, 0.52, 0.82], L: 0.86 },
    { c: [0.44, -0.48, 0.24], a: [0.24, 0.48, 0.84], L: 0.84 }
  ];
  for (const b of blooms) {
    const ax = norm(b.a);
    const ctrl = [b.c[0] - ax[0] * 0.55, b.c[1] - ax[1] * 0.55 - 0.38, b.c[2] - ax[2] * 0.55 - 0.12];
    addStem(b.c, ctrl, root, 0.032, 3200, [0.16, 0.34, 0.18], [0.36, 0.56, 0.34]);
    addTulip(b.c, b.a, b.L, colorCfg);
  }
  addLeaf([0.0, -2.2, -0.20], [-0.45, 0.82, 0.35], 2.9, 1.55, 0.17, [0.14, 0.32, 0.20], [0.34, 0.54, 0.36], 4600);
  addLeaf([0.06, -2.25, -0.18], [0.46, 0.82, 0.34], 0.2, 1.48, 0.17, [0.14, 0.32, 0.20], [0.34, 0.54, 0.36], 4600);
  addConnections(4400, [1.0, 0.95, 0.92]);
}

// ============================================================================
// 10. POMPON DAHLIA (FIBONACCI QUILLED RAY FLORETS)
// ============================================================================
export function addDahlia(center, axis, L, opts = {}) {
  const pal = deriveFloralPalette(opts.primary || '#b8255f', opts.accent || '#ffc2d9');
  const fr = frame(center, axis);
  const baseAz = rnd(0, TAU);
  const golden = 2.3999632;
  const detail = opts.detail ?? 1.0;
  const nFlorets = opts.florets || 74;

  for (let idx = 0; idx < nFlorets; idx++) {
    const t = idx / Math.max(1, nFlorets - 1);
    const az = baseAz + idx * golden;
    const pL = L * (0.28 + 0.58 * Math.pow(t, 0.65));
    const o = {
      L: pL,
      W: pL * (0.24 + 0.12 * t),
      az,
      r0: 0.02 + 0.22 * t,
      wp1: 0.66,
      wp2: 0.60,
      phi0: 0.16 + 1.52 * Math.pow(t, 0.86),
      a1: 0.22 + 0.35 * t,
      a2: 0.12,
      tw: 0,
      bend: 0,
      k: -0.62, // Quilled tubular roll!
      ruf: 0.03,
      fr: 10,
      ph: 0,
      keel: -0.12
    };
    const S = petalSurface(o);
    const nPts = Math.round((560 + 480 * t) * detail);
    for (let i = 0; i < nPts; i++) {
      const u = Math.pow(rand(), 0.86);
      const v = rnd(-1, 1);
      const P = S.pos(u, v);
      const e = 0.004;
      const Pu = S.pos(u + e, v);
      const Pv = S.pos(u, v + e);
      let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
      let n = fr.dir(nl);
      if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
      const W = fr.pt(P);

      let c = mix3(pal.deep, pal.main, smooth(0.15, 0.8, u) * (0.45 + 0.55 * t));
      c = mix3(c, pal.rim, smooth(0.74, 1.0, u) * (0.35 + 0.55 * t));
      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const sh = (0.40 + 0.78 * diff) * (0.58 + 0.42 * smooth(0, 0.3, u)) * rnd(0.86, 1.14);
      put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], n, rand(), 0.44);
      if (i % 24 === 0) surfSamples.push(W);
    }
  }
}

export function buildDahliaScene(colorCfg) {
  const root = [0.02, -2.55, -0.22];
  const blooms = [
    { c: [-0.05, 0.32, 0.32], a: [-0.04, 0.28, 0.96], L: 1.06, florets: 78 },
    { c: [-0.72, 0.62, 0.08], a: [-0.46, 0.42, 0.78], L: 0.86, florets: 64 },
    { c: [0.72, 0.46, 0.12], a: [0.46, 0.32, 0.82], L: 0.88, florets: 64 },
    { c: [-0.44, -0.66, 0.20], a: [-0.32, -0.14, 0.94], L: 0.82, florets: 58 }
  ];
  for (const b of blooms) {
    const ax = norm(b.a);
    const ctrl = [b.c[0] - ax[0] * 0.65, b.c[1] - ax[1] * 0.65 - 0.36, b.c[2] - ax[2] * 0.65 - 0.14];
    addStem(b.c, ctrl, root, 0.032, 3000, [0.12, 0.26, 0.09], [0.28, 0.48, 0.16]);
    addDahlia(b.c, b.a, b.L, { ...b, ...colorCfg });
  }
  addLeaf([-0.14, -1.25, -0.20], [-0.55, 0.68, 0.46], 3.0, 0.92, 0.26);
  addLeaf([0.16, -1.18, -0.18], [0.55, 0.68, 0.46], 0.1, 0.90, 0.26);
  addConnections(4400, [1.0, 0.92, 0.96]);
}

// ============================================================================
// 11. CHERRY BLOSSOM / SAKURA
// ============================================================================
export function addSakuraBlossom(center, axis, L, opts = {}) {
  const pal = deriveFloralPalette(opts.primary || '#f7c6d4', opts.accent || '#ffffff');
  const fr = frame(center, axis);
  const baseAz = rnd(0, TAU);
  const detail = opts.detail ?? 1.0;

  // Crimson-brown 5-pointed calyx cup
  for (let i = 0; i < Math.round(180 * detail); i++) {
    const s = rand();
    const th = rnd(0, TAU);
    const rad = (0.04 + 0.08 * s) * L;
    put(PTS, fr.pt([rad * Math.cos(th), rad * Math.sin(th), -0.05 * L * (1 - s)]), [0.46, 0.12, 0.18], fr.dir([0, 0, -1]), rand(), 0.3);
  }

  for (let i = 0; i < 5; i++) {
    const az = baseAz + (i * TAU) / 5 + rnd(-0.05, 0.05);
    const S = petalSurface({
      L,
      W: L * 0.50,
      az,
      r0: 0.04,
      wp1: 0.66,
      wp2: 0.56,
      phi0: 1.28,
      a1: 0.22,
      a2: 0.10,
      tw: rnd(-0.10, 0.10),
      bend: 0,
      k: 0.14,
      ruf: 0.04,
      fr: 10,
      ph: 0,
      keel: 0.02,
      notch: 0.12 // Iconic sakura apical cleft!
    });
    const nPts = Math.round(1250 * detail);
    for (let j = 0; j < nPts; j++) {
      const u = Math.pow(rand(), 0.84);
      const v = rnd(-1, 1);
      const P = S.pos(u, v);
      const e = 0.004;
      const Pu = S.pos(u + e, v);
      const Pv = S.pos(u, v + e);
      let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
      let n = fr.dir(nl);
      if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
      const W = fr.pt(P);

      let c = mix3([0.74, 0.14, 0.34], pal.main, smooth(0.05, 0.36, u));
      c = mix3(c, pal.rim, smooth(0.55, 1.0, u) * 0.65);
      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const sh = (0.48 + 0.70 * diff) * rnd(0.88, 1.12);
      put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], n, rand(), 0.45);
      if (j % 20 === 0) surfSamples.push(W);
    }
  }

  // Radiating crimson-pink stamens with golden pollen tips
  for (let s = 0; s < 18; s++) {
    const a = baseAz + (s * TAU) / 18 + rnd(-0.12, 0.12);
    const len = L * rnd(0.32, 0.48);
    const spread = rnd(0.25, 0.55);
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    for (let k = 0; k < Math.round(32 * detail); k++) {
      const t = rand();
      const p = fr.pt([ca * spread * len * t, sa * spread * len * t, len * t * (0.85 - 0.15 * t)]);
      const c = t > 0.85 ? [0.99, 0.82, 0.24] : [0.84, 0.24, 0.42];
      put(PTS, p, c, fr.dir([ca, sa, 0.7]), rand(), 0.75);
    }
  }
}

export function addSakuraSpray(rootPt, tipPt, ctrlPt, opts = {}) {
  const detail = opts.detail ?? 1.0;
  addStem(tipPt, ctrlPt, rootPt, 0.024, Math.round(2400 * detail), [0.16, 0.11, 0.10], [0.32, 0.22, 0.19]);
  const nBlossoms = opts.blossoms || 9;
  for (let i = 0; i < nBlossoms; i++) {
    const t = 0.25 + 0.74 * (i / Math.max(1, nBlossoms - 1));
    const m = 1 - t;
    const pos = [0, 1, 2].map((q) => m * m * rootPt[q] + 2 * m * t * ctrlPt[q] + t * t * tipPt[q]);
    const az = i * 2.1 + rnd(-0.3, 0.3);
    const bCenter = [pos[0] + Math.cos(az) * 0.12, pos[1] + Math.sin(az) * 0.10, pos[2] + 0.14];
    const bAx = norm([Math.cos(az) * 0.42, Math.sin(az) * 0.34, 0.84]);
    addSakuraBlossom(bCenter, bAx, rnd(0.30, 0.42), opts);
  }
}

export function buildSakuraScene(colorCfg) {
  const root = [-0.65, -2.50, -0.25];
  addSakuraSpray(root, [0.95, 1.32, 0.12], [-0.10, 0.12, 0.10], { blossoms: 11, ...colorCfg });
  addSakuraSpray([-0.14, -0.45, -0.05], [-0.92, 1.04, 0.22], [-0.55, 0.42, 0.12], { blossoms: 8, ...colorCfg });
  addSakuraSpray([0.22, 0.18, 0.02], [0.84, 0.42, 0.36], [0.58, 0.28, 0.22], { blossoms: 6, ...colorCfg });
  addConnections(4200, [1.0, 0.90, 0.94]);
}

// ============================================================================
// 12. BABY'S BREATH (GYPSOPHILA PANICULATA)
// ============================================================================
export function addBabysBreathCloud(rootPt, crownCenter, radius = 0.72, opts = {}) {
  const pal = deriveFloralPalette(opts.primary || '#f5f2ee', opts.accent || '#ffffff');
  const detail = opts.detail ?? 1.0;
  const nSprigs = opts.sprigs || 24;

  // Main slender stem rising into dichotomous panicles
  const splitPt = [
    (rootPt[0] + crownCenter[0]) * 0.5,
    (rootPt[1] + crownCenter[1]) * 0.48,
    (rootPt[2] + crownCenter[2]) * 0.5
  ];
  addStem(splitPt, [(rootPt[0] + splitPt[0]) * 0.5, (rootPt[1] + splitPt[1]) * 0.5, rootPt[2]], rootPt, 0.016, Math.round(1400 * detail), [0.16, 0.30, 0.16], [0.34, 0.52, 0.30]);

  const golden = 2.3999632;
  for (let i = 0; i < nSprigs; i++) {
    const t = (i + 0.5) / nSprigs;
    const phi = Math.acos(1 - 0.88 * t);
    const th = i * golden + rnd(-0.2, 0.2);
    const r = radius * (0.42 + 0.58 * Math.sqrt(t));
    const bPos = [
      crownCenter[0] + Math.sin(phi) * Math.cos(th) * r,
      crownCenter[1] + Math.cos(phi) * r * 0.78,
      crownCenter[2] + Math.sin(phi) * Math.sin(th) * r * 0.75
    ];
    addStem(bPos, [(splitPt[0] + bPos[0]) * 0.5, splitPt[1] + 0.12, (splitPt[2] + bPos[2]) * 0.5], splitPt, 0.005, Math.round(280 * detail), [0.22, 0.38, 0.22], [0.42, 0.58, 0.38]);

    // Tiny 5-petaled starry micro-blossom
    const fr = frame(bPos, norm([bPos[0] - crownCenter[0], bPos[1] - crownCenter[1] + 0.4, bPos[2] - crownCenter[2] + 0.6]));
    const bL = rnd(0.085, 0.135);
    for (let p = 0; p < 5; p++) {
      const paz = (p * TAU) / 5 + rnd(-0.1, 0.1);
      const ca = Math.cos(paz);
      const sa = Math.sin(paz);
      for (let k = 0; k < Math.round(70 * detail); k++) {
        const u = Math.pow(rand(), 0.75);
        const v = rnd(-1, 1) * 0.45 * Math.sin(Math.PI * u);
        const pt = fr.pt([ca * u * bL - sa * v * bL, sa * u * bL + ca * v * bL, 0.28 * u * u * bL]);
        const c = mix3([0.78, 0.86, 0.56], mix3(pal.main, pal.rim, u), smooth(0.08, 0.55, u));
        const sh = rnd(0.88, 1.15);
        put(PTS, pt, c.map((x) => Math.min(1, x * sh)), fr.dir([0, 0, 1]), rand(), 0.55);
        if (k % 12 === 0) surfSamples.push(pt);
      }
    }
  }
}

export function buildBabysBreathScene(colorCfg) {
  const root = [0.02, -2.55, -0.18];
  addBabysBreathCloud(root, [0.0, 0.56, 0.18], 1.18, { sprigs: 54, ...colorCfg });
  addBabysBreathCloud(root, [-0.66, 0.18, 0.12], 0.78, { sprigs: 30, ...colorCfg });
  addBabysBreathCloud(root, [0.68, 0.16, 0.10], 0.76, { sprigs: 30, ...colorCfg });
  addConnections(4200, [0.98, 0.98, 1.0]);
}
