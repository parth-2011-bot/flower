// Botanical Stems, Leaves, Pinnate Sword Ferns, Silver Eucalyptus & Gossamer Filaments

import {
  TAU, rand, rnd, smooth, mix3, norm, cross, LIGHT,
  PTS, HAIR, CONN, surfSamples, put, frame, petalSurface
} from '../math.js';

export function addStem(
  a,
  ctrl,
  b,
  rad,
  nPts = 3200,
  darkCol = [0.11, 0.25, 0.09],
  liteCol = [0.28, 0.48, 0.16]
) {
  for (let i = 0; i < nPts; i++) {
    const t = rand();
    const m = 1 - t;
    const th = rnd(0, TAU);
    const c = [
      m * m * a[0] + 2 * m * t * ctrl[0] + t * t * b[0],
      m * m * a[1] + 2 * m * t * ctrl[1] + t * t * b[1],
      m * m * a[2] + 2 * m * t * ctrl[2] + t * t * b[2]
    ];
    const n = norm([Math.cos(th), 0.12, Math.sin(th)]);
    const p = [c[0] + n[0] * rad, c[1], c[2] + n[2] * rad];
    const diff = Math.max(0, n[0] * LIGHT[0] + Math.abs(n[2]) * LIGHT[2]);
    const striation = 0.9 + 0.1 * Math.cos(th * 8.0);
    const col = mix3(darkCol, liteCol, 0.22 + 0.78 * diff);
    const sh = rnd(0.84, 1.14) * striation;
    put(PTS, p, col.map((x) => Math.min(1, x * sh)), n, rand(), 0.22);
    if (i % 45 === 0) surfSamples.push(p);
  }
}

export function addLeaf(
  origin,
  axis,
  az,
  L,
  wRatio = 0.14,
  dCol = [0.09, 0.24, 0.07],
  lCol = [0.30, 0.50, 0.16],
  nPts = 4600
) {
  const fr = frame(origin, axis);
  const o = {
    L,
    W: L * wRatio,
    az,
    phi0: rnd(0.85, 1.25),
    a1: rnd(0.25, 0.65),
    a2: rnd(0, 0.45),
    tw: rnd(-0.5, 0.5),
    bend: rnd(-0.12, 0.12),
    k: 0.45,
    ruf: 0.06,
    fr: 9,
    ph: rnd(0, TAU)
  };
  const S = petalSurface(o);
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

    const lateralVein = 0.5 + 0.5 * Math.sin(u * 26.0 - av * 6.0);
    let c = mix3(dCol, lCol, 0.22 + 0.56 * u * (0.7 + 0.3 * lateralVein));
    if (av < 0.065) c = mix3(c, lCol, 0.65);

    const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    const sh = (0.38 + 0.76 * diff) * (0.58 + 0.42 * smooth(0, 0.28, u)) * (0.86 + 0.28 * rand());
    put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], n, rand(), 0.48);
    if (i % 18 === 0) surfSamples.push(W);
  }
  const nHair = Math.min(140, Math.floor(nPts * 0.03));
  for (let i = 0; i < nHair; i++) {
    const u = 0.08 + 0.92 * Math.pow(rand(), 0.8);
    const v = rand() < 0.5 ? -1 : 1;
    const P = S.pos(u, v);
    const Q = S.pos(Math.min(1.02, u + 0.03 * rnd(-1, 2)), v * 1.3);
    let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
    d = norm([d[0] + rnd(-0.4, 0.4), d[1] + rnd(-0.4, 0.4), d[2] + rnd(-0.4, 0.4)]);
    const W = fr.pt(P);
    const V = fr.dir(d).map((x) => x * o.L * rnd(0.02, 0.048));
    const seed = rand();
    put(HAIR, W, [0.42, 0.60, 0.30], V, seed, 0);
    put(HAIR, W, [0.70, 0.84, 0.54], V, seed, 1);
  }
}

