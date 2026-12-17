// Turns a Knitwise BMP into a 3D shape for visualizer.html. It cuts the pieces out of the file, sews them together along their
// real seams and lets the cloth settle on a body form. Everything is in cm. y is up, and +z is the front of the garment.
// The body form is a guess from the garment's own size, so the fit is an illustration, not a measurement.
const Shape = (() => {
const { PI, abs, min, max, hypot, sqrt, sin, cos, round, floor, ceil } = Math;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;

// ---------- Reading the file ----------
function readBmp(buf) {
  const v = new DataView(buf), u = new Uint8Array(buf); if (u.length < 54 || u[0] !== 66 || u[1] !== 77) throw 'This isn’t a BMP file.';
  const off = v.getUint32(10, true), hs = v.getUint32(14, true), w = v.getInt32(18, true), hh = v.getInt32(22, true), h = abs(hh), bits = v.getUint16(28, true), comp = v.getUint32(30, true);
  if (comp && !(comp === 3 && bits === 32) || ![8, 24, 32].includes(bits)) throw 'This kind of BMP can’t be read here. Save it as an 8-bit BMP with no compression.';
  const line = ceil(w * bits / 32) * 4; if (w < 1 || off + line * h > u.length) throw 'This BMP is damaged or incomplete.';
  const rgb = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0, r = off + (hh > 0 ? h - 1 - y : y) * line; x < w; x++) {
    const p = bits === 8 ? 14 + hs + u[r + x] * 4 : r + x * bits / 8, o = (y * w + x) * 3; rgb[o] = u[p + 2]; rgb[o + 1] = u[p + 1]; rgb[o + 2] = u[p];
  }
  return { w, h, rgb };
}

// px: 0 = not knitted, otherwise 1 + the index in colors. meta: 0 = not knitted, 1 = art, 2 = ribbed trim, 3 = plain trim.
function parse(name, buf) {
  const { w, h, rgb } = readBmp(buf), n = w * h, px = new Uint8Array(n), meta = new Uint8Array(n), yellow = new Uint8Array(n), seen = new Map(), colors = [];
  let nb = 0, ny = 0, sb = 0;
  for (let i = 0, o = 0; i < n; i++, o += 3) {
    const r = rgb[o], g = rgb[o + 1], b = rgb[o + 2];
    if (r < 9 && g > 246 && b < 9) continue; if (r < 9 && g < 9 && b > 246) { nb++; sb += i; continue; } if (r > 246 && g > 246 && b < 9) { ny++; yellow[i] = 1; continue; }
    const k = r << 16 | g << 8 | b; if (!seen.has(k)) { if (colors.length > 11) throw 'This file has too many colors. Knitwise files use up to 4 yarns.'; seen.set(k, colors.length); colors.push({ rgb: [r, g, b], art: 0, trim: 0 }); }
    px[i] = 1 + seen.get(k); meta[i] = 1;
  }
  const t = TEMPLATES[`${w}x${h}-${nb}-${ny}-${sb}`];
  if (!t) throw 'This file doesn’t match a blank Knitwise template. The size may be wrong, or the factory layer may have changed.';
  const kind = t.arm ? 'garment' : t.product.split(' ')[0].toLowerCase(), plain = /Womens/.test(t.product) || kind === 'blanket' || kind === 'pillowcase';
  for (const [x, y, tw, th] of t.trim) for (let q = y; q < y + th; q++) for (let p = x; p < x + tw; p++) meta[q * w + p] = plain || min(tw, th) < 12 ? 3 : 2;
  for (let i = 0; i < n; i++) if (px[i]) colors[px[i] - 1][meta[i] === 1 ? 'art' : 'trim']++;
  for (const c of colors) { const y = YARNS.find(y => y[1] === c.rgb[0] && y[2] === c.rgb[1] && y[3] === c.rgb[2]); c.name = y ? y[0] : `RGB ${c.rgb.join(', ')} (not a yarn)`; }
  const D = { name, w, h, px, meta, yellow, colors, t, kind, sx: t.narrow ? 5 / 31 : 4 / 30, sy: t.narrow ? .2 : 4 / 30 };
  D.pieces = pieces(D); return D;
}

// Connected areas of knitting. Hems and cuffs touch their panel in the file, so they are part of it. Zip and pocket lines are closed up.
function pieces({ w, h, px, meta, yellow }) {
  const lab = new Int32Array(w * h), out = [], stack = [];
  for (let s = 0; s < lab.length; s++) {
    if (!px[s] || lab[s]) continue;
    const id = out.length + 1; let x0 = w, y0 = h, x1 = 0, y1 = 0, area = 0, art = 0; stack.push(s); lab[s] = id;
    while (stack.length) {
      const i = stack.pop(), x = i % w, y = i / w | 0; area++; if (meta[i] === 1) art++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const j of [x && i - 1, x < w - 1 && i + 1, y && i - w, y < h - 1 && i + w]) if (j && px[j] && !lab[j]) { lab[j] = id; stack.push(j); }
    }
    out.push({ id, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, area, art });
  }
  const keep = out.filter(p => p.area > 60);
  for (const p of keep) {
    const m = p.mask = new Uint8Array(p.w * p.h); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) m[y * p.w + x] = +(lab[(y + p.y) * w + x + p.x] === p.id);
    const fill = (len, lines, at) => { for (let l = 0; l < lines; l++) for (let k = 1; k < len; k++) if (!m[at(l, k)] && m[at(l, k - 1)]) { let e = k; while (e < len && !m[at(l, e)]) e++; if (e < len && e - k <= 3) for (let q = k; q < e; q++) { const i = at(l, q); if (yellow[(p.y + (i / p.w | 0)) * w + p.x + i % p.w]) m[i] = 1; } k = e; } };
    fill(p.w, p.h, (l, k) => l * p.w + k); fill(p.h, p.w, (l, k) => k * p.w + l);
    p.has = (x, y) => x >= 0 && y >= 0 && x < p.w && y < p.h && m[y * p.w + x] === 1;
    p.ext = row => { const r = clamp(row - p.y, 0, p.h - 1); let a = 0, b = p.w; while (a < p.w && !m[r * p.w + a]) a++; while (b > a && !m[r * p.w + b - 1]) b--; return [p.x + a, p.x + b]; };
    p.top = col => { const c = clamp(floor(col - p.x), 0, p.w - 1); let r = 0; while (r < p.h && !m[r * p.w + c]) r++; return p.y + r; };
  }
  return keep;
}

