// Hyper-Realistic WebGL Renderer: Crisp Organic Micro-Dots, Reference Color Fidelity,
// Subtle 3D Fresnel Sheen & 3D Textured Sticky Note

import { PTS, HAIR, FIL, CONN } from './math.js';
import { hexToRgb01 } from './colors.js';

const VS = `
attribute vec3 aPos, aCol, aVec;
attribute vec2 aSF;

uniform mat3 uR;
uniform float uT, uF, uAsp, uPs, uAlpha, uBias, uHair, uCamW, uCamY, uBloom, uDir;
uniform float uBreeze, uGlow, uIsPoint;
uniform vec3 uBudAnchor;

varying vec4 vC;
varying float vIsPoint;

vec3 flow(vec3 p, float t) {
  return vec3(
    sin(p.y * 1.9 + t * 0.55) + 0.6 * sin(p.z * 3.1 + p.x * 1.3 + t * 0.37),
    sin(p.x * 2.2 + t * 0.47 + 1.7) + 0.6 * sin(p.z * 2.7 - t * 0.41 + p.y * 0.9),
    sin(p.x * 2.9 + p.y * 1.1 + t * 0.43) + 0.6 * sin(p.y * 2.5 - t * 0.52)
  );
}

void main() {
  float s = aSF.x;
  float flag = aSF.y;
  vec3 p = aPos;

  // Staggered botanical bloom unfurl: stems rise first, petals & filaments spiral open
  float radial = length(p.xz);
  float heightNorm = clamp((p.y + 2.65) / 4.2, 0.0, 1.0);
  float stagger = clamp(heightNorm * 0.34 + radial * 0.20 + s * 0.16, 0.0, 0.68);
  float b = clamp((uBloom - stagger) / max(0.001, 1.0 - stagger), 0.0, 1.0);
  float inv = 1.0 - b;
  float unfurl = 1.0 - inv * inv * inv * (1.0 - 0.38 * sin(b * 3.14159265));

  vec3 rel = p - uBudAnchor;
  float twist = (1.0 - unfurl) * 1.35 * uDir;
  float ct = cos(twist), st = sin(twist);
  rel.xz = mat2(ct, -st, st, ct) * rel.xz;
  rel.xz *= mix(0.06, 1.0, unfurl);
  rel.y *= mix(0.14, 1.0, smoothstep(0.0, 0.85, unfurl));
  p = uBudAnchor + rel;

  // Natural multi-octave breeze motion
  float sway = uBreeze;
  p += 0.042 * sway * flow(p, uT);
  p += 0.011 * sway * flow(p * 3.7 + 4.0, uT * 1.9);
  p += 0.0035 * sway * vec3(
    sin(uT * 2.3 + s * 90.0),
    cos(uT * 2.9 + s * 70.0),
    sin(uT * 1.7 + s * 50.0)
  );

  // Hair / cilia oscillation (only when rendering HAIR line buffer)
  if (uIsPoint < 0.5) {
    vec3 hv = aVec * uHair * (0.7 + 0.5 * sin(uT * 1.4 + s * 40.0));
    hv += length(aVec) * 0.4 * sway * vec3(
      sin(uT * 2.1 + s * 61.0),
      cos(uT * 1.7 + s * 47.0),
      sin(uT * 1.3 + s * 29.0)
    );
    p += flag * hv * unfurl;
  }

  vec3 q = uR * p;
  float w = uCamW - q.z;
  gl_Position = vec4(q.x * uF / uAsp, (q.y + uCamY) * uF, (-q.z * 0.15 - uBias) * w, w);
  gl_PointSize = uPs * (0.35 + 0.65 * unfurl) * uCamW / w;

  vec3 col = aCol;
  float fade = smoothstep(0.0, 0.35, b);

  // Subtle view-dependent velvet sheen & subsurface edge glow preserving exact reference colors
  if (uIsPoint > 0.5) {
    float nLen = length(aVec);
    if (nLen > 0.05) {
      vec3 nView = normalize(uR * aVec);
      if (nView.z < 0.0) nView = -nView;
      float fresnel = pow(1.0 - clamp(nView.z, 0.0, 1.0), 2.3);
      vec3 keyDir = normalize(vec3(-0.38, 0.55, 0.74));
      vec3 halfVec = normalize(keyDir + vec3(0.0, 0.0, 1.0));
      float spec = pow(max(0.0, dot(nView, halfVec)), 28.0) * mix(0.03, 0.22, clamp(flag, 0.0, 1.0));
      float glowBoost = max(0.0, uGlow - 0.7) * 0.32;
      col = col * (1.0 + fresnel * (0.18 + glowBoost)) + vec3(1.0, 0.97, 0.94) * spec;
    }
  }

  vIsPoint = uIsPoint;
  float lineFade = uIsPoint > 0.5 ? 1.0 : (1.0 - 0.45 * flag);
  vC = vec4(min(col * (0.45 + 0.55 * fade), vec3(1.0)), uAlpha * fade * lineFade);
}
`;

