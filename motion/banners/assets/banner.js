// Faixas 830×150 do perfil, com o O Polar. Tudo é função de t (loop de D s).
(function () {
  const { D, TAU, el, set, rng, E, keys, clamp, wrap, glowFilter, natalBear } = window.Polar;
  const W = 830, H = 150;

  function star5(cx, cy, r, ri) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? ri : r;
      d += (i ? " L " : "M ") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return d + " Z";
  }
  function sparkle(r) { return `M 0 ${-r} Q 0 0 ${r} 0 Q 0 0 0 ${r} Q 0 0 ${-r} 0 Q 0 0 0 ${-r} Z`; }
  function pine(parent, x, base, h, col, snow) {
    const g = el("g", {}, parent);
    const tiers = 3, w = h * 0.62;
    for (let i = 0; i < tiers; i++) {
      const top = base - h + (i * h) / 3.4, bot = base - h + ((i + 1.6) * h) / 3.4;
      const hw = (w / 2) * (0.55 + i * 0.25);
      el("path", { d: `M ${x} ${top} L ${x + hw} ${bot} Q ${x} ${bot + 5} ${x - hw} ${bot} Z`, fill: col, stroke: "#06231b", "stroke-width": 1.5, "stroke-linejoin": "round" }, g);
      if (snow) el("path", { d: `M ${x} ${top} L ${x + hw * 0.42} ${top + (bot - top) * 0.42} Q ${x} ${top + (bot - top) * 0.52} ${x - hw * 0.42} ${top + (bot - top) * 0.42} Z`, fill: "#eef5ff" }, g);
    }
    el("rect", { x: x - 4, y: base - 2, width: 8, height: 10, fill: "#4a2f1d" }, g);
    return g;
  }

  function natal(svg) {
    const defs = el("defs", {}, svg);
    const bg = el("linearGradient", { id: "bg", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: "0", "stop-color": "#081a30" }, bg);
    el("stop", { offset: "1", "stop-color": "#17406a" }, bg);
    glowFilter(defs, "glow", 5);
    glowFilter(defs, "soft", 2.2);
    const shine = el("linearGradient", { id: "shine", gradientUnits: "userSpaceOnUse", x1: 0, y1: 0, x2: 120, y2: 0 }, defs);
    el("stop", { offset: "0", "stop-color": "#ffd23f", "stop-opacity": 0 }, shine);
    el("stop", { offset: ".5", "stop-color": "#ffe27a", "stop-opacity": 1 }, shine);
    el("stop", { offset: "1", "stop-color": "#ffd23f", "stop-opacity": 0 }, shine);
    el("rect", { width: W, height: H, fill: "url(#bg)" }, svg);

    const r = rng(23);
    const stars = [];
    for (let i = 0; i < 42; i++) {
      const c = el("circle", { cx: r() * W, cy: r() * 100, r: 0.7 + r() * 1.1, fill: "#fff" }, svg);
      stars.push({ c, ph: r(), per: D / (1 + Math.floor(r() * 3)) });
    }
    // lua
    el("circle", { cx: 676, cy: 40, r: 34, fill: "#fff3c4", opacity: 0.25, filter: "url(#glow)" }, svg);
    el("circle", { cx: 676, cy: 40, r: 17, fill: "#fff6d8" }, svg);
    el("circle", { cx: 683, cy: 36, r: 15, fill: "#0f2a4a", opacity: 0.0 }, svg);
    el("circle", { cx: 670, cy: 44, r: 3, fill: "#efe2b4" }, svg);
    el("circle", { cx: 681, cy: 34, r: 2, fill: "#efe2b4" }, svg);
    // estrela cadente
    const shoot = el("line", { stroke: "#fff", "stroke-width": 2, "stroke-linecap": "round" }, svg);

    // morros e chão de neve
    el("path", { d: `M 0 128 C 120 108 230 124 330 116 C 450 106 560 126 680 112 C 740 106 790 112 830 108 L 830 150 L 0 150 Z`, fill: "#1f4f80", opacity: 0.85 }, svg);
    const far = el("g", { opacity: 0.75 }, svg);
    pine(far, 196, 126, 34, "#123f34", true);
    pine(far, 218, 128, 24, "#123f34", true);
    pine(far, 655, 118, 30, "#123f34", true);
    el("path", { d: `M 0 140 C 160 132 300 142 450 136 C 600 130 720 140 830 134 L 830 150 L 0 150 Z`, fill: "#e3eefb" }, svg);
    el("path", { d: `M 0 140 C 160 132 300 142 450 136 C 600 130 720 140 830 134`, fill: "none", stroke: "#b9cee6", "stroke-width": 2 }, svg);

    // pinheiro enfeitado
    pine(svg, 812, 140, 70, "#1b5e45", true);
    pine(svg, 728, 141, 58, "#17523c", true);
    const tree = pine(svg, 772, 142, 104, "#1f6b4f", true);
    const ORN = ["#ff4d5e", "#ffd23f", "#4fc3ff", "#ff8a3d", "#c77dff"];
    const orns = [];
    [[760, 82], [784, 88], [770, 104], [752, 116], [792, 112], [776, 126], [758, 132], [790, 134]].forEach(([x, y], i) => {
      const halo = el("circle", { cx: x, cy: y, r: 6, fill: ORN[i % 5], filter: "url(#soft)" }, tree);
      const c = el("circle", { cx: x, cy: y, r: 3.6, fill: ORN[i % 5], stroke: "#06231b", "stroke-width": 1 }, tree);
      orns.push({ halo, c, i });
    });
    const topStarGlow = el("path", { d: star5(772, 36, 13, 6), fill: "#ffd23f", filter: "url(#glow)" }, svg);
    const topStar = el("path", { d: star5(772, 36, 9, 4), fill: "#ffd23f", stroke: "#8a5a00", "stroke-width": 1.2, "stroke-linejoin": "round" }, svg);

    // flocos de trás
    const flakes = [];
    function addFlakes(n, parent, big) {
      for (let i = 0; i < n; i++) {
        const c = el("circle", { r: big ? 2.6 + r() * 1.4 : 1 + r() * 1.3, fill: "#fff", opacity: big ? 0.95 : 0.5 + r() * 0.4 }, parent);
        flakes.push({ c, x: r() * W, ph: r(), per: big ? D / 2 : D / (1 + Math.floor(r() * 2)), sw: 4 + r() * 8, sp: r() });
      }
    }
    addFlakes(70, svg, false);

    // cordão de luzes em três arcos
    const hooks = [-10, 270, 560, 840];
    const cordY = (x) => {
      for (let k = 0; k < hooks.length - 1; k++) if (x <= hooks[k + 1]) {
        const u = (x - hooks[k]) / (hooks[k + 1] - hooks[k]);
        return 4 + 22 * 4 * u * (1 - u);
      }
      return 4;
    };
    let d = `M ${hooks[0]} 4`;
    for (let x = hooks[0]; x <= 840; x += 6) d += ` L ${x} ${cordY(x).toFixed(1)}`;
    el("path", { d, fill: "none", stroke: "#0d3b22", "stroke-width": 2.4 }, svg);
    const BC = ["#ff4d5e", "#ffd23f", "#3ddc84", "#4fc3ff"];
    const bulbs = [];
    for (let i = 0, x = 14; x < 830; x += 31, i++) {
      if (Math.min(...hooks.map((h) => Math.abs(h - x))) < 10) continue;
      const y = cordY(x) + 6, col = BC[i % 4];
      const halo = el("circle", { cx: x, cy: y, r: 7, fill: col, filter: "url(#soft)" }, svg);
      el("rect", { x: x - 2.2, y: y - 7, width: 4.4, height: 4, rx: 1, fill: "#2c3e50" }, svg);
      const b = el("ellipse", { cx: x, cy: y, rx: 3.4, ry: 4.8, fill: col, stroke: "#1b2a3d", "stroke-width": 1.2 }, svg);
      bulbs.push({ halo, b, i });
    }

    // título
    const title = el("g", {}, svg);
    const T = { x: 432, y: 80, size: 46 };
    const tAttr = { x: T.x, y: T.y, "text-anchor": "middle", "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": T.size, "letter-spacing": "-0.5" };
    el("text", { ...tAttr, fill: "#ffd23f", opacity: 0.35, filter: "url(#glow)" }, title).textContent = "Merry Christmas";
    el("text", { ...tAttr, fill: "#ffffff", stroke: "#0b1d33", "stroke-width": 1 }, title).textContent = "Merry Christmas";
    const shineText = el("text", { ...tAttr, fill: "url(#shine)" }, title);
    shineText.textContent = "Merry Christmas";
    el("text", { x: T.x, y: 106, "text-anchor": "middle", "font-family": "Nunito, sans-serif", "font-weight": 700, "font-size": 15.5, fill: "#cfe3ff" }, title).textContent = "May your code compile and your bugs be few";
    const sparks = [[262, 44, 0.3], [604, 50, 1.3], [348, 92, 2.2], [522, 38, 3.1]].map(([x, y, t0]) => ({ g: el("path", { d: sparkle(7), fill: "#fff4c2" }, title), x, y, t0 }));

    // urso
    const bearG = el("g", { transform: "translate(12,-10) scale(0.34)" }, svg);
    const bearR = natalBear(bearG);

    const front = el("g", {}, svg);
    addFlakes(10, front, true);

    return function render(t) {
      for (const s of stars) set(s.c, { opacity: (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(TAU * (t / s.per + s.ph)))).toFixed(2) });
      for (const f of flakes) {
        const u = (t / f.per + f.ph) % 1;
        set(f.c, { cx: (f.x + f.sw * Math.sin(TAU * (t / (D / 2) + f.sp))).toFixed(1), cy: (-8 + u * 168).toFixed(1) });
      }
      for (const b of bulbs) {
        const on = 0.5 + 0.5 * Math.sin(TAU * (t / 1 + b.i * 0.37));
        set(b.halo, { opacity: (0.15 + 0.8 * on).toFixed(2) });
        set(b.b, { opacity: (0.55 + 0.45 * on).toFixed(2) });
      }
      for (const o of orns) {
        const on = 0.5 + 0.5 * Math.sin(TAU * (t / 2 + o.i * 0.29));
        set(o.halo, { opacity: (0.2 + 0.8 * on).toFixed(2) });
      }
      const pulse = 0.5 + 0.5 * Math.sin(TAU * t / 1);
      set(topStarGlow, { opacity: (0.45 + 0.5 * pulse).toFixed(2) });
      set(topStar, { transform: `rotate(${(4 * Math.sin(TAU * t / 2)).toFixed(2)},772,36)` });
      // brilho atravessa o título uma vez por volta
      const sx = 200 + 520 * E.inOut(clamp((t - 0.6) / 1.1)) - 60;
      set(shine, { x1: sx.toFixed(1), x2: (sx + 120).toFixed(1) });
      set(shineText, { opacity: t > 0.55 && t < 1.75 ? 1 : 0 });
      for (const s of sparks) {
        const u = wrap(t - s.t0) / 0.55;
        const k = u < 1 ? Math.sin(Math.PI * u) : 0;
        set(s.g, { transform: `translate(${s.x},${s.y}) rotate(${(u * 90).toFixed(1)}) scale(${k.toFixed(3)})` });
      }
      // estrela cadente 2.3–2.8 s
      const u = clamp((t - 2.3) / 0.5);
      const on = t > 2.3 && t < 2.8;
      const hx = 600 - 110 * E.out3(u), hy = 18 + 30 * E.out3(u);
      set(shoot, { x1: (hx + 46 * (1 - u * 0.7)).toFixed(1), y1: (hy - 12.5 * (1 - u * 0.7)).toFixed(1), x2: hx.toFixed(1), y2: hy.toFixed(1), opacity: on ? (1 - u).toFixed(2) : 0 });
      bearR(t);
    };
  }

  window.PolarBanner.add("natal", natal);
})();