// Hyper-Realistic Boston / Sword Fern Frond with 22+ paired serrated pinnae
export function addFernFrond(origin, tip, ctrl, opts = {}) {
  const darkCol = opts.darkCol || [0.06, 0.21, 0.07];
  const liteCol = opts.liteCol || [0.27, 0.54, 0.18];
  const tipCol = opts.tipCol || [0.44, 0.66, 0.24];
  const nPinnae = opts.pinnae || 22;
  const maxWidth = opts.width || 0.44;
  const detail = opts.detail || 1.0;

  // Rachis (central arching spine)
  addStem(tip, ctrl, origin, 0.011, Math.round(1400 * detail), [0.12, 0.26, 0.08], [0.28, 0.48, 0.16]);

  for (let i = 0; i < nPinnae; i++) {
    const t = 0.14 + 0.84 * (i / (nPinnae - 1));
    const m = 1 - t;
    const pos = [0, 1, 2].map((q) => m * m * origin[q] + 2 * m * t * ctrl[q] + t * t * tip[q]);
    const tang = norm([0, 1, 2].map((q) => 2 * m * (ctrl[q] - origin[q]) + 2 * t * (tip[q] - ctrl[q])));
    let side = cross(tang, [0, 0, 1]);
    if (Math.hypot(...side) < 0.05) side = cross(tang, [1, 0, 0]);
    side = norm(side);
    const upN = norm(cross(side, tang));

    // Classic fern silhouette: swells around t=0.35 then tapers to a delicate tip
    const env = Math.pow(Math.sin(Math.PI * Math.pow((t - 0.10) / 0.90, 0.74)), 0.72);
    const pinnaLen = maxWidth * Math.max(0.14, env) * rnd(0.92, 1.08);
    const pinnaW = pinnaLen * 0.22;

    for (const sgn of [-1, 1]) {
      const stagger = sgn > 0 ? 0.0 : 0.014;
      const pBase = [0, 1, 2].map((q) => pos[q] + tang[q] * stagger);
      const dirPinna = norm([
        side[0] * sgn * 0.90 + tang[0] * 0.34 + upN[0] * 0.06,
        side[1] * sgn * 0.90 + tang[1] * 0.34 + upN[1] * 0.06,
        side[2] * sgn * 0.90 + tang[2] * 0.34 + upN[2] * 0.06
      ]);

      const nPts = Math.round((150 + 180 * env) * detail);
      for (let k = 0; k < nPts; k++) {
        const u = Math.pow(rand(), 0.82);
        const v = rnd(-1, 1);
        const av = Math.abs(v);
        // Serrated lobe modulation along pinna edge
        const lobe = 1.0 + 0.18 * Math.sin(u * 24.0);
        const w = pinnaW * Math.sin(Math.PI * Math.pow(u, 0.62)) * lobe;
        const droop = -0.14 * pinnaLen * u * u;
        const cup = 0.08 * w * (1.0 - v * v);
        const p = [
          pBase[0] + dirPinna[0] * u * pinnaLen + tang[0] * v * w + upN[0] * (droop + cup),
          pBase[1] + dirPinna[1] * u * pinnaLen + tang[1] * v * w + upN[1] * (droop + cup),
          pBase[2] + dirPinna[2] * u * pinnaLen + tang[2] * v * w + upN[2] * (droop + cup)
        ];

        const midrib = av < 0.12 ? 0.35 : 0.0;
        let c = mix3(darkCol, liteCol, 0.22 + 0.58 * u + midrib);
        if (t > 0.72) c = mix3(c, tipCol, smooth(0.72, 1.0, t) * 0.55);
        const sh = rnd(0.82, 1.18);
        put(PTS, p, c.map((x) => Math.min(1, x * sh)), upN, rand(), 0.42);
        if (k % 22 === 0) surfSamples.push(p);
      }
    }
  }
}