const FS = `
precision mediump float;
varying vec4 vC;
varying float vIsPoint;

void main() {
  if (vIsPoint > 0.5) {
    vec2 d = gl_PointCoord - vec2(0.5);
    if (dot(d, d) > 0.25) discard;
  }
  gl_FragColor = vC;
}
`;

// Dedicated shader for the 3D Sticky Note stuck on the Paper Wrapper
const NOTE_VS = `
attribute vec3 aPos, aNorm;
attribute vec2 aUV;

uniform mat3 uR;
uniform float uT, uF, uAsp, uCamW, uCamY, uBloom, uDir, uBreeze;
uniform vec3 uBudAnchor;

varying vec2 vUV;
varying vec3 vN;
varying float vFade;

void main() {
  float b = clamp((uBloom - 0.20) / 0.80, 0.0, 1.0);
  float inv = 1.0 - b;
  float unfurl = 1.0 - inv * inv * inv;

  vec3 rel = aPos - uBudAnchor;
  float twist = (1.0 - unfurl) * 1.35 * uDir;
  float ct = cos(twist), st = sin(twist);
  rel.xz = mat2(ct, -st, st, ct) * rel.xz;
  rel.xz *= mix(0.06, 1.0, unfurl);
  rel.y *= mix(0.14, 1.0, smoothstep(0.0, 0.85, unfurl));
  vec3 p = uBudAnchor + rel;

  float cornerFlutter = smoothstep(0.25, 1.0, aUV.x) * smoothstep(0.25, 1.0, aUV.y);
  p.z += cornerFlutter * 0.014 * uBreeze * sin(uT * 2.1 + aUV.x * 3.0);

  vec3 q = uR * p;
  float w = uCamW - q.z;
  gl_Position = vec4(q.x * uF / uAsp, (q.y + uCamY) * uF, (-q.z * 0.15 - 0.008) * w, w);
  vUV = aUV;
  vN = normalize(uR * aNorm);
  vFade = smoothstep(0.05, 0.45, b);
}
`;

const NOTE_FS = `
precision mediump float;
uniform sampler2D uNoteTex;
varying vec2 vUV;
varying vec3 vN;
varying float vFade;

void main() {
  vec4 tex = texture2D(uNoteTex, vUV);
  vec3 n = vN.z < 0.0 ? -vN : vN;
  vec3 keyDir = normalize(vec3(-0.38, 0.55, 0.74));
  float diff = max(0.0, dot(n, keyDir));
  float shade = 0.78 + 0.26 * diff;
  float topStrip = smoothstep(0.0, 0.18, vUV.y);
  shade *= mix(0.92, 1.0, topStrip);
  gl_FragColor = vec4(tex.rgb * shade, tex.a * vFade);
}
`;

function compileShader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s) || 'Shader compilation failed');
  }
  return s;
}