// ---------- Cloth ----------
class Cloth {
  constructor(D, ds) { this.D = D; this.ds = ds; this.uv = []; this.p = []; this.tris = []; this.con = []; this.links = []; this.seams = []; this.edge = []; }
  vert(u, v) { this.uv.push(u, v); this.p.push(0, 0, 0); this.edge.push(1); return this.uv.length / 2 - 1; }
  dist(a, b) { const { uv, D } = this; return hypot((uv[a * 2] - uv[b * 2]) * D.sx, (uv[a * 2 + 1] - uv[b * 2 + 1]) * D.sy); }
  // Cuts a piece into a grid whose edge points sit exactly on the outline. feats are corners that must be kept, such as the underarm.
  panel(pc, feats = {}, shrink = () => 1) {
    const { D, ds } = this, nx = max(2, round(pc.w * D.sx / ds)), ny = max(2, round(pc.h * D.sy / ds)), cw = pc.w / nx, ch = pc.h / ny, keep = new Uint8Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let c = 0; for (let q = 0; q < 4; q++) for (let r = 0; r < 4; r++) c += pc.has(floor((i + (r + .5) / 4) * cw), floor((j + (q + .5) / 4) * ch)); keep[j * nx + i] = +(c >= 8); }
    const K = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && keep[j * nx + i] === 1;
    for (let pass = 0; pass < 3; pass++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (K(i, j) && (K(i - 1, j) + K(i + 1, j) + K(i, j - 1) + K(i, j + 1) < 2 || K(i + 1, j + 1) && !K(i + 1, j) && !K(i, j + 1) || K(i - 1, j + 1) && !K(i - 1, j) && !K(i, j + 1))) keep[j * nx + i] = 0;
    const id = new Int32Array((nx + 1) * (ny + 1)).fill(-1), at = (i, j) => i < 0 || j < 0 || i > nx || j > ny ? -1 : id[j * (nx + 1) + i], first = this.uv.length / 2;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) if (K(i, j) || K(i - 1, j) || K(i, j - 1) || K(i - 1, j - 1)) id[j * (nx + 1) + i] = this.vert(pc.x + i * cw, pc.y + j * ch);
    // Walk the outline clockwise as seen in the file, then move each outline point onto the real edge.
    const next = new Map(), edge = (a, b) => next.has(a) ? next.get(a).push(b) : next.set(a, [b]);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (K(i, j)) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); if (!K(i, j - 1)) edge(a, b); if (!K(i + 1, j)) edge(b, c); if (!K(i, j + 1)) edge(c, d); if (!K(i - 1, j)) edge(d, a); }
    let loop = []; while (next.size) { const l = [], s = next.keys().next().value; let c = s; do { l.push(c); const o = next.get(c); if (!o) break; const n = o.pop(); if (!o.length) next.delete(c); c = n; } while (c !== s); if (l.length > loop.length) loop = l; }
    const uv = this.uv, R = ceil(max(cw, ch) * 1.6);
    for (const k of loop) {
      const u = uv[k * 2] - pc.x, v = uv[k * 2 + 1] - pc.y; let best = 1e9, bx = u, by = v;
      for (let y = max(0, floor(v) - R); y <= min(pc.h, ceil(v) + R); y++) for (let x = max(0, floor(u) - R); x <= min(pc.w, ceil(u) + R); x++) {
        const s = pc.has(x, y) + pc.has(x - 1, y) + pc.has(x, y - 1) + pc.has(x - 1, y - 1); if (s === 0 || s === 4) continue;
        const d = (x - u) ** 2 + (y - v) ** 2; if (d < best) { best = d; bx = x; by = y; }
      }
      uv[k * 2] = pc.x + bx; uv[k * 2 + 1] = pc.y + by;
    }
    const F = {}, used = new Set();
    for (const [n, [x, y]] of Object.entries(feats)) { let best = 1e9, b = loop[0]; for (const k of loop) { const d = (uv[k * 2] - x) ** 2 + (uv[k * 2 + 1] - y) ** 2; if (d < best && !used.has(k)) { best = d; b = k; } } used.add(b); uv[b * 2] = x; uv[b * 2 + 1] = y; F[n] = b; }
    const con = (a, b, k, f = 1) => { if (a >= 0 && b >= 0) { const r = this.dist(a, b); if (r > .05) this.con.push(a, b, r * f, k); } };
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const a = at(i, j); if (a < 0) continue; const f = shrink(uv[a * 2 + 1]);
      if (K(i, j) || K(i, j - 1)) con(a, at(i + 1, j), 1, f); if (K(i, j) || K(i - 1, j)) con(a, at(i, j + 1), 1);
      if (K(i, j)) { con(a, at(i + 1, j + 1), .3, f); con(at(i + 1, j), at(i, j + 1), .3, f); }
      if (K(i, j) && K(i + 1, j) || K(i, j - 1) && K(i + 1, j - 1)) con(a, at(i + 2, j), .12, f); if (K(i, j) && K(i, j + 1) || K(i - 1, j) && K(i - 1, j + 1)) con(a, at(i, j + 2), .12);
      if (K(i, j)) { const b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); if ((i + j) % 2) this.tri(a, d, b, b, d, c); else this.tri(a, d, c, a, c, b); }
    }
    const P = { pc, F, loop, first, last: uv.length / 2, at, cw, ch };
    P.chain = (a, b) => { let i = loop.indexOf(F[a]); const o = [loop[i]]; while (loop[i] !== F[b] && o.length <= loop.length) { i = (i + 1) % loop.length; o.push(loop[i]); } return o; };
    P.place = f => { for (let k = first; k < P.last; k++) { const q = f(uv[k * 2], uv[k * 2 + 1]); this.p[k * 3] = q[0]; this.p[k * 3 + 1] = q[1]; this.p[k * 3 + 2] = q[2]; } };
    // A point given in file coordinates, anywhere on the panel: [vertex, weight] pairs.
    P.find = (x, y) => { const fx = clamp((x - pc.x) / cw, 0, nx - .001), fy = clamp((y - pc.y) / ch, 0, ny - .001), i = floor(fx), j = floor(fy), s = fx - i, t = fy - j, o = [[at(i, j), (1 - s) * (1 - t)], [at(i + 1, j), s * (1 - t)], [at(i, j + 1), (1 - s) * t], [at(i + 1, j + 1), s * t]]; return o.every(q => q[0] >= 0) ? o : null; };
    return P;
  }
  tri(...a) { for (let i = 0; i < a.length; i += 3) if (a[i] !== a[i + 1] && a[i + 1] !== a[i + 2] && a[i] !== a[i + 2]) this.tris.push(a[i], a[i + 1], a[i + 2]); }
  arc(chain) { const s = [0]; for (let i = 1; i < chain.length; i++) { const d = this.dist(chain[i - 1], chain[i]); s.push(s[i - 1] + (d > 4 * this.ds ? 0 : d)); } const L = s[s.length - 1]; return { s: s.map(x => x / L), L }; }
  // Sews two edges together. Both run in the same direction, and any difference in length is eased in evenly.
  sew(A, B, show = true) {
    const a = this.arc(A).s, b = this.arc(B).s;
    const one = (P, ps, Q, qs) => { let j = 0; P.forEach((v, i) => { while (j < Q.length - 2 && qs[j + 1] < ps[i]) j++; const d = qs[j + 1] - qs[j]; this.links.push(v, Q[j], Q[j + 1], d > 1e-6 ? clamp((ps[i] - qs[j]) / d, 0, 1) : 0); }); };
    one(A, a, B, b); one(B, b, A, a); if (show) for (const v of [...A, ...B]) this.edge[v] = 0; this.seams.push(A, B);
  }
  *settle({ sdf, steps = 260, iters = 7, gravity = .012, pressure = 0, gap = .45, limit, free = () => false }) {
    const P = this.p = Float32Array.from(this.p), O = P.slice(), n = P.length / 3, nc = this.con.length / 4, A = new Int32Array(nc), B = new Int32Array(nc), R = new Float32Array(nc), S = new Float32Array(nc);
    for (let i = 0; i < nc; i++) { A[i] = this.con[i * 4] * 3; B[i] = this.con[i * 4 + 1] * 3; R[i] = this.con[i * 4 + 2]; S[i] = this.con[i * 4 + 3] * .5; }
    const solve = () => { for (let i = 0; i < nc; i++) { const a = A[i], b = B[i], dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2], l = sqrt(dx * dx + dy * dy + dz * dz) + 1e-6, f = (l - R[i]) / l * S[i]; P[a] += dx * f; P[a + 1] += dy * f; P[a + 2] += dz * f; P[b] -= dx * f; P[b + 1] -= dy * f; P[b + 2] -= dz * f; } };
    const g = new Float32Array(4);
    for (let s = 0; s < steps; s++) {
      const t = s / steps, damp = t < .75 ? .94 : .8, pull = min(1, .08 + t * 3); let N = null; if (pressure && s % 4 === 0) this.N = this.normals(P); N = this.N;
      for (let i = 0; i < n * 3; i++) { const v = clamp((P[i] - O[i]) * damp, -.7, .7); O[i] = P[i]; P[i] += v + (i % 3 === 1 ? -gravity * min(1, t * 4) : 0) + (N ? N[i] * pressure : 0); }
      for (let k = 0; k < iters; k++) { solve(); this.stitch(P, pull); }
      if (sdf) for (let i = 0; i < n; i++) { if (t < .4 && free(i)) continue; const q = i * 3; sdf(P[q], P[q + 1], P[q + 2], g); if (g[3] < gap) { const d = gap - g[3]; for (let k = 0; k < 3; k++) { P[q + k] += g[k] * d; O[q + k] = mix(O[q + k], P[q + k], .6); } } }
      if (limit) limit(P, t);
      if (s % 12 === 11) yield .1 + .85 * t;
    }
    for (let k = 0; k < 30; k++) this.stitch(P, 1);
  }
  stitch(P, k) {
    const L = this.links;
    for (let i = 0; i < L.length; i += 4) {
      const a = L[i] * 3, b = L[i + 1] * 3, c = L[i + 2] * 3, t = L[i + 3], u = 1 - t, w = k / (1 + u * u + t * t);
      for (let d = 0; d < 3; d++) { const e = (P[b + d] * u + P[c + d] * t - P[a + d]) * w; P[a + d] += e; P[b + d] -= e * u; P[c + d] -= e * t; }
    }
  }
  normals(P) {
    const N = new Float32Array(P.length), T = this.tris;
    for (let i = 0; i < T.length; i += 3) {
      const a = T[i] * 3, b = T[i + 1] * 3, c = T[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const k of [a, b, c]) { N[k] += x; N[k + 1] += y; N[k + 2] += z; }
    }
    const L = this.links, M = N.slice(); for (let i = 0; i < L.length; i += 4) for (let d = 0; d < 3; d++) M[L[i] * 3 + d] += N[L[i + 1] * 3 + d] * (1 - L[i + 3]) + N[L[i + 2] * 3 + d] * L[i + 3];
    for (let i = 0; i < M.length; i += 3) { const l = hypot(M[i], M[i + 1], M[i + 2]) || 1; M[i] /= l; M[i + 1] /= l; M[i + 2] /= l; } return M;
  }
}

