// Kit comum das faixas 830×150. Tudo em função de t; períodos dividem D (4 s) para o loop fechar.
(function () {
  const P = window.Polar;
  const { D, TAU, INK, el, set, rng, E, keys, spring, blink, clamp, wrap, glowFilter, bear } = P;
  const W = 830, H = 150;
  const SCENES = {};
  let GID = 0;

  function defs(svg) { return svg.querySelector("defs") || el("defs", {}, svg); }
  function grad(svg, id, stops, vertical = true) {
    const g = el("linearGradient", vertical ? { id, x1: 0, y1: 0, x2: 0, y2: 1 } : { id, x1: 0, y1: 0, x2: 1, y2: 0 }, defs(svg));
    stops.forEach((c, i) => el("stop", { offset: stops.length > 1 ? i / (stops.length - 1) : 0, "stop-color": c }, g));
    return `url(#${id})`;
  }
  function bg(svg, top, bottom) {
    el("rect", { width: W, height: H, fill: grad(svg, "bgg", [top, bottom]) }, svg);
    const d = defs(svg);
    glowFilter(d, "glow", 5);
    glowFilter(d, "soft", 2.2);
    glowFilter(d, "big", 10);
  }
  const per = (r, opts = [1, 2]) => D / opts[Math.floor(r() * opts.length)];
  const sin01 = (x) => 0.5 + 0.5 * Math.sin(TAU * x);

  function stars(svg, n, seed, maxY = 110, color = "#fff") {
    const r = rng(seed), list = [];
    for (let i = 0; i < n; i++) list.push({ c: el("circle", { cx: r() * W, cy: r() * maxY, r: 0.6 + r() * 1.1, fill: color }, svg), ph: r(), p: per(r, [1, 2, 4]) });
    return (t) => list.forEach((s) => set(s.c, { opacity: (0.2 + 0.8 * sin01(t / s.p + s.ph)).toFixed(2) }));
  }

  function heartPath(s) { return `M 0 ${0.3 * s} C ${-0.9 * s} ${-0.25 * s} ${-0.45 * s} ${-0.95 * s} 0 ${-0.45 * s} C ${0.45 * s} ${-0.95 * s} ${0.9 * s} ${-0.25 * s} 0 ${0.3 * s} Z`; }
  function star5(cx, cy, r, ri) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? ri : r;
      d += (i ? " L " : "M ") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return d + " Z";
  }
  function sparkle(r) { return `M 0 ${-r} Q 0 0 ${r} 0 Q 0 0 0 ${r} Q 0 0 ${-r} 0 Q 0 0 0 ${-r} Z`; }

  // partículas caindo (ou subindo com rise:true)
  function fall(parent, o) {
    const r = rng(o.seed || 1), list = [];
    const cols = o.colors || ["#fff"], [a, b] = o.size || [1.2, 2.6];
    for (let i = 0; i < o.n; i++) {
      const g = el("g", {}, parent), sz = a + r() * (b - a), col = cols[i % cols.length];
      const k = o.kind || "dot";
      if (k === "dot") el("circle", { r: sz, fill: col, opacity: 0.55 + r() * 0.45 }, g);
      else if (k === "conf") el("rect", { x: -sz, y: -sz / 2, width: sz * 2, height: sz, rx: 0.6, fill: col }, g);
      else if (k === "heart") el("path", { d: heartPath(sz * 2), fill: col, opacity: 0.8 }, g);
      else if (k === "petal" || k === "leaf") el("path", { d: `M 0 ${-sz * 1.6} Q ${sz} 0 0 ${sz * 1.6} Q ${-sz} 0 0 ${-sz * 1.6} Z`, fill: col, opacity: 0.9 }, g);
      else if (k === "bubble") el("circle", { r: sz, fill: "none", stroke: col, "stroke-width": 1, opacity: 0.7 }, g);
      else if (k === "ember") el("circle", { r: sz, fill: col, filter: "url(#soft)" }, g);
      else if (k === "star") el("path", { d: star5(0, 0, sz * 1.6, sz * 0.7), fill: col }, g);
      else if (k === "text") { const tx = el("text", { "text-anchor": "middle", "font-family": o.font || "Space Mono, monospace", "font-size": sz * 4, fill: col, "font-weight": 700, opacity: 0.6 + r() * 0.4 }, g); tx.textContent = o.chars[Math.floor(r() * o.chars.length)]; }
      list.push({ g, x: (o.x0 ?? 0) + r() * (o.w ?? W), ph: r(), p: per(r, o.per || [1, 2]), sw: (o.sway ?? 8) * (0.4 + r() * 0.6), sp: r(), spin: (r() < 0.5 ? -1 : 1) * (1 + Math.floor(r() * 2)) });
    }
    const top = o.top ?? -10, len = (o.bottom ?? H + 10) - top;
    return (t) => list.forEach((p) => {
      let u = (t / p.p + p.ph) % 1;
      if (o.rise) u = 1 - u;
      const x = p.x + p.sw * Math.sin(TAU * (t / (D / 2) + p.sp));
      const rot = o.spin === false ? 0 : 360 * (t / D) * p.spin + p.sp * 360;
      const sq = o.kind === "conf" ? Math.cos(TAU * (t / (D / 2)) * p.spin + p.sp * 6) : 1;
      const fade = o.fade ? Math.min(1, Math.sin(Math.PI * u) * 2) : 1;
      set(p.g, { transform: `translate(${x.toFixed(1)},${(top + u * len).toFixed(1)}) rotate(${rot.toFixed(1)}) scale(1,${sq.toFixed(2)})`, opacity: fade.toFixed(2) });
    });
  }

  // título com brilho que passa uma vez por volta e faíscas
  function title(svg, o) {
    const g = el("g", {}, svg);
    const x = o.x ?? 415, y = o.y ?? 80, size = o.size ?? 44;
    const base = { x, y, "text-anchor": "middle", "font-family": o.font || "Nunito, sans-serif", "font-weight": o.weight || 900, "font-size": size, "letter-spacing": o.ls ?? "-0.5" };
    if (o.italic) base["font-style"] = "italic";
    if (o.glow !== false) el("text", { ...base, fill: o.glow || o.fill, opacity: o.glowOp ?? 0.4, filter: "url(#glow)" }, g).textContent = o.text;
    if (o.shadow) el("text", { ...base, x: x + (o.shadow[0] || 0), y: y + (o.shadow[1] || 3), fill: o.shadow[2] || "#000", opacity: o.shadow[3] ?? 0.5 }, g).textContent = o.text;
    const main = el("text", { ...base, fill: o.fill, stroke: o.stroke || "none", "stroke-width": o.strokeW || 1, "paint-order": "stroke" }, g);
    main.textContent = o.text;
    let shine = null, gid = "sh" + (++GID);
    if (o.shine !== false) {
      const lg = el("linearGradient", { id: gid, gradientUnits: "userSpaceOnUse", x1: 0, y1: 0, x2: 120, y2: 0 }, defs(svg));
      const sc = o.shine || "#ffffff";
      el("stop", { offset: "0", "stop-color": sc, "stop-opacity": 0 }, lg);
      el("stop", { offset: ".5", "stop-color": sc, "stop-opacity": 0.95 }, lg);
      el("stop", { offset: "1", "stop-color": sc, "stop-opacity": 0 }, lg);
      shine = { lg, t: el("text", { ...base, fill: `url(#${gid})` }, g) };
      shine.t.textContent = o.text;
    }
    let sub = null;
    if (o.sub) {
      sub = el("text", { x, y: o.subY ?? y + 26, "text-anchor": "middle", "font-family": o.subFont || "Nunito, sans-serif", "font-weight": o.subWeight || 700, "font-size": o.subSize || 15.5, fill: o.subFill || "#fff", "letter-spacing": o.subLs ?? 0 }, g);
      sub.textContent = o.sub;
    }
    const half = o.halfW ?? 230;
    const sparks = (o.sparks || []).map(([sx, sy, t0, col]) => ({ p: el("path", { d: sparkle(7), fill: col || "#fff4c2" }, g), sx, sy, t0 }));
    const t0 = o.shineAt ?? 0.6;
    return {
      g, main, sub,
      render(t) {
        if (shine) {
          const sx = x - half + 2 * half * E.inOut(clamp((t - t0) / 1.1)) - 60;
          set(shine.lg, { x1: sx.toFixed(1), x2: (sx + 120).toFixed(1) });
          set(shine.t, { opacity: t > t0 - 0.05 && t < t0 + 1.15 ? 1 : 0 });
        }
        for (const s of sparks) {
          const u = wrap(t - s.t0) / 0.55, k = u < 1 ? Math.sin(Math.PI * u) : 0;
          set(s.p, { transform: `translate(${s.sx},${s.sy}) rotate(${(u * 90).toFixed(1)}) scale(${k.toFixed(3)})` });
        }
      },
    };
  }

  // fogos: [{t0,x,y,col,R,n}]
  function fireworks(svg, list) {
    for (const b of list) {
      b.g = el("g", {}, svg);
      b.trail = el("line", { stroke: b.col, "stroke-width": 2, "stroke-linecap": "round" }, b.g);
      b.flash = el("circle", { cx: b.x, cy: b.y, r: 14, fill: b.col, filter: "url(#glow)" }, b.g);
      b.parts = [];
      const n = b.n || 14;
      for (let i = 0; i < n; i++) b.parts.push({ a: (TAU * i) / n + 0.2, line: el("line", { stroke: i % 2 ? b.col : "#fff", "stroke-width": 2.6, "stroke-linecap": "round" }, b.g) });
    }
    return (t) => {
      for (const b of list) {
        const u = wrap(t - b.t0), rise = clamp(u / 0.4), vis = u < 0.4;
        const ry = (b.from ?? 160) + (b.y - (b.from ?? 160)) * E.out3(rise);
        set(b.trail, { x1: b.x, y1: (ry + 18 * (1 - rise) + 4).toFixed(1), x2: b.x, y2: ry.toFixed(1), opacity: vis ? 0.85 : 0 });
        const p = clamp((u - 0.4) / 1.2), on = u >= 0.4 && u < 1.6;
        set(b.flash, { opacity: on ? Math.max(0, 0.9 - p * 4).toFixed(2) : 0, r: 8 + 22 * p });
        const rr = (b.R || 40) * E.out3(p), drop = 12 * p * p;
        for (const q of b.parts) {
          const r0 = Math.max(0, rr - 16 * (1 - p) - 4);
          set(q.line, { x1: (b.x + r0 * Math.cos(q.a)).toFixed(1), y1: (b.y + r0 * Math.sin(q.a) + drop * 0.7).toFixed(1), x2: (b.x + rr * Math.cos(q.a)).toFixed(1), y2: (b.y + rr * Math.sin(q.a) + drop).toFixed(1), opacity: on ? (1 - p * p).toFixed(2) : 0 });
        }
      }
    };
  }

  // bandeirinhas num cordão com arcos entre os ganchos
  function bunting(svg, o) {
    const hooks = o.hooks || [-10, 280, 560, 840], sag = o.sag ?? 18, y0 = o.y ?? 2;
    const cy = (x) => {
      for (let k = 0; k < hooks.length - 1; k++) if (x <= hooks[k + 1]) { const u = (x - hooks[k]) / (hooks[k + 1] - hooks[k]); return y0 + sag * 4 * u * (1 - u); }
      return y0;
    };
    let d = `M ${hooks[0]} ${y0}`;
    for (let x = hooks[0]; x <= hooks[hooks.length - 1]; x += 6) d += ` L ${x} ${cy(x).toFixed(1)}`;
    el("path", { d, fill: "none", stroke: o.cord || "#f3e3c3", "stroke-width": 1.6 }, svg);
    const flags = [], step = o.step || 24, cols = o.colors;
    for (let i = 0, x = 8; x < W; x += step, i++) {
      const g = el("g", {}, svg), w = o.w || 16, h = o.h || 20;
      el("path", { d: o.shape === "round" ? `M ${-w / 2} 0 L ${w / 2} 0 L ${w / 2} ${h * 0.6} Q 0 ${h * 1.1} ${-w / 2} ${h * 0.6} Z` : `M ${-w / 2} 0 L ${w / 2} 0 L 0 ${h} Z`, fill: cols[i % cols.length], stroke: "rgba(0,0,0,.25)", "stroke-width": 0.8 }, g);
      flags.push({ g, x, y: cy(x), i });
    }
    return (t) => flags.forEach((f) => set(f.g, { transform: `translate(${f.x},${f.y.toFixed(1)}) rotate(${(7 * Math.sin(TAU * (t / 2 + f.i * 0.13))).toFixed(1)})` }));
  }

  // O Polar genérico: g recebe o urso já em escala; hat/prop são (B) => render(t, pose)
  function polar(svg, o) {
    const g = el("g", { transform: `translate(${o.x ?? 12},${o.y ?? -10}) scale(${o.s ?? 0.34})` }, svg);
    const B = bear(g);
    const hatR = o.hat ? o.hat(B) : null;
    const propR = o.prop ? o.prop(B) : null;
    return (t) => {
      const act = o.act ? o.act(t) : {};
      const bob = 4 * Math.sin(TAU * t / 2);
      const pose = {
        y: bob + (act.y || 0),
        sy: 1 + 0.012 * Math.cos(TAU * t / 2) + (act.sy || 0),
        sx: 1 + (act.sx || 0),
        tilt: 5 * Math.sin(TAU * t / 4) + (act.tilt || 0),
        blinkL: blink(t, o.blinkAt ?? 0.9), blinkR: act.happyR ? 0 : blink(t, o.blinkAt ?? 0.9),
        happyL: act.happyL || 0, happyR: act.happyR || 0,
        cheek: act.cheek || 0,
        paws: act.paws || [[-60, 150, -8], [60, 151, 8]],
      };
      B.pose(pose);
      if (hatR) hatR(t, pose);
      if (propR) propR(t, pose);
    };
  }

  // onda horizontal contínua (mar, colinas): k ondas na largura, desloca uma onda por volta
  function waves(svg, o) {
    const p = el("path", { fill: o.fill, opacity: o.op ?? 1 }, svg);
    const lam = W / (o.k || 4);
    return (t) => {
      const off = ((t / D) * (o.dir || 1) * lam * (o.speed || 1)) % lam;
      let d = `M -10 ${H + 5}`;
      for (let x = -10; x <= W + 10; x += 8) d += ` L ${x} ${(o.y + o.a * Math.sin(TAU * (x - off) / lam)).toFixed(1)}`;
      set(p, { d: d + ` L ${W + 10} ${H + 5} Z` });
    };
  }

  window.PolarBanner = {
    W, H,
    add(key, fn) { SCENES[key] = fn; },
    scene(key, svg) { return SCENES[key](svg); },
    keys() { return Object.keys(SCENES); },
    kit: { ...P, W, H, defs, grad, bg, per, sin01, stars, heartPath, star5, sparkle, fall, title, fireworks, bunting, polar, waves },
  };
})();