function createProgram(gl, vsSrc, fsSrc) {
  const p = gl.createProgram();
  gl.attachShader(p, compileShader(gl, gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(p, compileShader(gl, gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(p) || 'Program link failed');
  }
  return p;
}

export class BotanicalRenderer {
  constructor(canvas, onContextLostChange) {
    this.canvas = canvas;
    this.onContextLostChange = onContextLostChange;
    this.gl = canvas.getContext('webgl', {
      antialias: true,
      alpha: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true
    });

    if (!this.gl) {
      if (this.onContextLostChange) this.onContextLostChange(true);
      return;
    }

    this.contextLost = false;
    this.noteActive = false;
    this.noteVertCount = 0;

    this._initGL();
    this._bindContextEvents();
  }

  _bindContextEvents() {
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.contextLost = true;
      if (this.onContextLostChange) this.onContextLostChange(true);
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
      this._initGL();
      if (this.onContextLostChange) this.onContextLostChange(false);
    });
  }

  _initGL() {
    const gl = this.gl;
    this.prog = createProgram(gl, VS, FS);
    this.loc = {};
    for (const n of ['aPos', 'aCol', 'aVec', 'aSF']) {
      this.loc[n] = gl.getAttribLocation(this.prog, n);
    }
    this.U = {};
    for (const n of [
      'uR', 'uT', 'uF', 'uAsp', 'uPs', 'uAlpha', 'uBias', 'uHair',
      'uCamW', 'uCamY', 'uBloom', 'uDir', 'uBreeze', 'uGlow', 'uIsPoint', 'uBudAnchor'
    ]) {
      this.U[n] = gl.getUniformLocation(this.prog, n);
    }

    this.B = {
      pts: { b: gl.createBuffer(), n: 0 },
      hair: { b: gl.createBuffer(), n: 0 },
      fil: { b: gl.createBuffer(), n: 0 },
      conn: { b: gl.createBuffer(), n: 0 }
    };

    // Sticky note program & buffers
    this.noteProg = createProgram(gl, NOTE_VS, NOTE_FS);
    this.noteLoc = {
      aPos: gl.getAttribLocation(this.noteProg, 'aPos'),
      aNorm: gl.getAttribLocation(this.noteProg, 'aNorm'),
      aUV: gl.getAttribLocation(this.noteProg, 'aUV')
    };
    this.noteU = {};
    for (const n of ['uR', 'uT', 'uF', 'uAsp', 'uCamW', 'uCamY', 'uBloom', 'uDir', 'uBreeze', 'uBudAnchor', 'uNoteTex']) {
      this.noteU[n] = gl.getUniformLocation(this.noteProg, n);
    }
    this.noteBuf = gl.createBuffer();
    this.noteTex = gl.createTexture();
    this.noteCanvas = document.createElement('canvas');
    this.noteCanvas.width = 1024;
    this.noteCanvas.height = 1024;
  }

  uploadSceneBuffers() {
    if (!this.gl || this.contextLost) return;
    this._upload(this.B.pts, PTS);
    this._upload(this.B.hair, HAIR);
    this._upload(this.B.fil, FIL);
    this._upload(this.B.conn, CONN);
  }

  _upload(slot, arr) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, slot.b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
    slot.n = arr.length / 11;
  }

  _bind(slot) {
    const gl = this.gl;
    const S = 44;
    gl.bindBuffer(gl.ARRAY_BUFFER, slot.b);
    gl.enableVertexAttribArray(this.loc.aPos);
    gl.vertexAttribPointer(this.loc.aPos, 3, gl.FLOAT, false, S, 0);
    gl.enableVertexAttribArray(this.loc.aCol);
    gl.vertexAttribPointer(this.loc.aCol, 3, gl.FLOAT, false, S, 12);
    gl.enableVertexAttribArray(this.loc.aVec);
    gl.vertexAttribPointer(this.loc.aVec, 3, gl.FLOAT, false, S, 24);
    gl.enableVertexAttribArray(this.loc.aSF);
    gl.vertexAttribPointer(this.loc.aSF, 2, gl.FLOAT, false, S, 36);
  }

  setStickyNote(enabled, noteConfig) {
    this.noteActive = Boolean(enabled);
    if (!this.gl || this.contextLost || !this.noteActive) return;
    this._buildNoteMesh(noteConfig);
    this._drawNoteTexture(noteConfig);
  }

  _buildNoteMesh(cfg) {
    const gl = this.gl;
    const cols = 12;
    const rows = 12;
    const verts = [];
    const anchor = cfg.anchor || [0.06, -1.12, 0.48];
    const width = cfg.width || 0.84;
    const height = cfg.height || 0.84;
    const tiltZ = cfg.tiltZ ?? -0.05;
    const tiltY = cfg.tiltY ?? 0.06;

    const cz = Math.cos(tiltZ);
    const sz = Math.sin(tiltZ);
    const cy = Math.cos(tiltY);
    const sy = Math.sin(tiltY);

    const evalPt = (u, v) => {
      const lx = (u - 0.5) * width;
      const ly = (0.5 - v) * height;
      const curlMask = Math.pow(Math.max(0, u - 0.35) / 0.65, 2.0) * Math.pow(Math.max(0, v - 0.35) / 0.65, 2.0);
      const bow = Math.sin(v * Math.PI) * 0.014;
      const lz = bow + curlMask * 0.065;

      const rx = lx * cz - ly * sz;
      const ry = lx * sz + ly * cz;
      const wx = rx * cy + lz * sy;
      const wz = -rx * sy + lz * cy;

      return [anchor[0] + wx, anchor[1] + ry, anchor[2] + wz];
    };

    const evalNorm = (u, v) => {
      const e = 0.02;
      const p = evalPt(u, v);
      const pu = evalPt(u + e, v);
      const pv = evalPt(u, v + e);
      const du = [pu[0] - p[0], pu[1] - p[1], pu[2] - p[2]];
      const dv = [pv[0] - p[0], pv[1] - p[1], pv[2] - p[2]];
      const nx = du[1] * dv[2] - du[2] * dv[1];
      const ny = du[2] * dv[0] - du[0] * dv[2];
      const nz = du[0] * dv[1] - du[1] * dv[0];
      const l = Math.hypot(nx, ny, nz) || 1;
      const sign = nz < 0 ? -1 : 1;
      return [(nx / l) * sign, (ny / l) * sign, (nz / l) * sign];
    };

    const pushVert = (u, v) => {
      const p = evalPt(u, v);
      const n = evalNorm(u, v);
      verts.push(p[0], p[1], p[2], n[0], n[1], n[2], u, v);
    };

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const u0 = c / cols;
        const v0 = r / rows;
        const u1 = (c + 1) / cols;
        const v1 = (r + 1) / rows;
        pushVert(u0, v0);
        pushVert(u1, v0);
        pushVert(u0, v1);

        pushVert(u1, v0);
        pushVert(u1, v1);
        pushVert(u0, v1);
      }
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, this.noteBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    this.noteVertCount = verts.length / 8;
  }

  _drawNoteTexture(cfg) {
    const gl = this.gl;
    const cv = this.noteCanvas;
    const ctx = cv.getContext('2d');
    const W = cv.width;
    const H = cv.height;

    const bg = cfg.paperHex || '#f8e68d';
    const ink = cfg.inkHex || '#2c251c';
    const rgb = hexToRgb01(bg);
    const darker = `rgb(${Math.round(rgb[0] * 228)}, ${Math.round(rgb[1] * 228)}, ${Math.round(rgb[2] * 228)})`;
    const lighter = `rgb(${Math.min(255, Math.round(rgb[0] * 255 + 14))}, ${Math.min(255, Math.round(rgb[1] * 255 + 14))}, ${Math.min(255, Math.round(rgb[2] * 255 + 12))})`;

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, lighter);
    grad.addColorStop(0.25, bg);
    grad.addColorStop(1, darker);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle adhesive top band
    ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
    ctx.fillRect(0, 0, W, 110);

    // Subtle ruled stationery lines
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.055)';
    ctx.lineWidth = 2;
    for (let y = 210; y < H - 80; y += 98) {
      ctx.beginPath();
      ctx.moveTo(64, y);
      ctx.lineTo(W - 64, y);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, W - 8, H - 8);

    // Translucent masking tape strip at top center
    ctx.save();
    ctx.translate(W * 0.5, 42);
    ctx.rotate(-0.035);
    ctx.fillStyle = 'rgba(255, 252, 240, 0.56)';
    ctx.fillRect(-150, -34, 300, 68);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-150, -34, 300, 68);
    ctx.restore();

    const rawText = (cfg.text || '').trim();
    const isEmpty = rawText.length === 0;
    const text = isEmpty ? 'Type your message here...' : rawText;

    const padX = 76;
    const maxW = W - padX * 2;
    const bodyTop = 148;
    const bodyBottom = H - 72;
    const maxH = bodyBottom - bodyTop;

    const wrapLines = (fontPx) => {
      ctx.font = `600 ${fontPx}px "Caveat", Georgia, cursive`;
      const paragraphs = text.split(/\r?\n/);
      const out = [];
      for (const para of paragraphs) {
        const words = para.split(/\s+/).filter(Boolean);
        if (words.length === 0) {
          out.push('');
          continue;
        }
        let line = '';
        for (const word of words) {
          const test = line ? `${line} ${word}` : word;
          if (ctx.measureText(test).width <= maxW) {
            line = test;
          } else {
            if (line) out.push(line);
            if (ctx.measureText(word).width <= maxW) {
              line = word;
            } else {
              // Break long word cleanly so it never overflows note edges
              let chunk = '';
              for (const ch of word) {
                if (ctx.measureText(chunk + ch).width > maxW && chunk) {
                  out.push(chunk);
                  chunk = ch;
                } else {
                  chunk += ch;
                }
              }
              line = chunk;
            }
          }
        }
        if (line) out.push(line);
      }
      return out;
    };

    // Auto-scale text size & line height so any message fits and centers cleanly
    let chosenPx = 56;
    let chosenLines = [];
    for (let px = 114; px >= 38; px -= 4) {
      const candidate = wrapLines(px);
      const lineH = Math.round(px * 1.18);
      if (candidate.length * lineH <= maxH) {
        chosenPx = px;
        chosenLines = candidate;
        break;
      }
      chosenPx = px;
      chosenLines = candidate;
    }

    const lineH = Math.round(chosenPx * 1.18);
    const totalH = chosenLines.length * lineH;
    const startY = bodyTop + Math.max(0, (maxH - totalH) * 0.5);

    ctx.fillStyle = ink;
    ctx.globalAlpha = isEmpty ? 0.44 : 1.0;
    ctx.font = `600 ${chosenPx}px "Caveat", Georgia, cursive`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    chosenLines.forEach((ln, idx) => {
      const y = startY + idx * lineH;
      if (y + lineH <= bodyBottom + 12) {
        ctx.fillText(ln, W * 0.5, y);
      }
    });
    ctx.globalAlpha = 1.0;
    ctx.textAlign = 'left';

    gl.bindTexture(gl.TEXTURE_2D, this.noteTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  resize(qualityMode = 'looks') {
    if (!this.gl || this.contextLost) return { w: innerWidth, h: innerHeight };
    const maxDpr = qualityMode === 'performance' ? 1.15 : 2.0;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = innerWidth;
    const h = innerHeight;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    return { w, h };
  }

  render(state) {
    const gl = this.gl;
    if (!gl || this.contextLost) return;

    const { R, t, meta, zoomCur, bloomProgress, bloomDir, breeze, glow, qualityMode } = state;
    const asp = this.canvas.width / Math.max(1, this.canvas.height);
    const baseF = Math.min(meta.camW / meta.spanY, (meta.camW * asp) / meta.spanX);
    const f = baseF * zoomCur;
    const budAnchor = meta.budAnchor || [0.0, -2.55, -0.20];
    const psBoost = qualityMode === 'performance' ? 1.25 : 1.0;

    gl.depthMask(true);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    gl.useProgram(this.prog);
    gl.uniformMatrix3fv(this.U.uR, false, R);
    gl.uniform1f(this.U.uT, t);
    gl.uniform1f(this.U.uAsp, asp);
    gl.uniform1f(this.U.uCamW, meta.camW);
    gl.uniform1f(this.U.uCamY, meta.camY);
    gl.uniform1f(this.U.uF, f);
    gl.uniform1f(
      this.U.uPs,
      Math.max(1.55, (Math.min(this.canvas.height, this.canvas.width * 1.2) / 900) * 2.4 * Math.sqrt(zoomCur) * psBoost)
    );
    gl.uniform1f(this.U.uHair, 1.0 + 0.45 * Math.sin(t * 0.55));
    gl.uniform1f(this.U.uBloom, bloomProgress);
    gl.uniform1f(this.U.uDir, bloomDir);
    gl.uniform1f(this.U.uBreeze, breeze);
    gl.uniform1f(this.U.uGlow, glow);
    gl.uniform3fv(this.U.uBudAnchor, budAnchor);

    // 1. Opaque point-cloud pass (matches reference crispness & depth)
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.uniform1f(this.U.uIsPoint, 1.0);
    gl.uniform1f(this.U.uAlpha, 1.0);
    gl.uniform1f(this.U.uBias, 0.0);
    this._bind(this.B.pts);
    gl.drawArrays(gl.POINTS, 0, this.B.pts.n);

    // 2. Blended gossamer background lines, continuous stamen filaments & cilia
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.uniform1f(this.U.uIsPoint, 0.0);

    if (this.B.conn.n > 0) {
      gl.uniform1f(this.U.uAlpha, 0.2);
      gl.uniform1f(this.U.uBias, 0.0);
      this._bind(this.B.conn);
      gl.drawArrays(gl.LINES, 0, this.B.conn.n);
    }

    if (this.B.fil.n > 0) {
      gl.uniform1f(this.U.uAlpha, 0.88);
      gl.uniform1f(this.U.uBias, 0.002);
      this._bind(this.B.fil);
      gl.drawArrays(gl.LINES, 0, this.B.fil.n);
    }

    if (this.B.hair.n > 0) {
      gl.uniform1f(this.U.uAlpha, 0.72);
      gl.uniform1f(this.U.uBias, 0.004);
      this._bind(this.B.hair);
      gl.drawArrays(gl.LINES, 0, this.B.hair.n);
    }

    // 3. 3D Sticky Note (strictly rendered ONLY when Paper Wrapper mode is active)
    if (this.noteActive && this.noteVertCount > 0) {
      gl.useProgram(this.noteProg);
      gl.depthMask(true);
      gl.uniformMatrix3fv(this.noteU.uR, false, R);
      gl.uniform1f(this.noteU.uT, t);
      gl.uniform1f(this.noteU.uF, f);
      gl.uniform1f(this.noteU.uAsp, asp);
      gl.uniform1f(this.noteU.uCamW, meta.camW);
      gl.uniform1f(this.noteU.uCamY, meta.camY);
      gl.uniform1f(this.noteU.uBloom, bloomProgress);
      gl.uniform1f(this.noteU.uDir, bloomDir);
      gl.uniform1f(this.noteU.uBreeze, breeze);
      gl.uniform3fv(this.noteU.uBudAnchor, budAnchor);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.noteTex);
      gl.uniform1i(this.noteU.uNoteTex, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.noteBuf);
      const stride = 32;
      gl.enableVertexAttribArray(this.noteLoc.aPos);
      gl.vertexAttribPointer(this.noteLoc.aPos, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(this.noteLoc.aNorm);
      gl.vertexAttribPointer(this.noteLoc.aNorm, 3, gl.FLOAT, false, stride, 12);
      gl.enableVertexAttribArray(this.noteLoc.aUV);
      gl.vertexAttribPointer(this.noteLoc.aUV, 2, gl.FLOAT, false, stride, 24);

      gl.drawArrays(gl.TRIANGLES, 0, this.noteVertCount);
    }
  }
}