// ---------- The finished mesh, with extras such as collars, pockets and zips ----------
// One vertex: position 3, normal 3, file x y 2, seam 1, shade 1, material 1 (0 knit, 1 zip, 2 button, 3 body form).
class Mesh {
  constructor(D) { this.D = D; this.v = []; this.i = []; }
  add(p, n, u, v, edge = 1, mat = 0) { this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], u, v, edge, 1, mat); return this.v.length / 11 - 1; }
  cloth(C, N) {
    const P = C.p, o = this.v.length / 11, at = (a, k) => [a[k * 3], a[k * 3 + 1], a[k * 3 + 2]];
    for (let k = 0; k < P.length / 3; k++) this.add(at(P, k), at(N, k), C.uv[k * 2], C.uv[k * 2 + 1], C.edge[k]);
    for (const t of C.tris) this.i.push(t + o);
    for (const s of C.seams) { let q = -1, r = -1; for (const k of s) { const p = at(P, k), n = at(N, k), a = o + k, b = this.add(p.map((x, d) => x - n[d] * .4), n, C.uv[k * 2], C.uv[k * 2 + 1], 0); if (q >= 0) this.i.push(q, r, a, a, r, b); q = a; r = b; } }  // a small seam allowance, so no light shows through
  }
  grid(nu, nv, f, closed = false) { // f(i, j) returns the arguments of add, without the normal
    const pt = [], id = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pt.push(f(i, j)); const W = nu + 1, P = (i, j) => pt[j * W + i][0];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const l = closed && i === 0 ? nu - 1 : max(0, i - 1), r = closed && i === nu ? 1 : min(nu, i + 1), a = sub(P(r, j), P(l, j)), b = sub(P(i, min(nv, j + 1)), P(i, max(0, j - 1))), [p, u, v, e, m] = pt[j * W + i]; id.push(this.add(p, unit(cross(b, a)), u, v, e, m));
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = id[j * W + i], b = a + 1, c = a + W, d = c + 1; this.i.push(a, c, b, b, c, d); }
    return id;
  }
}
// Splits every triangle into four and rounds it to its normals, so outlines look smooth.
function refine(v, idx) {
  const V = Array.from(v), I = [], mid = new Map(), at = i => [V[i * 11], V[i * 11 + 1], V[i * 11 + 2]], nm = i => [V[i * 11 + 3], V[i * 11 + 4], V[i * 11 + 5]];
  const m = (a, b) => { const k = a < b ? a * 1e6 + b : b * 1e6 + a; if (mid.has(k)) return mid.get(k); const p = at(a), q = at(b), n1 = nm(a), n2 = nm(b), c = add(p, sub(q, p), .5), id = V.length / 11, o = add(add(c, n1, -.375 * dot(sub(c, p), n1)), n2, -.375 * dot(sub(c, q), n2)); V.push(...o, ...unit(add(n1, n2))); for (let d = 6; d < 11; d++) V.push((V[a * 11 + d] + V[b * 11 + d]) / 2); mid.set(k, id); return id; };
  for (let i = 0; i < idx.length; i += 3) { const a = idx[i], b = idx[i + 1], c = idx[i + 2], x = m(a, b), y = m(b, c), z = m(c, a); I.push(a, x, z, x, b, y, z, y, c, x, y, z); } return { v: V, i: I };
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// A band of trim along an open or closed edge. It grows away from the cloth, following the body if there is one.
function band(M, C, chain, { closed, rect, rows, height, sdf, gap = .6, lift = 0, toward, along = 'x', soft = 2 }) {
  const D = M.D, P = C.p, ring = [], out = []; let pts = []; for (const k of chain) { const p = [P[k * 3], P[k * 3 + 1], P[k * 3 + 2]], q = pts[pts.length - 1]; if (!q || hypot(...sub(p, q)) > .02) pts.push(p); }
  if (closed) pts.push(pts[0]); const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + hypot(...sub(pts[i], pts[i - 1])));
  const L = s[s.length - 1], n = max(12, round(L / .7)); for (let i = 0, j = 0; i <= n; i++) { const x = L * i / n; while (j < s.length - 2 && s[j + 1] < x) j++; ring.push(add(pts[j], sub(pts[j + 1], pts[j]), clamp((x - s[j]) / (s[j + 1] - s[j] || 1), 0, 1))); }
  const m = max(2, ceil(height / .6)), g = new Float32Array(4), idx = i => closed ? (i + n) % n : clamp(i, 0, n); let sign = 0; const lines = [ring];
  const ease = (a, k, w) => { for (let q = 0; q < k; q++) { const b = a.map(x => x.slice()); for (let i = 0; i <= n; i++) if (closed || i && i < n) { const l = b[idx(i - 1)], r = b[idx(i + 1)]; for (let d = 0; d < 3; d++) a[i][d] = mix(b[i][d], (l[d] + r[d]) / 2, w); } } };
  const dirs = a => a.map((p, i) => { const T = sub(a[idx(i + 1)], a[idx(i - 1)]); if (sdf) sdf(p[0], p[1], p[2], g); else g.set(outward(C, p)); const d = unit(cross(T, [g[0], g[1], g[2]])); return d; });
  for (let i = 0, d = dirs(ring); i <= n; i++) sign += dot(d[i], sub(toward, ring[i])); sign = sign < 0 ? -1 : 1;
  for (let j = 1; j <= m; j++) {
    const a = lines[j - 1].map(p => p.slice()); ease(a, soft, .5); const d = dirs(a); ease(d, 3, .5);
    a.forEach((p, i) => { const q = unit(d[i]); for (let k = 0; k < 3; k++) p[k] += q[k] * sign * height / m; if (sdf) { sdf(p[0], p[1], p[2], g); const want = gap + lift * j / m, e = (want - g[3]) * (g[3] < want ? 1 : .25); for (let k = 0; k < 3; k++) p[k] += g[k] * e; } }); if (closed) a[n] = a[0].slice(); lines.push(a);
  }
  // Rows of the file run up the band. The first row overlaps the edge it is sewn to.
  const [rx, ry, rw, rh] = rect, cols = along === 'x' ? rw : rh, flip = sign * 1;
  ease(ring, 3, .5); if (closed) ring[n] = ring[0].slice(); const back = dirs(ring); ease(back, 2, .5); lines[0] = ring.map((p, i) => { if (sdf) sdf(p[0], p[1], p[2], g); else g.set(outward(C, p)); return add(add(p, [g[0], g[1], g[2]], .16), unit(back[i]), -sign * .35); });
  const rev = turns(lines, n, sdf, g, C) < 0;
  return M.grid(n, m, (i, j) => { const k = rev ? n - i : i, f = cols * i / n, r = rows * (1 - j / m); return along === 'x' ? [lines[m - j][k], rx + f, ry + rows * (j / m), j === m ? 0 : 1] : [lines[m - j][k], rx + r * rw / rows, ry + f, 1]; }, closed);
}
function turns(lines, n, sdf, g, C) { let s = 0; for (let i = 0; i < n; i++) { const p = lines[0][i], T = sub(lines[0][i + 1], p), U = sub(lines[1][i], p); if (sdf) sdf(p[0], p[1], p[2], g); else g.set(outward(C, p)); s += dot(cross(T, U), [g[0], g[1], g[2]]); } return s; }
function outward(C, p) { if (!C.N2) C.N2 = C.normals(C.p); let b = 1e9, k = 0; for (let i = 0; i < C.p.length; i += 3) { const d = (C.p[i] - p[0]) ** 2 + (C.p[i + 1] - p[1]) ** 2 + (C.p[i + 2] - p[2]) ** 2; if (d < b) { b = d; k = i; } } return [C.N2[k], C.N2[k + 1], C.N2[k + 2], 0]; }

// ---------- Body forms ----------
const capsule = (p, a, b, ra, rb) => { const ba = sub(b, a), pa = sub(p, a), t = clamp(dot(pa, ba) / dot(ba, ba), 0, 1); return hypot(pa[0] - ba[0] * t, pa[1] - ba[1] * t, pa[2] - ba[2] * t) - mix(ra, rb, t); };
const blob = (p, c, r) => { const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2], k = hypot(x, y, z), l = hypot(x / r[0], y / r[1], z / r[2]); return l < 1e-6 ? -min(...r) : k * (k - 1) / l; };
const join = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; };
// Samples a distance function on a grid, so each lookup is fast. Returns the direction out of the body and the distance.
function field(f, lo, hi, c = 1.5) {
  const n = lo.map((l, i) => ceil((hi[i] - l) / c) + 1), [nx, ny, nz] = n, G = new Float32Array(nx * ny * nz); for (let k = 0, q = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) G[q++] = f([lo[0] + i * c, lo[1] + j * c, lo[2] + k * c]);
  const s = (x, y, z, g) => {
    const fx = clamp((x - lo[0]) / c, 0, nx - 1.001), fy = clamp((y - lo[1]) / c, 0, ny - 1.001), fz = clamp((z - lo[2]) / c, 0, nz - 1.001), i = fx | 0, j = fy | 0, k = fz | 0, u = fx - i, v = fy - j, w = fz - k, o = (k * ny + j) * nx + i, b = nx, d = nx * ny;
    const a0 = G[o], a1 = G[o + 1], a2 = G[o + b], a3 = G[o + b + 1], a4 = G[o + d], a5 = G[o + d + 1], a6 = G[o + d + b], a7 = G[o + d + b + 1];
    const x0 = a0 + (a1 - a0) * u, x1 = a2 + (a3 - a2) * u, x2 = a4 + (a5 - a4) * u, x3 = a6 + (a7 - a6) * u, y0 = x0 + (x1 - x0) * v, y1 = x2 + (x3 - x2) * v;
    const gx = ((a1 - a0) * (1 - v) + (a3 - a2) * v) * (1 - w) + ((a5 - a4) * (1 - v) + (a7 - a6) * v) * w, gy = (x1 - x0) * (1 - w) + (x3 - x2) * w, gz = y1 - y0, l = sqrt(gx * gx + gy * gy + gz * gz) + 1e-9;
    g[0] = gx / l; g[1] = gy / l; g[2] = gz / l; g[3] = y0 + (y1 - y0) * w; return g[3];
  };
  s.grid = { G, n, lo, c }; return s;
}
// The body form as a mesh (surface nets), for showing it inside the garment.
function formMesh(sdf) {
  const { G, n: [nx, ny, nz], lo, c } = sdf.grid, id = new Int32Array(G.length).fill(-1), v = [], idx = [], g = new Float32Array(4), at = (i, j, k) => (k * ny + j) * nx + i;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0, x = 0, y = 0, z = 0; const C = []; for (let q = 0; q < 8; q++) C.push(G[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]);
    for (let a = 0; a < 8; a++) for (const b of [a | 1, a | 2, a | 4]) if (b !== a && C[a] < 0 !== C[b] < 0) { const t = C[a] / (C[a] - C[b]); x += mix(a & 1, b & 1, t); y += mix(a >> 1 & 1, b >> 1 & 1, t); z += mix(a >> 2, b >> 2, t); m++; }
    if (!m) continue; id[at(i, j, k)] = v.length / 11; const p = [lo[0] + (i + x / m) * c, lo[1] + (j + y / m) * c, lo[2] + (k + z / m) * c]; sdf(...p, g); v.push(...p, g[0], g[1], g[2], 0, 0, 1, 1, 3);
  }
  const quad = (a, b, c, d, f) => { if (min(a, b, c, d) < 0) return; if (f) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = G[at(i, j, k)] < 0, I = (a, b, c) => id[at(i - a, j - b, k - c)];
    if (s !== G[at(i + 1, j, k)] < 0) quad(I(0, 1, 1), I(0, 0, 1), I(0, 0, 0), I(0, 1, 0), s); if (s !== G[at(i, j + 1, k)] < 0) quad(I(1, 0, 1), I(1, 0, 0), I(0, 0, 0), I(0, 0, 1), s); if (s !== G[at(i, j, k + 1)] < 0) quad(I(1, 1, 0), I(0, 1, 0), I(0, 0, 0), I(1, 0, 0), s);
  }
  return { v: new Float32Array(v), i: new Uint32Array(idx) };
}
// Points around an ellipse by distance along it, starting at the front and going to the viewer's right.
function ellipse(perimeter, ratio) {
  const T = [[0, 0, 1]]; let L = 0; for (let i = 1; i <= 720; i++) { const t = i / 720 * 2 * PI, x = sin(t), z = cos(t) * ratio, q = T[i - 1]; L += hypot(x - q[1], z - (i === 1 ? ratio : q[2])); T.push([L, x, z]); } T[0][2] = ratio;
  const k = perimeter / L, at = s => { s = ((s / k) % L + L) % L; let a = 0, b = 720; while (b - a > 1) { const m = a + b >> 1; if (T[m][0] <= s) a = m; else b = m; } const t = (s - T[a][0]) / (T[b][0] - T[a][0]); return [mix(T[a][1], T[b][1], t) * k, mix(T[a][2], T[b][2], t) * k]; }; at.a = k; at.b = k * ratio; return at;
}

