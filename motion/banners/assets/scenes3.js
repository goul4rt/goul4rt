// Lote 3: pascoa, ada_lovelace, turing, sysadmin, backup_day, criancas, namorados, leap_day.
(function () {
  const K = window.PolarBanner.kit;
  const { D, TAU, INK, W, H, el, set, rng, E, keys, spring, blink, clamp, wrap, sin01 } = K;
  const add = window.PolarBanner.add;
  const f1 = (x) => x.toFixed(1);

  // ---------- Páscoa ----------
  function eggShape(rx, ry) {
    return `M 0 ${-ry} C ${rx * 0.72} ${-ry} ${rx} ${-ry * 0.2} ${rx} ${ry * 0.22} C ${rx} ${ry * 0.75} ${rx * 0.55} ${ry} 0 ${ry} C ${-rx * 0.55} ${ry} ${-rx} ${ry * 0.75} ${-rx} ${ry * 0.22} C ${-rx} ${-ry * 0.2} ${-rx * 0.72} ${-ry} 0 ${-ry} Z`;
  }
  let CLIP = 0;
  function decoratedEgg(parent, rx, ry, cols, sw) {
    const id = "egg3c" + (++CLIP);
    const cp = el("clipPath", { id }, K.defs(parent.ownerSVGElement || parent));
    el("path", { d: eggShape(rx, ry) }, cp);
    const g = el("g", {}, parent);
    el("path", { d: eggShape(rx, ry), fill: cols[0] }, g);
    const deco = el("g", { "clip-path": `url(#${id})` }, g);
    let zz = `M ${-rx - 4} ${-ry * 0.12}`;
    const n = 8;
    for (let i = 0; i <= n; i++) zz += ` L ${f1(-rx - 4 + ((2 * rx + 8) * i) / n)} ${f1(-ry * 0.12 + (i % 2 ? -ry * 0.16 : ry * 0.06))}`;
    zz += ` L ${rx + 4} ${ry * 0.18} L ${-rx - 4} ${ry * 0.18} Z`;
    el("path", { d: zz, fill: cols[1] }, deco);
    el("rect", { x: -rx - 4, y: ry * 0.4, width: 2 * rx + 8, height: ry * 0.16, fill: cols[2] }, deco);
    for (let i = -2; i <= 2; i++) el("circle", { cx: (i * rx) / 2.6, cy: -ry * 0.5, r: Math.max(1.2, rx * 0.09), fill: cols[2] }, deco);
    el("path", { d: eggShape(rx, ry), fill: "none", stroke: INK, "stroke-width": sw }, g);
    return g;
  }

  add("pascoa", (svg) => {
    K.bg(svg, "#1f2a44", "#3a2d5c");
    const st = K.stars(svg, 30, 31, 70);
    el("circle", { cx: 610, cy: 30, r: 28, fill: "#fff3c4", opacity: 0.2, filter: "url(#glow)" }, svg);
    el("circle", { cx: 610, cy: 30, r: 12, fill: "#fff6dc" }, svg);
    // colina de grama
    el("path", { d: "M 0 138 C 150 128 300 140 430 134 C 560 128 690 120 830 126 L 830 150 L 0 150 Z", fill: "#2f7a46" }, svg);
    el("path", { d: "M 0 143 C 180 136 360 146 520 140 C 650 135 740 134 830 136 L 830 150 L 0 150 Z", fill: "#3c9455" }, svg);
    const r = rng(77);
    const blades = el("g", {}, svg);
    for (let i = 0; i < 70; i++) {
      const x = r() * W, y = 132 + r() * 14;
      el("path", { d: `M ${f1(x)} ${f1(y + 6)} q ${f1(-2 + r() * 4)} -6 ${f1(-1 + r() * 2)} -${f1(5 + r() * 5)}`, stroke: "#58b86c", "stroke-width": 1.4, fill: "none", "stroke-linecap": "round" }, blades);
    }
    const flowers = [];
    [[230, 136, "#ffd6f5"], [560, 133, "#fff3c4"], [596, 137, "#8fd3ff"], [820, 128, "#ffd6f5"]].forEach(([x, y, c], i) => {
      const g = el("g", {}, svg);
      el("path", { d: `M 0 0 L 0 -10`, stroke: "#58b86c", "stroke-width": 1.5 }, g);
      for (let k = 0; k < 5; k++) el("circle", { cx: 3.2 * Math.cos((TAU * k) / 5), cy: -10 + 3.2 * Math.sin((TAU * k) / 5), r: 2.4, fill: c }, g);
      el("circle", { cx: 0, cy: -10, r: 1.8, fill: "#ffcc4d" }, g);
      flowers.push({ g, x, y, i });
    });

    // ovos à direita; o do meio racha e o pintinho espia
    const e1 = el("g", { transform: "translate(668,128) rotate(-10)" }, svg);
    decoratedEgg(e1, 13, 17, ["#8fd3ff", "#ffffff", "#ff8fc7"], 2);
    const e3 = el("g", { transform: "translate(792,126) rotate(8)" }, svg);
    decoratedEgg(e3, 14, 18, ["#c7a3ff", "#fff3c4", "#ffffff"], 2);
    const egg = el("g", {}, svg);
    const ex = 730, ey = 120, rx = 19, ry = 25;
    const chick = el("g", {}, egg);
    el("circle", { cx: 0, cy: 0, r: 12, fill: "#ffd84d", stroke: INK, "stroke-width": 2 }, chick);
    el("path", { d: "M -4 -11 q 2 -6 4 -1 q 2 -5 3 1", fill: "#ffd84d", stroke: INK, "stroke-width": 1.4 }, chick);
    const ceyes = [-4.5, 4.5].map((x) => el("ellipse", { cx: x, cy: -2, rx: 1.8, ry: 2.2, fill: INK }, chick));
    el("path", { d: "M -3 3 L 3 3 L 0 7 Z", fill: "#ff9a3c", stroke: INK, "stroke-width": 1 }, chick);
    // metade de baixo (zigue-zague em cima)
    const zig = (y0, up) => { let d = ""; const n = 6; for (let i = 0; i <= n; i++) d += ` L ${f1(-rx + (2 * rx * i) / n)} ${f1(y0 + (i % 2 ? (up ? -4 : 4) : 0))}`; return d; };
    const lower = el("g", {}, egg);
    el("path", { d: `M ${-rx} 0` + zig(0, true) + ` L ${rx} 0 C ${rx} ${ry * 0.75} ${rx * 0.55} ${ry} 0 ${ry} C ${-rx * 0.55} ${ry} ${-rx} ${ry * 0.75} ${-rx} 0 Z`, fill: "#fff3c4", stroke: INK, "stroke-width": 2.2, "stroke-linejoin": "round" }, lower);
    el("rect", { x: -rx + 2, y: ry * 0.45, width: 2 * rx - 4, height: 4, fill: "#ff8fc7" }, lower);
    const upper = el("g", {}, egg);
    el("path", { d: `M 0 ${-ry} C ${rx * 0.72} ${-ry} ${rx} ${-ry * 0.2} ${rx} 0` + zig(0, true).split(" L ").reverse().filter(Boolean).map((p) => " L " + p).join("") + ` C ${-rx} ${-ry * 0.2} ${-rx * 0.72} ${-ry} 0 ${-ry} Z`, fill: "#fff3c4", stroke: INK, "stroke-width": 2.2, "stroke-linejoin": "round" }, upper);
    for (let i = -1; i <= 1; i++) el("circle", { cx: i * 7, cy: -ry * 0.5, r: 2.2, fill: "#8fd3ff" }, upper);
    const crack = el("path", { d: "M -8 -3 L -3 -9 L 1 -2 L 6 -8", fill: "none", stroke: INK, "stroke-width": 1.6, "stroke-linecap": "round" }, upper);

    const T = K.title(svg, { text: "Happy Easter", sub: "egg.hatch() → 🐣", x: 420, y: 76, size: 48, font: "Poppins, sans-serif", weight: 800, fill: "#ffd6f5", glow: "#ff8fc7", shine: "#ffffff", subFill: "#fff3c4", subFont: "JetBrains Mono, monospace", subWeight: 700, subSize: 15, halfW: 170,
      sparks: [[268, 46, 0.3, "#fff3c4"], [570, 52, 1.3], [300, 96, 2.2, "#ffd6f5"], [540, 96, 3.1]] });

    const bear = K.polar(svg, {
      hat: (B) => {
        const band = el("path", { d: "M -96 -42 Q 0 -128 96 -42", fill: "none", stroke: INK, "stroke-width": 18, "stroke-linecap": "round" }, B.front);
        el("path", { d: "M -96 -42 Q 0 -128 96 -42", fill: "none", stroke: "#ff8fc7", "stroke-width": 10, "stroke-linecap": "round" }, B.front);
        const ears = [-1, 1].map((sx) => {
          const g = el("g", {}, B.front);
          el("path", { d: "M -22 0 C -34 -60 -26 -125 0 -132 C 26 -125 34 -60 22 0 Z", fill: "#fff", stroke: INK, "stroke-width": 7, "stroke-linejoin": "round" }, g);
          el("path", { d: "M -11 -14 C -18 -60 -13 -108 0 -114 C 13 -108 18 -60 11 -14 Z", fill: "#ffb1c2" }, g);
          B.front.insertBefore(g, band);
          return { g, sx };
        });
        return (t) => {
          ears.forEach(({ g, sx }) => {
            const a = sx * 14 + (sx < 0 ? 7 * Math.sin(TAU * (t - 0.3) / 2) : 4 * Math.sin(TAU * (t - 0.5) / 2)) + spring(t, 2.65, sx * 8, 2.4, 4);
            set(g, { transform: `translate(${sx * 44},-82) rotate(${f1(a)})` });
          });
        };
      },
      prop: (B) => {
        const g = el("g", {}, B.props);
        decoratedEgg(g, 48, 60, ["#ffd6f5", "#8fd3ff", "#ffcc4d"], 7);
        return (t) => set(g, { transform: `translate(0,${f1(118 + 3 * Math.sin(TAU * (t - 0.2) / 2))}) rotate(${f1(3 * Math.sin(TAU * t / 4))})` });
      },
      act: (t) => {
        const wink = keys(t, [[0, 0], [2.65, 0], [2.78, 1, E.out3], [3.15, 1], [3.3, 0], [4, 0]]);
        return { happyR: wink, cheek: wink * 0.25, tilt: wink * 6, paws: [[-54, 128, -16], [54, 128, 16]] };
      },
    });

    return (t) => {
      st(t);
      flowers.forEach((f) => set(f.g, { transform: `translate(${f.x},${f.y}) rotate(${f1(6 * Math.sin(TAU * (t / 2 + f.i * 0.3)))})` }));
      // ovo: balança, racha, a tampa sobe, o pintinho espia e volta
      const wob = t > 0.3 && t < 1.2 ? 8 * Math.sin(TAU * (t - 0.3) * 4) * Math.sin(Math.PI * (t - 0.3) / 0.9) : 0;
      const lift = keys(t, [[0, 0], [1.25, 0], [1.45, 1, E.outBack], [3.2, 1], [3.5, 0, E.in2], [4, 0]]);
      const peek = keys(t, [[0, 0], [1.4, 0], [1.75, 1, E.outBack], [3.05, 1], [3.35, 0, E.in2], [4, 0]]);
      set(egg, { transform: `translate(${ex},${ey}) rotate(${f1(wob)})` });
      set(upper, { transform: `translate(${f1(lift * 6)},${f1(-lift * 16)}) rotate(${f1(lift * 24)},${rx},0)` });
      set(crack, { opacity: t > 0.75 && t < 3.6 ? 1 : 0 });
      set(chick, { transform: `translate(0,${f1(14 - peek * 16)}) rotate(${f1(peek * 8 * Math.sin(TAU * t))})` });
      const cb = blink(t, 2.3) + blink(t, 2.6);
      ceyes.forEach((e) => set(e, { ry: f1(Math.max(0.3, 2.2 * (1 - cb))) }));
      T.render(t);
      bear(t);
    };
  });

  // ---------- Ada Lovelace ----------
  function gearPath(n, r, m) {
    const rt = r + m, rr = r - m * 1.15;
    let d = "";
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n, w1 = (Math.PI / n) * 0.62, w2 = (Math.PI / n) * 0.36;
      const pts = [[rr, a - w1 - 0.0001], [rt, a - w2], [rt, a + w2], [rr, a + w1]];
      pts.forEach(([rad, ang], k) => { d += (i === 0 && k === 0 ? "M " : " L ") + f1(rad * Math.cos(ang)) + " " + f1(rad * Math.sin(ang)); });
      const nx = (TAU * (i + 1)) / n - w1;
      d += ` A ${rr} ${rr} 0 0 1 ${f1(rr * Math.cos(nx))} ${f1(rr * Math.sin(nx))}`;
    }
    return d + " Z";
  }
  function gear(parent, n, m, holes, fill) {
    const r = (n * m) / 2;
    const outer = el("g", {}, parent);
    const g = el("g", {}, outer);
    el("path", { d: gearPath(n, r, m), fill: "#d4a24c", stroke: "#5a3d12", "stroke-width": 1.4, "stroke-linejoin": "round" }, g);
    el("circle", { r: r * 0.78, fill: "none", stroke: "#7a5418", "stroke-width": 1.2, opacity: 0.7 }, g);
    for (let i = 0; i < holes; i++) {
      const a = (TAU * i) / holes + Math.PI / holes;
      el("circle", { cx: f1(r * 0.5 * Math.cos(a)), cy: f1(r * 0.5 * Math.sin(a)), r: f1(r * 0.17), fill: "#1f1830", stroke: "#5a3d12", "stroke-width": 1 }, g);
    }
    el("circle", { r: r * 0.2, fill: "#f3d79a", stroke: "#5a3d12", "stroke-width": 1.2 }, g);
    el("circle", { r: r * 0.07, fill: "#5a3d12" }, g);
    el("circle", { r: r + m, fill: fill, opacity: 0.55, "pointer-events": "none", style: "mix-blend-mode:overlay" }, outer);
    return { g, outer, n, r };
  }
  // trem de engrenagens: a motriz gira 1/3 de volta por loop; as outras seguem a razão e se encaixam
  function train(parent, cx, cy, spec, fill, dir) {
    const m = 4;
    const G = spec.map((s) => gear(parent, s.n, m, s.h, fill));
    G[0].x = cx; G[0].y = cy;
    spec.forEach((s, i) => {
      if (!i) return;
      const p = G[s.on], th = (s.th * Math.PI) / 180, dist = p.r + G[i].r;
      G[i].x = p.x + dist * Math.cos(th); G[i].y = p.y + dist * Math.sin(th); G[i].th = th; G[i].on = s.on;
    });
    return (t) => {
      const ang = [];
      ang[0] = dir * (TAU / 3) * (t / D);
      G.forEach((g, i) => {
        if (i) { const p = G[g.on]; ang[i] = g.th + Math.PI - (p.n / g.n) * (ang[g.on] - g.th) + Math.PI / g.n; }
        set(g.outer, { transform: `translate(${f1(g.x)},${f1(g.y)})` });
        set(g.g, { transform: `rotate(${((ang[i] * 180) / Math.PI).toFixed(2)})` });
      });
    };
  }

  add("ada_lovelace", (svg) => {
    K.bg(svg, "#1a1426", "#2e2140");
    const brass = K.grad(svg, "brass3", ["#ffffff", "#808080", "#000000"]);
    const st = K.stars(svg, 18, 5, 60, "#e6c07b");
    // fita de cartões perfurados
    const tape = el("g", {}, svg);
    const r = rng(1843), CW = 10, COLS = 16, PER = CW * COLS;
    el("rect", { x: -10, y: 117, width: W + 20, height: 24, fill: "#efe3cf", opacity: 0.95 }, svg).after(tape);
    const holes = el("g", {}, tape);
    const pattern = [];
    for (let c = 0; c < COLS; c++) pattern.push([r() < 0.55, r() < 0.45, r() < 0.5]);
    for (let rep = -1; rep < Math.ceil(W / PER) + 2; rep++) {
      for (let c = 0; c < COLS; c++) pattern[c].forEach((on, k) => {
        if (on) el("rect", { x: rep * PER + c * CW + 3, y: 121 + k * 6.5, width: 4, height: 4.2, rx: 0.8, fill: "#2e2140" }, holes);
      });
      el("line", { x1: rep * PER, y1: 117, x2: rep * PER, y2: 141, stroke: "#b9a988", "stroke-width": 1, "stroke-dasharray": "2 2" }, holes);
    }
    el("line", { x1: -10, y1: 117, x2: W + 10, y2: 117, stroke: "#b9a988", "stroke-width": 1 }, svg);
    el("line", { x1: -10, y1: 141, x2: W + 10, y2: 141, stroke: "#b9a988", "stroke-width": 1 }, svg);
    const L = el("g", {}, svg), R = el("g", {}, svg);
    const left = train(L, 62, 88, [{ n: 18, h: 6 }, { n: 12, h: 6, on: 0, th: -55 }, { n: 8, h: 4, on: 0, th: 40 }], brass, 1);
    const right = train(R, 772, 70, [{ n: 18, h: 6 }, { n: 12, h: 6, on: 0, th: 125 }, { n: 8, h: 4, on: 0, th: 220 }], brass, -1);
    const T = K.title(svg, { text: "Happy Ada Lovelace Day", sub: "The first published algorithm, 1843", x: 415, y: 70, size: 38, font: "Playfair Display, serif", weight: 800, fill: "#e6c07b", glow: "#e6c07b", glowOp: 0.3, shine: "#fff4d6", subFill: "#efe3cf", subFont: "EB Garamond, serif", subWeight: 500, subSize: 17, subY: 97, halfW: 230,
      sparks: [[190, 44, 0.4, "#f3d79a"], [640, 48, 1.4], [228, 96, 2.4, "#f3d79a"], [604, 98, 3.2]] });
    return (t) => {
      st(t);
      set(tape, { transform: `translate(${f1(-((t / D) * PER))},0)` });
      left(t); right(t);
      T.render(t);
    };
  });

  // ---------- Turing ----------
  add("turing", (svg) => {
    K.bg(svg, "#11151c", "#1f2733");
    const st = K.stars(svg, 16, 9, 50, "#dfe6ee");
    // fita da máquina de Turing
    const CELL = 22, SYM = ["1", "0", "1", "1"];
    const tapeBox = el("g", {}, svg);
    el("rect", { x: -5, y: 118, width: W + 10, height: 24, fill: "#e9e1cc" }, tapeBox);
    const cells = el("g", {}, tapeBox);
    for (let i = -2; i < W / CELL + 6; i++) {
      el("line", { x1: i * CELL, y1: 118, x2: i * CELL, y2: 142, stroke: "#9b927e", "stroke-width": 1 }, cells);
      const tx = el("text", { x: i * CELL + CELL / 2, y: 135.5, "text-anchor": "middle", "font-family": "JetBrains Mono, monospace", "font-weight": 700, "font-size": 13, fill: "#1f2733" }, cells);
      tx.textContent = SYM[((i % 4) + 4) % 4];
    }
    el("line", { x1: -5, y1: 118, x2: W + 5, y2: 118, stroke: "#9b927e" }, tapeBox);
    el("line", { x1: -5, y1: 142, x2: W + 5, y2: 142, stroke: "#9b927e" }, tapeBox);
    // cabeçote
    const HX = 742;
    const head = el("g", {}, svg);
    el("rect", { x: HX - 26, y: 74, width: 52, height: 34, rx: 5, fill: "#2c3644", stroke: "#f2d492", "stroke-width": 1.6 }, head);
    el("path", { d: `M ${HX - 8} 108 L ${HX + 8} 108 L ${HX} 117 Z`, fill: "#f2d492" }, head);
    el("rect", { x: HX - CELL / 2 - 1, y: 116.5, width: CELL + 2, height: 27, fill: "none", stroke: "#f2d492", "stroke-width": 2, rx: 2 }, head);
    const stTxt = el("text", { x: HX - 4, y: 96, "text-anchor": "middle", "font-family": "JetBrains Mono, monospace", "font-size": 13, "font-weight": 700, fill: "#f2d492" }, head);
    const lamp = el("circle", { cx: HX + 16, cy: 82, r: 3, fill: "#7cff9b" }, head);
    el("line", { x1: HX, y1: 74, x2: HX, y2: 30, stroke: "#4a5666", "stroke-width": 3 }, head);
    el("line", { x1: HX - 40, y1: 30, x2: HX + 60, y2: 30, stroke: "#4a5666", "stroke-width": 3 }, head);
    // rotores
    const ROT = [{ x: 40, ring: "COMPUTER", steps: 8 }, { x: 82, ring: "MIND", steps: 4 }, { x: 124, ring: "AI", steps: 2 }];
    const rotors = ROT.map((o, i) => {
      const g = el("g", {}, svg);
      const id = "rotw" + i;
      const cp = el("clipPath", { id }, K.defs(svg));
      el("rect", { x: o.x - 15, y: 22, width: 30, height: 76, rx: 6 }, cp);
      el("rect", { x: o.x - 17, y: 20, width: 34, height: 80, rx: 7, fill: "#3a3226", stroke: "#8a6d3b", "stroke-width": 1.5 }, g);
      const inner = el("g", { "clip-path": `url(#${id})` }, g);
      el("rect", { x: o.x - 15, y: 22, width: 30, height: 76, fill: K.grad(svg, "drum" + i, ["#2a241b", "#d9c9a3", "#f4ead2", "#d9c9a3", "#2a241b"]) }, inner);
      const col = el("g", {}, inner);
      const list = o.ring.split("");
      for (let k = -2; k < list.length + 3; k++) {
        const tx = el("text", { x: o.x, y: 66 + k * 24, "text-anchor": "middle", "font-family": "Oswald, sans-serif", "font-weight": 700, "font-size": 19, fill: "#1f2733" }, col);
        tx.textContent = list[((k % list.length) + list.length) % list.length];
      }
      el("rect", { x: o.x - 17, y: 47, width: 34, height: 26, fill: "none", stroke: "#f2d492", "stroke-width": 2, rx: 3 }, g);
      el("circle", { cx: o.x, cy: 112, r: 5, fill: "#8a6d3b", stroke: "#f2d492", "stroke-width": 1 }, g);
      return { col, o, per: D / o.steps };
    });
    el("text", { x: 82, y: 14, "text-anchor": "middle", "font-family": "JetBrains Mono, monospace", "font-size": 8.5, fill: "#8b97a8" }, svg).textContent = "rotors";
    const T = K.title(svg, { text: "Happy Birthday, Alan Turing", sub: "“Can machines think?” (1950)", x: 420, y: 66, size: 35, font: "Playfair Display, serif", weight: 800, fill: "#f2d492", glow: "#f2d492", glowOp: 0.28, shine: "#fff6dc", subFill: "#dfe6ee", subFont: "EB Garamond, serif", subWeight: 500, subSize: 17, subY: 93, halfW: 250,
      sparks: [[176, 40, 0.5, "#f2d492"], [664, 44, 1.6], [250, 92, 2.6, "#f2d492"]] });
    return (t) => {
      st(t);
      for (const r of rotors) {
        const k = Math.floor(t / r.per + 1e-6), u = clamp((t - k * r.per) / 0.22);
        const p = (k + E.outBack(u)) % r.o.ring.length;
        set(r.col, { transform: `translate(0,${f1(-p * 24)})` });
      }
      const k = Math.floor(t + 1e-6), u = clamp((t - k) / 0.35);
      const s = k + E.inOut(u);
      set(cells, { transform: `translate(${f1(-s * CELL)},0)` });
      stTxt.textContent = "q" + (k % 4);
      set(lamp, { opacity: u < 1 ? 1 : 0.25 });
      T.render(t);
    };
  });

  // ---------- SysAdmin ----------
  add("sysadmin", (svg) => {
    K.bg(svg, "#0b1220", "#131f36");
    const r = rng(99999);
    // rack
    const rack = el("g", {}, svg);
    el("rect", { x: 22, y: 14, width: 122, height: 136, rx: 4, fill: "#1b2433", stroke: "#3b4a63", "stroke-width": 2 }, rack);
    const leds = [];
    for (let u = 0; u < 6; u++) {
      const y = 20 + u * 21;
      el("rect", { x: 28, y, width: 110, height: 17, rx: 2, fill: "#263247", stroke: "#3b4a63" }, rack);
      for (let v = 0; v < 7; v++) el("line", { x1: 64 + v * 6, y1: y + 4, x2: 64 + v * 6, y2: y + 13, stroke: "#1a2232", "stroke-width": 2 }, rack);
      el("rect", { x: 112, y: y + 4, width: 20, height: 9, rx: 1.5, fill: "#151c28" }, rack);
      for (let k = 0; k < 3; k++) {
        const col = k === 2 ? "#ffb02e" : "#3ddc84";
        const c = el("circle", { cx: 35 + k * 8, cy: y + 8.5, r: 2.3, fill: col }, rack);
        const h = el("circle", { cx: 35 + k * 8, cy: y + 8.5, r: 4.5, fill: col, filter: "url(#soft)" }, rack);
        leds.push({ c, h, p: D / [16, 8, 4, 2][Math.floor(r() * 4)], ph: r(), act: k === 1, seed: Math.floor(r() * 1000) });
      }
    }
    // painel de uptime
    const PX = 632, PY = 14, PW = 176, PH = 80;
    el("rect", { x: PX, y: PY, width: PW, height: PH, rx: 6, fill: "#08101c", stroke: "#2a3b57", "stroke-width": 1.6 }, svg);
    for (let i = 1; i < 4; i++) el("line", { x1: PX + 6, y1: PY + 22 + i * 15, x2: PX + PW - 6, y2: PY + 22 + i * 15, stroke: "#14223a", "stroke-width": 1 }, svg);
    el("text", { x: PX + 8, y: PY + 14, "font-family": "JetBrains Mono, monospace", "font-size": 9.5, "font-weight": 700, fill: "#7ee0ff" }, svg).textContent = "uptime 99.999%";
    const live = el("circle", { cx: PX + PW - 30, cy: PY + 11, r: 3, fill: "#3ddc84" }, svg);
    el("text", { x: PX + PW - 24, y: PY + 14, "font-family": "JetBrains Mono, monospace", "font-size": 8.5, fill: "#8fb3d9" }, svg).textContent = "live";
    const cid = "upclip";
    const cp = el("clipPath", { id: cid }, K.defs(svg));
    el("rect", { x: PX + 4, y: PY + 20, width: PW - 8, height: PH - 24 }, cp);
    const area = el("path", { fill: "#7ee0ff", opacity: 0.14, "clip-path": `url(#${cid})` }, svg);
    const line = el("path", { fill: "none", stroke: "#7ee0ff", "stroke-width": 2, "stroke-linejoin": "round", "clip-path": `url(#${cid})` }, svg);
    const dot = el("circle", { r: 3.2, fill: "#fff" }, svg);
    const SPAN = PW - 8;
    const f = (x) => {
      const u = (((x % SPAN) + SPAN) % SPAN) / SPAN;
      const spike = Math.exp(-Math.pow((u - 0.32) * 28, 2)) * 14 - Math.exp(-Math.pow((u - 0.36) * 30, 2)) * 6 + Math.exp(-Math.pow((u - 0.78) * 30, 2)) * 9;
      return PY + PH - 26 - 6 * Math.sin(TAU * u * 2) - 3 * Math.sin(TAU * u * 5) - spike;
    };
    // caneca
    const mug = el("g", { transform: "translate(752,120)" }, svg);
    el("path", { d: "M 12 6 q 10 0 10 8 q 0 8 -10 8", fill: "none", stroke: "#cfe8ff", "stroke-width": 3 }, mug);
    el("rect", { x: -12, y: 0, width: 26, height: 28, rx: 4, fill: "#2d6cdf", stroke: "#cfe8ff", "stroke-width": 1.8 }, mug);
    el("text", { x: 1, y: 18, "text-anchor": "middle", "font-family": "JetBrains Mono, monospace", "font-size": 9, "font-weight": 700, fill: "#fff" }, mug).textContent = "$_";
    const steam = [0, 1, 2].map((i) => el("path", { fill: "none", stroke: "#cfe8ff", "stroke-width": 1.6, "stroke-linecap": "round" }, mug));
    el("rect", { x: 690, y: 146, width: 130, height: 4, fill: "#2a3b57" }, svg);
    const T = K.title(svg, { text: "Happy SysAdmin Day", sub: "Thank the people who keep it at 99.999%", x: 388, y: 74, size: 42, font: "Outfit, sans-serif", weight: 800, fill: "#7ee0ff", glow: "#7ee0ff", glowOp: 0.3, shine: "#ffffff", subFill: "#cfe8ff", subFont: "Outfit, sans-serif", subWeight: 500, subSize: 16, halfW: 210,
      sparks: [[192, 46, 0.4, "#7ee0ff"], [586, 50, 1.5], [220, 104, 2.5]] });
    return (t) => {
      for (const l of leds) {
        let on;
        if (l.act) { const s = Math.floor(t * 10) % 40; on = ((l.seed * 31 + s * 17) % 7) > 2; }
        else on = K.sin01(t / l.p + l.ph) > 0.35;
        set(l.c, { opacity: on ? 1 : 0.25 }); set(l.h, { opacity: on ? 0.8 : 0 });
      }
      const off = (t / D) * SPAN;
      let d = "";
      for (let x = 0; x <= SPAN; x += 3) d += (x ? " L " : "M ") + f1(PX + 4 + x) + " " + f1(f(x + off));
      set(line, { d });
      set(area, { d: d + ` L ${PX + 4 + SPAN} ${PY + PH} L ${PX + 4} ${PY + PH} Z` });
      set(dot, { cx: PX + 4 + SPAN, cy: f1(f(SPAN + off)) });
      set(live, { opacity: K.sin01(t) > 0.5 ? 1 : 0.3 });
      steam.forEach((p, i) => {
        const u = (t / 2 + i / 3) % 1, x0 = -4 + i * 6;
        let dd = "";
        for (let k = 0; k <= 5; k++) { const yy = -3 - k * 2.6 - u * 8; dd += (k ? " L " : "M ") + f1(x0 + 2.5 * Math.sin(k * 0.9 + TAU * u)) + " " + f1(yy); }
        set(p, { d: dd, opacity: f1(Math.sin(Math.PI * u) * 0.8) });
      });
      T.render(t);
    };
  });

  // ---------- Backup Day ----------
  function cylinder(parent, x, y, w, h, fill, edge) {
    const g = el("g", {}, parent);
    el("path", { d: `M ${x - w / 2} ${y} L ${x - w / 2} ${y + h} A ${w / 2} ${w / 6} 0 0 0 ${x + w / 2} ${y + h} L ${x + w / 2} ${y} Z`, fill, stroke: edge, "stroke-width": 1.6 }, g);
    el("ellipse", { cx: x, cy: y, rx: w / 2, ry: w / 6, fill: "#9ff5e6", stroke: edge, "stroke-width": 1.6 }, g);
    return g;
  }
  add("backup_day", (svg) => {
    K.bg(svg, "#07202a", "#0c3442");
    const st = K.stars(svg, 18, 3, 70, "#5eead4");
    // cartão de progresso à esquerda
    const card = el("g", {}, svg);
    el("rect", { x: 22, y: 38, width: 170, height: 76, rx: 9, fill: "#0b2c38", stroke: "#1f5f6e", "stroke-width": 1.6 }, card);
    el("text", { x: 36, y: 60, "font-family": "JetBrains Mono, monospace", "font-size": 11, "font-weight": 700, fill: "#d6fff8" }, card).textContent = "backup.tar.gz";
    el("rect", { x: 36, y: 72, width: 142, height: 12, rx: 6, fill: "#06303a", stroke: "#1f5f6e" }, card);
    const bar = el("rect", { x: 36, y: 72, width: 0, height: 12, rx: 6, fill: "#5eead4" }, card);
    const pct = el("text", { x: 36, y: 102, "font-family": "JetBrains Mono, monospace", "font-size": 11, fill: "#8fe9da" }, card);
    const ok = el("g", {}, card);
    el("circle", { cx: 0, cy: 0, r: 13, fill: "#3ddc84", stroke: "#07202a", "stroke-width": 2 }, ok);
    el("path", { d: "M -6 0 L -2 5 L 7 -5", fill: "none", stroke: "#07202a", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" }, ok);
    // banco e nuvem à direita
    cylinder(svg, 668, 110, 46, 14, "#13a594", "#07202a");
    cylinder(svg, 668, 92, 46, 14, "#14b8a6", "#07202a");
    cylinder(svg, 668, 74, 46, 14, "#2dd4bf", "#07202a");
    const disk = [0, 1, 2].map((i) => el("circle", { cx: 684, cy: 84 + i * 18, r: 2, fill: "#d6fff8" }, svg));
    const cloud = el("g", {}, svg);
    el("path", { d: "M 736 70 C 722 70 718 52 732 48 C 730 30 756 24 764 38 C 770 22 800 26 798 44 C 816 44 818 70 802 70 Z", fill: "#e6fffb", stroke: "#5eead4", "stroke-width": 2 }, cloud);
    el("path", { d: "M 766 62 L 766 46 M 759 52 L 766 45 L 773 52", fill: "none", stroke: "#0c7c6e", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" }, cloud);
    const arc = el("path", { d: "M 668 60 Q 700 4 752 46", fill: "none", stroke: "#5eead4", "stroke-width": 1.2, "stroke-dasharray": "3 4", opacity: 0.6 }, svg);
    const L = arc.getTotalLength ? null : null;
    const files = [0, 1, 2].map((i) => {
      const g = el("g", {}, svg);
      el("path", { d: "M -6 -8 L 3 -8 L 7 -4 L 7 8 L -6 8 Z", fill: "#ffffff", stroke: "#0c7c6e", "stroke-width": 1.4, "stroke-linejoin": "round" }, g);
      el("path", { d: "M -3 -2 L 4 -2 M -3 2 L 4 2", stroke: "#5eead4", "stroke-width": 1.4 }, g);
      return { g, ph: i / 3 };
    });
    const T = K.title(svg, { text: "World Backup Day", sub: "Don't be an April Fool: back up your data", x: 420, y: 74, size: 44, font: "Outfit, sans-serif", weight: 800, fill: "#5eead4", glow: "#5eead4", glowOp: 0.3, shine: "#ffffff", subFill: "#d6fff8", subFont: "Outfit, sans-serif", subWeight: 500, subSize: 16, halfW: 200,
      sparks: [[232, 46, 0.5, "#5eead4"], [608, 50, 1.5], [252, 104, 2.6]] });
    const qb = (u) => { const a = 1 - u; return [a * a * 668 + 2 * a * u * 700 + u * u * 752, a * a * 60 + 2 * a * u * 4 + u * u * 46]; };
    return (t) => {
      st(t);
      const p = keys(t, [[0, 0], [0.25, 0], [2.6, 1, E.inOut], [4, 1]]);
      const fade = keys(t, [[0, 1], [3.55, 1], [3.9, 0, E.in2], [4, 0]]) * keys(t, [[0, 0], [0.15, 1], [4, 1]]);
      set(bar, { width: f1(142 * p) });
      pct.textContent = p >= 1 ? "done · 100%" : "backing up… " + Math.round(p * 100) + "%";
      set(card, { opacity: f1(fade) });
      const pop = keys(t, [[0, 0], [2.65, 0], [2.95, 1, E.outBack], [4, 1]]);
      set(ok, { transform: `translate(178,44) scale(${f1(pop)})` });
      files.forEach((fl) => {
        const u = (t / (D / 2) + fl.ph) % 1;
        const [x, y] = qb(E.inOut(u));
        set(fl.g, { transform: `translate(${f1(x)},${f1(y)}) rotate(${f1(-20 + 40 * u)}) scale(${f1(0.6 + 0.5 * Math.sin(Math.PI * u))})`, opacity: f1(Math.min(1, Math.sin(Math.PI * u) * 2.5)) });
      });
      disk.forEach((c, i) => set(c, { opacity: K.sin01(t * 2 + i * 0.3) > 0.5 ? 1 : 0.2 }));
      set(cloud, { transform: `translate(0,${f1(2 * Math.sin(TAU * t / 4))})` });
      T.render(t);
    };
  });

  // ---------- Dia das Crianças ----------
  function balloon(parent, col, r) {
    const g = el("g", {}, parent);
    el("path", { d: `M 0 ${r * 1.1} q ${-r * 0.3} ${r * 0.8} 0 ${r * 1.6} q ${r * 0.3} ${r * 0.6} 0 ${r * 1.3}`, fill: "none", stroke: "#ffffff", "stroke-width": 0.9, opacity: 0.8 }, g);
    el("ellipse", { cx: 0, cy: 0, rx: r, ry: r * 1.15, fill: col, stroke: "rgba(0,0,0,.25)", "stroke-width": 1 }, g);
    el("path", { d: `M ${-r * 0.2} ${r * 1.12} L ${r * 0.2} ${r * 1.12} L 0 ${r * 1.02} Z`, fill: col }, g);
    el("ellipse", { cx: -r * 0.35, cy: -r * 0.4, rx: r * 0.22, ry: r * 0.35, fill: "#fff", opacity: 0.55 }, g);
    return g;
  }
  add("criancas", (svg) => {
    K.bg(svg, "#0b3d91", "#1f7ae0");
    const clouds = [[262, 24, 1], [520, 16, 0.8], [640, 122, 0.9], [210, 132, 0.7]].map(([x, y, s], i) => {
      const g = el("g", {}, svg);
      el("path", { d: "M -30 8 C -42 8 -42 -6 -30 -6 C -28 -18 -10 -20 -4 -10 C 2 -22 24 -20 24 -6 C 38 -6 38 8 26 8 Z", fill: "#fff", opacity: 0.92 }, g);
      return { g, x, y, s, i };
    });
    // balões subindo nas laterais
    const r = rng(1012), COLS = ["#ff4d5e", "#ffe14d", "#3ddc84", "#ff8fc7", "#a46bff", "#ff9a3c"];
    const balls = [];
    const zones = [[168, 206], [698, 724]];
    for (let i = 0; i < 6; i++) {
      const [a, b] = zones[i % 2];
      balls.push({ g: balloon(svg, COLS[i], 8 + r() * 3), x: a + r() * (b - a), ph: r(), p: D / (1 + (i % 2)), sp: r() });
    }
    // pipa
    const kite = el("g", {}, svg);
    const kline = el("path", { fill: "none", stroke: "#ffffff", "stroke-width": 0.9, opacity: 0.8 }, svg);
    const tail = el("path", { fill: "none", stroke: "#ffe14d", "stroke-width": 1.4 }, svg);
    const bows = [0, 1, 2, 3].map((i) => el("path", { d: "M -4 -3 L 4 3 L 4 -3 L -4 3 Z", fill: i % 2 ? "#ff4d5e" : "#3ddc84" }, svg));
    el("path", { d: "M 0 -26 L 18 0 L 0 30 L -18 0 Z", fill: "#ff4d5e", stroke: "#7a1020", "stroke-width": 1.4, "stroke-linejoin": "round" }, kite);
    el("path", { d: "M 0 -26 L 18 0 L 0 0 Z", fill: "#ffe14d" }, kite);
    el("path", { d: "M 0 0 L -18 0 L 0 30 Z", fill: "#3ddc84" }, kite);
    el("path", { d: "M 0 -26 L 0 30 M -18 0 L 18 0", stroke: "#7a1020", "stroke-width": 1.2 }, kite);
    const T = K.title(svg, { text: "Feliz Dia das Crianças", sub: "Brincar também é programar", x: 448, y: 76, size: 40, font: "Nunito, sans-serif", weight: 900, fill: "#ffe14d", glow: "#ffb02e", glowOp: 0.35, stroke: "#0b3d91", strokeW: 3, shine: "#ffffff", subFill: "#ffffff", subSize: 17, halfW: 230,
      sparks: [[222, 46, 0.4], [668, 52, 1.4, "#ffe14d"], [300, 102, 2.4], [600, 104, 3.2, "#ffe14d"]] });
    const bear = K.polar(svg, {
      hat: (B) => {
        const cap = el("g", {}, B.front);
        el("path", { d: "M -100 -44 C -100 -132 100 -132 100 -44 Z", fill: "#ff4d5e", stroke: INK, "stroke-width": 7, "stroke-linejoin": "round" }, cap);
        el("path", { d: "M -34 -112 C -40 -90 -40 -66 -36 -44 L 36 -44 C 40 -66 40 -90 34 -112 C 12 -120 -12 -120 -34 -112 Z", fill: "#ffe14d" }, cap);
        el("path", { d: "M -100 -44 C -100 -132 100 -132 100 -44 Z", fill: "none", stroke: INK, "stroke-width": 7, "stroke-linejoin": "round" }, cap);
        el("path", { d: "M -104 -44 Q 0 -30 104 -44 Q 60 -26 0 -24 Q -60 -26 -104 -44 Z", fill: "#2d6cdf", stroke: INK, "stroke-width": 6, "stroke-linejoin": "round" }, cap);
        el("rect", { x: -5, y: -142, width: 10, height: 26, rx: 3, fill: "#555", stroke: INK, "stroke-width": 4 }, cap);
        const prop = el("g", {}, cap);
        const bladeA = el("ellipse", { cx: -30, cy: 0, rx: 30, ry: 9, fill: "#3ddc84", stroke: INK, "stroke-width": 4 }, prop);
        const bladeB = el("ellipse", { cx: 30, cy: 0, rx: 30, ry: 9, fill: "#2d6cdf", stroke: INK, "stroke-width": 4 }, prop);
        el("circle", { cx: 0, cy: 0, r: 7, fill: "#ffe14d", stroke: INK, "stroke-width": 4 }, prop);
        return (t) => {
          const a = TAU * (t / 0.25);
          set(prop, { transform: `translate(0,-144) scale(${f1(Math.cos(a))},1)` });
          set(bladeA, { fill: Math.sin(a) > 0 ? "#3ddc84" : "#2d6cdf" });
          set(bladeB, { fill: Math.sin(a) > 0 ? "#2d6cdf" : "#3ddc84" });
        };
      },
      prop: (B) => {
        const str = el("path", { fill: "none", stroke: "#fff", "stroke-width": 3 }, B.props);
        const b = balloon(B.props, "#ff4d5e", 38);
        b.firstChild.remove();
        return (t) => {
          const bx = 178 + 8 * Math.sin(TAU * (t - 0.3) / 2), by = -150 + 5 * Math.sin(TAU * t / 2);
          set(b, { transform: `translate(${f1(bx)},${f1(by)}) rotate(${f1(6 * Math.sin(TAU * (t - 0.5) / 2))})` });
          set(str, { d: `M 76 118 Q ${f1(150 + 10 * Math.sin(TAU * t / 2))} 20 ${f1(bx)} ${f1(by + 44)}` });
        };
      },
      act: (t) => {
        const wink = keys(t, [[0, 0], [2.65, 0], [2.78, 1, E.out3], [3.15, 1], [3.3, 0], [4, 0]]);
        return { happyR: wink, cheek: wink * 0.25, tilt: wink * 5, paws: [[-60, 150, -8], [74, 120, 22]] };
      },
    });
    return (t) => {
      clouds.forEach((c) => set(c.g, { transform: `translate(${f1(c.x + 10 * Math.sin(TAU * (t / D + c.i * 0.25)))},${c.y}) scale(${c.s})` }));
      balls.forEach((b) => {
        const u = (t / b.p + b.ph) % 1;
        set(b.g, { transform: `translate(${f1(b.x + 6 * Math.sin(TAU * (t / 2 + b.sp)))},${f1(170 - u * 220)}) rotate(${f1(8 * Math.sin(TAU * (t / 2 + b.sp)))})` });
      });
      const kx = 768 + 10 * Math.sin(TAU * t / 4), ky = 38 + 6 * Math.sin(TAU * t / 2), ka = 12 * Math.sin(TAU * (t - 0.2) / 2);
      set(kite, { transform: `translate(${f1(kx)},${f1(ky)}) rotate(${f1(ka)})` });
      set(kline, { d: `M ${f1(kx)} ${f1(ky + 4)} Q ${f1(kx + 20)} ${f1(ky + 70)} 830 150` });
      const tx0 = kx - 30 * Math.sin((ka * Math.PI) / 180) * 0, ty0 = ky + 30;
      let d = `M ${f1(kx)} ${f1(ty0)}`;
      const pts = [];
      for (let k = 1; k <= 8; k++) { const x = kx - k * 3.2 + 7 * Math.sin(TAU * (t / 1 - k * 0.12)), y = ty0 + k * 7; d += ` L ${f1(x)} ${f1(y)}`; pts.push([x, y]); }
      set(tail, { d });
      bows.forEach((b, i) => { const [x, y] = pts[i * 2 + 1]; set(b, { transform: `translate(${f1(x)},${f1(y)}) rotate(${f1(20 * Math.sin(TAU * (t - i * 0.15)))})` }); });
      T.render(t);
      bear(t);
    };
  });

  // ---------- Dia dos Namorados ----------
  add("namorados", (svg) => {
    K.bg(svg, "#2a0a1f", "#4a0f2e");
    const st = K.stars(svg, 20, 14, 90, "#ffd0e4");
    const hearts = K.fall(el("g", {}, svg), { n: 22, seed: 612, kind: "heart", colors: ["#ff6fa8", "#ff9cc4", "#ffd0e4", "#e0457f"], size: [3, 6], rise: true, x0: 655, w: 170, per: [1, 2], sway: 10, spin: false, fade: true });
    // grafo de git
    const MAIN = "#ff6fa8", BR = "#c7a3ff";
    const gMain = "M 14 104 L 150 104";
    const gBr = "M 36 104 C 52 104 50 64 70 64 L 112 64 C 132 64 132 104 150 104";
    const pMain = el("path", { d: gMain, fill: "none", stroke: MAIN, "stroke-width": 4, "stroke-linecap": "round" }, svg);
    const pBr = el("path", { d: gBr, fill: "none", stroke: BR, "stroke-width": 4, "stroke-linecap": "round" }, svg);
    [[14, 104, MAIN], [36, 104, MAIN], [80, 104, MAIN], [118, 104, MAIN], [70, 64, BR], [96, 64, BR]].forEach(([x, y, c]) => el("circle", { cx: x, cy: y, r: 5.5, fill: "#2a0a1f", stroke: c, "stroke-width": 3 }, svg));
    el("text", { x: 14, y: 124, "font-family": "JetBrains Mono, monospace", "font-size": 10, fill: MAIN, "font-weight": 700 }, svg).textContent = "eu";
    el("text", { x: 66, y: 52, "font-family": "JetBrains Mono, monospace", "font-size": 10, fill: BR, "font-weight": 700 }, svg).textContent = "você";
    const travelers = [];
    [[pMain, MAIN], [pBr, BR]].forEach(([p, c], j) => {
      for (let i = 0; i < 2; i++) travelers.push({ p, len: p.getTotalLength(), ph: i / 2 + j * 0.25, dot: el("circle", { r: 3, fill: "#fff", filter: "url(#soft)" }, svg) });
    });
    const heart = el("g", {}, svg);
    el("path", { d: K.heartPath(28), fill: "#ff3d7f", stroke: "#fff", "stroke-width": 2.5, "stroke-linejoin": "round" }, heart);
    el("path", { d: K.heartPath(28), fill: "#ff6fa8", opacity: 0.5, transform: "translate(-3,-3) scale(.6)" }, heart);
    const halo = el("path", { d: K.heartPath(34), fill: "#ff6fa8", filter: "url(#glow)", opacity: 0.6 }, svg);
    svg.appendChild(heart);
    el("path", { d: "M 160 104 L 190 104", stroke: "#ff9cc4", "stroke-width": 4, "stroke-linecap": "round", "stroke-dasharray": "1 8" }, svg);
    const T = K.title(svg, { text: "Feliz Dia dos Namorados", sub: "git merge --no-ff \"nós dois\"", x: 432, y: 74, size: 39, font: "Poppins, sans-serif", weight: 800, fill: "#ff6fa8", glow: "#ff6fa8", glowOp: 0.35, shine: "#ffe0ef", subFill: "#ffe0ef", subFont: "JetBrains Mono, monospace", subWeight: 700, subSize: 15, halfW: 240,
      sparks: [[200, 46, 0.4, "#ffd0e4"], [664, 50, 1.4], [270, 104, 2.4, "#ffd0e4"], [590, 104, 3.3]] });
    return (t) => {
      st(t); hearts(t);
      for (const tr of travelers) {
        const u = (t / 2 + tr.ph) % 1, pt = tr.p.getPointAtLength(u * tr.len);
        set(tr.dot, { cx: f1(pt.x), cy: f1(pt.y), opacity: f1(Math.min(1, Math.sin(Math.PI * u) * 3)) });
      }
      const ph = t % 1;
      const beat = Math.exp(-Math.pow((ph - 0.05) * 14, 2)) * 0.2 + Math.exp(-Math.pow((ph - 0.28) * 14, 2)) * 0.13;
      set(heart, { transform: `translate(150,108) scale(${f1(1 + beat)})` });
      set(halo, { transform: `translate(150,108) scale(${f1(1 + beat * 1.6)})`, opacity: f1(0.35 + beat * 2) });
      T.render(t);
    };
  });

  // ---------- Leap Day ----------
  add("leap_day", (svg) => {
    K.bg(svg, "#10213a", "#1e3a5f");
    const st = K.stars(svg, 26, 29, 80, "#e3f1ff");
    const fire = K.fall(el("g", {}, svg), { n: 10, seed: 229, kind: "ember", colors: ["#d4ff6a", "#fff38a"], size: [1, 1.8], rise: true, top: 40, bottom: 130, per: [1], sway: 12, fade: true });
    // lago
    const water = el("path", { d: "M 0 128 C 140 124 260 130 400 127 C 560 124 700 130 830 126 L 830 150 L 0 150 Z", fill: "#1b5577" }, svg);
    const ripples = [0, 1, 2, 3].map((i) => el("path", { fill: "none", stroke: "#9ad1ff", "stroke-width": 1, opacity: 0.4 }, svg));
    const PADS = [40, 118, 196];
    PADS.forEach((x) => {
      el("path", { d: `M ${x} 140 m -24 0 a 24 7 0 1 0 48 0 a 24 7 0 1 0 -48 0 Z M ${x} 140 L ${x + 20} 136 L ${x + 22} 141 Z`, fill: "#3fa35a", stroke: "#1f5c32", "stroke-width": 1.4, "fill-rule": "evenodd" }, svg);
    });
    [[300, 141, 10], [560, 139, 8], [640, 142, 12]].forEach(([x, y, r]) => el("ellipse", { cx: x, cy: y, rx: r, ry: r * 0.3, fill: "#2f8a4a", opacity: 0.8 }, svg));
    const splash = el("ellipse", { fill: "none", stroke: "#cfe9ff", "stroke-width": 1.4 }, svg);
    // sapo
    const frog = el("g", {}, svg);
    const fb = el("g", {}, frog);
    el("ellipse", { cx: -10, cy: -4, rx: 7, ry: 4.5, fill: "#3fae4f", stroke: INK, "stroke-width": 1.6 }, fb);
    el("ellipse", { cx: 10, cy: -4, rx: 7, ry: 4.5, fill: "#3fae4f", stroke: INK, "stroke-width": 1.6 }, fb);
    el("ellipse", { cx: 0, cy: -11, rx: 14, ry: 10, fill: "#6bd36b", stroke: INK, "stroke-width": 1.8 }, fb);
    el("ellipse", { cx: 0, cy: -7, rx: 9, ry: 5, fill: "#c9f2a8" }, fb);
    const feyes = [-6, 6].map((x) => {
      el("circle", { cx: x, cy: -21, r: 5, fill: "#6bd36b", stroke: INK, "stroke-width": 1.6 }, fb);
      el("circle", { cx: x, cy: -21, r: 3.3, fill: "#fff" }, fb);
      return el("circle", { cx: x + 1, cy: -21, r: 1.8, fill: INK }, fb);
    });
    el("path", { d: "M -6 -12 Q 0 -8 6 -12", fill: "none", stroke: INK, "stroke-width": 1.4, "stroke-linecap": "round" }, fb);
    // folhinha 29
    const cal = el("g", {}, svg);
    el("rect", { x: 696, y: 22, width: 92, height: 98, rx: 7, fill: "#ffffff", stroke: "#0b1a2e", "stroke-width": 2 }, cal);
    el("rect", { x: 696, y: 22, width: 92, height: 26, rx: 7, fill: "#e5484d" }, cal);
    el("rect", { x: 696, y: 40, width: 92, height: 8, fill: "#e5484d" }, cal);
    el("text", { x: 742, y: 41, "text-anchor": "middle", "font-family": "Oswald, sans-serif", "font-weight": 700, "font-size": 15, fill: "#fff", "letter-spacing": 2 }, cal).textContent = "FEB";
    const num = el("text", { x: 742, y: 104, "text-anchor": "middle", "font-family": "Oswald, sans-serif", "font-weight": 700, "font-size": 52, fill: "#1e3a5f" }, cal);
    num.textContent = "29";
    [716, 768].forEach((x) => el("rect", { x: x - 3, y: 14, width: 6, height: 16, rx: 3, fill: "#9aa9bb", stroke: "#0b1a2e", "stroke-width": 1.2 }, cal));
    const calSpark = [[690, 30, 0.95], [794, 64, 1.95], [700, 118, 2.95], [792, 24, 3.95]].map(([x, y, t0]) => ({ p: el("path", { d: K.sparkle(6), fill: "#fff6c4" }, svg), x, y, t0 }));
    const T = K.title(svg, { text: "Happy Leap Day", sub: "February 29: the date your tests forgot", x: 442, y: 74, size: 46, font: "Outfit, sans-serif", weight: 800, fill: "#9ad1ff", glow: "#9ad1ff", glowOp: 0.3, shine: "#ffffff", subFill: "#e3f1ff", subFont: "Outfit, sans-serif", subWeight: 500, subSize: 16, halfW: 190,
      sparks: [[268, 46, 0.5], [618, 50, 1.5, "#9ad1ff"], [600, 104, 2.6]] });
    const LAND = [0.9, 1.9, 2.9, 3.9];
    return (t) => {
      st(t); fire(t);
      const x = keys(t, [[0, PADS[0]], [0.4, PADS[0]], [0.9, PADS[1], E.inOut], [1.4, PADS[1]], [1.9, PADS[2], E.inOut], [2.4, PADS[2]], [2.9, PADS[1], E.inOut], [3.4, PADS[1]], [3.9, PADS[0], E.inOut], [4, PADS[0]]]);
      let hop = 0, j = 0;
      for (const a of LAND) { const u = (t - (a - 0.5)) / 0.5; if (u > 0 && u < 1) { hop = 32 * Math.sin(Math.PI * u); j = Math.sin(Math.PI * u); } }
      const squash = LAND.reduce((s, a) => s + Math.max(0, spring(wrap(t - a), 0, 0.12, 3, 7)), 0);
      const dir = t < 2.15 || t > 3.95 ? 1 : -1;
      set(frog, { transform: `translate(${f1(x)},${f1(138 - hop * 1.25)}) scale(${dir * 1.35},1.35)` });
      set(fb, { transform: `scale(${f1(1 - 0.08 * j + squash)},${f1(1 + 0.14 * j - squash)}) rotate(${f1(-12 * j * Math.cos(Math.PI * 0))})` });
      const bl = blink(t, 0.2) + blink(t, 2.5);
      feyes.forEach((e) => set(e, { r: f1(Math.max(0.3, 1.8 * (1 - bl))) }));
      ripples.forEach((rp, i) => {
        const u = wrap(t - LAND[i]) / 0.9;
        const lx = [PADS[1], PADS[2], PADS[1], PADS[0]][i];
        if (u < 1) set(rp, { d: `M ${lx - 30 - 16 * u} ${f1(143 + u * 2)} a ${f1(30 + 16 * u)} ${f1(5 + 2 * u)} 0 1 0 ${f1(60 + 32 * u)} 0 a ${f1(30 + 16 * u)} ${f1(5 + 2 * u)} 0 1 0 ${f1(-60 - 32 * u)} 0`, opacity: f1(0.6 * (1 - u)) });
        else set(rp, { opacity: 0 });
      });
      const cb = LAND.reduce((s, a) => s + spring(wrap(t - a), 0, 3, 2.6, 5), 0);
      set(cal, { transform: `rotate(${f1(cb)},742,22)` });
      calSpark.forEach((s) => { const u = wrap(t - s.t0) / 0.5, k = u < 1 ? Math.sin(Math.PI * u) : 0; set(s.p, { transform: `translate(${s.x},${s.y}) scale(${f1(k)})` }); });
      T.render(t);
    };
  });
})();
