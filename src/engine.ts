// @ts-nocheck
import { I18N, META } from "./i18n";
import { ART, PAL } from "./art";
import { createScene } from "./scene";

/* ===================== helpers ===================== */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (t) => t * t * (3 - 2 * t);
const hex = (h) => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgb = (c) => "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")";
const rtl = () => document.documentElement.dir === "rtl";

/* ===================== themes: cream · navy · rose-gold ===================== */
const mk = (o) => { const r = {}; for (const k in o) r[k] = hex(o[k]); return r; };
const T = [
  mk({ bg: "#E9D4AB", fg: "#101C45", ac: "#8A3E4C", pa: "#1B2F6B", pb: "#3F5CB8", pc: "#E8B4A6", ra: "#E3A29B", rb: "#8A3E4C", rim: "#F0B5A5" }),
  mk({ bg: "#101C45", fg: "#F6EAD0", ac: "#EDB1A4", pa: "#2C438F", pb: "#5873D2", pc: "#E8B4A6", ra: "#F6EAD0", rb: "#C98A8E", rim: "#F6C9BA" }),
  mk({ bg: "#7E3A48", fg: "#F8EBD0", ac: "#FFD9B8", pa: "#101C45", pb: "#2B46A0", pc: "#E8B4A6", ra: "#F6EAD0", rb: "#E8B4A6", rim: "#F6EAD0" }),
  mk({ bg: "#E9D4AB", fg: "#101C45", ac: "#8A3E4C", pa: "#C98A8E", pb: "#EDB9AE", pc: "#8A3E4C", ra: "#3F5CB8", rb: "#101C45", rim: "#F6D5C8" }),
  mk({ bg: "#0A1432", fg: "#F6EAD0", ac: "#EDB1A4", pa: "#C98A8E", pb: "#EDC3B6", pc: "#8A3E4C", ra: "#F6EAD0", rb: "#E3A99C", rim: "#F6C9BA" }),
  mk({ bg: "#16275E", fg: "#F6EAD0", ac: "#EDB1A4", pa: "#E3A99C", pb: "#F6EAD0", pc: "#B76E79", ra: "#F6EAD0", rb: "#C98A8E", rim: "#FFE2D4" }),
];
const KEYS = Object.keys(T[0]);
const POSE = [
  { x: 0.5, y: 0.36, z: -0.2, s: 0.85 },
  { x: 0.64, y: 0.1, z: -2.2, s: 0.62 },
  { x: 0, y: 0, z: -6.5, s: 1.05 },
  { x: 0, y: 0, z: -7.5, s: 0.85 },
  { x: 0.55, y: 0.12, z: -6.5, s: 0.95 },
  { x: 0, y: 0.38, z: -1.6, s: 0.78 },
];