// ---------- Sweaters and other garments ----------
function corners(p, ua) { // the sewing points of a front or back
  const c = p.x + p.w / 2, o = {}, side = (l) => {
    let y0 = 1e9, nx = 0; for (let k = 0; k < p.w / 2; k++) { const x = l ? p.x + k : p.x + p.w - 1 - k, y = p.top(x); if (y <= y0) { y0 = y; nx = l ? x + 1 : x; } }
    let best = -1e9, tip; for (let r = y0; r < y0 + (ua - y0) * .5; r++) { const e = p.ext(r)[l ? 0 : 1], s = (l ? -e : e) - r * .8; if (s > best) { best = s; tip = [e, r]; } }
    return { neck: [nx, y0], tip, ua: [p.ext(ua)[l ? 0 : 1], ua], hem: [p.ext(p.y + p.h - 1)[l ? 0 : 1], p.y + p.h] };
  };
  const L = side(1), R = side(0); for (const k in L) { o[k + 'L'] = L[k]; o[k + 'R'] = R[k]; } o.neckC = [c, p.top(c)]; return o;
}
function* garment(D) {
  const { sx, sy, t } = D, big = D.pieces.filter(p => p.art > 1000), main = max(...big.map(p => p.area)), [uaF, uaB] = t.arm, vest = /vest/.test(t.product), hooded = /hoodie/.test(t.product), open = /cardigan|bomber/.test(t.product), bomber = /bomber/.test(t.product), quarter = /quarter/.test(t.product);
  const large = big.filter(p => p.area > main * .12).sort((a, b) => a.y - b.y), hood = hooded ? large.splice(0, 2).sort((a, b) => a.x - b.x) : [], back = vest ? large.reduce((a, b) => a.x > b.x ? a : b) : large[large.length - 1], rest = large.filter(p => p !== back), bc = back.x + back.w / 2;
  const fronts = vest ? rest : rest.filter(p => p.x + p.w > back.x + back.w * .1 && p.x < back.x + back.w * .9).sort((a, b) => a.x - b.x), sleeves = rest.filter(p => !fronts.includes(p)).sort((a, b) => a.x - b.x), trims = D.pieces.filter(p => !p.art).sort((a, b) => a.y - b.y);
  const area = [back, ...fronts, ...sleeves, ...hood].reduce((s, p) => s + p.area, 0) * sx * sy, C = new Cloth(D, sqrt(area / 8200));
  // A cardigan is worn buttoned and a jacket zipped, so a strip joins the two halves.
  const strip = open ? bomber ? 1 / sx : trims.filter(p => p.h > p.w * 4)[0].w : 0, f0 = fronts[0], f1 = fronts[fronts.length - 1], shift = open ? f1.x - (f0.x + f0.w) - strip : 0, fc = open ? f0.x + f0.w + strip / 2 : f0.x + f0.w / 2;
  const hemRow = f0.y + f0.h, isRib = v => t.trim.some(([x, y, , h]) => h > 15 && v > y + 2 && v < y + h + 2 && (y + h === hemRow || y + h === back.y + back.h)), hemFit = v => isRib(v) ? .94 : 1;
  const b = corners(back, uaB), Bk = C.panel(back, b, hemFit); let F, Fr, neckFront; const Ws = (b.uaR[0] - b.uaL[0]) * sx;
  if (open) {
    const half = (p, l) => { const c = corners(p, uaF), s = l ? 'L' : 'R', e = l ? 1 : 0, edge = l ? p.x + p.w : p.x; let y0 = 1e9, nx = 0; for (let x = p.x; x < p.x + p.w; x++) { const y = p.top(x); if (y < y0 || y === y0 && l) { y0 = y; nx = l ? x + 1 : x; } }
      let r = p.y; while (r < p.y + p.h && p.ext(r)[e] !== edge) r++; return { neck: [nx, y0], tip: tipOf(p, l, y0, uaF), ua: c['ua' + s], hem: c['hem' + s], v: [edge, r], hemIn: [edge, p.y + p.h] }; };
    const a = half(f0, 1), d = half(f1, 0); F = [C.panel(f0, a, hemFit), C.panel(f1, d, hemFit)];
    const bandRect = bomber ? null : trims.filter(p => p.h > p.w * 4)[0], rowV = max(a.v[1], d.v[1]), n = ceil((hemRow - rowV) * sy / C.ds), S = { l: [], r: [] };
    for (let j = 0; j <= n; j++) { const y = mix(rowV, hemRow, j / n), top = bandRect ? bandRect.y + bandRect.h - hemRow : 0; S.l.push(C.vert(bandRect ? bandRect.x : 0, y + top)); S.r.push(C.vert(bandRect ? bandRect.x + bandRect.w : strip, y + top)); }
    for (let j = 0; j <= n; j++) { const w = strip * sx, h = (hemRow - rowV) * sy / n; C.con.push(S.l[j], S.r[j], w, 1); if (j < n) { C.con.push(S.l[j], S.l[j + 1], h, 1, S.r[j], S.r[j + 1], h, 1, S.l[j], S.r[j + 1], hypot(w, h), .5); C.tri(S.l[j], S.l[j + 1], S.r[j], S.r[j], S.l[j + 1], S.r[j + 1]); } if (j < n - 1) C.con.push(S.l[j], S.l[j + 2], 2 * h, .5, S.r[j], S.r[j + 2], 2 * h, .5); }
    // Keeps the two halves in one smooth curve across the opening.
    for (const m of [1, 3]) for (let j = 0; j <= n; j++) { const y = mix(rowV, hemRow, j / n), o = m * C.ds / sx, u = F[0].find(f0.x + f0.w - o, y), v = F[1].find(f1.x + o, y); if (u && v) { const i = u.reduce((a, b) => b[1] > a[1] ? b : a)[0], k = v.reduce((a, b) => b[1] > a[1] ? b : a)[0]; C.con.push(i, k, hypot((f0.x + f0.w - C.uv[i * 2] + C.uv[k * 2] - f1.x + strip) * sx, (C.uv[i * 2 + 1] - C.uv[k * 2 + 1]) * sy), .4); } }
    if (!bomber) { const w = strip * sx, k = C.vert(bandRect.x + strip / 2, bandRect.y + bandRect.h - hemRow + rowV - strip); C.con.push(k, S.l[0], w, 1, k, S.r[0], w, 1, k, S.l[2], w * 1.5, .3, k, S.r[2], w * 1.5, .3); C.tri(k, S.l[0], S.r[0]); S.top = k; }
    C.sew(F[0].chain('v', 'hemIn'), S.l, false); C.sew(F[1].chain('hemIn', 'v').reverse(), S.r, false);
    Fr = { S, rowV, n, a, d, armL: F[0].chain('ua', 'tip'), shL: F[0].chain('tip', 'neck'), sideL: F[0].chain('hem', 'ua'), shR: F[1].chain('neck', 'tip'), armR: F[1].chain('tip', 'ua'), sideR: F[1].chain('ua', 'hem') };
    neckFront = { l: F[0].chain('neck', 'v'), r: F[1].chain('v', 'neck') };
  } else {
    const f = corners(f0, uaF), p = C.panel(f0, f, hemFit); F = [p]; Fr = { f, armL: p.chain('uaL', 'tipL'), shL: p.chain('tipL', 'neckL'), sideL: p.chain('hemL', 'uaL'), shR: p.chain('neckR', 'tipR'), armR: p.chain('tipR', 'uaR'), sideR: p.chain('uaR', 'hemR') };
    neckFront = { l: p.chain('neckL', 'neckC'), r: p.chain('neckC', 'neckR') };
  }
  const fa = open ? { neckL: Fr.a.neck, tipL: Fr.a.tip, uaL: Fr.a.ua } : Fr.f, sl = sleeves.map((p, i) => { const e = p.ext(uaF), b = p.ext(p.y + p.h - 1); return C.panel(p, { uaL: [e[0], uaF], top: [p.x + p.w / 2, p.top(p.x + p.w / 2)], uaR: [e[1], uaF], cuffR: [b[1], p.y + p.h], cuffL: [b[0], p.y + p.h] }, v => t.trim.some(([x, y, , h]) => h > 15 && x > p.x - 9 && x < p.x + p.w && v > y + 2 && y + h === p.y + p.h) ? .86 : 1); });
  yield .03;
  // Sizes of the body form, from the garment.
  const W = (Ws + (open ? (f0.w + strip + f1.w) : f0.w) * sx) / 2, tips = (b.tipR[0] - b.tipL[0]) * sx, fit = mix(.94, .82, clamp((tips / W - .78) / .2, 0, 1)), a = fit * 2 * W / 5.275, dp = a * .64, neckW = (b.neckR[0] - b.neckL[0]) * sx;
  const Hn = (uaF - fa.neckL[1]) * sy, Ht = (uaF - fa.tipL[1]) * sy, yN = sqrt(max(9, Hn * Hn - (.75 * dp) ** 2)), sh = min(tips / 2, a * 1.1), yT = min(yN - 2.5, sqrt(max(9, Ht * Ht - (.5 * dp) ** 2)) * mix(1, .97, 0)), kid = clamp(W / 52, .6, 1.15);
  const slv = sleeves[0], armGirth = slv ? (slv.ext(uaF)[1] - slv.ext(uaF)[0]) * sx : 38 * kid, rA = min(armGirth / (2 * PI) * .78, a * .33), rW = slv && slv.h * sy > 35 * kid ? min(rA, (slv.ext(slv.y + slv.h - 1)[1] - slv.ext(slv.y + slv.h - 1)[0]) * sx / (2 * PI) * .84) : rA * .62;
  const th = .44, dir = [sin(th), -cos(th), .06], J = [sh - rA * .75, yT - rA * .95, -.4], armLen = slv ? max(52 * kid, (slv.h + (tips / 2 - sh) / sx) * sy + 3 * kid) : 56 * kid, wr = add(J, dir, armLen), rN = neckW * .31, hemY = -(hemRow - uaF) * sy;
  const headC = [0, yN + 15 * kid, 1.8 * kid], headR = [8 * kid, 11.5 * kid, 9.8 * kid];
  const bodyF = (q, head) => {
    const p = [abs(q[0]), q[1], q[2]], y = p[1], w = a * (y > 0 ? 1 : mix(1, .95, sin(clamp(-y / -hemY, 0, 1) * PI))), k0 = hypot(p[0] / w, p[2] / dp), k1 = hypot(p[0] / w / w, p[2] / dp / dp), side = k1 > 1e-5 ? k0 * (k0 - 1) / k1 : -dp, cap = blob(p, [0, yT * .25, 0], [a, yT * .78, dp]);
    let d = y > yT * .25 ? cap : side; d = max(d, hemY - 1 - y); d = join(d, capsule(p, [rN * .4, yN - rA * .95, -.6], J, rA * .95, rA), 5 * kid); d = join(d, capsule(p, J, wr, rA, rW), 3 * kid); d = join(d, capsule(p, [0, yT - 6 * kid, -.8], [0, yN + 16 * kid, 1.2], rN * 1.06, rN * .94), 4 * kid);
    return head ? join(d, blob(p, headC, headR), 3) : d;
  };
  const reach = abs(wr[0]) + 8, sdf = field(p => bodyF(p, hooded), [-reach, min(hemY, wr[1]) - 8, -dp - 12], [reach, yN + (hooded ? 34 : 24) * kid, dp + 14]); yield .08;
  // First placement: the body as a tube that leans in at the shoulders, the sleeves as tubes along the arms.
  const ring = ellipse(2 * W, .72), H = { f: Hn, b: (uaB - b.neckL[1]) * sy }, dA = .5;
  const bend = (x, y, z) => { const s = x < 0 ? -1 : 1, e = abs(x) - sh; return e > 0 && y > -14 ? [s * (sh + e * mix(1, sin(dA), clamp((y + 14) / 14, 0, 1))), y - e * cos(dA) * clamp((y + 14) / 14, 0, 1), z] : [x, y, z]; };
  const body = (dx, v, ua, h, bk) => { const y = (ua - v) * sy, q = ring((bk ? W : 0) + dx * sx), t = clamp(y / h, 0, 1); return bend(mix(q[0], (bk ? -dx : dx) * sx, t), y > 0 ? yN * t : y, (q[1] + (bk ? -1 : 1)) * sqrt(max(0, 1 - t ** 2.6)) + (bk ? -.3 : .3)); };
  const fx = u => open && u > fc + strip ? u - shift - fc : u - fc; F.forEach(p => p.place((u, v) => body(fx(u), v, uaF, H.f, 0))); Bk.place((u, v) => body(u - bc, v, uaB, H.b, 1));
  if (open) Fr.S.l.forEach((k, j) => { const y = mix(Fr.rowV, hemRow, j / Fr.n); [[k, -strip / 2], [Fr.S.r[j], strip / 2]].forEach(([i, dx]) => body(dx, y, uaF, H.f, 0).forEach((c, d) => C.p[i * 3 + d] = c)); if (!j && Fr.S.top) body(0, y - strip, uaF, H.f, 0).forEach((c, d) => C.p[Fr.S.top * 3 + d] = c); });
  // Sleeves start just outside the body, underarm to underarm, so they never have to pass through it.
  const armpit = body(b.uaL[0] - bc, uaB, uaB, H.b, 1);
  sl.forEach((P, i) => { const s = i ? 1 : -1, p = P.pc, O = [s * cos(th), sin(th), 0], A = [s * dir[0], dir[1], dir[2]], rad = v => { const e = p.ext(clamp(floor(v), uaF, p.y + p.h - 1)); return (e[1] - e[0]) * sx / (2 * PI); }, r0 = rad(uaF), base = add(add([s * abs(armpit[0]), armpit[1], 0], O, r0 + 1), A, 1);
    P.place((u, v) => { const r = rad(v), f = clamp((u - p.x - p.w / 2) * sx / r, -PI, PI) * (i ? -1 : 1); return add(add(add(base, A, (v - uaF) * sy), O, r * cos(f)), [0, 0, 1], r * sin(f)); }); });
  // Seams. The wearer's right is on the viewer's left.
  C.sew(Fr.sideL, Bk.chain('uaR', 'hemR').reverse()); C.sew(Fr.sideR, Bk.chain('hemL', 'uaL').reverse()); C.sew(Fr.shL, Bk.chain('neckR', 'tipR').reverse()); C.sew(Fr.shR, Bk.chain('tipL', 'neckL').reverse());
  const armBL = Bk.chain('uaL', 'tipL'), armBR = Bk.chain('tipR', 'uaR').reverse(), armFR = Fr.armR.slice().reverse();
  if (sl.length) { C.sew(Fr.armL, sl[0].chain('top', 'uaR').reverse()); C.sew(armBR, sl[0].chain('uaL', 'top')); C.sew(armFR, sl[1].chain('uaL', 'top')); C.sew(armBL, sl[1].chain('top', 'uaR').reverse()); for (const p of sl) C.sew(p.chain('cuffL', 'uaL'), p.chain('uaR', 'cuffR').reverse()); }
  const backNeck = Bk.chain('neckL', 'neckR').reverse(), half = backNeck.length >> 1; let HD = [];  // from the wearer's right to left
  if (hooded) {
    HD = hood.map((p, i) => { const l = !i, cut = l ? p.x + p.w : p.x, bot = p.y + p.h; let best = -1e9, c; for (let r = p.y + p.h / 2 | 0; r < bot; r++) { const e = p.ext(r)[l ? 0 : 1], s = (l ? -e : e) + r * 1.1; if (s >= best) { best = s; c = [e, r + 1]; } } return C.panel(p, { top: [cut, p.y], bottom: [cut, bot], nape: c }); });
    HD.forEach((P, i) => { const p = P.pc, s = i ? 1 : -1, hh = p.h * sy; P.place((u, v) => { const q = (i ? u - p.x : p.x + p.w - u) / p.w, y = (p.y + p.h - v) * sy, t = clamp(y / hh, 0, 1), k = sqrt(max(.02, 1 - t ** 4)), f = mix(.5, PI * .97, q); return [s * sin(f) * (headR[0] + 3.5) * k, yN - 3 + y * .92, headC[2] + cos(f) * (headR[2] + 4) * mix(1, .8, t)]; }); });
    C.sew(HD[0].chain('nape', 'top'), HD[1].chain('top', 'nape').reverse());
    C.sew([...neckFront.l.slice().reverse(), ...backNeck.slice(0, half + 1)], HD[0].chain('bottom', 'nape')); C.sew([...neckFront.r, ...backNeck.slice(half).reverse()], HD[1].chain('nape', 'bottom').reverse());
  }
  // The collar holds the neckline in its knitted shape, so it can't be dragged wide.
  const hold = (ids, x = u => u) => { for (let i = 0; i < ids.length; i++) for (let j = i + 3; j < ids.length; j += 2) { const [a, b] = [ids[i] * 2, ids[j] * 2]; C.con.push(ids[i], ids[j], hypot((x(C.uv[a]) - x(C.uv[b])) * sx, (C.uv[a + 1] - C.uv[b + 1]) * sy), .25); } };
  hold(backNeck); hold([...neckFront.l, ...neckFront.r], fx);
  // Keeps the sleeves and the body from passing through each other: each stays on its own side of a plane through the underarm.
  const long = slv && slv.h * sy > 35 * kid, nx = cos(th / 2), ny = sin(th / 2), under = sl.map((p, i) => i ? Bk.F.uaL : Bk.F.uaR), limit = (P, t) => sl.forEach((p, i) => {
    const s = i ? 1 : -1, u = under[i] * 3, ux = abs(P[u]), uy = P[u + 1], side = k => (P[k * 3] * s - ux) * nx + (P[k * 3 + 1] - uy) * ny, push = (k, d) => { P[k * 3] += d * nx * s; P[k * 3 + 1] += d * ny; };
    for (const q of [...F, Bk]) for (let k = q.first; k < q.last; k++) if (P[k * 3 + 1] < uy && P[k * 3] * s > 0) { const d = side(k); if (d > -.15) push(k, (-.15 - d) * .6); }
    for (let k = p.first; k < p.last; k++) if (C.uv[k * 2 + 1] > uaF) { const d = side(k); if (d < .15) push(k, (.15 - d) * .6); }
    if (long && t < .4) { // slides the sleeve over the arm before the two can touch
      const len = p.pc.y + p.pc.h - uaF, c = [0, 0, 0]; let m = 0; for (let k = p.first; k < p.last; k++) if (C.uv[k * 2 + 1] > uaF + len * .55) { for (let d = 0; d < 3; d++) c[d] += P[k * 3 + d]; m++; } for (let d = 0; d < 3; d++) c[d] /= m;
      const A = [s * J[0], J[1], J[2]], B = [s * dir[0], dir[1], dir[2]], l = hypot(...B), e = sub(add(A, B, dot(sub(c, A), B) / l / l), c); for (let k = p.first; k < p.last; k++) { const w = .2 * clamp((C.uv[k * 2 + 1] - uaF) / len * 1.6, 0, 1); for (let d = 0; d < 3; d++) P[k * 3 + d] += e[d] * w; }
    }
  });
  yield* C.settle({ sdf, steps: 300, gravity: .008, limit, free: i => long && sl.some(p => i >= p.first && i < p.last) });
  // Trim, pockets, zips and buttons.
  const M = new Mesh(D), N = C.normals(C.p); M.cloth(C, N);
  const rect = p => [p.x, p.y, p.w, p.h], up = [0, yN + 12, 0], wide = trims.filter(p => p.w > p.h * 3 && p.h > 5), collar = wide[0], P3 = k => [C.p[k * 3], C.p[k * 3 + 1], C.p[k * 3 + 2]], N3 = k => [N[k * 3], N[k * 3 + 1], N[k * 3 + 2]];
  const loop = [...neckFront.r, ...backNeck.slice().reverse(), ...neckFront.l]; // closed neck edge from the center front
  const onPanel = (P, x, y, off) => { const q = P.find(x, y); let p = [0, 0, 0], n = [0, 0, 0]; if (q) for (const [k, w] of q) { p = add(p, P3(k), w); n = add(n, N3(k), w); } n = unit(n); return [add(p, n, off), n]; };
  const zip = (line, w = .55) => { let s = 0; const L = [0]; for (let i = 1; i < line.length; i++) L.push(s += hypot(...sub(line[i].p, line[i - 1].p))); M.grid(2, line.length - 1, (i, j) => { const q = line[j], d = line[min(j + 1, line.length - 1)].p, e = line[max(0, j - 1)].p, T = unit(cross(sub(e, d), q.n)); return [add(add(q.p, T, (i - 1) * -w), q.n, i === 1 ? .45 : .28), (i - 1) * w, L[j], 1, 1]; }); };
  const centre = j => { const p = P3(Fr.S.l[j]), q = P3(Fr.S.r[j]), a = N3(Fr.S.l[j]), b = N3(Fr.S.r[j]), c = add(p, sub(q, p), .5); return { p: add(add(c, a, max(0, -.5 * dot(sub(c, p), a))), b, max(0, -.5 * dot(sub(c, q), b))), n: unit(add(a, b)) }; };
  const middle = line => line.map((q, i) => ({ p: q.p, n: q.n }));
  if (hooded) { const edge = [...HD[0].chain('top', 'bottom').reverse(), ...HD[1].chain('bottom', 'top').reverse()], r = rect(collar); band(M, C, edge, { rect: r, rows: r[3], height: r[3] * sy, toward: [0, headC[1], headC[2] + 40] }); }
  else if (open && !bomber) { const bands = trims.filter(p => p.h > p.w * 4), r = rect(bands[0]); r[3] -= 2; band(M, C, loop, { rect: r, rows: r[2], height: r[2] * sx, sdf, toward: up, along: 'y', gap: .7 }); }
  else {
    const h = collar.h * sy, turtle = /turtle/.test(t.product), tall = quarter || bomber, vis = turtle ? h / 2 : h > 5 && !tall ? h / 2 : h, rows = vis / sy; // deep collars are folded in half
    const chain = tall && open ? [...neckFront.r, ...backNeck.slice().reverse(), ...neckFront.l] : loop, id = band(M, C, chain, { closed: !open, rect: rect(collar), rows, height: vis, sdf, toward: up, soft: /v neck/.test(t.product) ? 2 : 9, gap: turtle ? 1.1 : .7, lift: turtle ? .3 : tall ? .5 : 0 });
    if (tall) { const n = id.length, nv = max(2, ceil(vis / .6)), W1 = n / (nv + 1), at = k => { const o = id[k] * 11; return [[M.v[o], M.v[o + 1], M.v[o + 2]], unit([M.v[o + 3], M.v[o + 4], M.v[o + 5]])]; }, line = []; for (let j = 0; j <= nv; j++) { const [p, n1] = at(j * W1), [q, n2] = at(j * W1 + W1 - 1); line.push({ p: add(p, sub(q, p), .5), n: unit(add(n1, n2)) }); }
      if (quarter) { const x = fc, y0 = Fr.f.neckC[1]; let y1 = y0; for (let y = y0 | 0; y < f0.y + f0.h; y++) for (const q of [-1, 0, 1]) if (D.yellow[y * D.w + round(x) + q]) y1 = y; for (let j = 0, m = 24; j <= m; j++) { const [p, n] = onPanel(F[0], x, mix(y0 + 4, y1, j / m), 0); line.push({ p, n }); } }
      else for (let j = 0; j <= Fr.n; j++) line.push(centre(j)); zip(middle(line), bomber ? .85 : .6); }
  }
  if (vest) { const ab = trims.filter(p => p.h > p.w * 4), arm = (e, s, r) => band(M, C, e, { closed: true, rect: rect(r), rows: r.w, height: r.w * sx, sdf, toward: add(J, dir, 30).map((x, d) => d ? x : x * s), along: 'y', gap: .6 }); arm([...Fr.armL, ...armBR.slice().reverse()], -1, ab[0]); arm([...armFR, ...armBL.slice().reverse()], 1, ab[1] || ab[0]); }
  if (open && !bomber) for (let k = 0, n = 6; k < n; k++) { const j = round(mix(.04, .93, k / (n - 1)) * Fr.n), { p, n: nn } = centre(j), q = trims.filter(p => p.h > p.w * 4)[0]; button(M, p, nn, 1, q.x + q.w / 2, mix(Fr.rowV, hemRow, j / Fr.n) + q.y + q.h - hemRow); }
  if (bomber) big.filter(p => p.area < main * .12).sort((a, b) => a.x - b.x).forEach((p, i) => {
    const P = F[i], q = P.pc; let x0 = 1e9, y1 = 0; for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) if (D.yellow[y * D.w + x]) { x0 = min(x0, x); y1 = max(y1, y); } const dx = x0 + 2 - p.x, dy = y1 + 4 - (p.y + p.h);
    M.grid(16, 16, (a, b) => { const u = p.x + p.w * a / 16, v = p.y + p.h * b / 16; return [onPanel(P, u + dx, v + dy, a % 16 && b % 16 ? .75 : .3)[0], u, v]; });
  });
  shade(M, sdf);
  // Loose cloth under the arms can fold over. Mark it (material .4) so a fold is drawn in its outside colors, not as a patch of the inside.
  const low = 14 * kid / sy, folds = (P, ua, side) => { for (let k = P.first; k < P.last; k++) if (C.uv[k * 2 + 1] < ua + low && (!side || abs(C.p[k * 3]) > a * .7)) M.v[k * 11 + 10] = .4; }; for (const P of F) folds(P, uaF, true); folds(Bk, uaB, true); for (const P of sl) folds(P, uaF);
  return { mesh: M, form: formMesh(hooded ? sdf : field(p => bodyF(p, false), [-reach, min(hemY, wr[1]) - 8, -dp - 12], [reach, yN + 13 * kid, dp + 14])), views: { Front: [0, .06], Back: [PI, .06], 'Wearer’s right': [-PI / 2, .06], 'Wearer’s left': [PI / 2, .06], Top: [0, 1.1] }, start: [.42, .1], seams: true };
}
function tipOf(p, l, y0, ua) { let best = -1e9, tip; for (let r = y0; r < y0 + (ua - y0) * .5; r++) { const e = p.ext(r)[l ? 0 : 1], s = (l ? -e : e) - r * .8; if (s > best) { best = s; tip = [e, r]; } } return tip; }
function button(M, p, n, r, u, v) { const a = unit(cross(n, [0, 1, 0])), b = cross(a, n), o = M.add(add(p, n, .35), n, u, v, 1, 2); let q = []; for (const [k, h, t] of [[.75, .42, 0], [1, .3, .6], [1, .05, 1]]) { const c = []; for (let i = 0; i <= 18; i++) { const f = i / 18 * 2 * PI, d = add(a.map(x => x * cos(f)), b, sin(f)); c.push(M.add(add(add(p, d, r * k), n, h), unit(add(n, d, t * 2)), u + cos(f) * r * k, v + sin(f) * r * k, 1, 2)); } for (let i = 0; i < 18; i++) if (q.length) M.i.push(q[i], c[i], q[i + 1], q[i + 1], c[i], c[i + 1]); else M.i.push(o, c[i], c[i + 1]); q = c; } }
// Darkens places that face something close by, such as under the arms.
function shade(M, sdf) { const g = new Float32Array(4), v = M.v; for (let i = 0; i < v.length; i += 11) { let s = 1; for (const [d, w] of [[2, .12], [5, .16], [10, .2]]) { const e = sdf(v[i] + v[i + 3] * d, v[i + 1] + v[i + 4] * d, v[i + 2] + v[i + 5] * d, g); s -= w * clamp(1 - e / d, 0, 1); } v[i + 9] = s; } }

