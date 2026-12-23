// Boardwalk Roll: the alley in three.js. The page owns the game; this draws it and plays a shot back
// along the path the physics (core.js) worked out, calling back at each bounce, clack and drop for the
// sounds and the moments. window.BWScene.create(canvas, opts) is ready once 'bw-scene' fires on window.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const C = window.BoardwalkCore;
const DZ = C.HUMP.z - 1.15;   // (how much longer the lane is than the first one, whose numbers the room was placed by)
const R = C.R, B = C.BOARD, ST = Math.sin(C.TILT), CT = Math.cos(C.TILT);
// the physics has x to the right as the player sees it; the camera looks down +z, where +x is on the left
const V = (x, y, z) => new THREE.Vector3(-x, y, z);
const RING_COL = { 10: '#2d6cdf', 20: '#13a89e', 30: '#e3a91b', 40: '#ef6a1f', 50: '#e0315a', 100: '#b93fd6' };

function canvasTex(w, h, draw, opts) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4; if (opts && opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(opts.repeat[0], opts.repeat[1]); }
  t.__c = c; t.__g = g; return t;
}
function rnd(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ── The textures, drawn once ────────────────────────────────────────────────
function mapleTex() {
  return canvasTex(512, 2048, (g, w, h) => {
    const r = rnd(7);
    const boards = 8, bw = w / boards;
    for (let i = 0; i < boards; i++) {
      const base = 196 + r() * 22;
      g.fillStyle = `rgb(${base + 22},${base - 18},${base - 78})`; g.fillRect(i * bw, 0, bw, h);
      for (let k = 0; k < 90; k++) {           // grain
        const x = i * bw + r() * bw, a = 0.04 + r() * 0.07;
        g.strokeStyle = `rgba(120,70,30,${a})`; g.lineWidth = 0.6 + r() * 1.6;
        g.beginPath(); g.moveTo(x, 0);
        for (let y = 0; y <= h; y += 64) g.lineTo(x + Math.sin(y / (140 + r() * 60) + k) * (2 + r() * 3), y);
        g.stroke();
      }
      g.fillStyle = 'rgba(70,40,15,.55)'; g.fillRect(i * bw, 0, 1.5, h);   // the seams
      // end joints, staggered
      const off = r() * h;
      for (let y = off % 700; y < h; y += 700) { g.fillRect(i * bw, y, bw, 1.5); }
    }
    // the lacquer: a soft sheen down the middle
    const lg = g.createLinearGradient(0, 0, w, 0);
    lg.addColorStop(0, 'rgba(0,0,0,.18)'); lg.addColorStop(0.5, 'rgba(255,240,210,.08)'); lg.addColorStop(1, 'rgba(0,0,0,.18)');
    g.fillStyle = lg; g.fillRect(0, 0, w, h);
    // the foul line (no arrows or dots on the wood: Tim, 2026-12-22)
    g.fillStyle = 'rgba(30,20,60,.8)'; g.fillRect(0, h * 0.965, w, 8);
  });
}
function carpetTex() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#120c2a'; g.fillRect(0, 0, w, h);
    const r = rnd(3), cols = ['#2ad4ff', '#ff3fa4', '#ffd23f', '#7bff6a', '#9b6bff'];
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = cols[i % cols.length]; g.lineWidth = 4; g.globalAlpha = 0.55;
      const x = r() * w, y = r() * h, s = 10 + r() * 22, k = i % 3;
      g.beginPath();
      if (k === 0) { g.arc(x, y, s / 2, 0, Math.PI * 2); }
      else if (k === 1) { g.moveTo(x - s, y); g.quadraticCurveTo(x - s / 2, y - s, x, y); g.quadraticCurveTo(x + s / 2, y + s, x + s, y); }
      else { g.moveTo(x, y - s / 2); g.lineTo(x + s / 2, y + s / 2); g.lineTo(x - s / 2, y + s / 2); g.closePath(); }
      g.stroke();
    }
    g.globalAlpha = 1;
  }, { repeat: [10, 10] });
}
function meshTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(210,215,230,.85)'; g.lineWidth = 2.2;
    for (let i = -h; i < w + h; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); }
  }, { repeat: [10, 10] });
}
function boardTex() {
  const PX = 1100, W = B.half * 2, Hm = B.len;
  return canvasTex(Math.round(W * PX), Math.round(Hm * PX), (g, w, h) => {
    const X = u => (u + B.half) * PX, Y = v => h - v * PX;
    // the board: deep navy lacquer with a fine sparkle
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#191035'); bg.addColorStop(1, '#0c0a22');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const r = rnd(11);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.18})`; g.fillRect(r() * w, r() * h, 1.4, 1.4); }
    // the floor of each ring between its pipes, outermost first, each its own color, with the 50 in the middle
    const rings = C.RINGS.filter(rg => rg.pts < 100);
    rings.forEach(rg => {
      // (the 10 is the front half of its circle alone: the board above it is plain)
      const disc = () => { g.beginPath(); g.arc(X(rg.c[0]), Y(rg.c[1]), rg.r * PX, 0, rg.arc ? Math.PI : Math.PI * 2); g.closePath(); };
      g.fillStyle = RING_COL[rg.pts];
      disc(); g.fill();
      // a sunburst inside each band, as the printed boards have
      g.save(); disc(); g.clip(); g.globalAlpha = 0.14; g.fillStyle = '#fff';
      for (let k = 0; k < 24; k += 2) {
        const a0 = k / 24 * Math.PI * 2, a1 = (k + 1) / 24 * Math.PI * 2;
        g.beginPath(); g.moveTo(X(rg.c[0]), Y(rg.c[1])); g.arc(X(rg.c[0]), Y(rg.c[1]), rg.r * PX, a0, a1); g.closePath(); g.fill();
      }
      g.restore();
      // a soft shadow round the inside of the pipe, where the board meets it
      const sg = g.createRadialGradient(X(rg.c[0]), Y(rg.c[1]), rg.r * PX * 0.7, X(rg.c[0]), Y(rg.c[1]), rg.r * PX);
      sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.35)');
      g.fillStyle = sg; disc(); g.fill();
    });
    // a glow round the foot of each 100 cup
    C.RINGS.filter(rg => rg.pts === 100).forEach(rg => {
      const gr = g.createRadialGradient(X(rg.c[0]), Y(rg.c[1]), rg.r * PX * 0.9, X(rg.c[0]), Y(rg.c[1]), rg.r * PX * 1.8);
      gr.addColorStop(0, RING_COL[rg.pts]); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(X(rg.c[0]), Y(rg.c[1]), rg.r * PX * 1.8, 0, Math.PI * 2); g.fill();
    });
  });
}
// The printing on a pipe, as on a real alley (Tim, 2026-12-10: "the numbers should be visible on the sides of the
// rings in the correct places"): a paper label with the score square at the front of the 10, the 20 and the 100s,
// where the player reads it (the 10's front lies low behind the lane's end, so it has one either side of the front
// too); the 30, 40 and 50 have theirs inside the cup on its back wall, read over the near rim. A cylinder's texture
// starts at the back of the pipe, so the middle of the canvas is the front and its two ends are the back; seen from
// inside, the canvas runs the other way, so a label there is drawn mirrored.
function pipeTex(pts, r, lip, spots, inside, frac = 1) {
  const around = 2 * Math.PI * (r + 0.006) * frac;
  const H = 128, W = Math.min(4096, Math.round(H * around / lip));
  return canvasTex(W, H, (g, w, h) => {
    const pv = g.createLinearGradient(0, 0, 0, h);
    if (inside) { pv.addColorStop(0, '#a8a397'); pv.addColorStop(1, '#6f6b63'); }
    else { pv.addColorStop(0, '#d6d2c8'); pv.addColorStop(0.2, '#c6c1b6'); pv.addColorStop(0.8, '#a9a49a'); pv.addColorStop(1, '#85817a'); }
    g.fillStyle = pv; g.fillRect(0, 0, w, h);
    if (!spots.length) return;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const fs = Math.round(h * 0.78);
    g.font = `900 ${fs}px "Bungee", "Arial Black", sans-serif`;
    const tw = g.measureText(String(pts)).width, lw = Math.min(w * 0.4, tw + fs * 0.6), lh = h * 0.92;
    for (const f of spots) for (const cx of [f * w, f * w + w, f * w - w]) {
      if (cx + lw / 2 < 0 || cx - lw / 2 > w) continue;
      g.save(); g.translate(cx, 0); if (inside) g.scale(-1, 1);
      const x0 = -lw / 2, y0 = (h - lh) / 2;
      // the label: cream paper with a thin dark edge and a band of the ring's color along its foot
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x0 + 3, y0 + 4, lw, lh);
      g.fillStyle = '#f6f1e4'; g.fillRect(x0, y0, lw, lh);
      g.fillStyle = RING_COL[pts]; g.fillRect(x0, y0 + lh * 0.86, lw, lh * 0.14);
      g.strokeStyle = 'rgba(20,14,30,.55)'; g.lineWidth = 2; g.strokeRect(x0 + 1, y0 + 1, lw - 2, lh - 2);
      g.fillStyle = '#14101e'; g.fillText(String(pts), 0, h * 0.46, lw - fs * 0.2);
      g.restore();
    }
  });
}
function woodBallTex() {
  // A well-used alley ball, laid out round the sphere (the canvas wraps it side to side, top to bottom pole to pole):
  // maple-brown wood with its grain, then the wear that shows it turning: dark nicks and dents, pale scuffs where the
  // finish has rubbed through, a scorched maker's ring on one side and a dark band on the other.
  return canvasTex(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5f3318'); gr.addColorStop(0.5, '#8a4f26'); gr.addColorStop(1, '#55301a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rnd(5);
    for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(40,18,6,${0.15 + r() * 0.25})`; g.lineWidth = 1 + r() * 3; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 14 - r() * 28, w * 0.6, y + 14 - r() * 28, w, y); g.stroke(); }
    // (a mark near a pole is stretched across the canvas, as the sphere squeezes it back)
    const spot = (x, y, rx, col) => { const sx = rx / Math.max(0.25, Math.sin(Math.PI * y / h)); g.fillStyle = col; g.beginPath(); g.ellipse(x, y, sx, rx, r() * 0.6, 0, Math.PI * 2); g.fill(); };
    // pale scuffs where the finish wore through
    for (let i = 0; i < 16; i++) { const y = h * (0.18 + r() * 0.64), x = r() * w; g.save(); g.globalAlpha = 0.18 + r() * 0.22; spot(x, y, 6 + r() * 14, '#e8c08a'); g.restore(); }
    // dark nicks and dents
    for (let i = 0; i < 34; i++) { const y = h * (0.1 + r() * 0.8), x = r() * w; spot(x, y, 1.5 + r() * 4.5, `rgba(25,10,4,${0.55 + r() * 0.4})`); }
    // short scratches
    for (let i = 0; i < 22; i++) { const y = h * (0.15 + r() * 0.7), x = r() * w, l = 6 + r() * 18, a = r() * Math.PI; g.strokeStyle = `rgba(${r() < 0.5 ? '240,205,150' : '30,12,4'},${0.35 + r() * 0.3})`; g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    // the maker's ring, burned in, and a dark band a quarter of the way round from it
    g.strokeStyle = 'rgba(28,10,3,.8)'; g.lineWidth = 5; g.beginPath(); g.ellipse(w * 0.25, h * 0.5, 26, 26, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(28,10,3,.75)'; g.beginPath(); g.arc(w * 0.25, h * 0.5, 8, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(30,12,4,.55)'; g.fillRect(w * 0.70, 0, w * 0.05, h);
    g.fillStyle = 'rgba(255,220,170,.16)'; g.fillRect(0, h * 0.47, w, h * 0.06);
  });
}

// ── The marquee and the score display ───────────────────────────────────────
// The backglass: the lit panel over the board, painted once. A sunburst behind an arched marquee in a chrome
// bezel, the name lettered along the arch, the score window in the middle and the board's values on plaques
// under it, with chasing bulbs (meshes, placed from ARCH) round the arch's edge. Panel units are meters, the
// panel's foot at the board's top edge; only its lower 0.58 m is ever in the picture.
const PANEL = { w: 0.80, h: 1.13, px: 1280 };            // px: canvas pixels a meter
const ARCH = { half: 0.34, side: 0.30, ry: 0.26, foot: 0.05 };
const LED = { w: 0.40, h: 0.125, y: 0.252 };
function archPath(g, X, Y, inset) {
  const a = ARCH, hw = a.half - inset, ry = a.ry - inset;
  g.beginPath();
  g.moveTo(X(-hw), Y(a.foot + inset));
  g.lineTo(X(-hw), Y(a.side));
  g.ellipse(X(0), Y(a.side), hw * PANEL.px, ry * PANEL.px, 0, Math.PI, 2 * Math.PI);
  g.lineTo(X(hw), Y(a.foot + inset));
  g.closePath();
}
function archBulbs(n, inset) {
  // points evenly spaced along the arch's outline, from its lower left up and over to its lower right
  const a = ARCH, hw = a.half - inset, ry = a.ry - inset, pts = [];
  const seg = [];
  const lo = a.foot + 0.02;
  for (let i = 0; i <= 40; i++) seg.push([-hw, lo + (a.side - lo) * i / 40]);
  for (let i = 1; i <= 120; i++) { const t = Math.PI - Math.PI * i / 120; seg.push([hw * Math.cos(t), a.side + ry * Math.sin(t)]); }
  for (let i = 39; i >= 0; i--) seg.push([hw, lo + (a.side - lo) * i / 40]);
  const len = [0]; for (let i = 1; i < seg.length; i++) len.push(len[i - 1] + Math.hypot(seg[i][0] - seg[i - 1][0], seg[i][1] - seg[i - 1][1]));
  const L = len[len.length - 1];
  for (let k = 0, j = 0; k < n; k++) {
    const d = L * k / (n - 1);
    while (j < len.length - 2 && len[j + 1] < d) j++;
    const f = (d - len[j]) / ((len[j + 1] - len[j]) || 1);
    pts.push([seg[j][0] + (seg[j + 1][0] - seg[j][0]) * f, seg[j][1] + (seg[j + 1][1] - seg[j][1]) * f]);
  }
  return pts;
}
const BULB_N = 34, BULB_IN = 0.014;
function marqueeTex() {
  const CW = Math.round(PANEL.w * PANEL.px), CH = Math.round(PANEL.h * PANEL.px);
  const t = canvasTex(CW, CH, () => {}); t.__draw = (lit) => {
    const g = t.__g, P = PANEL.px;
    const X = (m) => CW / 2 + m * P, Y = (m) => CH - m * P, S = (m) => m * P;
    const cx = X(0), cy = Y(LED.y);
    g.save(); g.clearRect(0, 0, CW, CH);
    // the night behind it, warmest round the score
    let gr = g.createRadialGradient(cx, cy, S(0.05), cx, cy, S(0.9));
    gr.addColorStop(0, '#4a1460'); gr.addColorStop(0.45, '#22083a'); gr.addColorStop(1, '#090314');
    g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
    // the sunburst: rays from the score window
    const N = 44;
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * Math.PI * 2, a1 = ((i + 0.5) / N) * Math.PI * 2;
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, S(1.4), a0, a1); g.closePath();
      g.fillStyle = i % 2 ? 'rgba(255,74,168,.20)' : 'rgba(84,220,255,.13)'; g.fill();
    }
    gr = g.createRadialGradient(cx, cy, S(0.18), cx, cy, S(0.72));
    gr.addColorStop(0, 'rgba(9,3,20,0)'); gr.addColorStop(1, 'rgba(9,3,20,.92)');
    g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
    // sparkles in the sky round the arch
    const r = rnd(11);
    for (let i = 0; i < 46; i++) {
      const x = (r() - 0.5) * PANEL.w, y = 0.04 + r() * 0.62;
      const inArch = Math.abs(x) < ARCH.half + 0.03 && y < ARCH.side + ARCH.ry + 0.03;
      if (inArch) continue;
      const sz = S(0.004 + r() * 0.010), px = X(x), py = Y(y);
      g.fillStyle = r() < 0.5 ? 'rgba(255,240,200,.9)' : 'rgba(150,240,255,.85)';
      g.shadowColor = g.fillStyle; g.shadowBlur = sz * 2;
      g.beginPath(); g.moveTo(px, py - sz); g.quadraticCurveTo(px, py, px + sz, py); g.quadraticCurveTo(px, py, px, py + sz);
      g.quadraticCurveTo(px, py, px - sz, py); g.quadraticCurveTo(px, py, px, py - sz); g.fill(); g.shadowBlur = 0;
    }
    // neon tubes down both edges of the cabinet's face
    for (const [x, col] of [[-PANEL.w / 2 + 0.022, '#2ad4ff'], [PANEL.w / 2 - 0.022, '#ff3fa4']]) {
      g.strokeStyle = col; g.lineWidth = S(0.008); g.lineCap = 'round'; g.shadowColor = col; g.shadowBlur = S(lit ? 0.03 : 0.015);
      g.beginPath(); g.moveTo(X(x), Y(0.03)); g.lineTo(X(x), Y(1.1)); g.stroke();
      g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = S(0.0025); g.stroke();
    }
    // the arch: its shadow, its chrome bezel, its lacquer with gold rays, and a neon line inside
    g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = S(0.04); g.shadowOffsetY = S(0.012);
    archPath(g, X, Y, -0.012); g.fillStyle = '#0b0614'; g.fill(); g.restore();
    archPath(g, X, Y, -0.012);
    gr = g.createLinearGradient(0, Y(0.6), 0, Y(0.04));
    ['#f6f8ff', '#8d93a8', '#ffffff', '#5d6378', '#d9dded', '#7a8096'].forEach((c, i, a) => gr.addColorStop(i / (a.length - 1), c));
    g.fillStyle = gr; g.fill();
    archPath(g, X, Y, 0.012);
    gr = g.createRadialGradient(cx, cy, S(0.02), cx, cy, S(0.5));
    gr.addColorStop(0, '#a8173f'); gr.addColorStop(0.55, '#6a0b31'); gr.addColorStop(1, '#2b0520');
    g.fillStyle = gr; g.fill();
    g.save(); archPath(g, X, Y, 0.012); g.clip();
    for (let i = 0; i < 28; i++) {
      const a0 = Math.PI + (i / 28) * Math.PI, a1 = Math.PI + ((i + 0.5) / 28) * Math.PI;
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, S(0.7), a0, a1); g.closePath();
      g.fillStyle = 'rgba(255,196,64,.13)'; g.fill();
    }
    gr = g.createLinearGradient(0, Y(0.56), 0, Y(0.30));
    gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, Y(0.6), CW, S(0.3));
    g.restore();
    // bulb sockets, under the bulbs that chase round the arch
    archBulbs(BULB_N, BULB_IN).forEach(([x, y]) => {
      g.fillStyle = '#2a2233'; g.beginPath(); g.arc(X(x), Y(y), S(0.0105), 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#c9cede'; g.lineWidth = S(0.003); g.stroke();
    });
    g.save(); archPath(g, X, Y, 0.032);
    g.strokeStyle = '#ffd23f'; g.lineWidth = S(0.0065); g.shadowColor = '#ffb020'; g.shadowBlur = S(lit ? 0.028 : 0.016); g.stroke();
    g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,230,.85)'; g.lineWidth = S(0.002); g.stroke(); g.restore();
    // the name, drawn the way a cover artist letters a logo: chrome-faced letters swinging up in perspective, a deep
    // extrusion to a vanishing point under the score, heavy ink with a hairline highlight, hatching in the shadows,
    // a brush swash behind and a couple of lens glints
    const bc = { x: 0, y: 0.43 };
    const lr = rnd(23);
    g.save(); archPath(g, X, Y, 0.012); g.clip();
    for (let i = 0; i < 26; i++) {   // inked speed strokes, tapered, sweeping out from behind the name
      const a = Math.PI + 0.12 + lr() * (Math.PI - 0.24), r0 = S(0.12 + lr() * 0.06), r1 = S(0.34 + lr() * 0.22), w = S(0.0015 + lr() * 0.003);
      const ox = X(bc.x), oy = Y(bc.y - 0.02), ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
      g.beginPath(); g.moveTo(ox + ca * r0, oy + sa * r0 * 0.7);
      g.lineTo(ox + ca * r1 + nx * w, oy + sa * r1 * 0.7 + ny * w); g.lineTo(ox + ca * r1 - nx * w, oy + sa * r1 * 0.7 - ny * w); g.closePath();
      g.fillStyle = i % 4 ? 'rgba(12,0,8,.45)' : 'rgba(255,214,140,.35)'; g.fill();
    }
    g.restore();
    // the brush swash behind the letters
    g.save(); g.beginPath();
    g.moveTo(X(-0.30), Y(0.385)); g.bezierCurveTo(X(-0.12), Y(0.445), X(0.12), Y(0.365), X(0.31), Y(0.47));
    g.bezierCurveTo(X(0.10), Y(0.40), X(-0.10), Y(0.47), X(-0.30), Y(0.385)); g.closePath();
    g.fillStyle = '#12000a'; g.fill();
    g.translate(-S(0.004), -S(0.005)); g.fillStyle = '#ff2f8e'; g.fill(); g.restore();
    // the letters, each a little larger toward the right and tipped up the arc, as if swinging toward you
    const txt = 'SKEE-BALL', fs0 = S(0.075);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const scl = [...txt].map((ch, i) => ch === '-' ? 0.8 : 0.9 + 0.16 * (i / 8));
    g.font = `400 ${fs0}px "Bungee", "Arial Black", sans-serif`;
    const ws = [...txt].map((ch, i) => (g.measureText(ch).width + S(0.006)) * scl[i]);
    const tot = ws.reduce((t, w) => t + w, 0);
    let at = -tot / 2;
    const glyphs = [...txt].map((ch, i) => {
      const mid = (at + ws[i] / 2) / P - 0.01; at += ws[i];
      return { ch, x: mid, y: 0.385 + 0.035 * (mid / 0.27) + 0.018 * (1 - (mid / 0.27) ** 2), rot: -0.10 * (mid / 0.27), s: scl[i] };
    });
    const VP = { x: 0, y: 0.05 };    // where the extrusion runs to
    const place = (q, dx, dy, fn) => { g.save(); g.translate(X(q.x) + dx, Y(q.y) + dy); g.rotate(q.rot); g.scale(q.s, q.s); fn(); g.restore(); };
    const dir = (q) => { const vx = X(VP.x) - X(q.x), vy = Y(VP.y) - Y(q.y), d = Math.hypot(vx, vy); return [vx / d, vy / d]; };
    const deep = 14, step = S(0.0012);
    // the extrusion: dark layers toward the vanishing point, its far edge inked
    // a heavy ink silhouette round the whole letter and its drop, as a cut-out sticker, so the name stands off the rays
    glyphs.forEach(q => { const [ux, uy] = dir(q);
      for (let k = 0; k <= deep; k += 2) place(q, ux * step * k, uy * step * k, () => { g.lineJoin = 'round'; g.strokeStyle = '#0a0008'; g.lineWidth = S(0.022); g.strokeText(q.ch, 0, 0); });
    });
    const mix = (a, b, f) => '#' + [0, 2, 4].map(i => Math.round(parseInt(a.substr(i + 1, 2), 16) * (1 - f) + parseInt(b.substr(i + 1, 2), 16) * f).toString(16).padStart(2, '0')).join('');
    glyphs.forEach(q => { const [ux, uy] = dir(q);
      for (let k = deep; k >= 1; k--) place(q, ux * step * k, uy * step * k, () => { g.fillStyle = mix('#7a2a9c', '#14021c', k / deep); g.fillText(q.ch, 0, 0); });
    });
    // the ink round each face
    glyphs.forEach(q => place(q, 0, 0, () => { g.lineJoin = 'round'; g.strokeStyle = '#0a0008'; g.lineWidth = S(0.0115); g.strokeText(q.ch, 0, 0); }));
    // the chrome face: sky over a hard horizon over sunset, hatched in its lower part, a hairline highlight up-left
    glyphs.forEach(q => place(q, 0, 0, () => {
      const H = fs0 * 0.74;
      const lg = g.createLinearGradient(0, -H, 0, 0);
      lg.addColorStop(0, '#e9fbff'); lg.addColorStop(0.30, '#7fd6ff'); lg.addColorStop(0.53, '#2b5fb8'); lg.addColorStop(0.535, '#fff6d6');
      lg.addColorStop(0.62, '#ffc23a'); lg.addColorStop(0.85, '#ff6a1a'); lg.addColorStop(1, '#a8240f');
      g.fillStyle = lg; g.fillText(q.ch, 0, 0);
      g.save(); g.globalCompositeOperation = 'source-atop';
      g.strokeStyle = 'rgba(40,0,20,.5)'; g.lineWidth = S(0.0013);
      for (let x = -fs0; x < fs0; x += S(0.005)) { g.beginPath(); g.moveTo(x, -H * 0.38); g.lineTo(x + H * 0.4, 0); g.stroke(); }
      g.restore();
      g.lineJoin = 'round'; g.lineWidth = S(0.0016); g.strokeStyle = 'rgba(255,255,255,.9)';
      g.save(); g.beginPath(); g.rect(-fs0, -fs0, fs0 * 2, fs0 * 0.62); g.clip(); g.strokeText(q.ch, -S(0.0012), -S(0.0012)); g.restore();
    }));
    // lens glints on two letters' corners
    const glint = (x, y, k) => {
      const px = X(x), py = Y(y), L = S(k);
      g.save(); g.globalCompositeOperation = 'lighter';
      const rg = g.createRadialGradient(px, py, 0, px, py, L * 0.35); rg.addColorStop(0, 'rgba(255,255,255,.95)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(px, py, L * 0.35, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,.95)';
      for (const [a, l] of [[0, L], [Math.PI / 2, L * 0.6]]) for (const sgn of [1, -1]) {
        const ca = Math.cos(a) * sgn, sa = Math.sin(a) * sgn, w = L * 0.035;
        g.beginPath(); g.moveTo(px - sa * w, py + ca * w); g.lineTo(px + ca * l, py + sa * l); g.lineTo(px + sa * w, py - ca * w); g.closePath(); g.fill();
      }
      g.restore();
    };
    const gA = glyphs[1], gB = glyphs[7];
    glint(gA.x - 0.012, gA.y + 0.040 * gA.s, 0.05); glint(gB.x + 0.016, gB.y + 0.044 * gB.s, 0.065);
    // the score window's chrome bezel, with rivets (the lit LED panel lies in it)
    const bw = LED.w + 0.036, bh = LED.h + 0.036, rr = (x, y, w, h, k) => { g.beginPath(); g.roundRect(X(x - w / 2), Y(y + h / 2), S(w), S(h), S(k)); };
    g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = S(0.03); g.shadowOffsetY = S(0.008);
    rr(0, LED.y, bw, bh, 0.016); gr = g.createLinearGradient(0, Y(LED.y + bh / 2), 0, Y(LED.y - bh / 2));
    ['#ffffff', '#9aa0b4', '#e9ecf6', '#535a70'].forEach((c, i, a) => gr.addColorStop(i / (a.length - 1), c));
    g.fillStyle = gr; g.fill(); g.restore();
    rr(0, LED.y, LED.w + 0.01, LED.h + 0.01, 0.008); g.fillStyle = '#050307'; g.fill();
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const x = X(sx * (bw / 2 - 0.009)), y = Y(LED.y + sy * (bh / 2 - 0.009));
      gr = g.createRadialGradient(x - S(0.001), y - S(0.001), 0, x, y, S(0.0045));
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#5d6378'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, S(0.0045), 0, Math.PI * 2); g.fill();
    }
    // what each hole pays, on enamel plaques under the score
    const vals = [10, 20, 30, 40, 50, 100], pw = 0.082, gap = 0.012, ph = 0.042, py = 0.142;
    let px0 = -(vals.length * pw + (vals.length - 1) * gap) / 2;
    g.font = `400 ${S(0.026)}px "Bungee", "Arial Black", sans-serif`; g.textBaseline = 'middle';
    vals.forEach(v => {
      const x = px0 + pw / 2; px0 += pw + gap;
      g.save(); g.shadowColor = RING_COL[v]; g.shadowBlur = S(lit ? 0.02 : 0.012);
      rr(x, py, pw, ph, 0.012); g.fillStyle = RING_COL[v]; g.fill(); g.restore();
      rr(x, py, pw, ph, 0.012); gr = g.createLinearGradient(0, Y(py + ph / 2), 0, Y(py - ph / 2));
      gr.addColorStop(0, 'rgba(255,255,255,.38)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.25)');
      g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = S(0.0025); g.stroke();
      g.fillStyle = 'rgba(20,4,20,.55)'; g.fillText(String(v), X(x), Y(py) + S(0.0025));
      g.fillStyle = '#ffffff'; g.fillText(String(v), X(x), Y(py));
    });
    g.restore();
    t.needsUpdate = true;
  };
  t.__draw(true);
  // drawn again once the lettering's face has arrived, if it wasn't there yet
  if (document.fonts && document.fonts.load) document.fonts.load('40px "Bungee"').then(() => { t.__draw(true); t.__fresh && t.__fresh(); }).catch(() => {});
  return t;
}
function scoreTex() {
  const t = canvasTex(512, 160, () => {});
  t.__draw = (big, small, col) => {
    const g = t.__g, w = 512, h = 160;
    g.fillStyle = '#050307'; g.fillRect(0, 0, w, h);
    // dots of an LED panel, lit where the digits are
    const off = document.createElement('canvas'); off.width = 128; off.height = 40;
    const o = off.getContext('2d'); o.fillStyle = '#000'; o.fillRect(0, 0, 128, 40);
    o.fillStyle = '#fff'; o.textAlign = 'center'; o.textBaseline = 'middle';
    o.font = '700 26px "Doto", "Courier New", monospace'; o.fillText(big, 64, 16);
    o.font = '700 10px "Doto", "Courier New", monospace'; o.fillText(small || '', 64, 34);
    const d = o.getImageData(0, 0, 128, 40).data;
    for (let y = 0; y < 40; y++) for (let x = 0; x < 128; x++) {
      const on = d[(y * 128 + x) * 4] > 100;
      g.fillStyle = on ? (col || '#ffb43a') : 'rgba(255,180,58,.07)';
      g.beginPath(); g.arc(x * 4 + 2, y * 4 + 2, on ? 1.75 : 1.2, 0, Math.PI * 2); g.fill();
    }
    t.needsUpdate = true;
  };
  t.__draw('0', '', null); return t;
}

// Building the alley takes long enough on a phone to look stuck, so it is done in steps with the page free to draw between
// them: opts.step(done, next) says how far it has come and how far the step about to start will bring it (0 to 1).
// MARKS are each step's rough share of the time (the first drawn frame is by far the longest).
const MARKS = [0, 0.05, 0.17, 0.25, 0.32, 0.39, 0.50, 0.68, 1];
function breathe() { return new Promise(done => { let hit = false; const go = () => { if (!hit) { hit = true; done(); } }; requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 250); }); }
export async function create(canvas, opts) {
  opts = opts || {};
  let stepNo = 0;
  const step = async () => { if (opts.step) opts.step(MARKS[stepNo], MARKS[stepNo + 1]); stepNo++; await breathe(); };
  await step();   // the renderer
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#07040f');
  scene.fog = new THREE.Fog('#07040f', 7, 15);
  await step();   // the room's reflections
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 40);

  // lights: a warm wash over the alley, colored spill from the neon
  scene.add(new THREE.HemisphereLight('#8f7bd6', '#1a0d24', 0.35));
  const key = new THREE.DirectionalLight('#ffe8c8', 0.9); key.position.set(-1.5, 4, -1); scene.add(key);
  const spot = new THREE.SpotLight('#fff4e0', 5, 5, 0.5, 0.6, 1.2); spot.position.set(0, 2.0, 1.3 + DZ); spot.target.position.set(0, 0.4, 2.6 + DZ); scene.add(spot, spot.target);
  // a soft light from the player's side, so the faces of the pipes (and the scores printed on them) read
  const fill = new THREE.DirectionalLight('#fff1dc', 0.75); fill.position.set(0, 1.1, -0.6); fill.target.position.set(0, 0.35, 2.0 + DZ); scene.add(fill, fill.target);
  const pinkL = new THREE.PointLight('#ff3fa4', 1.4, 3, 1.6); pinkL.position.copy(V(0.7, 1.0, 1.7 + DZ)); scene.add(pinkL);
  const cyanL = new THREE.PointLight('#2ad4ff', 1.4, 3, 1.6); cyanL.position.copy(V(-0.7, 1.0, 1.7 + DZ)); scene.add(cyanL);
  

  await step();   // the wood, the carpet and the board, drawn
  // ── materials
  const M = {
    maple: new THREE.MeshStandardMaterial({ map: mapleTex(), roughness: 0.32, metalness: 0.0 }),
    rail: new THREE.MeshStandardMaterial({ color: '#2a1650', roughness: 0.4, metalness: 0.2 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#e8ecf5', roughness: 0.12, metalness: 1.0 }),
    satin: new THREE.MeshStandardMaterial({ color: '#8d84aa', roughness: 0.38, metalness: 0.9 }),
    cab: new THREE.MeshStandardMaterial({ color: '#1c1038', roughness: 0.55, metalness: 0.1 }),
    cabSide: new THREE.MeshStandardMaterial({ color: '#3a1b6b', roughness: 0.35, metalness: 0.15 }),
    carpet: new THREE.MeshStandardMaterial({ map: carpetTex(), roughness: 0.95 }),
    board: new THREE.MeshStandardMaterial({ map: boardTex(), roughness: 0.45, metalness: 0.05 }),
    hole: new THREE.MeshBasicMaterial({ color: '#020104' }),
    net: new THREE.MeshStandardMaterial({ map: meshTex(), transparent: true, alphaTest: 0.25, side: THREE.DoubleSide, metalness: 0.6, roughness: 0.4, color: '#d6dbea' }),
    ball: new THREE.MeshStandardMaterial({ map: woodBallTex(), roughness: 0.28, metalness: 0.0 }),
    fireBall: new THREE.MeshStandardMaterial({ color: '#ffb44a', emissive: '#ff5a10', emissiveIntensity: 1.4, roughness: 0.3 }),
    shadow: new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.45, depthWrite: false })
  };
  // a soft round shadow, drawn once
  M.shadow.map = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });

  // ── the room
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), M.carpet);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.72, 4 + DZ); scene.add(floor);
  // a back wall with a few signs from the rest of the arcade, glowing in the dark
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 8), new THREE.MeshStandardMaterial({ color: '#0d0820', roughness: 1 }));
  wall.position.set(0, 2.5, 6.5 + DZ); wall.rotation.y = Math.PI; scene.add(wall);
  const signs = [];
  [['TICKETS', '#ffd23f', -2.6, 2.4], ['PRIZES', '#7bff6a', 2.7, 2.1], ['ARCADE', '#2ad4ff', -0.2, 3.6]].forEach(([txt, col, x, y]) => {
    const t = canvasTex(512, 128, (g, w, h) => { g.font = '400 84px "Bungee", "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = col; g.shadowBlur = 28; g.fillStyle = col; g.fillText(txt, w / 2, h / 2 + 4); g.fillText(txt, w / 2, h / 2 + 4); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: t, transparent: true, color: '#ffffff' }));
    m.position.copy(V(x, y, 6.4 + DZ)); m.rotation.y = Math.PI; scene.add(m); signs.push(m);
  });
  // the next alleys over: dark cabinets with a strip of light along each, so a wide window sees a row of machines
  for (const side of [-1, 1]) for (let k = 1; k <= 2; k++) {
    const g = new THREE.Group();
    const lane2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.95, 2.4 + DZ), M.cab); lane2.position.set(0, -0.25, 1.0 + DZ / 2); g.add(lane2);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.84, 2.3, 0.6), M.cab); top.position.set(0, 0.45, 2.6 + DZ); g.add(top);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 2.4 + DZ), new THREE.MeshBasicMaterial({ color: side > 0 ? '#ff3fa4' : '#2ad4ff' }));
    strip.position.set(side * -0.41, 0.23, 1.0 + DZ / 2); g.add(strip);
    const mq = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.18), new THREE.MeshBasicMaterial({ color: k === 1 ? '#3a1550' : '#14304a' }));
    mq.rotation.y = Math.PI; mq.position.set(0, 1.35, 2.29 + DZ); g.add(mq);
    g.position.copy(V(side * (0.62 + (k - 1) * 0.95 + 0.42), 0, 0)); scene.add(g);
  }

  await step();   // the lane and the target
  // ── the lane
  const W = C.LANE.half * 2, LEN = C.HUMP.z;
  const laneMesh = new THREE.Mesh(new THREE.BoxGeometry(W, 0.06, LEN + 0.3), M.maple);
  laneMesh.position.set(0, -0.03, (LEN - 0.3) / 2); scene.add(laneMesh);
  // the body of the machine under it
  const body = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, 0.66, LEN + 0.6), M.cab);
  body.position.set(0, -0.39, (LEN - 0.3) / 2); scene.add(body);
  // the rails: padded purple sides with a chrome cap and a strip of chasing lights
  const bulbs = [];
  const bulbGeo = new THREE.SphereGeometry(0.009, 8, 6);
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, LEN + 0.7), M.rail);
    rail.position.copy(V(side * (C.LANE.half + 0.035), 0.025, (LEN + 0.1) / 2)); scene.add(rail);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, LEN + 0.7, 12), M.satin);
    cap.rotation.x = Math.PI / 2; cap.position.copy(V(side * (C.LANE.half + 0.035), 0.085, (LEN + 0.1) / 2)); scene.add(cap);
    for (let z = 0.05; z < LEN + 0.4; z += 0.09) {
      const b = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: '#ffd23f' }));
      b.position.copy(V(side * (C.LANE.half + 0.001), 0.06, z)); scene.add(b); bulbs.push({ m: b, z, side });
    }
  }
  // the cabinet's sides, standing up along the lane to the board, with a neon stripe along their tops
  for (const side of [-1, 1]) {
    const sideW = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, LEN + 1.1), M.cabSide);
    sideW.position.copy(V(side * (C.LANE.half + 0.1), -0.06, (LEN + 0.7) / 2)); scene.add(sideW);
    const neon = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.014, LEN + 1.1), new THREE.MeshBasicMaterial({ color: side > 0 ? '#ff4fb8' : '#4fe4ff' }));
    neon.position.copy(V(side * (C.LANE.half + 0.1), 0.19, (LEN + 0.7) / 2)); scene.add(neon);
  }
  // the hump: a curved ramp the width of the lane
  {
    const sh = new THREE.Shape(), N = 48, H = C.HUMP;
    sh.moveTo(H.z - 0.02, -0.06);
    for (let i = 0; i <= N; i++) { const z = H.z + H.len * i / N; sh.lineTo(z, C.humpY(z)); }   // (N: 48, so the curve reads smooth up close)
    sh.lineTo(H.z + H.len, -0.06); sh.lineTo(H.z - 0.02, -0.06);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false, curveSegments: 4 });
    // the shape is drawn in (z, y): turn it so its x is the lane's z
    geo.rotateY(-Math.PI / 2); geo.translate(W / 2, 0, 0);
    const hump = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#6f6a86', roughness: 0.3, metalness: 0.5 }));
    scene.add(hump);
    // a chrome edge where the ball leaves
    const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, W, 10), M.chrome);
    lip.rotation.z = Math.PI / 2; lip.position.set(0, H.h, H.z + H.len); scene.add(lip);
  }
  // the gap under the flight, dark, and the board's well
  const pit = new THREE.Mesh(new THREE.BoxGeometry(W + 0.02, 0.02, B.z - C.HUMP.z - C.HUMP.len + 0.02), new THREE.MeshStandardMaterial({ color: '#09060f', roughness: 1 }));
  pit.position.set(0, -0.05, (C.HUMP.z + C.HUMP.len + B.z) / 2); scene.add(pit);

  // ── the target board, in its own tilted frame: local x = -u, local z = v, local y the normal
  const bd = new THREE.Group(); bd.position.set(0, B.y, B.z); bd.rotation.x = -C.TILT; scene.add(bd);
  const BL = (u, v, h) => new THREE.Vector3(-u, h || 0, v);
  {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(B.half * 2, B.len), M.board);
    plane.rotation.set(-Math.PI / 2, 0, Math.PI); plane.position.copy(BL(0, B.len / 2, 0)); bd.add(plane);
  }
  const lips = {}, lipsAll = {}, holeGlow = {};
  C.RINGS.forEach(rg => {
    const col = new THREE.Color(RING_COL[rg.pts]);
    // the hole: a black disc with a ring of light just inside it that flares when the ball drops
    const hole = new THREE.Mesh(new THREE.CircleGeometry(rg.h[2], 32), M.hole);
    hole.rotation.x = -Math.PI / 2; hole.position.copy(BL(rg.h[0], rg.h[1], 0.0015)); bd.add(hole);
    const gl = new THREE.Mesh(new THREE.RingGeometry(rg.h[2] * 0.82, rg.h[2] * 1.06, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false }));
    gl.rotation.x = -Math.PI / 2; gl.position.copy(BL(rg.h[0], rg.h[1], 0.0025)); bd.add(gl); holeGlow[rg.id] = gl;
    const inCup = rg.cup && rg.pts < 100;
    // each score is printed just above its own hole, as on a real alley: the 10 on the 20's pipe facing the 10's hole,
    // the 20 on the 30 cup's front facing the 20's hole, the 30, 40 and 50 inside their cups; the 100s on their cups' fronts
    const OUT_LAB = { 20: 10, 30: 20 };
    // the pipe: a short length of wide white pipe standing up off the board, its score printed round it, a rounded top
    // (the 10's pipe is its front half: a cylinder's angle 0 is its back, so the front half runs from a quarter turn to three quarters; a torus's arc starts at its side and turns the other way)
    const fr = rg.arc ? 0.5 : 1, th0 = rg.arc ? Math.PI / 2 : 0, thL = Math.PI * 2 * fr;
    const mat = new THREE.MeshStandardMaterial({ map: pipeTex(OUT_LAB[rg.pts] || rg.pts, rg.r, rg.lip, OUT_LAB[rg.pts] ? [0.5] : inCup || rg.arc ? [] : [0.5], false, fr), roughness: 0.62, metalness: 0.0, emissive: col, emissiveIntensity: 0 });
    const inMat = new THREE.MeshStandardMaterial({ map: pipeTex(rg.pts, rg.r, rg.lip, inCup ? [0] : [], true, fr), color: '#ffffff', roughness: 0.7, metalness: 0.0, side: THREE.BackSide, emissive: col, emissiveIntensity: 0 });
    const T = 0.0075;   // (the pipe's wall: a little thicker on the screen than the physics' lip, so it reads as pipe)
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rg.r + T, rg.r + T, rg.lip, 72, 1, true, th0, thL), mat);
    m.position.copy(BL(rg.c[0], rg.c[1], rg.lip / 2));
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(rg.r - T, rg.r - T, rg.lip, 72, 1, true, th0, thL), inMat);
    inner.position.copy(BL(rg.c[0], rg.c[1], rg.lip / 2)); bd.add(inner);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(rg.r, T, 10, 72, thL), inMat.clone()); rim.material.side = THREE.FrontSide; rim.material.map = null; rim.material.color.set('#a9a49a');
    rim.rotation.x = rg.arc ? -Math.PI / 2 : Math.PI / 2; rim.position.copy(BL(rg.c[0], rg.c[1], rg.lip)); bd.add(rim);
    lipsAll[rg.id] = [mat, inMat, rim.material];
    bd.add(m); lips[rg.id] = mat;
  });
  // the board's frame and the cabinet round it
  {
    const side = (s) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, B.len + 0.06), M.cabSide); m.position.copy(BL(s * (B.half + 0.03), B.len / 2, 0.05)); bd.add(m);
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, B.len + 0.06), new THREE.MeshBasicMaterial({ color: s > 0 ? '#ff3fa4' : '#2ad4ff' })); st.position.copy(BL(s * (B.half + 0.001), B.len / 2, 0.11)); bd.add(st); };
    side(-1); side(1);
    // No ledge and no cushion at the board's top edge: the back wall stands on it (the cabinet's head, below). The slanted
    // guide in each top corner behind a 100 (core.js's GUIDE) is a low block of dark rubber, rounded off.
    const vinyl = new THREE.MeshStandardMaterial({ color: '#17102e', roughness: 0.7, metalness: 0 });
    [-1, 1].forEach(sd => {
      const g = C.GUIDE, sh = new THREE.Shape(), bv = 0.006;
      // (the guide's own line from the corner down to behind the 100, its foot rounded off into the side wall)
      const dx = g.b[0] - g.a[0], dv = g.b[1] - g.a[1], dl = Math.hypot(dx, dv), k = 0.014 / dl;
      sh.moveTo(-sd * B.half, g.a[1]); sh.lineTo(-sd * (g.b[0] - dx * k), g.b[1] - dv * k);
      sh.quadraticCurveTo(-sd * g.b[0], g.b[1], -sd * (g.b[0] + 0.012), g.b[1] - 0.004); sh.quadraticCurveTo(-sd * (B.half - 0.006), g.b[1] - 0.008, -sd * B.half, g.b[1] + 0.004); sh.closePath();
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { curveSegments: 8, depth: g.h - bv, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelOffset: -bv, bevelSegments: 4 }), vinyl);
      m.rotation.x = Math.PI / 2; m.position.y = g.h - bv; bd.add(m);   // (the shape is drawn flat on the board and stands up to the guide's height)
    });
  }
  await step();   // the marquee
  // the cabinet's head: a tall box behind the board with the marquee and the score display
  const mqTex = marqueeTex(), scTex = scoreTex();
  mqTex.__fresh = () => { dirty = 2; };
  const head = new THREE.Group(); scene.add(head);
  const topZ = B.z + B.len * CT, topY = B.y + B.len * ST;
  {
    // The back wall (core.js's BACK): one tall wall standing on the board's top edge and leaning back a little, as on a home
    // machine. Its foot is a plain dark kick band the width of the board; over that, in the same leaning plane, the lit
    // backglass. Everything on the wall is placed by its height up the wall (y) in a group turned by the lean.
    const wall = new THREE.Group(); wall.position.set(0, topY, topZ); wall.rotation.x = C.BACK ? C.BACK.lean : 0; head.add(wall);
    const box = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 1.4, 0.32), M.cab); box.position.set(0, 0.56, 0.16); wall.add(box);
    const KICK = 0.10;   // the kick band's height
    const kick = new THREE.Mesh(new THREE.PlaneGeometry(B.half * 2 + 0.12, KICK + 0.16), new THREE.MeshStandardMaterial({ color: '#221446', roughness: 0.85, metalness: 0 }));
    kick.position.set(0, (KICK - 0.16) / 2, -0.002); kick.rotation.y = Math.PI; wall.add(kick);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(PANEL.w, 0.008, 0.008), new THREE.MeshStandardMaterial({ color: '#6b4fd0', roughness: 0.6, metalness: 0 })); trim.position.set(0, KICK, -0.005); wall.add(trim);
    const py0 = KICK;   // the backglass's foot, on the kick band
    const mq = new THREE.Mesh(new THREE.PlaneGeometry(PANEL.w, PANEL.h), new THREE.MeshBasicMaterial({ map: mqTex, toneMapped: false }));
    mq.position.set(0, py0 + PANEL.h / 2, -0.004); mq.rotation.y = Math.PI; wall.add(mq);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(LED.w, LED.h), new THREE.MeshBasicMaterial({ map: scTex, toneMapped: false }));
    sc.position.set(0, py0 + LED.y, -0.010); sc.rotation.y = Math.PI; wall.add(sc);
    // bulbs round the arch, chasing
    archBulbs(BULB_N, BULB_IN).forEach(([x, y], i) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe9a8', toneMapped: false }));
      b.position.set(-x, py0 + y, -0.012); wall.add(b); bulbs.push({ m: b, z: i * 0.11, ring: 1 });
    });
  }
  // the cage: wire mesh over the flight and the board, so a wild ball stays in
  {
    const z0 = C.HUMP.z, z1 = topZ, hgt = 0.62;
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, hgt), M.net);
      p.rotation.y = Math.PI / 2; p.position.set(s * (W / 2 + 0.07), 0.25 + hgt / 2, (z0 + z1) / 2); scene.add(p);
    }
    const roof = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.14, z1 - z0 + 0.05), M.net);
    roof.rotation.x = -Math.PI / 2 - 0.22; roof.position.set(0, 0.62 + 0.25 + 0.12, (z0 + z1) / 2 + 0.05); scene.add(roof);
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, hgt + 0.3, 10), M.chrome);
      post.position.set(s * (W / 2 + 0.07), 0.3, z0); scene.add(post);
    }
  }
  // the ball return: a chrome channel along the right rail to a tray at the foot, holding the balls left
  const tray = new THREE.Group(); scene.add(tray);
  {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.62), M.chrome);
    ch.position.copy(V(C.LANE.half + 0.16, 0.01, 0.12)); tray.add(ch);
    const lipT = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.04, 0.62), M.chrome); lipT.position.copy(V(C.LANE.half + 0.21, 0.035, 0.12)); tray.add(lipT);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.62), M.rail); bed.position.copy(V(C.LANE.half + 0.16, -0.01, 0.12)); tray.add(bed);
  }
  const ballGeo = new THREE.SphereGeometry(R, 32, 20);
  const trayBalls = [];
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(ballGeo, M.ball); b.position.copy(V(C.LANE.half + 0.16, 0.025 + R, 0.4 - i * (R * 2 + 0.004))); b.rotation.set(i, i * 2, 0); tray.add(b); trayBalls.push(b); }

  // ── the ball in play, its shadow and its fire
  const ball = new THREE.Mesh(ballGeo, M.ball); scene.add(ball);
  // The ball is drawn a size up on the lane, so it reads from the foot of a long alley, and comes down to its true
  // size through the flight, reaching it where it lands on the board (the physics keep the true size throughout).
  const BIG = 0.0352 / R;
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(R * 3, R * 3), M.shadow); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const trail = [];
  const trailMat = new THREE.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let i = 0; i < 16; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(R * (1 - i / 22), 10, 8), trailMat.clone()); t.visible = false; scene.add(t); trail.push(t); }
  // the room's reflections are for the chrome; everything else catches only a little of them
  scene.traverse(o => { const m = o.material; if (m && m.isMeshStandardMaterial) m.envMapIntensity = m.metalness > 0.8 ? 0.55 : m === M.maple ? 0.12 : 0.25; });

  // ── bloom for the neon, stepped down when frames run long
  let composer = null, bloom = null, Q = opts.quality == null ? 2 : opts.quality;
  function buildComposer() {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.45, 0.9); composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }
  buildComposer();

  // ── framing: the camera stands behind the foot of the lane, looking up it to the board
  let vw = 1, vh = 1, camBase = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 50 }, camShot = 0, camPull = 0, camSet = 0;
  // The camera: it stands behind the foot of the lane and frames the ball waiting there near the bottom of the
  // picture and the marquee near the top. It is as close as the screen's width allows (the lane and its sides must fit
  // across at the foot), so a phone held upright steps back and a wide window comes right in.
  function frame() {
    const aspect = vw / vh;
    const foot = new THREE.Vector3(0, 0, 0.04), top = new THREE.Vector3(0, topY + 0.68, topZ + 0.09);
    const mid = new THREE.Vector3(0, B.y + B.len * 0.5 * ST, B.z + B.len * 0.5 * CT);
    const vmax = (aspect < 0.8 ? 74 : 68) * Math.PI / 180;
    let best = null;
    for (let zc = -0.05; zc >= -1.8; zc -= 0.05) for (let h = 0.38; h <= 1.4; h += 0.04) {
      const P = new THREE.Vector3(0, h, zc);
      const aF = Math.atan2(foot.y - P.y, foot.z - P.z), aT = Math.atan2(top.y - P.y, top.z - P.z);
      const span = aT - aF, vfov = span / 0.82;   // (the ball waits 14% up from the bottom, clear of a thumb)
      if (vfov > vmax) continue;
      const dF = Math.hypot(foot.y - P.y, foot.z - P.z), hf = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
      if (2 * Math.tan(hf / 2) * dF < 0.74) continue;
      // the target's size on the screen: its distance, and how far the picture's height is spread
      const size = 1 / (P.distanceTo(mid) * Math.tan(vfov / 2));
      if (!best || size > best.size) best = { P, vfov, mid: aF - vfov * 0.14 + vfov / 2, size };
    }
    if (!best) { const P = new THREE.Vector3(0, 1.1, -1.8); best = { P, vfov: vmax, mid: -0.3 }; }
    camBase.pos.copy(best.P);
    camBase.look.set(0, best.P.y + Math.sin(best.mid) * 3, best.P.z + Math.cos(best.mid) * 3);
    camBase.fov = best.vfov * 180 / Math.PI;
    applyCam();
  }
  function applyCam() {
    // during a shot the camera eases forward and down toward the board, then comes back
    const k = camShot;
    const p = camBase.pos.clone().lerp(new THREE.Vector3(0, 0.82, 0.55 + DZ), k * 0.55);
    const l = camBase.look.clone().lerp(new THREE.Vector3(0, 0.5, 2.45 + DZ), k * 0.6);
    // once the ball is on the board the camera comes in closer and higher over it, looking down into the lower rings, so a ball
    // can be seen settling into the 10 behind its front lip (Tim, 2026-12-22)
    const j = camSet * camSet * (3 - 2 * camSet);
    p.lerp(new THREE.Vector3(0, 0.93, B.z - (vw / vh < 0.8 ? 1.75 : 1.5)), j);
    l.lerp(new THREE.Vector3(0, B.y + B.len * 0.42 * ST, B.z + B.len * 0.42 * CT), j);
    p.z -= camPull * 0.2;
    camera.position.copy(p); camera.lookAt(l);
    camera.fov = camBase.fov * (1 - k * 0.12) * (1 - j * 0.04); camera.aspect = vw / vh; camera.updateProjectionMatrix();
  }
  function resize(w, h, dpr) {
    vw = Math.max(1, w); vh = Math.max(1, h);
    const pr = Math.min(dpr || 1, Q >= 2 ? 2 : Q === 1 ? 1.5 : 1);
    renderer.setPixelRatio(pr); renderer.setSize(vw, vh, false);
    composer.setPixelRatio(pr); composer.setSize(vw, vh);
    if (bloom) bloom.resolution.set(vw * pr / 2, vh * pr / 2);
    frame(); dirty = 3;
  }

  // ── idle state: the ball waits at the foot
  let restX = 0, ballLive = true, shotRun = null, dirty = 3, t0 = performance.now(), fire = false, hot = null, lastFrame = 0, slow = 0;
  // the pull: 0 at rest to 1 drawn all the way back toward the player, the ball squashed along the lane as if held
  // back against a spring; let go, it springs home with a wobble (springRun)
  let pull = 0, springRun = null;
  const PULL = 0.2;
  // held: while a finger is down the ball goes with it (Tim, 2026-12-22): `hold` is where the finger wants it {x, z}, `fwd` how
  // far up the lane from its waiting place it is. It keeps right under a finger that moves slowly; a flick outruns it, since
  // it goes up the lane no faster than a hard throw rolls (HAND, m/s), so it is already rolling when the finger lets go
  let hold = null, fwd = 0;
  const HAND = 4.5;
  function placeBall(x) {
    const px = ball.position.x, pz = ball.position.z;
    restX = Math.max(-C.LANE.half + R, Math.min(C.LANE.half - R, x));
    if (!shotRun) {
      const z = C.REST + fwd - pull * PULL, sq = 1 + 0.16 * Math.max(0, pull), st = 1 - 0.1 * Math.max(0, pull);
      ball.visible = ballLive; ball.scale.set(BIG * sq, BIG * st, BIG * st); ball.position.copy(V(restX, R * BIG * st, z));
      shadow.position.copy(V(restX, 0.001, z)); shadow.scale.setScalar(BIG); shadow.visible = ballLive;
      // it rolls as it is moved along the lane
      const dx = ball.position.x - px, dz = ball.position.z - pz, mv = Math.hypot(dx, dz);
      if (hold && mv > 1e-5 && mv < 0.4) ball.rotateOnWorldAxis(new THREE.Vector3(-dz / mv, 0, dx / mv), -mv / (R * BIG));
    }
    dirty = 2;
  }
  // the finger wants the ball at x across the lane and z up it; null when it has let go: the ball rolls back to its place
  function holdBall(x, z) {
    if (x == null) { hold = null; dirty = 2; return; }
    springRun = null; hold = { x: x, z: Math.max(C.REST, z) }; dirty = 2;
    if (hold.z <= C.REST + fwd) { fwd = hold.z - C.REST; placeBall(x); }
  }
  function moveHeld(dt) {
    if (hold) {
      const want = hold.z - C.REST - fwd, can = HAND * dt, f = want > can ? can / want : 1;
      fwd += want * f; placeBall(restX + (hold.x - restX) * f);
      return true;
    }
    if (fwd > 0) { fwd = fwd < 0.004 ? 0 : fwd * Math.exp(-dt * 11); placeBall(restX); return true; }
    return false;
  }
  function ballAt() { return { x: restX, z: C.REST + fwd }; }
  // p from 0 to 1 while the finger holds; spring: true lets it go
  function pullBall(p, spring) {
    if (spring) { springRun = pull > 0.02 ? { p0: pull, start: performance.now() } : null; if (!springRun) { pull = 0; placeBall(restX); } return; }
    springRun = null; pull = Math.max(0, Math.min(1, p)); placeBall(restX);
  }
  function setBalls(n, live) {
    if (live !== false) { hold = null; fwd = 0; }   // (the next ball comes up in its place)
    ballLive = live !== false;
    trayBalls.forEach((b, i) => { b.visible = i < n; });
    placeBall(restX);
  }
  function setScore(big, small, col) { scTex.__draw(String(big), small || '', col); dirty = 2; }
  function setHot(id) {
    hot = id;
    Object.keys(lipsAll).forEach(k => { lipsAll[k].forEach(m => { m.emissiveIntensity = 0; }); });
    dirty = 2;
  }
  function setFire(on) { fire = !!on; ball.material = fire ? M.fireBall : M.ball; dirty = 2; }
  function flashHole(id, big) {
    const gl = holeGlow[id]; if (!gl) return;
    gl.userData.t = performance.now(); gl.userData.big = big;
  }

  // ── a shot played back. Returns a promise that resolves when the ball has dropped (or come back short).
  // on(kind, info) is called for 'roll', 'hump', 'fly', 'land', 'bounce', 'lip', 'back', 'side', 'rim', 'drop', 'short', 'gutter',
  // and for 'move' on every frame, with the ball's speed and what it is rolling on
  function play(res, on) {
    pull = 0; springRun = null; hold = null; fwd = 0;
    return new Promise(done => {
      const lanePath = res.lane.path || [], bPath = res.path || [];
      // the board's path from the core is in world coordinates after the lane's
      const pts = lanePath.concat(res.hole === 'short' ? [] : bPath);
      const evs = (res.ev || []).slice();
      const T = pts.length ? pts[pts.length - 1][3] : 0.5;
      const tFly = res.lane && res.lane.ok ? res.lane.t : T, landEv = (res.ev || []).filter(e => e.k === 'land' || e.k === 'back')[0];
      shotRun = { pts, evs, T, start: performance.now(), res, on, done, i: 0, endT: null, humped: false, flew: false, tFly, tTurn: landEv ? landEv.t : tFly + 0.3, prog: 0, landT: ((res.ev || []).filter(e => e.k === 'land')[0] || {}).t };
      trail.forEach(t => { t.visible = false; });
      on && on('roll', { s: res.lane && res.lane.path ? 1 : 0 });
    });
  }
  // after the drop, the ball runs back down the return channel into the tray
  let backRun = null;
  function returnBall(n) { backRun = { start: performance.now(), n }; }

  let lastTick = 0;
  function tick(now) {
    const t = (now - t0) / 1000, tdt = lastTick ? Math.min(0.1, Math.max(0, (now - lastTick) / 1000)) : 1 / 60;
    lastTick = now;
    let anim = false;
    // the chasing lights: slow when waiting, racing during a shot, all gold on a fireball
    const speed = shotRun ? 9 : 2.2;
    bulbs.forEach((b, i) => {
      const ph = (b.z * 10 - t * speed) % 1.6;
      const on = (ph + 1.6) % 1.6 < 0.5;
      const c = b.m.material.color;
      if (fire) c.set(on ? '#ff7a1a' : '#5a1a06');
      else if (b.ring) c.set(on ? '#fff2b8' : '#4a3a22');
      else c.set(on ? (b.side > 0 ? '#ff5fbf' : '#4fe4ff') : '#2a1a3a');
    });
    anim = true;
    // the hot ring pulses
    if (hot != null) {
      const ids = hot === 100 ? ['L', 'R'] : [hot];
      ids.forEach(id => { if (lipsAll[id]) lipsAll[id].forEach(m => { m.emissiveIntensity = 0.45 + Math.sin(t * 6) * 0.3; }); });
    }
    // holes flare when a ball drops
    Object.keys(holeGlow).forEach(k => {
      const g = holeGlow[k], d = g.userData.t ? (now - g.userData.t) / 1000 : 9;
      const o = d < 1.6 ? Math.max(0, 1 - d / 1.6) : 0;
      g.material.opacity = o; g.scale.setScalar(1 + (1 - o) * (g.userData.big ? 1.4 : 0.6));
      if (lipsAll[k] && hot !== (k === 'L' || k === 'R' ? 100 : +k)) lipsAll[k].forEach(m => { m.emissiveIntensity = o * 1.1; });
    });
    if (shotRun) {
      // the shot's own clock: it runs a little slower while the ball turns over at the top of its arc, so the eye can catch it
      // (the path and its events are on this clock too); a ball that has met the back falls at its own speed
      const s = shotRun;
      if (s.vt == null) s.vt = 0;
      { const q = s.pts[s.i], q2 = s.pts[Math.min(s.pts.length - 1, s.i + 3)];
        const vy = q && q2 && q2[3] > q[3] ? (q2[1] - q[1]) / (q2[3] - q[3]) : 9;
        const up = s.vt > s.tFly && s.vt < s.tTurn;
        const want = up ? 0.6 + 0.4 * Math.min(1, Math.abs(vy) / 1.4) : 1;
        s.rate = s.rate == null ? want : s.rate + (want - s.rate) * (1 - Math.exp(-tdt * 14));
        s.vt += tdt * s.rate; }
      const el = s.vt;
      // find the point on the path for this moment
      while (s.i < s.pts.length - 1 && s.pts[s.i + 1][3] <= el) s.i++;
      const a = s.pts[s.i], b = s.pts[Math.min(s.pts.length - 1, s.i + 1)];
      let p = a;
      if (a && b && b[3] > a[3]) { const f = Math.max(0, Math.min(1, (el - a[3]) / (b[3] - a[3]))); p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
      if (p) {
        // the size: the ball keeps its lane size the whole way (Tim, 2026-12-10: no shrink in the air)
        const k = BIG;
        ball.scale.setScalar(k);
        const sl = p[2] < C.HUMP.z + C.HUMP.len ? C.humpSlope(p[2]) : 0, nc = 1 / Math.sqrt(1 + sl * sl);
        const prev = s.prevP || V(p[0], p[1], p[2]);
        const cur = V(p[0], p[1], p[2]);
        // rolling: the ball turns by the distance it covers over its drawn radius, about the axis across its path
        const mv = cur.distanceTo(prev);
        if (mv > 0) { const axis = new THREE.Vector3().subVectors(cur, prev).cross(new THREE.Vector3(0, 1, 0)).normalize(); if (axis.lengthSq() > 0) ball.rotateOnWorldAxis(axis, -mv / (R * k)); }
        s.prevP = cur;
        // (the drawn ball sits on the surface: its center lifts by the extra radius, along the ramp's normal)
        // (on the board the lift is along the board's own normal, so the drawn ball rests on it)
        const bv = (p[1] - B.y) * ST + (p[2] - B.z) * CT;
        if (p[2] >= C.HUMP.z + C.HUMP.len && bv > -0.05) { const bh = (p[1] - B.y) * CT - (p[2] - B.z) * ST - R, w = C.world(p[0], bv, bh + (k - 1) * R); ball.position.copy(V(w[0], w[1], w[2])); }
        else ball.position.copy(V(p[0], p[1] + (k - 1) * R * nc, p[2] - (k - 1) * R * sl * nc));
        shadow.scale.setScalar(k);
        s.prog = Math.max(s.prog, Math.min(1, (p[2] - C.REST) / (B.z + B.len * CT * 0.5 - C.REST)));
        // the shadow lies on whatever is under the ball
        if (p[2] < C.HUMP.z + C.HUMP.len) { shadow.position.copy(V(p[0], C.humpY(p[2]) + 0.002, p[2])); shadow.rotation.set(-Math.PI / 2, 0, 0); }
        else {
          const v = (p[1] - B.y) * ST + (p[2] - B.z) * CT, hgt = (p[1] - B.y) * CT - (p[2] - B.z) * ST - R;
          if (v > -0.05) { const w = C.world(p[0], v, -R + 0.002); shadow.position.copy(V(w[0], w[1], w[2])); shadow.rotation.set(-Math.PI / 2 + C.TILT, 0, 0); shadow.material.opacity = Math.max(0.1, 0.45 - hgt * 1.2); }
        }
        // how fast the ball is going and what it is on, for the rumble
        if (s.on && el < s.T) {
          const sp = b && b[3] > a[3] ? Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (b[3] - a[3]) : 0;
          const lift = (p[1] - B.y) * CT - (p[2] - B.z) * ST - R;
          s.on('move', { v: sp, on: p[2] < C.HUMP.z ? 'lane' : p[2] < C.HUMP.z + C.HUMP.len ? 'ramp' : lift < 0.004 ? 'board' : 'air' });
        }
        if (!s.humped && p[2] >= C.HUMP.z) { s.humped = true; s.on && s.on('hump', {}); }
        if (!s.flew && p[2] >= C.HUMP.z + C.HUMP.len) { s.flew = true; s.on && s.on('fly', {}); }
        // the fire trail
        if (fire) trail.forEach((tm, i) => { const q = s.pts[Math.max(0, s.i - i * 2)]; if (q) { tm.position.copy(V(q[0], q[1], q[2])); tm.visible = true; tm.material.opacity = 0.55 * (1 - i / trail.length); } });
      }
      while (s.evs.length && s.evs[0].t <= el) { const e = s.evs.shift(); s.on && s.on(e.k, e); }
      // the camera leans in while the ball is up the alley
      // (it follows the ball's progress up the alley, so it slows as the ball slows on the ramp, and eases by time, not frames)
      const pg = s.prog, target = el < s.T ? pg * pg * (3 - 2 * pg) : 0;
      camShot += (target - camShot) * (1 - Math.exp(-tdt * 5));
      // and closes in on the board from the ball's first touch there until a moment after it has dropped
      const onB = s.landT != null && el >= s.landT && (s.endT == null || now - s.endT < 700);
      camSet += ((onB ? 1 : 0) - camSet) * (1 - Math.exp(-tdt * (onB ? 3.2 : 4)));
      if (el >= s.T) {
        if (s.endT == null) {
          s.endT = now;
          const r = s.res;
          if (r.hole === 'short') { s.on && s.on('short', {}); }
          else if (r.hole === 'gutter') { s.on && s.on('gutter', {}); }
          else { flashHole(r.hole, r.pts >= 50); s.on && s.on('drop', { hole: r.hole, pts: r.pts }); }
        }
        // the drop: the ball sinks into its hole
        const d = (now - s.endT) / 1000;
        if (s.res.hole !== 'short' && s.res.hole !== 'gutter') {
          // (it goes in from where it met the hole's edge, not from the middle)
          const rg = s.res.ring, q = s.pts[s.pts.length - 1], f = Math.min(1, d / 0.12), v0 = (q[1] - B.y) * ST + (q[2] - B.z) * CT, h0 = (q[1] - B.y) * CT - (q[2] - B.z) * ST - R;
          const w = C.world(q[0] + (rg.h[0] - q[0]) * f, v0 + (rg.h[1] - v0) * f, h0 + (-R * 3 - h0) * Math.min(1, d * 3.2));
          ball.position.copy(V(w[0], w[1], w[2])); ball.scale.setScalar(Math.max(0.01, BIG * (1 - d * 2.2))); shadow.visible = false;
        } else ball.scale.setScalar(Math.max(0.01, BIG * (1 - d * 2)));
        if (d > 0.55) {
          trail.forEach(tm => { tm.visible = false; });
          ball.scale.setScalar(1); shotRun = null; ball.visible = false; shadow.visible = false;
          s.done();
        }
      }
      anim = true;
    } else {
      camShot += (0 - camShot) * (1 - Math.exp(-tdt * 5));
      camSet += (0 - camSet) * (1 - Math.exp(-tdt * 3));
      if (camShot > 0.002 || camSet > 0.002) anim = true;
    }
    applyCam();
    if (!shotRun && (hold || fwd > 0)) { moveHeld(tdt); anim = true; }
    // the ball springs back to rest after a pull that wasn't thrown: a damped wobble past the line and back
    if (springRun) {
      const d = (now - springRun.start) / 1000;
      if (d > 0.7 || shotRun) { springRun = null; pull = 0; }
      else pull = springRun.p0 * Math.exp(-d / 0.11) * Math.cos(d * Math.PI * 2 / 0.26);
      placeBall(restX); anim = true;
    }
    // the ball rattles back along the return channel to the tray
    if (backRun) {
      const d = (now - backRun.start) / 1000;
      if (d > 1.2) backRun = null;
      anim = true;
    }
    return anim;
  }

  // Everything the first picture needs is made ready here, behind the loading bar, so the alley doesn't freeze as it shows:
  // the pictures go to the graphics chip, the materials are compiled for the target they are drawn to, and one frame is drawn.
  if (opts.w && opts.h) resize(opts.w, opts.h, opts.dpr);
  await step();
  const texs = new Set();
  scene.traverse(o => { [].concat(o.material || []).forEach(m => { if (m.map) texs.add(m.map); }); });
  texs.forEach(t => renderer.initTexture(t));
  await step();
  renderer.setRenderTarget(composer.renderTarget1);
  const compiled = renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  await Promise.race([compiled, new Promise(done => setTimeout(done, 6000))]);
  await step();
  tick(performance.now());
  if (Q >= 1) composer.render(); else renderer.render(scene, camera);

  let running = true, rafId = 0;
  function loop() {
    const now = performance.now();   // (the page's own clock: a demo slows it, and the shot's start was read from it)
    rafId = requestAnimationFrame(loop);
    if (!running) return;
    // waiting: 30 frames a second is plenty for the chasing lights
    const busy = !!shotRun || camShot > 0.01 || camSet > 0.01 || !!hold || fwd > 0 || dirty > 0;
    if (!busy && now - lastFrame < 33) return;
    const dt = now - lastFrame; lastFrame = now;
    tick(now);
    if (dirty > 0) dirty--;
    const tA = performance.now();
    if (Q >= 1) composer.render(); else renderer.render(scene, camera);
    // frames that run long step the quality down
    if (busy) { if (performance.now() - tA > 22 || dt > 40) slow++; else slow = Math.max(0, slow - 0.2); }
    if (slow > 40 && Q > 0) { Q--; slow = 0; resize(vw, vh, window.devicePixelRatio); }
  }
  rafId = requestAnimationFrame(loop);

  // where on the lane a point on the screen is (for the finger): x across the lane at the foot
  const ray = new THREE.Raycaster(), lanePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -R);
  function pick(cx, cy) {
    const r = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = new THREE.Vector3();
    if (!ray.ray.intersectPlane(lanePlane, hit)) return null;
    return { x: -hit.x, z: hit.z };
  }
  // where a point of the lane or board is on the screen (for the demo's finger and the page's labels)
  function screenOf(x, y, z) {
    const r = canvas.getBoundingClientRect(), p = V(x, y, z).project(camera);
    return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height };
  }
  function boardScreen(u, v) { const w = C.world(u, v, 0); return screenOf(w[0], w[1], w[2]); }
  function shotNow() { return !!shotRun; }

  return {
    resize, placeBall, pullBall, setBalls, setScore, setHot, setFire, holdBall, ballAt, play, returnBall, flashHole, pick, screenOf, boardScreen, shotNow,
    marquee: (lit) => { mqTex.__draw(lit); dirty = 2; },
    debugCam: (pos, look, fov) => { camBase.pos.set(pos[0], pos[1], pos[2]); camBase.look.set(look[0], look[1], look[2]); camBase.fov = fov; dirty = 3; },
    pause: (p) => { running = !p; },
    quality: (q) => { Q = q; resize(vw, vh, window.devicePixelRatio); },
    snap: () => { tick(performance.now()); if (Q >= 1) composer.render(); else renderer.render(scene, camera); },
    dispose: () => { cancelAnimationFrame(rafId); renderer.dispose(); }
  };
}
window.BWScene = { create };
window.dispatchEvent(new Event('bw-scene'));