export function initSite() {
  const cleanups = [];
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); cleanups.push(() => t.removeEventListener(ev, fn, o)); };
  let dead = false, raf = 0;

  const secEls = $$("main > section");
  let lang = "en";
  let words = [], mqW = 1;

  /* ===================== language ===================== */
  function buildWords(txt) {
    const p = $("#mfText"); p.innerHTML = "";
    txt.split(/\s+/).forEach((w) => { const s = document.createElement("span"); s.className = "w"; s.textContent = w; p.appendChild(s); });
    words = $$(".w", p);
  }
  function buildMarquee(str) {
    const items = str.split("|"), mq = $("#mq");
    let g = "";
    items.forEach((it) => { g += "<span>" + it + '</span><span class="st">✦</span>'; });
    const one = '<div class="mq-g">' + g + "</div>"; mq.innerHTML = one;
    const w = mq.firstChild.offsetWidth || 600; const n = Math.ceil((innerWidth * 1.2) / w) + 2;
    mq.innerHTML = new Array(n + 1).join(one); mqW = mq.firstChild.offsetWidth || w;
  }
  function setLang(l) {
    lang = l; try { localStorage.setItem("pf_lang", l); } catch (e) {}
    const d = I18N[l], m = META[l], h = document.documentElement;
    h.lang = m.lang; h.dir = m.dir;
    $$("[data-i18n]").forEach((el) => { const v = d[el.getAttribute("data-i18n")]; if (v != null) el.textContent = v; });
    document.title = d.title;
    buildWords(d.about_text); buildMarquee(d.marquee);
    $$(".langs button").forEach((b) => b.classList.toggle("on", b.getAttribute("data-lang") === l));
    requestAnimationFrame(() => measure());
  }
  $$(".langs button").forEach((b) => on(b, "click", () => setLang(b.getAttribute("data-lang"))));

  /* ===================== canvases ===================== */
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  const arts = [];
  $$("canvas[data-art]").forEach((cv) => {
    arts.push({ cv, fn: ART[cv.getAttribute("data-art")], P: PAL[cv.getAttribute("data-pal")] || PAL.c1, ctx: cv.getContext("2d"), w: 0, h: 0, vis: false });
  });
  function sizeArts() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    arts.forEach((a) => {
      const w = a.cv.clientWidth, h = a.cv.clientHeight; if (!w || !h) return;
      a.w = w; a.h = h; a.cv.width = Math.round(w * dpr); a.cv.height = Math.round(h * dpr); a.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
  }
  let vio, rio;
  if ("IntersectionObserver" in window) {
    vio = new IntersectionObserver((es) => es.forEach((e) => { for (let i = 0; i < arts.length; i++) if (arts[i].cv === e.target) arts[i].vis = e.isIntersecting; }), { rootMargin: "120px" });
    arts.forEach((a) => vio.observe(a.cv));
    rio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add("in"); }), { threshold: 0.15 });
    $$(".rv").forEach((el) => rio.observe(el));
  } else {
    arts.forEach((a) => (a.vis = true)); $$(".rv").forEach((el) => el.classList.add("in"));
  }

  /* ===================== three.js ===================== */
  let gl = null;
  try { gl = createScene($("#gl")); } catch (e) { gl = null; console.warn("WebGL unavailable", e); }

  /* ===================== layout cache ===================== */
  let vw = innerWidth, vh = innerHeight, secs = [], R = {}, maxShift = 0;
  const crWrap = $("#crWrap"), crTrack = $("#crTrack"), mfWrap = $("#mfWrap"), prWrap = $("#prWrap"), wkHead = $("#wkHead");
  const off = (el) => { const r = el.getBoundingClientRect(); return { top: r.top + window.pageYOffset, h: r.height }; };
  function measure() {
    vw = innerWidth; vh = $("#vhprobe").offsetHeight || innerHeight;
    const tw = crTrack.offsetWidth; maxShift = Math.max(0, tw - vw);
    crWrap.style.height = Math.max(vh * 1.3, maxShift + vh) + "px";
    secs = secEls.map(off); R.mf = off(mfWrap); R.cr = off(crWrap); R.pr = off(prWrap); R.wh = off(wkHead);
    sizeArts();
    if (gl) gl.resize(vw, innerHeight);
    const gw = $("#mq").firstChild; if (gw) mqW = gw.offsetWidth || mqW;
  }
  let rto;
  on(window, "resize", () => { clearTimeout(rto); rto = setTimeout(() => { buildMarquee(I18N[lang].marquee); measure(); }, 150); });

  /* ===================== input ===================== */
  let tmx = 0, tmy = 0, mx = 0, my = 0;
  on(window, "mousemove", (e) => { tmx = (e.clientX / innerWidth) * 2 - 1; tmy = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  $$("[data-go]").forEach((a) => on(a, "click", (e) => {
    e.preventDefault();
    const i = secEls.indexOf(document.getElementById(a.getAttribute("data-go"))); if (i < 0) return;
    window.scrollTo({ top: secs[i].top, behavior: "smooth" });
  }));
  const mag = $("#magnet");
  on(window, "mousemove", (e) => {
    const r = mag.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy, d = Math.sqrt(dx * dx + dy * dy);
    mag._t = d < 220 ? [dx * 0.25, dy * 0.35] : [0, 0];
  }, { passive: true });
  mag._t = [0, 0]; mag._c = [0, 0];

  /* Electropy screenshot (optional file: public/image-1.png) */
  const shot = $("#elShot");
  if (shot) {
    const okShot = () => $("#elScreen").classList.add("has-shot");
    if (shot.complete && shot.naturalWidth > 0) okShot();
    on(shot, "load", okShot);
  }

  /* ===================== main loop ===================== */
  let sy = window.pageYOffset, velS = 0, phase = 0, mqX = 0, last = performance.now(), lastY = sy, navHidden = false;
  const heroIn = $("#heroIn"), lines = $$(".hero-title .line"), sticker = $("#sticker"), band = $("#band"), mq = $("#mq");
  const minis = $$(".mini"), crCards = $$(".card"), prItems = $$(".pr-item"), prCount = $("#prCount"), prBar = $("#prBar");
  const wkBig = $("#wkBig"), prog = $("#progress"), nav = $("#nav");
  const elStage = $("#elStage"), elWin = $("#elWin"), elChips = $$(".el-chip");
  const decor = [];
  (() => { const w = $("#prWorld"); for (let i = 0; i < 9; i++) { const d = document.createElement("div"); d.className = "decor " + (i % 3 === 2 ? "sq" : "ring"); w.appendChild(d); decor.push({ el: d, k: i }); } })();
  const rootStyle = document.documentElement.style;
  const progOf = (r) => clamp((sy - r.top) / Math.max(1, r.h - vh), 0, 1);
  const opD = (z, D) => (z > 0 ? clamp(1 - z / (D * 0.38), 0, 1) : Math.pow(clamp(1 + z / (D * 2.1), 0, 1), 1.4));

  function frame(now) {
    if (dead) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const ty = window.pageYOffset, prev = sy;
    sy += (ty - sy) * (1 - Math.exp(-dt * 9)); if (Math.abs(ty - sy) < 0.05) sy = ty;
    const v = (sy - prev) / Math.max(dt * 60, 0.001); velS += (v - velS) * 0.12;
    phase += dt * 0.6 + velS * 0.0045;
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
    const dirS = rtl() ? -1 : 1;

    /* nav + progress */
    const dy = ty - lastY; if (Math.abs(dy) > 4) { const hide = dy > 0 && ty > 300; if (hide !== navHidden) { navHidden = hide; nav.classList.toggle("hide", hide); } } lastY = ty;
    const docH = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = "scaleX(" + (docH > 0 ? clamp(sy / docH, 0, 1) : 0) + ")";

    /* theme blend */
    let col = T[0], sIdx = 0;
    for (let i = 1; i < secs.length; i++) {
      let p = clamp((vh * 0.85 - (secs[i].top - sy)) / (vh * 0.5), 0, 1); p = sm(p); sIdx += p;
      if (p > 0) { const n = {}; for (let k = 0; k < KEYS.length; k++) n[KEYS[k]] = mixc(col[KEYS[k]], T[i][KEYS[k]], p); col = n; }
    }
    rootStyle.setProperty("--bg", rgb(col.bg)); rootStyle.setProperty("--fg", rgb(col.fg)); rootStyle.setProperty("--accent", rgb(col.ac));

    /* hero */
    const hp = clamp(sy / vh, 0, 1.3);
    if (sy < vh * 1.4) {
      heroIn.style.transform = "translate3d(0," + (sy * 0.28).toFixed(1) + "px,0)"; heroIn.style.opacity = clamp(1 - hp * 1.15, 0, 1);
      lines.forEach((l, i) => { l.style.transform = "translate3d(" + ((i % 2 ? 1 : -1) * sy * 0.18 * dirS).toFixed(1) + "px,0,0)"; });
      sticker.style.transform = "translate3d(0," + (-sy * 0.15).toFixed(1) + "px,0) rotate(" + (sy * 0.18 + phase * 14).toFixed(1) + "deg)";
      mqX += dt * 70 + velS * 1.6; const mqp = -(mqX % mqW); mq.style.transform = "translate3d(" + mqp.toFixed(1) + "px,0,0)";
      band.style.transform = "rotate(-1.8deg) skewX(" + clamp(-velS * 0.12, -7, 7).toFixed(2) + "deg)";
    }

    /* manifesto */
    if (sy > R.mf.top - vh && sy < R.mf.top + R.mf.h) {
      const mp = progOf(R.mf), n = words.length;
      for (let wi = 0; wi < n; wi++) { const wp = clamp((mp * 1.12 - 0.04 - (wi / n) * 0.8) / 0.14, 0, 1); words[wi].style.opacity = (0.2 + 0.8 * wp).toFixed(3); words[wi].style.transform = "translate3d(0," + ((1 - wp) * 16).toFixed(1) + "px,0)"; }
      const mpp = (sy - (R.mf.top - vh)) / (R.mf.h + vh) - 0.5;
      minis.forEach((m, i) => { const k = [-420, -260, -340][i]; m.style.transform = "translate3d(0," + (mpp * k).toFixed(1) + "px,0) rotate(" + ([-7, 6, -4][i] + mpp * (i % 2 ? -24 : 24)).toFixed(1) + "deg)"; });
    }

    /* craft (horizontal + 3D cards) */
    if (sy > R.cr.top - vh && sy < R.cr.top + R.cr.h + vh) {
      const cp = progOf(R.cr);
      const tx = (rtl() ? 1 : -1) * cp * maxShift;
      crTrack.style.transform = "translate3d(" + tx.toFixed(1) + "px,0,0)";
      const rects = crCards.map((c) => c.getBoundingClientRect());
      crCards.forEach((c, i) => {
        const r = rects[i], norm = clamp((r.left + r.width / 2 - vw / 2) / (vw / 2), -1.4, 1.4);
        c.firstElementChild.style.transform = "translateZ(" + (-Math.abs(norm) * 170).toFixed(1) + "px) rotateY(" + (-norm * 28).toFixed(2) + "deg) skewX(" + clamp(velS * -0.14, -6, 6).toFixed(2) + "deg) scale(" + (1 - Math.abs(norm) * 0.06).toFixed(3) + ")";
      });
    }

    /* process: 3D tunnel */
    if (sy > R.pr.top - vh && sy < R.pr.top + R.pr.h + vh) {
      const pp = progOf(R.pr), D = 1300, camZ = pp * 4 * D, narrow = vw < 800;
      prItems.forEach((el, i) => {
        const z = -i * D + camZ, o = opD(z, D);
        const xo = i === 0 || narrow ? 0 : (i % 2 ? -1 : 1) * vw * 0.13 * dirS, yo = i === 0 ? 0 : (i % 2 ? 1 : -1) * vh * 0.05;
        if (o < 0.01) { el.style.visibility = "hidden"; return; }
        el.style.visibility = "visible"; el.style.opacity = o.toFixed(3);
        el.style.transform = "translate(-50%,-50%) translate3d(" + xo.toFixed(1) + "px," + yo.toFixed(1) + "px," + z.toFixed(1) + "px) rotateZ(" + ((i % 2 ? 1 : -1) * (i ? 2.5 : 0)).toFixed(1) + "deg)";
      });
      const L = 9 * D * 0.62;
      decor.forEach((d) => {
        const z = ((d.k * D * 0.62 + camZ * 1.15) % L) - L + D * 0.35, o = opD(z, D) * 0.5;
        if (o < 0.01) { d.el.style.visibility = "hidden"; return; }
        d.el.style.visibility = "visible"; d.el.style.opacity = o.toFixed(3);
        const of = d.el.classList.contains("sq") ? (d.k % 2 ? 1 : -1) * vw * 0.05 : 0;
        d.el.style.transform = "translate(-50%,-50%) translate3d(" + of + "px,0," + z.toFixed(1) + "px) rotateZ(" + (z * 0.02 + d.k * 12).toFixed(1) + "deg)";
      });
      const idx = Math.round(pp * 4); prCount.textContent = ("0" + idx).slice(-2) + " / 04"; prBar.style.transform = "scaleX(" + pp.toFixed(3) + ")";
    }

    /* work heading */
    if (sy > R.wh.top - vh && sy < R.wh.top + R.wh.h + vh) {
      const q = clamp((sy - (R.wh.top - vh)) / (R.wh.h + vh), 0, 1);
      wkBig.style.transform = "translate3d(" + ((0.5 - q) * vw * 0.4 * dirS).toFixed(1) + "px,0," + "0)";
    }

    /* Electropy showcase — free scrolling, tilts flat as it reaches the centre, follows the mouse */
    {
      const r = elStage.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) {
        const c = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
        const rx = clamp(c, -0.35, 1) * 38 - my * 7 + 3;
        const ry = -c * 12 * dirS + mx * 11;
        const sc = 0.9 + 0.1 * (1 - Math.min(1, Math.abs(c)));
        elWin.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) scale(" + sc.toFixed(3) + ")";
        elChips.forEach((ch) => {
          const k = parseFloat(ch.getAttribute("data-k")) || 10;
          ch.style.transform = "translate3d(" + (mx * k * 1.6 - c * 12).toFixed(1) + "px," + (my * k - c * k * 3).toFixed(1) + "px,0)";
        });
      }
    }

    /* magnet button */
    mag._c[0] += (mag._t[0] - mag._c[0]) * 0.15; mag._c[1] += (mag._t[1] - mag._c[1]) * 0.15;
    if (Math.abs(mag._c[0]) > 0.05 || Math.abs(mag._c[1]) > 0.05 || mag._t[0] !== 0) mag.style.transform = "translate3d(" + mag._c[0].toFixed(1) + "px," + mag._c[1].toFixed(1) + "px,0)";

    /* canvases */
    for (let ai = 0; ai < arts.length; ai++) { const A = arts[ai]; if (A.vis && A.w) A.fn(A.ctx, A.w, A.h, now / 1000, phase + ai * 0.9, A.P); }

    /* 3D Saturn */
    if (gl) {
      const ii = clamp(Math.floor(sIdx), 0, POSE.length - 1), ff = sm(clamp(sIdx - ii, 0, 1)), pa = POSE[ii], pb = POSE[Math.min(ii + 1, POSE.length - 1)];
      const asp = vw / innerHeight, halfH = Math.tan((20 * Math.PI) / 180) * 8, halfW = halfH * asp, nar = asp < 0.9;
      const px = lerp(pa.x, pb.x, ff) * halfW * dirS * (nar ? 0.25 : 1);
      const py = lerp(pa.y, pb.y, ff) * halfH + (nar ? 0.3 * halfH * (1 - clamp(sIdx - 1, 0, 1)) : 0);
      const pz = lerp(pa.z, pb.z, ff), ps = lerp(pa.s, pb.s, ff) * (nar ? 0.72 : 1);
      gl.render({ x: px + mx * 0.28, y: py - my * 0.2 + Math.sin(phase * 0.9) * 0.08, z: pz, s: ps, mx, my, phase, sy, pal: col });
    }
    raf = requestAnimationFrame(frame);
  }

  /* ===================== boot ===================== */
  let saved = null; try { saved = localStorage.getItem("pf_lang"); } catch (e) {}
  if (!saved || !I18N[saved]) saved = "en";
  setLang(saved);
  measure();
  raf = requestAnimationFrame(frame);
  const ld = $("#loader"), bar = $(".ld-bar i"), num = $(".ld-num"), t0 = performance.now();
  let loaded = document.readyState === "complete", fin = false;
  on(window, "load", () => { loaded = true; setTimeout(measure, 100); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) { buildMarquee(I18N[lang].marquee); measure(); } });
  let cur = 0;
  (function tick() {
    if (dead) return;
    const el = performance.now() - t0, target = loaded ? 100 : Math.min(88, el / 30);
    cur += (target - cur) * 0.14;
    bar.style.width = cur + "%"; num.textContent = Math.round(cur) + "%";
    if ((cur > 98 && el > 900) || el > 3500) {
      if (!fin) { fin = true; bar.style.width = "100%"; num.textContent = "100%"; setTimeout(() => { ld.classList.add("done"); document.body.classList.add("ready"); measure(); }, 180); }
      return;
    }
    requestAnimationFrame(tick);
  })();

  return () => {
    dead = true; cancelAnimationFrame(raf); cleanups.forEach((f) => f());
    vio && vio.disconnect(); rio && rio.disconnect(); gl && gl.dispose();
  };
}
