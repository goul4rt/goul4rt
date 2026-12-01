// Lote 1: ano_novo, programador, independencia, carnaval, sao_joao, star_wars, pi_day, grace_hopper
(function () {
  const K = window.PolarBanner.kit;
  const { el, set, rng, E, keys, spring, clamp, wrap, TAU, D, W, H, sin01, INK } = K;
  const add = window.PolarBanner.add;

  // ---------------------------------------------------------------- Ano Novo
  add("ano_novo", (svg) => {
    K.bg(svg, "#0d0821", "#2a1155");
    const st = K.stars(svg, 46, 3, 100);
    const fw = K.fireworks(svg, [
      { t0: 0.0, x: 92, y: 40, col: "#ffd166", R: 36 },
      { t0: 1.0, x: 700, y: 34, col: "#ff5e7e", R: 38 },
      { t0: 2.0, x: 196, y: 28, col: "#6ee7f9", R: 30 },
      { t0: 3.0, x: 610, y: 30, col: "#b388ff", R: 30 },
    ]);
    // horizonte com janelas acesas
    const r = rng(9), wins = [];
    const city = el("g", {}, svg);
    for (let x = -4; x < W; ) {
      const w = 20 + r() * 26, edge = Math.min(x, W - x) / (W / 2);
      const h = 14 + r() * 14 + (1 - edge) * 28;
      el("rect", { x, y: H - h, width: w - 2, height: h + 2, fill: "#1a0d3d" }, city);
      for (let wy = H - h + 5; wy < H - 4; wy += 7)
        for (let wx = x + 4; wx < x + w - 6; wx += 6)
          if (r() < 0.45) wins.push({ c: el("rect", { x: wx, y: wy, width: 2.6, height: 3.2, fill: r() < 0.7 ? "#ffd98a" : "#9fe8ff" }, city), ph: r(), p: K.per(r, [1, 2, 4]) });
      x += w;
    }
    // taças
    const glasses = [];
    const gg = el("g", {}, svg);
    for (const s of [-1, 1]) {
      const g = el("g", {}, gg), lq = el("g", {}, g);
      el("path", { d: "M -9 -46 L 9 -46 L 7 -16 Q 0 -10 -7 -16 Z", fill: "rgba(255,255,255,.16)", stroke: "#f3e9ff", "stroke-width": 1.6, "stroke-linejoin": "round" }, g);
      el("path", { d: "M -8.2 -36 L 8.2 -36 L 7 -16 Q 0 -10 -7 -16 Z", fill: "#ffcf5a", opacity: 0.9 }, lq);
      el("path", { d: "M 0 -13 L 0 6 M -8 7 L 8 7", stroke: "#f3e9ff", "stroke-width": 1.8, "stroke-linecap": "round" }, g);
      const bub = [0, 1, 2].map((i) => el("circle", { r: 1, fill: "#fff" }, g));
      glasses.push({ g, s, bub });
    }
    const splash = [];
    for (let i = 0; i < 9; i++) splash.push(el("circle", { r: 1.6, fill: i % 2 ? "#ffd166" : "#fff" }, svg));
    const conf = K.fall(svg, { n: 26, seed: 4, kind: "conf", colors: ["#ffd166", "#ff5e7e", "#6ee7f9", "#b388ff"], size: [2, 3.4] });
    const T = K.title(svg, { text: "Happy New Year", sub: "New year, new commits, new features", fill: "#ffd166", glow: "#ffb000", shine: "#ffffff", subFill: "#e8dcff", font: "Outfit, sans-serif", size: 48, y: 78, subY: 104, halfW: 180, sparks: [[262, 50, 0.4], [570, 46, 1.6], [300, 96, 2.6], [548, 94, 3.5]] });
    return (t) => {
      st(t); fw(t); conf(t); T.render(t);
      wins.forEach((w) => set(w.c, { opacity: (0.35 + 0.65 * (sin01(t / w.p + w.ph) > 0.3 ? 1 : 0.2)).toFixed(2) }));
      const lean = keys(t, [[0, 0], [1.1, 0], [1.45, 1, E.in2], [1.55, 0.86, E.out3], [2.3, 0, E.inOut], [4, 0]]);
      const hit = spring(t, 1.45, 3, 4, 6);
      glasses.forEach(({ g, s, bub }) => {
        set(g, { transform: `translate(${762 + s * (20 - lean * 10)},128) rotate(${(-s * (8 + lean * 14) + hit * s).toFixed(2)})` });
        bub.forEach((b, i) => { const u = (t * 1.5 + i / 3) % 1; set(b, { cx: (-3 + i * 3).toFixed(1), cy: (-18 - u * 16).toFixed(1), opacity: u > 0.85 ? 0 : 0.9 }); });
      });
      const u = clamp((t - 1.45) / 0.7);
      splash.forEach((c, i) => {
        const a = -Math.PI / 2 + (i - 4) * 0.28;
        set(c, { cx: (762 + Math.cos(a) * 26 * E.out3(u)).toFixed(1), cy: (88 + Math.sin(a) * 26 * E.out3(u) + 22 * u * u).toFixed(1), opacity: t > 1.45 && u < 1 ? (1 - u).toFixed(2) : 0 });
      });
    };
  });

  // ---------------------------------------------------------------- Dia do Programador
  add("programador", (svg) => {
    K.bg(svg, "#07100a", "#0f2416");
    const r = rng(17), cols = [];
    const rain = el("g", { opacity: 0.32 }, svg);
    const CH = "01{}<>/=;$#0x1F".split("");
    for (let x = 6; x < W; x += 19) {
      const g = el("g", {}, rain), n = 8 + Math.floor(r() * 5), txt = [];
      for (let i = 0; i < n; i++) {
        const c = el("text", { x, y: i * 13, "font-family": "JetBrains Mono, monospace", "font-size": 11, "font-weight": 700, fill: i === n - 1 ? "#d9ffe3" : "#3ddc84", opacity: (0.2 + (0.8 * i) / n).toFixed(2) }, g);
        c.textContent = CH[Math.floor(r() * CH.length)];
        txt.push(c);
      }
      cols.push({ g, n, ph: r(), p: K.per(r, [1, 2]) });
    }
    // terminal
    const term = el("g", { transform: "translate(24,26)" }, svg);
    el("rect", { x: 0, y: 0, width: 206, height: 100, rx: 7, fill: "#06120a", stroke: "#2a6a3e", "stroke-width": 1.5 }, term);
    el("path", { d: "M 0 7 Q 0 0 7 0 L 199 0 Q 206 0 206 7 L 206 14 L 0 14 Z", fill: "#123a20" }, term);
    ["#ff5f56", "#ffbd2e", "#27c93f"].forEach((c, i) => el("circle", { cx: 9 + i * 9, cy: 7, r: 2.8, fill: c }, term));
    const clip = el("clipPath", { id: "tclip" }, K.defs(svg));
    el("rect", { x: 0, y: 16, width: 206, height: 82 }, clip);
    const body = el("g", { "clip-path": "url(#tclip)" }, term);
    const LINES = ["$ git commit -m \"day 256\"", "[main 0x100] 1 file changed", "$ npm test", "✓ 256 passing (0.1s)"];
    const rows = [0, 1, 2, 3, 4].map(() => el("text", { x: 8, "font-family": "JetBrains Mono, monospace", "font-size": 9.5, fill: "#9dffb8" }, body));
    const caret = el("rect", { width: 5.5, height: 10, fill: "#7cff9b" }, body);
    // título monoespaçado com glitch
    const size = 31, text = "Happy Programmer's Day", cx = 530;
    const glitch = el("g", {}, svg);
    const gA = el("text", { x: cx, y: 78, "text-anchor": "middle", "font-family": "JetBrains Mono, monospace", "font-weight": 800, "font-size": size, fill: "#ff3d7f", opacity: 0 }, glitch);
    const gB = el("text", { x: cx, y: 78, "text-anchor": "middle", "font-family": "JetBrains Mono, monospace", "font-weight": 800, "font-size": size, fill: "#2de2ff", opacity: 0 }, glitch);
    gA.textContent = gB.textContent = text;
    const T = K.title(svg, { text, x: cx, y: 78, size, font: "JetBrains Mono, monospace", weight: 800, ls: 0, fill: "#7cff9b", glow: "#3ddc84", shine: "#eafff0", sub: "Day 256 of the year, 0x100 in hex", subFont: "JetBrains Mono, monospace", subWeight: 500, subSize: 13, subFill: "#b9f5c8", subY: 104, halfW: 210 });
    const tw = text.length * 0.6 * size;
    const cursor = el("rect", { x: cx + tw / 2 + 5, y: 56, width: 14, height: 26, fill: "#7cff9b" }, svg);
    return (t) => {
      cols.forEach((c) => { const u = (t / c.p + c.ph) % 1; set(c.g, { transform: `translate(0,${(-c.n * 13 + u * (H + c.n * 13 + 10)).toFixed(1)})` }); });
      // log que rola: uma linha nova por segundo, digitada em 0.5 s
      const k = Math.floor(t), f = t - k, sc = E.inOut(clamp(f / 0.22));
      rows.forEach((row, i) => {
        const idx = (k + i) % 4, isNew = i === 4;
        const y = 30 + (i - sc) * 15 + 4;
        let s = LINES[idx];
        if (isNew) s = s.slice(0, Math.floor(s.length * clamp((f - 0.22) / 0.5)));
        row.textContent = s;
        set(row, { y: (y - 15 + 15).toFixed(1), fill: s.startsWith("✓") ? "#7cff9b" : s.startsWith("$") ? "#e8ffe9" : "#8fd9a4" });
        if (isNew) set(caret, { x: (8 + s.length * 5.7).toFixed(1), y: (y - 9).toFixed(1), opacity: f > 0.75 && (t * 2) % 1 > 0.5 ? 0 : 1 });
      });
      T.render(t);
      const g = t > 2.0 && t < 2.2;
      const j = g ? (Math.floor(t * 30) % 2 ? 2 : -2) : 0;
      set(gA, { opacity: g ? 0.8 : 0, x: cx - 3 + j });
      set(gB, { opacity: g ? 0.8 : 0, x: cx + 3 - j });
      set(T.main, { x: cx + j });
      set(cursor, { opacity: (t * 2) % 1 < 0.5 ? 1 : 0 });
    };
  });

  // ---------------------------------------------------------------- Independência
  add("independencia", (svg) => {
    K.bg(svg, "#00602a", "#002776");
    const d = K.defs(svg);
    // bandeira (120×84) como símbolo, recortada em fatias que ondulam
    const fl = el("g", { id: "flagBR" }, d);
    el("rect", { x: 0, y: 0, width: 120, height: 84, fill: "#009c3b" }, fl);
    el("path", { d: "M 60 8 L 112 42 L 60 76 L 8 42 Z", fill: "#ffdf00" }, fl);
    el("circle", { cx: 60, cy: 42, r: 21, fill: "#002776" }, fl);
    el("path", { d: "M 39.5 38 Q 60 31 80.6 45", fill: "none", stroke: "#fff", "stroke-width": 4 }, fl);
    const r = rng(2);
    for (let i = 0; i < 14; i++) el("circle", { cx: 46 + r() * 28, cy: 44 + r() * 14, r: 0.9, fill: "#fff" }, fl);
    el("rect", { x: 33, y: 12, width: 5, height: 150, rx: 2, fill: "#d9d9d9" }, svg);
    el("circle", { cx: 35.5, cy: 11, r: 4.5, fill: "#ffdf00", stroke: "#a88b00", "stroke-width": 1 }, svg);
    const strips = [], N = 48, sw = 120 / N;
    for (let i = 0; i < N; i++) {
      const cp = el("clipPath", { id: "fs" + i }, d);
      el("rect", { x: i * sw - 0.6, y: -2, width: sw + 1.2, height: 88 }, cp);
      const g = el("g", {}, svg);
      el("use", { href: "#flagBR", "clip-path": `url(#fs${i})` }, g);
      const shade = el("rect", { x: i * sw - 0.6, y: 0, width: sw + 1.2, height: 84, fill: "#000", "clip-path": `url(#fs${i})` }, g);
      strips.push({ g, shade, i });
    }
    const conf = K.fall(svg, { n: 30, seed: 8, kind: "conf", colors: ["#ffdf00", "#009c3b", "#ffffff", "#3e7bfa"], size: [2, 3.4] });
    const fw = K.fireworks(svg, [{ t0: 0.4, x: 792, y: 40, col: "#ffdf00", R: 28 }, { t0: 2.4, x: 752, y: 30, col: "#7cff9b", R: 22 }]);
    const T = K.title(svg, { text: "Independência do Brasil", sub: "Desenvolvendo o futuro do Brasil", font: "Montserrat, sans-serif", weight: 900, size: 36, ls: "-0.3", fill: "#ffdf00", glow: "#ffdf00", glowOp: 0.3, shine: "#ffffff", subFill: "#ffffff", x: 450, y: 80, subY: 105, halfW: 240, sparks: [[216, 52, 0.4], [688, 50, 1.5], [252, 98, 2.6]] });
    return (t) => {
      strips.forEach(({ g, shade, i }) => {
        const x = i * sw, amp = 7 * (x / 120);
        const ph = TAU * (x / 70 - t / 1);
        const dy = amp * Math.sin(ph), slope = Math.cos(ph) * (x / 120);
        set(g, { transform: `translate(${38 + x * 0.002},${(20 + dy).toFixed(2)})` });
        set(shade, { opacity: (0.16 * Math.abs(slope)).toFixed(3), fill: slope > 0 ? "#ffffff" : "#000000" });
      });
      conf(t); fw(t); T.render(t);
    };
  });

  // ---------------------------------------------------------------- Carnaval
  add("carnaval", (svg) => {
    K.bg(svg, "#3b0a45", "#0a3d62");
    // serpentinas penduradas
    const SP = [[22, 120, "#ff4fa3"], [70, 70, "#ffd23f"], [150, 46, "#4fe3ff"], [228, 34, "#7cff9b"], [620, 34, "#ffd23f"], [690, 52, "#ff8a3d"], [768, 96, "#4fe3ff"], [812, 130, "#ff4fa3"]];
    const serp = SP.map(([x, len, col], i) => ({ p: el("path", { fill: "none", stroke: col, "stroke-width": 3, "stroke-linecap": "round" }, svg), x, len, i }));
    const conf = K.fall(svg, { n: 44, seed: 12, kind: "conf", colors: ["#ffd23f", "#ff4fa3", "#4fe3ff", "#7cff9b", "#ff8a3d", "#ffffff"], size: [1.8, 3.2] });
    function mask(x, y, col, col2) {
      const g = el("g", {}, svg), inner = el("g", {}, g);
      [[-30, -16, -50, "#ffd23f"], [-22, -20, -30, col2], [-36, -10, -66, "#ff4fa3"]].forEach(([fx, fy, a, c]) =>
        el("ellipse", { cx: 0, cy: -16, rx: 5, ry: 18, fill: c, stroke: INK, "stroke-width": 1.2, transform: `translate(${fx},${fy}) rotate(${a})` }, inner));
      el("path", { d: "M -42 -8 C -42 -30 -12 -28 0 -16 C 12 -28 42 -30 42 -8 C 42 14 20 24 0 10 C -20 24 -42 14 -42 -8 Z", fill: col, stroke: INK, "stroke-width": 2.2, "stroke-linejoin": "round" }, inner);
      el("path", { d: "M -34 -8 C -32 -18 -14 -18 -10 -8 C -14 0 -30 2 -34 -8 Z M 34 -8 C 32 -18 14 -18 10 -8 C 14 0 30 2 34 -8 Z", fill: "#1a0820" }, inner);
      const r = rng(x | 0);
      for (let i = 0; i < 12; i++) el("circle", { cx: -36 + r() * 72, cy: -20 + r() * 34, r: 1.1, fill: "#fff", opacity: 0.85 }, inner);
      el("path", { d: "M -38 2 C -24 16 24 16 38 2", fill: "none", stroke: col2, "stroke-width": 3, "stroke-linecap": "round" }, inner);
      return { g, x, y };
    }
    const masks = [mask(96, 92, "#ff4fa3", "#4fe3ff"), mask(724, 96, "#ffd23f", "#b388ff")];
    const T = K.title(svg, { text: "Happy Carnival", sub: "It's time to code and samba", font: "Poppins, sans-serif", weight: 900, size: 46, fill: "#ffd23f", glow: "#ff4fa3", glowOp: 0.45, shine: "#ffffff", subFill: "#ffe8f6", x: 412, y: 80, subY: 106, halfW: 175, sparks: [[262, 48, 0.3], [560, 52, 1.4], [292, 100, 2.5], [532, 100, 3.4]] });
    return (t) => {
      serp.forEach(({ p, x, len, i }) => {
        let d = "";
        for (let y = 0; y <= len; y += 2) {
          const xx = x + 7 * Math.sin(TAU * (y / 16 - t / 2) + i) * (0.4 + (y / len) * 0.6);
          d += (y ? " L " : "M ") + xx.toFixed(1) + " " + y;
        }
        set(p, { d });
      });
      conf(t); T.render(t);
      masks.forEach((m, i) => {
        const b = Math.sin(TAU * (t / 1 + i * 0.5));
        set(m.g, { transform: `translate(${m.x},${(m.y - 4 * Math.abs(b)).toFixed(1)}) rotate(${(8 * Math.sin(TAU * (t / 2 + i * 0.25))).toFixed(1)})` });
      });
    };
  });

  // ---------------------------------------------------------------- São João
  add("sao_joao", (svg) => {
    K.bg(svg, "#1f0d05", "#5a2a0c");
    const st = K.stars(svg, 30, 21, 70);
    const bt = K.bunting(svg, { hooks: [-10, 300, 560, 840], sag: 16, y: 1, step: 22, w: 15, h: 19, colors: ["#ff4d4d", "#ffcc4d", "#4dd2ff", "#7ddc6b", "#ff8ad8"] });
    // fogueira
    const fx = 748, fy = 140;
    const glowC = el("circle", { cx: fx, cy: fy - 18, r: 46, fill: "#ff8a2a", filter: "url(#big)" }, svg);
    el("ellipse", { cx: fx, cy: fy + 4, rx: 70, ry: 8, fill: "#2a1206", opacity: 0.6 }, svg);
    const flames = [["#ff3d1f", 1, 34], ["#ff8a1f", 0.78, 26], ["#ffd23f", 0.55, 18]].map(([c, s, w]) => ({ p: el("path", { fill: c }, svg), s, w }));
    [[-1, "#6b3a1c"], [1, "#7d4521"]].forEach(([k, c]) => el("rect", { x: -30, y: -5, width: 60, height: 10, rx: 5, fill: c, stroke: "#3b1d0b", "stroke-width": 1.5, transform: `translate(${fx},${fy}) rotate(${k * 18})` }, svg));
    const emb = K.fall(svg, { n: 16, seed: 5, kind: "ember", colors: ["#ffb347", "#ffd23f", "#ff6a2a"], size: [0.9, 1.8], rise: true, x0: fx - 34, w: 68, top: 10, bottom: fy - 10, sway: 10, spin: false, fade: true });
    // O Polar de chapéu de palha segurando milho
    const bear = K.polar(svg, {
      x: 12, y: -8, s: 0.34,
      hat: (B) => {
        const g = el("g", {}, B.front);
        el("path", { d: "M -62 -78 C -60 -150 60 -150 62 -78 Z", fill: "#e9c46a", stroke: INK, "stroke-width": 7, "stroke-linejoin": "round" }, g);
        el("path", { d: "M -60 -96 C -20 -86 20 -86 60 -96 L 62 -80 C 20 -70 -20 -70 -62 -80 Z", fill: "#d62828", stroke: INK, "stroke-width": 5, "stroke-linejoin": "round" }, g);
        el("path", { d: "M -40 -128 L -30 -112 M -10 -136 L -6 -118 M 18 -134 L 14 -116 M 40 -124 L 32 -110", stroke: "#b8862b", "stroke-width": 5, "stroke-linecap": "round" }, g);
        el("ellipse", { cx: 0, cy: -76, rx: 134, ry: 24, fill: "#f2d283", stroke: INK, "stroke-width": 7 }, g);
        el("path", { d: "M -110 -78 Q 0 -60 110 -78", fill: "none", stroke: "#c99a3c", "stroke-width": 4 }, g);
        return (t) => set(g, { transform: `rotate(${(-6 + 3 * Math.sin(TAU * (t - 0.3) / 2)).toFixed(2)},0,-80)` });
      },
      prop: (B) => {
        const g = el("g", {}, B.props);
        el("path", { d: "M -14 40 C -40 10 -36 -30 -20 -50 C -22 -20 -16 10 0 34 Z", fill: "#7ddc6b", stroke: INK, "stroke-width": 5, "stroke-linejoin": "round" }, g);
        el("ellipse", { cx: 0, cy: -10, rx: 26, ry: 52, fill: "#ffd23f", stroke: INK, "stroke-width": 6 }, g);
        for (let y = -52; y < 36; y += 11) for (let x = -18; x <= 18; x += 9) if (Math.abs(x) < 26 * Math.sqrt(Math.max(0, 1 - ((y + 10) / 52) ** 2)) - 4) el("ellipse", { cx: x, cy: y, rx: 3.6, ry: 4.2, fill: "#ffb000", opacity: 0.85 }, g);
        el("path", { d: "M 14 40 C 40 10 36 -30 20 -50 C 22 -20 16 10 0 34 Z", fill: "#5fc24f", stroke: INK, "stroke-width": 5, "stroke-linejoin": "round" }, g);
        return (t) => set(g, { transform: `translate(0,${(112 + 3 * Math.sin(TAU * t / 2)).toFixed(1)}) rotate(${(6 * Math.sin(TAU * (t - 0.2) / 2)).toFixed(1)})` });
      },
      act: (t) => ({ happyR: keys(t, [[0, 0], [2.6, 0], [2.72, 1, E.out3], [3.1, 1], [3.24, 0], [4, 0]]) > 0.5 ? 1 : 0, cheek: 0.1, paws: [[-48, 134, -14], [48, 134, 14]] }),
    });
    const T = K.title(svg, { text: "Happy São João", sub: "Let's code to the sound of forró", font: "Poppins, sans-serif", weight: 800, size: 44, fill: "#ffcc4d", glow: "#ff8a2a", glowOp: 0.4, shine: "#fff6d6", subFill: "#ffe3c4", x: 430, y: 84, subY: 109, halfW: 170, sparks: [[290, 56, 0.5], [574, 60, 1.6], [318, 104, 2.7]] });
    return (t) => {
      st(t); bt(t); emb(t); bear(t); T.render(t);
      const fl = 0.85 + 0.15 * Math.sin(TAU * t * 2) * Math.sin(TAU * t * 1);
      set(glowC, { opacity: (0.45 + 0.2 * fl).toFixed(2) });
      flames.forEach((f, i) => {
        const h = (40 + 6 * Math.sin(TAU * (t * 2 + i * 0.3)) + 4 * Math.sin(TAU * (t * 4 + i))) * f.s;
        const lean = 5 * Math.sin(TAU * (t + i * 0.2)) + 3 * Math.sin(TAU * t * 4);
        const w = f.w;
        set(f.p, { d: `M ${fx - w / 2} ${fy - 2} C ${fx - w / 2 - 4} ${fy - h * 0.45} ${fx + lean - w * 0.2} ${fy - h * 0.7} ${fx + lean} ${fy - h} C ${fx + lean + w * 0.25} ${fy - h * 0.6} ${fx + w / 2 + 5} ${fy - h * 0.4} ${fx + w / 2} ${fy - 2} Z` });
      });
    };
  });

  // ---------------------------------------------------------------- 4 de maio
  add("star_wars", (svg) => {
    K.bg(svg, "#000000", "#0b0b1a");
    const cx = 415, cy = 70, r = rng(44), streaks = [];
    for (let i = 0; i < 110; i++) streaks.push({ l: el("line", { stroke: r() < 0.15 ? "#9fd8ff" : "#ffffff", "stroke-width": 0.6 + r() * 0.9, "stroke-linecap": "round" }, svg), a: r() * TAU, ph: r(), p: K.per(r, [1, 2]) });
    // planeta com anel
    const pl = el("g", { transform: "translate(92,96)" }, svg);
    el("path", { d: "M -56 6 A 58 14 -14 0 1 56 -6", fill: "none", stroke: "#e0b46a", "stroke-width": 4, opacity: 0.85 }, pl);
    el("circle", { r: 30, fill: K.grad(svg, "plg", ["#f0a35e", "#7a3b1a"]) }, pl);
    el("path", { d: "M -28 -8 Q 0 -2 28 -10 M -29 6 Q 0 12 29 4", stroke: "#c06a33", "stroke-width": 3, fill: "none", opacity: 0.6 }, pl);
    el("path", { d: "M 56 -6 A 58 14 -14 0 1 -56 6", fill: "none", stroke: "#ffd08a", "stroke-width": 4 }, pl);
    // duas espadas de luz cruzadas
    const sabers = [["#4fc3ff", 742, 146, 30], ["#ff3b3b", 792, 146, -30]].map(([c, x, y, a]) => {
      const g = el("g", {}, svg);
      el("rect", { x: -6, y: -100, width: 12, height: 100, rx: 6, fill: c, filter: "url(#glow)", opacity: 0.95 }, g);
      el("rect", { x: -3.2, y: -98, width: 6.4, height: 98, rx: 3.2, fill: c, opacity: 0.9 }, g);
      el("rect", { x: -1.6, y: -97, width: 3.2, height: 96, rx: 1.6, fill: "#ffffff" }, g);
      el("rect", { x: -3.5, y: -2, width: 7, height: 24, rx: 2, fill: "#b8bec7", stroke: "#4a4f57", "stroke-width": 1 }, g);
      el("rect", { x: -3.5, y: 6, width: 7, height: 3, fill: "#2b2f35" }, g);
      return { g, x, y, a };
    });
    const flare = el("circle", { cx: 767, cy: 103, r: 10, fill: "#fff6c8", filter: "url(#glow)" }, svg);
    const sparks = [0, 1, 2, 3, 4, 5].map(() => el("line", { stroke: "#fff3a0", "stroke-width": 1.4, "stroke-linecap": "round" }, svg));
    const T = K.title(svg, { text: "May the 4th be with you", sub: "May the Force be with your code", font: "Oswald, sans-serif", weight: 700, size: 42, ls: "1.5", fill: "#ffe81f", glow: "#ffe81f", glowOp: 0.35, shine: "#ffffff", subFill: "#d9d9d9", subFont: "Oswald, sans-serif", subWeight: 400, subLs: 1, subSize: 15, x: 420, y: 80, subY: 106, halfW: 200 });
    return (t) => {
      streaks.forEach((s) => {
        const u = (t / s.p + s.ph) % 1, d0 = 20 + u * u * 520, d1 = d0 * (1 - 0.12 - 0.2 * u);
        set(s.l, { x1: (cx + Math.cos(s.a) * d1).toFixed(1), y1: (cy + Math.sin(s.a) * d1 * 0.5).toFixed(1), x2: (cx + Math.cos(s.a) * d0).toFixed(1), y2: (cy + Math.sin(s.a) * d0 * 0.5).toFixed(1), opacity: (Math.min(1, u * 2.2) * 0.9).toFixed(2) });
      });
      sabers.forEach((s, i) => set(s.g, { transform: `translate(${s.x},${s.y}) rotate(${(s.a + (i ? -1 : 1) * 2.5 * Math.sin(TAU * t / 1)).toFixed(2)})` }));
      const pk = Math.pow(sin01(t / 1 - 0.25), 4);
      set(flare, { opacity: (0.35 + 0.65 * pk).toFixed(2), r: (6 + 8 * pk).toFixed(1) });
      const u = (t % 1) / 0.5;
      sparks.forEach((l, i) => {
        const a = -Math.PI / 2 + (i - 2.5) * 0.5, d0 = 4 + 18 * E.out3(clamp(u)), d1 = d0 + 6;
        set(l, { x1: (767 + Math.cos(a) * d0).toFixed(1), y1: (103 + Math.sin(a) * d0).toFixed(1), x2: (767 + Math.cos(a) * d1).toFixed(1), y2: (103 + Math.sin(a) * d1).toFixed(1), opacity: u < 1 ? (1 - u).toFixed(2) : 0 });
      });
      T.render(t);
    };
  });

  // ---------------------------------------------------------------- Dia do Pi
  add("pi_day", (svg) => {
    K.bg(svg, "#0d1b2a", "#1b3a5c");
    // dígitos correndo no alto (monoespaçado: largura exata, loop exato)
    const DIG = "3.14159265358979323846264338327950288419716939937510582097494459\u00a0\u00a0";
    const fs = 11, cw = fs * 0.6, Lw = DIG.length * cw;
    const mq = el("g", { opacity: 0.32 }, svg);
    for (let k = 0; k < 4; k++) { const tx = el("text", { x: k * Lw, y: 16, textLength: Lw, lengthAdjust: "spacing", "font-family": "Space Mono, monospace", "font-size": fs, fill: "#8fd3ff" }, mq); tx.textContent = DIG; }
    const mq2 = el("g", { opacity: 0.22 }, svg);
    for (let k = 0; k < 4; k++) { const tx = el("text", { x: k * Lw, y: 146, textLength: Lw, lengthAdjust: "spacing", "font-family": "Space Mono, monospace", "font-size": fs, fill: "#8fd3ff" }, mq2); tx.textContent = DIG; }
    // roda de diâmetro 1 desenrolando π
    const d = 28, R = d / 2, x0 = 30, base = 116;
    const wheelArea = el("g", {}, svg);
    el("line", { x1: 22, y1: base, x2: 150, y2: base, stroke: "#d6ecff", "stroke-width": 1.5 }, wheelArea);
    for (let i = 0; i <= 4; i++) {
      el("line", { x1: x0 + i * d, y1: base, x2: x0 + i * d, y2: base + 5, stroke: "#d6ecff", "stroke-width": 1.2 }, wheelArea);
      el("text", { x: x0 + i * d, y: base + 15, "text-anchor": "middle", "font-family": "Space Mono, monospace", "font-size": 8, fill: "#9cc4e6" }, wheelArea).textContent = i;
    }
    const trace = el("line", { x1: x0, y1: base, y2: base, stroke: "#ff5d73", "stroke-width": 3, "stroke-linecap": "round" }, wheelArea);
    const wheel = el("g", {}, wheelArea);
    el("circle", { r: R, fill: "rgba(143,211,255,.15)", stroke: "#8fd3ff", "stroke-width": 2 }, wheel);
    el("line", { x1: 0, y1: 0, x2: 0, y2: R, stroke: "#8fd3ff", "stroke-width": 1.2 }, wheel);
    el("circle", { cx: 0, cy: R, r: 3, fill: "#ff5d73" }, wheel);
    const piLbl = el("text", { x: x0 + Math.PI * d, y: base - 26, "text-anchor": "middle", "font-family": "Playfair Display, serif", "font-weight": 900, "font-size": 22, fill: "#ff5d73" }, wheelArea);
    piLbl.textContent = "π";
    // torta com fatia que sobe
    const pie = el("g", { transform: "translate(742,104)" }, svg);
    el("ellipse", { cx: 0, cy: 10, rx: 62, ry: 16, fill: "#0a1522", opacity: 0.5 }, pie);
    el("path", { d: "M -54 0 A 54 20 0 1 0 54 0 L 54 10 A 54 20 0 1 1 -54 10 Z", fill: "#c47a32" }, pie);
    el("path", { d: "M 0 0 L -54 0 A 54 20 0 1 0 54 0 A 54 20 0 0 0 26 -17.5 Z", fill: "#e8a54c", stroke: "#8a4f1a", "stroke-width": 1.5 }, pie);
    for (let i = 0; i < 9; i++) el("path", { d: `M ${-40 + i * 9} ${-4 + (i % 2) * 6} l 6 -2`, stroke: "#b06a26", "stroke-width": 1.6 }, pie);
    el("path", { d: "M 0 0 L 26 -17.5 A 54 20 0 0 1 54 0 Z", fill: "#7a2b3a" }, pie);
    const slice = el("g", {}, pie);
    el("path", { d: "M 0 0 L 26 -17.5 A 54 20 0 0 1 54 0 L 54 8 L 0 8 Z", fill: "#c47a32" }, slice);
    el("path", { d: "M 0 0 L 26 -17.5 A 54 20 0 0 1 54 0 Z", fill: "#f0b25a", stroke: "#8a4f1a", "stroke-width": 1.5 }, slice);
    el("text", { x: 30, y: -3, "text-anchor": "middle", "font-family": "Playfair Display, serif", "font-weight": 900, "font-size": 12, fill: "#7a2b3a" }, slice).textContent = "π";
    const steam = [0, 1, 2].map((i) => el("path", { fill: "none", stroke: "#ffffff", "stroke-width": 2, "stroke-linecap": "round", opacity: 0.35 }, pie));
    const T = K.title(svg, { text: "Happy Pi Day", sub: "π = 3.14159265358979…", font: "Poppins, sans-serif", weight: 800, size: 46, fill: "#8fd3ff", glow: "#4fb3ff", shine: "#ffffff", subFill: "#d6ecff", subFont: "Space Mono, monospace", subWeight: 400, subSize: 14, x: 418, y: 82, subY: 108, halfW: 160, sparks: [[278, 52, 0.4], [556, 56, 1.5], [300, 106, 2.6]] });
    return (t) => {
      const off = ((t / D) * Lw) % Lw;
      set(mq, { transform: `translate(${(-off).toFixed(2)},0)` });
      set(mq2, { transform: `translate(${(-Lw + off).toFixed(2)},0)` });
      const roll = E.inOut(clamp((t - 0.25) / 2.0)) * Math.PI * d;
      set(wheel, { transform: `translate(${(x0 + roll).toFixed(2)},${base - R}) rotate(${((roll / R) * 180 / Math.PI).toFixed(2)})` });
      set(trace, { x2: (x0 + roll).toFixed(2), opacity: roll > 0.5 ? 1 : 0 });
      const vis = t < 0.2 ? t / 0.2 : t > 3.6 ? Math.max(0, (3.95 - t) / 0.35) : 1;
      set(wheelArea, { opacity: vis.toFixed(2) });
      set(piLbl, { opacity: clamp((t - 2.25) / 0.2).toFixed(2), transform: `translate(0,${(4 * (1 - E.outBack(clamp((t - 2.25) / 0.35)))).toFixed(2)})` });
      const lift = keys(t, [[0, 0], [0.9, 0], [1.4, 1, E.outBack], [2.9, 1], [3.4, 0, E.inOut], [4, 0]]);
      set(slice, { transform: `translate(${(8 * lift).toFixed(1)},${(-22 * lift).toFixed(1)}) rotate(${(6 * lift).toFixed(1)},27,-6)` });
      steam.forEach((p, i) => {
        const u = (t / 2 + i / 3) % 1, x = -18 + i * 16, y = -18 - u * 26;
        set(p, { d: `M ${x} ${y + 10} q 4 -5 0 -10 q -4 -5 0 -10`, opacity: (0.4 * Math.sin(Math.PI * u)).toFixed(2) });
      });
      T.render(t);
    };
  });

  // ---------------------------------------------------------------- Grace Hopper
  add("grace_hopper", (svg) => {
    K.bg(svg, "#1b1e24", "#2c313a");
    // caderno de bordo com a mariposa colada
    const pg = el("g", { transform: "translate(28,22) rotate(-5)" }, svg);
    el("rect", { x: 0, y: 0, width: 132, height: 108, rx: 3, fill: "#f1e6c8", stroke: "#b9a77a", "stroke-width": 1.2 }, pg);
    for (let y = 16; y < 106; y += 10) el("line", { x1: 6, y1: y, x2: 126, y2: y, stroke: "#c9d6e8", "stroke-width": 0.8 }, pg);
    el("line", { x1: 22, y1: 0, x2: 22, y2: 108, stroke: "#e8a0a0", "stroke-width": 0.8 }, pg);
    const hand = { "font-family": "EB Garamond, serif", "font-style": "italic", "font-size": 8.5, fill: "#2b3a55" };
    el("text", { ...hand, x: 4, y: 13 }, pg).textContent = "1545";
    el("text", { ...hand, x: 26, y: 13 }, pg).textContent = "Relay #70 Panel F";
    el("text", { ...hand, x: 26, y: 23 }, pg).textContent = "(moth) in relay.";
    el("text", { ...hand, x: 26, y: 93 }, pg).textContent = "First actual case of";
    el("text", { ...hand, x: 26, y: 103 }, pg).textContent = "bug being found.";
    const moth = el("g", { transform: "translate(70,56)" }, pg);
    el("rect", { x: -34, y: -7, width: 68, height: 14, fill: "#fffbe8", opacity: 0.55, transform: "rotate(-8)" }, moth);
    const wings = [-1, 1].map((s) => el("path", { d: `M 0 0 C ${s * 10} -20 ${s * 30} -18 ${s * 28} -2 C ${s * 30} 10 ${s * 14} 16 0 6 Z`, fill: "#8a7358", stroke: "#4a3a28", "stroke-width": 1 }, moth));
    el("ellipse", { cx: 0, cy: 2, rx: 3, ry: 11, fill: "#4a3a28" }, moth);
    el("path", { d: "M -1 -8 Q -6 -18 -10 -20 M 1 -8 Q 6 -18 10 -20", stroke: "#4a3a28", "stroke-width": 1, fill: "none" }, moth);
    // válvulas
    const tubes = [];
    for (let i = 0; i < 4; i++) {
      const x = 706 + i * 30, g = el("g", {}, svg);
      const gl = el("ellipse", { cx: x, cy: 96, rx: 12, ry: 22, fill: "#ff9a3c", filter: "url(#glow)" }, g);
      el("path", { d: `M ${x - 11} 124 L ${x - 11} 82 Q ${x - 11} 62 ${x} 60 Q ${x + 11} 62 ${x + 11} 82 L ${x + 11} 124 Z`, fill: "rgba(200,230,255,.13)", stroke: "#a9c4dd", "stroke-width": 1.3 }, g);
      const fil = el("path", { d: `M ${x - 4} 118 L ${x - 4} 92 L ${x} 86 L ${x + 4} 92 L ${x + 4} 118`, fill: "none", stroke: "#ffcf7a", "stroke-width": 1.6 }, g);
      el("rect", { x: x - 13, y: 122, width: 26, height: 12, rx: 2, fill: "#3a3f48", stroke: "#1b1e24", "stroke-width": 1 }, g);
      tubes.push({ gl, fil, i });
    }
    el("rect", { x: 688, y: 133, width: 124, height: 8, rx: 2, fill: "#4a505b" }, svg);
    const T = K.title(svg, { text: "Happy Birthday, Grace Hopper", sub: "“The most dangerous phrase: we've always done it this way”", font: "Outfit, sans-serif", weight: 800, size: 34, fill: "#61afef", glow: "#61afef", glowOp: 0.3, shine: "#e8f4ff", subFill: "#d7dae0", subSize: 13.5, subWeight: 600, x: 430, y: 76, subY: 102, halfW: 245, sparks: [[196, 50, 0.6], [664, 46, 1.8]] });
    return (t) => {
      const flap = Math.abs(Math.sin(TAU * t * 2));
      wings.forEach((w) => set(w, { transform: `scale(${(0.55 + 0.45 * flap).toFixed(2)},1)` }));
      tubes.forEach(({ gl, fil, i }) => {
        const f = 0.7 + 0.3 * Math.sin(TAU * (t * 2 + i * 0.37)) * Math.sin(TAU * (t + i * 0.21));
        set(gl, { opacity: (0.25 + 0.35 * f).toFixed(2) });
        set(fil, { opacity: (0.6 + 0.4 * f).toFixed(2) });
      });
      T.render(t);
    };
  });
})();