// Silver Dollar Eucalyptus Sprig with opposite powdery-sage coin leaves
export function addEucalyptusSprig(origin, tip, ctrl, opts = {}) {
  const stemColDark = [0.24, 0.20, 0.22];
  const stemColLite = [0.46, 0.36, 0.34];
  const leafDark = opts.darkCol || [0.18, 0.33, 0.30];
  const leafLite = opts.liteCol || [0.46, 0.64, 0.58];
  const nPairs = opts.pairs || 9;
  const detail = opts.detail || 1.0;

  addStem(tip, ctrl, origin, 0.013, Math.round(1300 * detail), stemColDark, stemColLite);

  for (let i = 0; i < nPairs; i++) {
    const t = 0.18 + 0.80 * (i / (nPairs - 1));
    const m = 1 - t;
    const pos = [0, 1, 2].map((q) => m * m * origin[q] + 2 * m * t * ctrl[q] + t * t * tip[q]);
    const tang = norm([0, 1, 2].map((q) => 2 * m * (ctrl[q] - origin[q]) + 2 * t * (tip[q] - ctrl[q])));
    const rot = i * 1.15;
    let side = cross(tang, [Math.cos(rot), 0.2, Math.sin(rot)]);
    if (Math.hypot(...side) < 0.05) side = cross(tang, [0, 1, 0]);
    side = norm(side);
    const upN = norm(cross(side, tang));

    const leafRad = (0.14 - 0.06 * t) * rnd(0.92, 1.08);
    for (const sgn of [-1, 1]) {
      const center = [0, 1, 2].map(
        (q) => pos[q] + side[q] * sgn * leafRad * 0.92 + tang[q] * 0.02
      );
      const nLeaf = Math.round(320 * detail);
      for (let k = 0; k < nLeaf; k++) {
        const rr = leafRad * Math.sqrt(rand());
        const th = rnd(0, TAU);
        const lx = Math.cos(th) * rr;
        const ly = Math.sin(th) * rr * 0.92;
        const dish = 0.025 * (rr / leafRad) * (rr / leafRad);
        const p = [
          center[0] + side[0] * sgn * lx + tang[0] * ly + upN[0] * dish,
          center[1] + side[1] * sgn * lx + tang[1] * ly + upN[1] * dish,
          center[2] + side[2] * sgn * lx + tang[2] * ly + upN[2] * dish
        ];
        const edgeGlow = smooth(0.62, 1.0, rr / leafRad);
        let c = mix3(leafDark, leafLite, 0.32 + 0.45 * rand() + 0.28 * edgeGlow);
        const sh = rnd(0.86, 1.14);
        put(PTS, p, c.map((x) => Math.min(1, x * sh)), upN, rand(), 0.30);
        if (k % 24 === 0) surfSamples.push(p);
      }
    }
  }
}

export function addConnections(count = 4800, tint = [1.0, 0.94, 0.92]) {
  if (surfSamples.length < 10) return;
  const bins = new Map();
  const bh = 0.024;
  surfSamples.forEach((p, i) => {
    const k = Math.floor(p[1] / bh);
    if (!bins.has(k)) bins.set(k, []);
    bins.get(k).push(i);
  });
  let made = 0;
  let guard = 0;
  while (made < count && guard++ < 180000) {
    const a = surfSamples[(rand() * surfSamples.length) | 0];
    if (!a) break;
    const row = bins.get(Math.floor(a[1] / bh) + ((rand() * 3) | 0) - 1);
    if (!row) continue;
    const b = surfSamples[row[(rand() * row.length) | 0]];
    const dx = Math.abs(a[0] - b[0]);
    if (dx < 0.24 || dx > 1.48) continue;
    const z = Math.min(a[2], b[2]) - rnd(0.22, 0.54);
    const g = rnd(0.28, 0.85);
    const col = [g * tint[0], g * tint[1], g * tint[2]];
    put(CONN, [a[0], a[1], z], col, [0, 0, 0], rand(), 0);
    put(CONN, [b[0], b[1], z], col, [0, 0, 0], rand(), 0);
    made++;
  }
}