// ---------- Everything else ----------
function* beanie(D, { folded = true }) {
  const { sx, sy } = D, M = new Mesh(D), p = D.pieces[0], n = 6, w = p.w / n, full = p.y + 75, cuff = D.t.trim[0], nu = 12, rows = []; let z = 0, r0 = 0;
  for (let y = p.y; y <= cuff[1]; y += 3) rows.push(min(y, cuff[1])); if (rows[rows.length - 1] < cuff[1]) rows.push(cuff[1]);
  const gap = (y, k) => { const c = p.x + (k + .5) * w; if (y >= full) return [p.x + k * w, p.x + (k + 1) * w]; let a = floor(c), b = a; while (p.has(a - 1 - p.x, y - p.y) && a > p.x + k * w) a--; while (p.has(b - p.x, y - p.y) && b < p.x + (k + 1) * w) b++; return [a, b]; };
  const R = y => { let s = 0; for (let k = 0; k < n; k++) { const e = gap(y, k); s += e[1] - e[0]; } return s * sx / (2 * PI); }, Rs = y => { let s = 0, n = 0; for (let k = -8; k <= 8; k++) { const q = y + k, w = 9 - abs(k); s += w * (q < p.y ? -R(min(2 * p.y - q, cuff[1])) : R(min(q, cuff[1] - 1))); n += w; } const full = R(cuff[1] - 1), dome = full * sin(min(1, (y - p.y) * sy / full / (PI / 2)) * PI / 2); return max(.15, mix(s / n, dome, .7)); }, prof = rows.map((y, i) => { const r = i ? Rs(y) : .15, ds = i ? (y - rows[i - 1]) * sy : 0, dr = r - r0; if (i) z -= max((.12 + .5 * i / rows.length) * ds, sqrt(max(0, ds * ds - dr * dr))); r0 = r; return [r, z, y]; }), r = r0, bot = z;
  const pt = (f, r, y) => [sin(f) * r * .94, y - bot - 12, cos(f) * r * 1.06], ang = (k, t) => ((k + t) / n - .5) * 2 * PI;
  for (let k = 0; k < n; k++) M.grid(nu, prof.length - 1, (i, j) => { const [r, y, v] = prof[j], e = gap(v, k); return [pt(ang(k, i / nu), r, y), mix(e[0], e[1], i / nu), v, v < full && (i === 0 || i === nu) || k === 0 && i === 0 || k === n - 1 && i === nu ? 0 : 1]; });
  const ch = cuff[3] * sy, m = 14, ro = r + .55, cid = M.grid(72, m, (i, j) => { const t = j / m, b = t < .15 ? sin(t / .15 * PI / 2) : 1; return folded ? [pt(ang(0, i / 72 * n), r + .55 * b + .12 * sin(t * PI), bot + (t < .15 ? -.45 * sin(t / .15 * PI) : (t - .15) / .85 * ch)), cuff[0] + cuff[2] * i / 72, cuff[1] + cuff[3] * t] : [pt(ang(0, i / 72 * n), r - .25 * sin(t * PI), bot - t * ch), cuff[0] + cuff[2] * i / 72, cuff[1] + cuff[3] * t]; }, true); if (folded) { // the folded part shows its other side
    const a = cid[0], z = cid[cid.length - 1]; for (const k of cid) for (let d = 3; d < 6; d++) M.v[k * 11 + d] *= -1; for (let i = 0; i < M.i.length; i += 3) if (M.i[i] >= a && M.i[i] <= z) [M.i[i + 1], M.i[i + 2]] = [M.i[i + 2], M.i[i + 1]]; }
  if (folded) M.grid(72, 2, (i, j) => [pt(ang(0, i / 72 * n), ro - .25 - j * .25, bot + ch - j * .4), cuff[0] + cuff[2] * i / 72, cuff[1] + cuff[3] - 1 - j * 3], true); // the cuff's top edge
  smoothSeams(M); const hc = [0, -12 + (-bot) * .36, 0], sdf = field(q => join(blob(q, hc, [r * .86, -bot * .62, r * .98]), capsule(q, [0, -18, -1], [0, -30, -2], r * .55, r * .58), 3), [-r - 4, -34, -r - 4], [r + 4, 16, r + 4], 1); yield .9;
  return { mesh: M, form: formMesh(sdf), views: { Front: [0, .08], Back: [PI, .08], 'Wearer’s right': [-PI / 2, .08], 'Wearer’s left': [PI / 2, .08], Crown: [0, 1.45] }, start: [.35, .3], seams: true };
}
// Averages the normals of points in the same place, so separate parts meet smoothly.
function smoothSeams(M) { const m = new Map(), v = M.v; for (let i = 0; i < v.length; i += 11) { const k = [0, 1, 2].map(d => round(v[i + d] * 20)).join(); m.has(k) ? m.get(k).push(i) : m.set(k, [i]); } for (const l of m.values()) if (l.length > 1) { let n = [0, 0, 0]; for (const i of l) n = add(n, [v[i + 3], v[i + 4], v[i + 5]]); n = unit(n); for (const i of l) { v[i + 3] = n[0]; v[i + 4] = n[1]; v[i + 5] = n[2]; } } }

