// Deterministic PRNG, Vector Math, Orthonormal Frames & Botanical Surface Math

export const TAU = Math.PI * 2;

let _seed = 20261110;
export function seedRng(s = 20261110) {
  _seed = s >>> 0;
}

export function rand() {
  _seed = (_seed * 1664525 + 1013904223) >>> 0;
  return _seed / 4294967296;
}

export const rnd = (a, b) => a + rand() * (b - a);
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a, b, t) => a + (b - a) * t;
export const mix3 = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t
];

export const norm = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0]
];

export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export const LIGHT = norm([-0.38, 0.58, 0.72]);

// Shared geometry buffers
export let PTS = [];
export let HAIR = [];
export let FIL = [];
export let CONN = [];
export let surfSamples = [];

export function clearBuffers() {
  PTS = [];
  HAIR = [];
  FIL = [];
  CONN = [];
  surfSamples = [];
}

export function put(arr, p, c, v, seed, flag) {
  arr.push(
    p[0], p[1], p[2],
    c[0], c[1], c[2],
    v[0], v[1], v[2],
    seed, flag
  );
}

export function frame(center, axis) {
  const Z = norm(axis);
  let X = cross([0, 1, 0], Z);
  if (Math.hypot(X[0], X[1], X[2]) < 1e-3) X = [1, 0, 0];
  X = norm(X);
  const Y = cross(Z, X);
  return {
    pt: (p) => [
      center[0] + X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2],
      center[1] + X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2],
      center[2] + X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2]
    ],
    dir: (p) => [
      X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2],
      X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2],
      X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2]
    ]
  };
}

// Parametric botanical petal / tepal / leaf surface solver
export function petalSurface(o) {
  const N = 120;
  const R = new Float32Array(N + 1);
  const Zt = new Float32Array(N + 1);
  const PH = new Float32Array(N + 1);
  let r = (o.r0 ?? 0.03) * o.L;
  let z = 0;

  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const ph = o.phi0 + o.a1 * u + o.a2 * u * u * u;
    R[i] = r;
    Zt[i] = z;
    PH[i] = ph;
    r += Math.sin(ph) * (o.L / N);
    z += Math.cos(ph) * (o.L / N);
  }

  const ca = Math.cos(o.az);
  const sa = Math.sin(o.az);
  const p1 = o.wp1 ?? 0.78;
  const p2 = o.wp2 ?? 0.72;
  const width = (u) => o.W * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), p1)), p2);

  function pos(u, v) {
    const uc = clamp(u, 0, 1);
    const f = uc * N;
    const i = Math.min(N - 1, f | 0);
    const t = f - i;
    const rr = R[i] + (R[i + 1] - R[i]) * t;
    const zz = Zt[i] + (Zt[i + 1] - Zt[i]) * t;
    const ph = PH[i] + (PH[i + 1] - PH[i]) * t;
    const w = width(uc);
    const nr = -Math.cos(ph);
    const nz = Math.sin(ph);
    const tw = o.tw * uc;
    const ct = Math.cos(tw);
    const st = Math.sin(tw);
    const notch = o.notch ? o.notch * Math.exp(-v * v * 28.0) * smooth(0.84, 1.0, uc) : 0;

    const off =
      w *
      (-o.k * v * v +
        o.ruf * Math.sin(uc * o.fr + o.ph + v * 1.3) * v * v * smooth(0.15, 0.6, uc) +
        o.ruf * 0.45 * Math.sin(uc * o.fr * 2.2 + o.ph * 2 - v * 2.0) * Math.abs(v) * v * v * uc -
        (o.keel ?? 0.10) * Math.exp(-(v * v) / 0.02));

    const sv = v * w;
    const sideAmt = sv * ct - off * st;
    const nAmt = sv * st + off * ct;
    const rad = rr + nr * nAmt - notch * o.L;
    const zloc = zz + nz * nAmt;
    const tang = sideAmt + o.bend * uc * uc * o.L;

    return [ca * rad - sa * tang, sa * rad + ca * tang, zloc];
  }

  function inner(u) {
    const i = Math.round(clamp(u, 0, 1) * N);
    const ph = PH[i];
    return [-Math.cos(ph) * ca, -Math.cos(ph) * sa, Math.sin(ph)];
  }

  return { pos, width, inner };
}
