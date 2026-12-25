// @ts-nocheck
/* Procedural animated canvases ("living gifs") — recoloured for cream / navy / rose-gold */
export const PAL = {
  c1: { a: "#1B2F6B", b: "#B76E79", c: "#101C45", d: "#C9A86F", hi: "#B76E79" },
  c2: { a: "#F6EAD0", b: "#EDB9AE", c: "#E08E8E", d: "#4A5FA8", hi: "#EDB9AE" },
  c3: { a: "#101C45", b: "#F6EAD0", c: "#1B2F6B", d: "#7A3A46", hi: "#F6EAD0" },
  c4: { a: "#F6EAD0", b: "#C98A8E", c: "#EDB9AE", d: "#6F89E6", hi: "#EDB9AE" },
};

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rnd = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
function rr(c, x, y, w, h, r) {
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, r);
  else c.rect(x, y, w, h);
}
function gearPath(c, x, y, n, m, rot) {
  const rp = (n * m) / 2, ro = rp + m, rt = rp - 1.15 * m, dt = (Math.PI * 2) / n;
  c.beginPath();
  for (let j = 0; j < n; j++) {
    const b = rot + j * dt;
    const pts = [[b - 0.27 * dt, rt], [b - 0.15 * dt, ro], [b + 0.15 * dt, ro], [b + 0.27 * dt, rt], [b + 0.5 * dt, rt]];
    for (let k = 0; k < pts.length; k++) {
      const a = pts[k][0], r = pts[k][1];
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      j === 0 && k === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
  }
  c.closePath();
}

export const ART = {
  code(c, w, h, t, ph, P) {
    c.clearRect(0, 0, w, h);
    const lh = Math.max(14, h / 15), rowF = ph * 1.6, base = Math.floor(rowF), fr = rowF - base, pad = w * 0.07;
    const cols = [P.a, P.b, P.c, P.d];
    for (let i = -1; i < 17; i++) {
      const k = base + i, y = (i - fr) * lh + lh * 0.5;
      if (y < -lh || y > h) continue;
      const dist = Math.abs(y + lh * 0.5 - h * 0.5), act = dist < lh * 0.6;
      c.globalAlpha = Math.min(1, Math.max(0, y / lh), Math.max(0, (h - y) / lh));
      if (act) { c.fillStyle = P.hi; c.globalAlpha *= 0.16; c.fillRect(0, y, w, lh); c.globalAlpha = 1; }
      let x = pad + Math.floor(rnd(k) * 4) * lh * 1.1;
      const ns = 2 + Math.floor(rnd(k + 1) * 4);
      for (let s = 0; s < ns; s++) {
        const len = (0.3 + rnd(k * 7 + s) * 1.3) * w * 0.13;
        if (x + len > w - pad) break;
        c.fillStyle = cols[Math.floor(rnd(k * 3 + s * 11) * 4)];
        c.globalAlpha = Math.min(1, Math.max(0, y / lh), Math.max(0, (h - y) / lh)) * (act ? 1 : 0.85);
        rr(c, x, y + lh * 0.22, len, lh * 0.5, lh * 0.22); c.fill();
        x += len + lh * 0.35;
      }
      if (act && Math.sin(t * 6) > 0) { c.globalAlpha = 1; c.fillStyle = P.c; c.fillRect(x, y + lh * 0.12, 3, lh * 0.7); }
    }
    c.globalAlpha = 1;
  },
  sphere(c, w, h, t, ph, P) {
    c.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.34, a = ph * 0.55, tl = 0.55 + Math.sin(ph * 0.18) * 0.25;
    const ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tl), st = Math.sin(tl);
    const pr = (x, y, z) => {
      const x1 = x * ca + z * sa, z1 = -x * sa + z * ca, y1 = y * ct - z1 * st, z2 = y * st + z1 * ct, f = 1 / (1 - z2 / (R * 5));
      return [cx + x1 * f, cy + y1 * f, z2];
    };
    c.lineWidth = 1.5; c.lineCap = "round";
    const L = 9, M = 14, S = 36;
    let p0, p1;
    for (let i = 1; i <= L; i++) {
      const f = -Math.PI / 2 + (Math.PI * i) / (L + 1);
      for (let j = 0; j < S; j++) {
        const t0 = (j / S) * 6.2832, t1 = ((j + 1) / S) * 6.2832;
        p0 = pr(R * Math.cos(f) * Math.cos(t0), R * Math.sin(f), R * Math.cos(f) * Math.sin(t0));
        p1 = pr(R * Math.cos(f) * Math.cos(t1), R * Math.sin(f), R * Math.cos(f) * Math.sin(t1));
        c.globalAlpha = 0.14 + 0.8 * clamp((p0[2] + R) / (2 * R), 0, 1); c.strokeStyle = P.a;
        c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();
      }
    }
    for (let i = 0; i < M; i++) {
      const th = (i / M) * 6.2832;
      for (let j = 0; j < S; j++) {
        const f0 = -Math.PI / 2 + (Math.PI * j) / S, f1 = -Math.PI / 2 + (Math.PI * (j + 1)) / S;
        p0 = pr(R * Math.cos(f0) * Math.cos(th), R * Math.sin(f0), R * Math.cos(f0) * Math.sin(th));
        p1 = pr(R * Math.cos(f1) * Math.cos(th), R * Math.sin(f1), R * Math.cos(f1) * Math.sin(th));
        c.globalAlpha = 0.12 + 0.7 * clamp((p0[2] + R) / (2 * R), 0, 1); c.strokeStyle = P.b;
        c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();
      }
    }
    for (let i = 0; i < 22; i++) {
      const ff = -1.2 + rnd(i) * 2.4, tt = rnd(i + 40) * 6.2832;
      p0 = pr(R * Math.cos(ff) * Math.cos(tt), R * Math.sin(ff), R * Math.cos(ff) * Math.sin(tt));
      c.globalAlpha = 0.3 + 0.7 * clamp((p0[2] + R) / (2 * R), 0, 1); c.fillStyle = i % 3 ? P.a : P.c;
      c.beginPath(); c.arc(p0[0], p0[1], 2 + 2 * clamp((p0[2] + R) / (2 * R), 0, 1) * (1 + Math.sin(ph * 2 + i) * 0.3), 0, 6.2832); c.fill();
    }
    c.globalAlpha = 0.75; c.strokeStyle = P.c; c.lineWidth = 1.8;
    c.beginPath();
    for (let j = 0; j <= 60; j++) {
      const q = (j / 60) * 6.2832; p0 = pr(R * 1.35 * Math.cos(q), 0, R * 1.35 * Math.sin(q));
      j ? c.lineTo(p0[0], p0[1]) : c.moveTo(p0[0], p0[1]);
    }
    c.stroke(); c.globalAlpha = 1;
  },
  gears(c, w, h, t, ph, P) {
    c.clearRect(0, 0, w, h);
    const s = Math.min(w, h * 1.2), m = s * 0.024, n1 = 14, n2 = 10, n3 = 12, th1 = -0.6, th2 = 0.9;
    const rp = (n) => (n * m) / 2;
    const x1 = w * 0.5 - 0.12 * s, y1 = h * 0.5 + 0.06 * s;
    const x2 = x1 + Math.cos(th1) * (rp(n1) + rp(n2)), y2 = y1 + Math.sin(th1) * (rp(n1) + rp(n2));
    const x3 = x2 + Math.cos(th2) * (rp(n2) + rp(n3)), y3 = y2 + Math.sin(th2) * (rp(n2) + rp(n3));
    const r1 = ph * 0.8, r2 = -(n1 / n2) * r1 + th1 * (1 + n1 / n2) + Math.PI - Math.PI / n2;
    const r3 = -(n2 / n3) * r2 + th2 * (1 + n2 / n3) + Math.PI - Math.PI / n3;
    const G = [[x1, y1, n1, r1, P.a], [x2, y2, n2, r2, P.b], [x3, y3, n3, r3, P.c]];
    G.forEach((g) => {
      gearPath(c, g[0], g[1], g[2], m, g[3]); c.fillStyle = g[4]; c.fill();
      c.globalCompositeOperation = "destination-out"; c.beginPath(); c.arc(g[0], g[1], ((g[2] * m) / 2) * 0.38, 0, 6.2832); c.fill();
      c.globalCompositeOperation = "source-over";
      c.strokeStyle = P.d; c.globalAlpha = 0.6; c.lineWidth = 2; c.beginPath(); c.arc(g[0], g[1], ((g[2] * m) / 2) * 0.62, 0, 6.2832); c.stroke(); c.globalAlpha = 1;
      for (let k = 0; k < 4; k++) {
        const a = g[3] + k * 1.5708; c.fillStyle = P.d; c.globalAlpha = 0.6;
        c.beginPath(); c.arc(g[0] + Math.cos(a) * g[2] * m * 0.3, g[1] + Math.sin(a) * g[2] * m * 0.3, m * 0.35, 0, 6.2832); c.fill(); c.globalAlpha = 1;
      }
    });
  },
  blob(c, w, h, t, ph, P) {
    c.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.43, R = Math.min(w, h) * 0.27, N = 90;
    const g = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R); g.addColorStop(0, P.b); g.addColorStop(1, P.c);
    c.beginPath();
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * 6.2832, r = R * (1 + 0.13 * Math.sin(3 * a + ph * 1.1) + 0.08 * Math.sin(5 * a - ph * 1.5) + 0.05 * Math.sin(2 * a + ph * 0.7));
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath(); c.fillStyle = g; c.fill();
    c.strokeStyle = P.a; c.lineWidth = 2; c.globalAlpha = 0.65; c.beginPath();
    for (let i = 0; i <= N; i++) {
      const a2 = (i / N) * 6.2832, r2 = R * 1.22 * (1 + 0.1 * Math.sin(3 * a2 + ph * 1.1 + 1) + 0.06 * Math.sin(5 * a2 - ph * 1.5));
      const x2 = cx + Math.cos(a2) * r2, y2 = cy + Math.sin(a2) * r2; i ? c.lineTo(x2, y2) : c.moveTo(x2, y2);
    }
    c.closePath(); c.stroke(); c.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      const oa = ph * 0.7 + i * 2.0944, ox = cx + Math.cos(oa) * R * 1.55, oy = cy + Math.sin(oa) * R * 1.55 * 0.9;
      c.save(); c.translate(ox, oy); c.rotate(oa * 2); c.fillStyle = i === 0 ? P.a : i === 1 ? P.c : P.b;
      const sz = R * 0.16;
      if (i === 1) { c.beginPath(); c.arc(0, 0, sz * 0.7, 0, 6.2832); c.fill(); } else c.fillRect(-sz / 2, -sz / 2, sz, sz);
      c.restore();
    }
    const y0 = h * 0.86, hh = h * 0.1, px = [w * 0.14, w * 0.38, w * 0.62, w * 0.86];
    const py = [y0, y0 - hh * (1 + Math.sin(ph) * 0.5), y0 + hh * (1 + Math.cos(ph * 0.8) * 0.5), y0];
    c.strokeStyle = P.a; c.lineWidth = 2.5; c.beginPath(); c.moveTo(px[0], py[0]); c.bezierCurveTo(px[1], py[1], px[2], py[2], px[3], py[3]); c.stroke();
    c.lineWidth = 1; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(px[0], py[0]); c.lineTo(px[1], py[1]); c.moveTo(px[3], py[3]); c.lineTo(px[2], py[2]); c.stroke(); c.globalAlpha = 1;
    c.fillStyle = P.c; [1, 2].forEach((k) => { c.beginPath(); c.arc(px[k], py[k], 4, 0, 6.2832); c.fill(); });
    c.fillStyle = P.a; [0, 3].forEach((k) => c.fillRect(px[k] - 5, py[k] - 5, 10, 10));
  },
  /* ---- Electropy live dashboard pieces ---- */
  chart(c, w, h, t, ph) {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = "rgba(246,234,208,.10)"; c.lineWidth = 1;
    for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo((w * i) / 8, 0); c.lineTo((w * i) / 8, h); c.stroke(); }
    for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(0, (h * i) / 5); c.lineTo(w, (h * i) / 5); c.stroke(); }
    const mid = h * 0.58;
    const L = [["#EDB9AE", 0.26, 2.2, 1.0, 3], ["#8FA3F0", 0.17, 3.4, -1.3, 2], ["#F6EAD0", 0.09, 6.5, 2.1, 1.2]];
    L.forEach((l, idx) => {
      c.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const u = x / w;
        const y = mid + Math.sin(u * Math.PI * 2 * l[2] + ph * l[3]) * h * l[1] * (0.6 + 0.4 * Math.sin(u * 6 + ph * 0.6)) + Math.sin(u * 17 + ph * 2) * h * 0.012;
        x ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.strokeStyle = l[0]; c.lineWidth = l[4]; c.shadowColor = l[0]; c.shadowBlur = idx === 0 ? 12 : 0; c.stroke(); c.shadowBlur = 0;
      if (idx === 0) {
        c.lineTo(w, h); c.lineTo(0, h); c.closePath();
        const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(237,185,174,.34)"); g.addColorStop(1, "rgba(237,185,174,0)");
        c.fillStyle = g; c.fill();
      }
    });
    const sx = ((ph * 0.12) % 1) * w; c.fillStyle = "rgba(246,234,208,.55)"; c.fillRect(sx, 0, 1.5, h);
  },
  gauge(c, w, h, t, ph) {
    c.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.6, R = Math.min(w * 0.4, h * 0.36), val = 0.55 + 0.35 * Math.sin(ph * 0.7), a0 = Math.PI * 0.78, a1 = Math.PI * 2.22;
    c.lineCap = "round"; c.lineWidth = R * 0.16; c.strokeStyle = "rgba(246,234,208,.14)"; c.beginPath(); c.arc(cx, cy, R, a0, a1); c.stroke();
    const g = c.createLinearGradient(cx - R, cy, cx + R, cy); g.addColorStop(0, "#8FA3F0"); g.addColorStop(1, "#EDB9AE");
    c.strokeStyle = g; c.beginPath(); c.arc(cx, cy, R, a0, a0 + (a1 - a0) * val); c.stroke();
    c.lineWidth = 1.5; c.strokeStyle = "rgba(246,234,208,.4)";
    for (let i = 0; i <= 20; i++) {
      const a = a0 + ((a1 - a0) * i) / 20;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * R * 0.78, cy + Math.sin(a) * R * 0.78);
      c.lineTo(cx + Math.cos(a) * R * (i % 5 ? 0.84 : 0.9), cy + Math.sin(a) * R * (i % 5 ? 0.84 : 0.9)); c.stroke();
    }
    c.fillStyle = "#F6EAD0"; c.textAlign = "center"; c.font = "800 " + R * 0.5 + "px 'Baloo 2', sans-serif"; c.fillText(Math.round(val * 100), cx, cy + R * 0.18);
  },
  bars(c, w, h, t, ph) {
    c.clearRect(0, 0, w, h);
    const n = 30, bw = (w * 0.9) / n, gx = w * 0.05;
    for (let i = 0; i < n; i++) {
      let v = 0.5 + 0.5 * Math.sin(ph * 1.6 + i * 0.5) * Math.sin(ph * 0.7 + i * 0.21 + 1.3);
      v = 0.12 + 0.8 * v * (0.6 + 0.4 * Math.sin(i * 0.3));
      const bh = h * 0.6 * v, x = gx + i * bw, y = h * 0.92 - bh;
      const g = c.createLinearGradient(0, y, 0, h); g.addColorStop(0, v > 0.75 ? "#F6EAD0" : "#EDB9AE"); g.addColorStop(1, "rgba(201,138,142,.3)");
      c.fillStyle = g; rr(c, x + bw * 0.15, y, bw * 0.7, bh, bw * 0.3); c.fill();
    }
  },
};