function* blanket(D) { // hangs from its top edge in soft folds
  const M = new Mesh(D), p = D.pieces[0], w = p.w * D.sx, h = p.h * D.sy; yield .5;
  M.grid(130, 130, (i, j) => { const s = i / 130, t = j / 130, x = (s - .5) * w, y = (.5 - t) * h, k = .25 + .75 * t; return [[x * (1 - .015 * t), y, k * (w * .016 * sin(x / w * 21 + t * .9) + w * .011 * sin(x / w * 37 + 1.7 - t * 1.3)) + w * .01 * sin(t * 4 + s * 3)], p.x + p.w * s, p.y + p.h * t]; });
  return { mesh: M, views: { Front: [0, 0], 'Reverse side': [PI, 0] }, start: [.3, .08] };
}
function* pillowcase(D) {
  const C = new Cloth(D, .95), p = D.pieces[0], { sx, sy } = D, c = p.x + p.w / 2, f = p.y + p.h / 2, e = [p.x, p.x + p.w], bot = p.y + p.h, P = C.panel(p, { a: [e[0], p.y], b: [e[1], p.y], c: [e[1], bot], d: [e[0], bot], l: [e[0], f], r: [e[1], f] }), H = p.h * sy / 4;
  P.place((u, v) => { const s = (u - c) * sx, y = H - abs(v - f) * sy, k = cos(s / (p.w * sx) * PI) * cos(y / (2 * H) * PI); return [s, y, (v > f ? 1 : -1) * (.15 + 3 * max(0, k))]; });
  C.sew(P.chain('d', 'l'), P.chain('l', 'a').reverse()); C.sew(P.chain('b', 'r'), P.chain('r', 'c').reverse()); C.sew(P.chain('a', 'b'), P.chain('c', 'd').reverse());
  yield* C.settle({ steps: 240, gravity: 0, pressure: .05 }); const M = new Mesh(D); M.cloth(C, C.normals(C.p));
  return { mesh: M, views: { Front: [0, .05], Back: [PI, .05], Side: [PI / 2, .1] }, start: [.45, .12], seams: true };
}
function* tote(D) {
  const C = new Cloth(D, .8), { sx, sy } = D, p = D.pieces.filter(p => p.art)[0], strap = D.pieces.filter(p => !p.art)[0], c = p.x + p.w / 2, f = p.y + p.h / 2, e = [p.x, p.x + p.w], bot = p.y + p.h, H = p.h * sy / 2; const m = p.ext(floor(f) - 5); for (let y = floor(f) - 4; y <= f + 4; y++) for (let x = 0; x < p.w; x++) p.mask[(y - p.y) * p.w + x] = +(x + p.x >= m[0] && x + p.x < m[1]); // the fold line pokes out past the notches
  const P = C.panel(p, { a: [e[0], p.y], b: [e[1], p.y], c: [e[1], bot], d: [e[0], bot], ml: [m[0], f], mr: [m[1], f] }), T = 4;
  P.place((u, v) => { const s = (u - c) * sx, y = abs(v - f) * sy; return [s, y - H / 2, (v < f ? 1 : -1) * (T * min(1, y / 4) * sqrt(max(.02, 1 - (s / (p.w * sx / 2)) ** 2)) + .1)]; });
  C.sew(P.chain('ml', 'a'), P.chain('d', 'ml').reverse()); C.sew(P.chain('b', 'mr'), P.chain('mr', 'c').reverse()); // the notches are part of the side seams
  const form = q => { const y = q[1] + H / 2, w = p.w * sx / 2 - 1.2, t = T * clamp(.3 + y / 8, 0, 1) * mix(1, .55, clamp(y / H, 0, 1)), k0 = hypot(q[0] / w, q[2] / t), k1 = hypot(q[0] / w / w, q[2] / t / t); return max(k1 > 1e-5 ? k0 * (k0 - 1) / k1 : -t, 1.2 - y); }, sdf = field(form, [-20, -H / 2 - 4, -8], [20, H / 2 + 4, 8], .8);
  yield* C.settle({ sdf, steps: 240, gravity: .002, pressure: .012, gap: .25 }); const M = new Mesh(D), N = C.normals(C.p); M.cloth(C, N);
  const a = P.F.a * 3, b = P.F.b * 3, A = [C.p[a], C.p[a + 1], 0], B = [C.p[b], C.p[b + 1], 0], L = strap.w * sx, hw = (B[0] - A[0]) / 2, side = max(4, (L - PI * hw * .9) / 2), n = 110, sew = 2.2, line = []; // straight up from each side seam, then over
  for (let i = 0; i <= n; i++) { const s = (i / n - .5) * L, g = abs(s), arc = L / 2 - side, q = g > arc ? [1, -(g - arc)] : [sin(g / arc * PI / 2), cos(g / arc * PI / 2) * hw * .9]; line.push([(A[0] + B[0]) / 2 + (s < 0 ? -1 : 1) * hw * q[0] * (g > arc ? 1 : 1), A[1] + side - sew + q[1], 0]); }
  M.grid(n, 4, (i, j) => [add(line[i], [0, 0, (.5 - j / 4) * -strap.h * sy]), strap.x + strap.w * i / n, strap.y + strap.h * (1 - j / 4)]);
  return { mesh: M, views: { 'One side': [0, .05], 'Other side': [PI, .05], Side: [PI / 2, .1], Inside: [.3, .95] }, start: [.4, .12], seams: true };
}
function* pet(D) { // the dog stands along z, with its head toward +z
  const { sx, sy } = D, [chest, back] = D.pieces.filter(p => p.art).sort((a, b) => a.area - b.area), trims = D.pieces.filter(p => !p.art), C = new Cloth(D, sqrt((back.area + chest.area) * sx * sy / 5200)), cc = chest.x + chest.w / 2, bc = back.x + back.w / 2;
  let l0 = 1e9, l1 = 0; for (let y = chest.y; y < chest.y + chest.h; y++) if (D.yellow[y * D.w + chest.x + 2] || D.yellow[y * D.w + chest.x + chest.w - 3] || D.yellow[y * D.w + chest.ext(y)[0] - 1]) { l0 = min(l0, y); l1 = max(l1, y); } l1++; l0 = min(l0, l1 - 10);
  let end = chest.y + chest.h - 1; while (chest.ext(end)[0] === chest.ext(end - 1)[0] && end > l1) end--; let sideEnd = chest.y + chest.h; const cEx = r => chest.ext(r), low = []; { let b = -1e9; for (let r = l1; r < chest.y + chest.h; r++) { const s = -cEx(r)[0] + r * 1.6; if (s > b) { b = s; sideEnd = r + 1; } } }
  let peak = 1e9, px = 0; for (let x = back.x; x < bc; x++) { const y = back.top(x); if (y <= peak) { peak = y; px = x + 1; } } const pr = 2 * bc - px, top = chest.y, lt = peak + round((l0 - top) * 1.6) + 8, be = r => back.ext(r);
  const Ch = C.panel(chest, { tL: [cEx(top)[0], top], tR: [cEx(top)[1], top], aL: [cEx(l0 - 1)[0], l0], aR: [cEx(l0 - 1)[1], l0], bL: [cEx(l1)[0], l1], bR: [cEx(l1)[1], l1], eL: [cEx(sideEnd - 1)[0], sideEnd], eR: [cEx(sideEnd - 1)[1], sideEnd] });
  const Bk = C.panel(back, { pL: [px, peak], pR: [pr, peak], aL: [be(lt)[0], lt], aR: [be(lt)[1], lt], bL: [be(l1)[0], l1], bR: [be(l1)[1], l1], eL: [be(sideEnd - 1)[0], sideEnd], eR: [be(sideEnd - 1)[1], sideEnd] });
  const wb = (be(l1)[1] - be(l1)[0]) * sx, wc = (cEx(l1)[1] - cEx(l1)[0]) * sx, G = wb + wc, r = G / (2 * PI) * .93, collar = trims.filter(p => p.w > p.h * 3).sort((a, b) => a.y - b.y)[0], hem = trims.filter(p => p.w > p.h * 3).sort((a, b) => b.y - a.y)[0], legs = trims.filter(p => p.h > p.w * 3).sort((a, b) => a.x - b.x), rn = min(r * .72, collar.w * sx / (2 * PI) * .84), z = v => (l1 - v) * sy, tail = z(back.y + back.h), zN = z(peak);
  const bodyF = q => { const p = [abs(q[0]), q[1], q[2]]; let d = capsule(p, [0, 0, zN * .45], [0, r * .1, tail + r * 1.15], r, r * .86); d = join(d, capsule(p, [0, r * .12, zN * .5], [0, r * 1.15, zN + r * 1.5], rn * 1.12, rn * .9), r * .5); d = join(d, capsule(p, [r * .5, -r * .5, zN * .5], [r * .55, -r * 2.5, zN * .55], r * .33, r * .22), r * .25); return join(d, capsule(p, [r * .5, -r * .1, tail + r * 1.1], [r * .52, -r * 2.5, tail + r * .7], r * .42, r * .22), r * .25); };
  const sdf = field(bodyF, [-r - 8, -r * 2.8, tail - 8], [r + 8, r * 2.6, zN + r * 3 + 4], max(.6, r * .13)), pr2 = r + 1; yield .08;
  const lift = t => max(0, t) * r * .55; Bk.place((u, v) => { const f = (u - bc) * sx / pr2 * mix(1, pr2 / (rn + 1.5), clamp(z(v) / zN, 0, 1) * .6), q = z(v), k = mix(pr2, rn + 1.5, clamp(q / zN, 0, 1) * .6); return [-sin(f) * k, cos(f) * k + lift(q / zN), q]; }); Ch.place((u, v) => { const f = (u - cc) * sx / pr2, q = z(v); return [sin(f) * pr2, -cos(f) * pr2 + lift(q / zN) * .6, q]; });
  const sew = (a, b) => C.sew(a, b); sew(Ch.chain('eL', 'bL'), Bk.chain('bR', 'eR').reverse()); sew(Ch.chain('bR', 'eR'), Bk.chain('eL', 'bL').reverse()); sew(Ch.chain('aL', 'tL'), Bk.chain('pR', 'aR').reverse()); sew(Ch.chain('tR', 'aR'), Bk.chain('aL', 'pL').reverse());
  yield* C.settle({ sdf, steps: 300, gravity: .008, gap: .35 }); const M = new Mesh(D); M.cloth(C, C.normals(C.p)); const rect = p => [p.x, p.y, p.w, p.h];
  band(M, C, [...Ch.chain('tL', 'tR'), ...Bk.chain('pL', 'pR')], { closed: true, rect: rect(collar), rows: collar.h / (collar.h * sy > r * .8 ? 2 : 1), height: collar.h * sy / (collar.h * sy > r * .8 ? 2 : 1), sdf, toward: [0, r * 1.2, zN + r * 2], gap: .6, lift: .2 });
  band(M, C, [...Ch.chain('bL', 'aL'), ...Bk.chain('aR', 'bR')], { closed: true, rect: rect(legs[0]), rows: legs[0].w, height: legs[0].w * sx, sdf, toward: [-r * .7, -r * 3, zN * .5], along: 'y' }); band(M, C, [...Ch.chain('aR', 'bR'), ...Bk.chain('bL', 'aL')], { closed: true, rect: rect(legs[1]), rows: legs[1].w, height: legs[1].w * sx, sdf, toward: [r * .7, -r * 3, zN * .5], along: 'y' });
  band(M, C, [...Ch.chain('eR', 'eL'), ...Bk.chain('eR', 'eL')], { closed: true, rect: rect(hem), rows: hem.h, height: hem.h * sy, sdf, toward: [0, 0, tail - 60], gap: .5 }); shade(M, sdf);
  return { mesh: M, form: formMesh(sdf), views: { 'From behind': [PI, .75], 'Dog’s right': [-PI / 2, .15], 'Dog’s left': [PI / 2, .15], Front: [0, .1], Belly: [0, -1.1] }, start: [PI * .78, .5], seams: true };
}
function* build(D, opts = {}) {
  const r = yield* { garment, beanie, blanket, pillowcase, tote, pet }[D.kind](D, opts), fine = refine(r.mesh.v, r.mesh.i), v = new Float32Array(fine.v); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], bad = 0;
  for (let i = 0; i < v.length; i += 11) for (let d = 0; d < 3; d++) { if (!isFinite(v[i + d])) { bad++; v[i + d] = 0; } lo[d] = min(lo[d], v[i + d]); hi[d] = max(hi[d], v[i + d]); }
  return { ...r, mesh: { v, i: new Uint32Array(fine.i) }, lo, hi, bad };
}
return { parse, build };
})();
