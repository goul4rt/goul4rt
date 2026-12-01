// Lote 2: video_game_day, valentines, april_fools, towel_day, back_future, earth_day, halloween, sexta_13
(function () {
  const K = window.PolarBanner.kit;
  const { D, TAU, el, set, rng, E, keys, spring, blink, clamp, wrap, W, H } = K;
  const add = window.PolarBanner.add;

  // sprite de pixels: rows de caracteres, pal { char: cor }
  function pix(parent, rows, s, pal, x = 0, y = 0) {
    const g = el("g", { transform: `translate(${x},${y})` }, parent);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) el("rect", { x: i * s, y: j * s, width: s + 0.05, height: s + 0.05, fill: c }, g);
      }
    });
    return g;
  }
  const tf = (x, y, r = 0, sx = 1, sy = 1) => `translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;

  // ---------------------------------------------------------------- video_game_day
  add("video_game_day", (svg) => {
    K.bg(svg, "#191a21", "#282a36");
    const st = K.stars(svg, 26, 41, 80, "#bd93f9");
    // nuvens pixeladas: padrão com período W/4, anda um período por volta
    const PER = W / 4;
    const clouds = el("g", { opacity: 0.32 }, svg);
    const C1 = ["..XXXX....", ".XXXXXXX..", "XXXXXXXXXX"], C2 = [".XXX...", "XXXXXX.", "XXXXXXX"];
    for (let k = -1; k < 6; k++) {
      pix(clouds, C1, 4, { X: "#6272a4" }, k * PER + 20, 22);
      pix(clouds, C2, 4, { X: "#6272a4" }, k * PER + 130, 44);
    }
    // chão de blocos (padrão de 40 px, anda 320 px por volta)
    const ground = el("g", {}, svg);
    for (let x = -40; x < W + 80; x += 20) {
      const alt = Math.round(x / 20) % 2 === 0;
      el("rect", { x, y: 128, width: 20, height: 22, fill: alt ? "#8a4b2a" : "#7a4024" }, ground);
      el("rect", { x, y: 128, width: 20, height: 5, fill: "#50fa7b" }, ground);
      el("rect", { x, y: 133, width: 20, height: 2, fill: "#2f8f4e" }, ground);
      el("rect", { x: x + (alt ? 4 : 12), y: 140, width: 4, height: 4, fill: "#5c2f19" }, ground);
      el("rect", { x: x + 19, y: 135, width: 1, height: 15, fill: "#5c2f19" }, ground);
    }
    // HUD
    const HEART = [".X.X.", "XXXXX", "XXXXX", ".XXX.", "..X.."];
    for (let i = 0; i < 3; i++) pix(svg, HEART, 2.4, { X: "#ff5555" }, 14 + i * 15, 10);
    const sc = el("text", { x: 816, y: 20, "text-anchor": "end", "font-family": "'Press Start 2P', monospace", "font-size": 8, fill: "#f8f8f2" }, svg);
    sc.textContent = "SCORE 000256";
    // moedas
    const COIN = [".YYYY.", "YYWYYY", "YWYYYO", "YWYYYO", "YWYYYO", "YYYYYO", ".YOOO."];
    const coins = [714, 748, 782].map((x, i) => {
      const g = el("g", {}, svg);
      pix(g, COIN, 3, { Y: "#f1fa8c", W: "#ffffff", O: "#d4a72c" }, -9, -10.5);
      return { g, x, i };
    });
    // título
    const T = K.title(svg, { text: "Happy Video Game Day", x: 425, y: 68, size: 21, font: "'Press Start 2P', monospace", weight: 400, ls: 0, fill: "#ff79c6", glow: "#ff79c6", glowOp: 0.3, shadow: [3, 3, "#000", 0.75], shine: "#ffffff", halfW: 220, sub: "Pause the game and push the code", subFont: "Space Mono, monospace", subSize: 13, subY: 96, subFill: "#f8f8f2", sparks: [[200, 46, 0.4, "#f1fa8c"], [652, 52, 1.9, "#8be9fd"]] });
    // herói (2 quadros) e o bug
    const TOP = ["...RRRR..", "..RRRRRRR", "..SSSES..", "..SSSSS..", "...SSS...", "..BBBBB..", ".BBBBBBB.", ".S.BBB.S."];
    const HP = { R: "#bd93f9", S: "#ffd0a0", E: "#191a21", B: "#ffb86c", P: "#44475a", K: "#f8f8f2" };
    const hero = el("g", {}, svg);
    const fA = pix(hero, [...TOP, "...PPP...", "..PP.PP..", ".KK...KK."], 4, HP);
    const fB = pix(hero, [...TOP, "...PPP...", "...PPP...", "...KKK..."], 4, HP);
    const BUG = ["..A..A..", "...AA...", "..GGGG..", ".GEGGEG.", "GGGDDGGG", "GGGDDGGG", ".GGDDGG."];
    const BP = { A: "#50fa7b", G: "#50fa7b", D: "#2a8a4a", E: "#191a21", L: "#2a8a4a" };
    const bug = el("g", {}, svg);
    const bA = pix(bug, [...BUG, ".L.L.L.L"], 4, BP), bB = pix(bug, [...BUG, "L.L.L.L."], 4, BP);
    const pop = el("text", { "text-anchor": "middle", "font-family": "'Press Start 2P', monospace", "font-size": 8, fill: "#f1fa8c" }, svg);
    pop.textContent = "+100";

    return (t) => {
      st(t);
      set(clouds, { transform: `translate(${(-(t / D) * PER).toFixed(2)},0)` });
      set(ground, { transform: `translate(${(-(((t / D) * 320) % 40)).toFixed(2)},0)` });
      coins.forEach((c) => {
        const k = [1, 0.66, 0.2, 0.66][(Math.floor(t / 0.125) + c.i) % 4];
        set(c.g, { transform: tf(c.x, 72 + 4 * Math.sin(TAU * (t / 2 + c.i * 0.2)), 0, k, 1) });
      });
      const ju = clamp((t - 3.12) / 0.62), jumping = t > 3.12 && t < 3.74;
      const jy = jumping ? -40 * 4 * ju * (1 - ju) : 0;
      const fr = jumping ? 0 : Math.floor(t / 0.125) % 2;
      set(fA, { opacity: fr ? 0 : 1 }); set(fB, { opacity: fr ? 1 : 0 });
      set(hero, { transform: tf(100, 84 + jy) });
      const bx = 850 - 217.5 * t;
      const bf = Math.floor(t / 0.1) % 2;
      set(bA, { opacity: bf ? 0 : 1 }); set(bB, { opacity: bf ? 1 : 0 });
      set(bug, { transform: tf(bx, 104) });
      const pu = clamp((t - 3.42) / 0.5);
      set(pop, { x: 118, y: (74 - 18 * E.out3(pu)).toFixed(1), opacity: t > 3.42 && t < 3.92 ? (1 - pu * pu).toFixed(2) : 0 });
      T.render(t);
    };
  });

  // ---------------------------------------------------------------- valentines
  add("valentines", (svg) => {
    K.bg(svg, "#3d0a24", "#6b1240");
    const hearts = K.fall(svg, { n: 26, kind: "heart", colors: ["#ff8fc7", "#ff4f8b", "#ffc1dc"], size: [2.2, 4.6], rise: true, fade: true, seed: 5, spin: false, sway: 10 });
    // ECG rolando (período 125 px por segundo)
    const P = 125, Y = 136;
    const beat = [[0, 0], [40, 0], [48, -4], [54, 0], [62, 0], [66, 5], [72, -20], [78, 8], [84, 0], [96, 0], [104, -5], [112, 0], [125, 0]];
    let d = "";
    for (let k = -1; k < Math.ceil(W / P) + 2; k++) beat.forEach(([x, y], i) => { d += (k === -1 && i === 0 ? "M " : " L ") + (k * P + x) + " " + (Y + y); });
    const fade = el("linearGradient", { id: "ecgf", x1: 0, y1: 0, x2: 1, y2: 0 }, K.defs(svg));
    [[0, 0], [0.12, 1], [0.8, 1], [1, 0]].forEach(([o, a]) => el("stop", { offset: o, "stop-color": "#fff", "stop-opacity": a }, fade));
    const m = el("mask", { id: "ecgm" }, K.defs(svg));
    el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#ecgf)" }, m);
    const ecgG = el("g", { mask: "url(#ecgm)" }, svg);
    const ecg = el("g", {}, ecgG);
    el("path", { d, fill: "none", stroke: "#ff4f8b", "stroke-width": 4, opacity: 0.5, filter: "url(#soft)" }, ecg);
    el("path", { d, fill: "none", stroke: "#ffc1dc", "stroke-width": 1.8, "stroke-linejoin": "round" }, ecg);
    // flecha (atrás do título)
    const arrow = el("g", {}, svg);
    el("line", { x1: -46, y1: 0, x2: 0, y2: 0, stroke: "#ffe0ef", "stroke-width": 2.4, "stroke-linecap": "round" }, arrow);
    el("path", { d: "M 0 0 L -9 -5 L -6 0 L -9 5 Z", fill: "#ffd23f" }, arrow);
    el("path", { d: "M -46 0 L -54 -6 L -42 -1 Z M -46 0 L -54 6 L -42 1 Z M -40 0 L -48 -6 L -36 -1 Z M -40 0 L -48 6 L -36 1 Z", fill: "#ff8fc7" }, arrow);
    const T = K.title(svg, { text: "Happy Valentine's Day", x: 372, y: 72, size: 42, font: "Playfair Display, serif", weight: 900, italic: true, ls: 0, fill: "#ff8fc7", glow: "#ff4f8b", shine: "#ffffff", halfW: 220, sub: "console.log(\"I ❤️ code\")", subFont: "JetBrains Mono, monospace", subSize: 14, subY: 100, subFill: "#ffe0ef", sparks: [[150, 40, 0.3], [600, 46, 1.7], [520, 100, 3.0]] });
    // coração grande
    const hg = el("g", {}, svg);
    const halo = el("path", { d: K.heartPath(58), fill: "#ff4f8b", filter: "url(#big)", opacity: 0.6 }, hg);
    el("path", { d: K.heartPath(52), fill: "#ff4f8b", stroke: "#7a0f3a", "stroke-width": 2 }, hg);
    el("path", { d: "M -14 -26 Q -21 -20 -19 -10", fill: "none", stroke: "#ffc1dc", "stroke-width": 4, "stroke-linecap": "round", opacity: 0.8 }, hg);
    return (t) => {
      hearts(t);
      set(ecg, { transform: `translate(${(-((t * P) % P)).toFixed(2)},0)` });
      const u = t % 1;
      const lub = keys(u, [[0, 0], [0.08, 0.14, E.out3], [0.16, 0, E.inOut], [0.26, 0.09, E.out3], [0.42, 0, E.inOut], [1, 0]]);
      const hit = spring(t, 2.36, 0.12, 3, 5);
      const s = 1 + lub + hit;
      set(hg, { transform: `translate(730,88) translate(0,-14) scale(${s.toFixed(3)}) translate(0,14)` });
      set(halo, { opacity: (0.35 + lub * 3).toFixed(2) });
      // flecha: voa 2.0–2.36, fica cravada e some 3.2–3.6
      const fu = E.in2(clamp((t - 2.0) / 0.36));
      const ax = -20 + (704 - -20) * fu, ay = 34 + (62 - 34) * fu - 18 * Math.sin(Math.PI * fu);
      const op = t < 2.0 ? 0 : t < 3.2 ? 1 : Math.max(0, 1 - (t - 3.2) / 0.4);
      const sx = t > 2.36 ? s : 1;
      set(arrow, { transform: tf(ax + (t > 2.36 ? (s - 1) * -8 : 0), ay, 8 - 10 * (1 - fu) + (t > 2.36 ? spring(t, 2.36, 8, 4, 6) : 0)), opacity: op.toFixed(2) });
      T.render(t);
    };
  });

  // ---------------------------------------------------------------- april_fools
  add("april_fools", (svg) => {
    K.bg(svg, "#2a0845", "#6441a5");
    const st = K.stars(svg, 20, 9, 100, "#f2e6ff");
    const conf = K.fall(svg, { n: 18, kind: "conf", colors: ["#fe428e", "#ffd23f", "#4fe3ff", "#9bff6a"], size: [2, 3.2], seed: 31 });
    const qs = K.fall(svg, { n: 10, kind: "text", chars: "?!?", colors: ["#f2e6ff", "#fe428e"], size: [3, 4.5], rise: true, fade: true, seed: 12, font: "Archivo Black, sans-serif" });
    // pato disfarçado (óculos com nariz e bigode)
    const duck = el("g", {}, svg);
    el("ellipse", { cx: 0, cy: 18, rx: 34, ry: 22, fill: "#ffd23f", stroke: "#3b1d00", "stroke-width": 2.5 }, duck);
    el("path", { d: "M 26 10 Q 44 -2 40 18 Q 36 24 28 22 Z", fill: "#ffd23f", stroke: "#3b1d00", "stroke-width": 2.5, "stroke-linejoin": "round" }, duck);
    el("path", { d: "M -14 14 Q 4 4 14 18", fill: "none", stroke: "#e0b000", "stroke-width": 3, "stroke-linecap": "round" }, duck);
    const head = el("g", {}, duck);
    el("circle", { cx: -14, cy: -10, r: 20, fill: "#ffd23f", stroke: "#3b1d00", "stroke-width": 2.5 }, head);
    el("path", { d: "M -34 -4 Q -50 -2 -50 4 Q -44 8 -32 4 Z", fill: "#ff8a3d", stroke: "#3b1d00", "stroke-width": 2, "stroke-linejoin": "round" }, head);
    el("circle", { cx: -22, cy: -16, r: 6.5, fill: "#fff", stroke: "#111", "stroke-width": 2.5 }, head);
    el("circle", { cx: -6, cy: -16, r: 6.5, fill: "#fff", stroke: "#111", "stroke-width": 2.5 }, head);
    el("path", { d: "M -15.5 -16 L -12.5 -16", stroke: "#111", "stroke-width": 2.5 }, head);
    const pupils = [el("circle", { r: 2.6, fill: "#111" }, head), el("circle", { r: 2.6, fill: "#111" }, head)];
    el("path", { d: "M -16 -12 Q -24 -4 -18 0 Q -12 0 -13 -8", fill: "#f4a28c", stroke: "#3b1d00", "stroke-width": 1.8 }, head);
    el("path", { d: "M -30 -1 Q -22 -6 -14 -2 Q -8 -6 0 -1 Q -14 4 -30 -1 Z", fill: "#3b1d00" }, head);
    // caixa-surpresa
    const box = el("g", {}, svg);
    el("path", { d: "M 30 -44 L 42 -52 L 42 -8 L 30 0 Z", fill: "#c48a00", stroke: "#3b1d00", "stroke-width": 2.5, "stroke-linejoin": "round" }, box);
    el("rect", { x: -30, y: -44, width: 60, height: 44, fill: "#ffd23f", stroke: "#3b1d00", "stroke-width": 2.5 }, box);
    for (let i = 0; i < 3; i++) el("path", { d: `M ${-30 + i * 20} -22 L ${-20 + i * 20} -40 L ${-10 + i * 20} -22 L ${-20 + i * 20} -4 Z`, fill: i % 2 ? "#4fe3ff" : "#fe428e", stroke: "#3b1d00", "stroke-width": 1.5 }, box);
    el("path", { d: "M 42 -30 L 52 -30 M 52 -36 L 52 -24", stroke: "#3b1d00", "stroke-width": 3, "stroke-linecap": "round" }, box);
    const lid = el("g", {}, box);
    el("path", { d: "M 0 0 L 60 0 L 72 -8 L 12 -8 Z", fill: "#ffe27a", stroke: "#3b1d00", "stroke-width": 2.5, "stroke-linejoin": "round" }, lid);
    const cp = el("clipPath", { id: "jackclip" }, K.defs(svg));
    el("rect", { x: -80, y: -200, width: 160, height: 156 }, cp);
    const jack = el("g", { "clip-path": "url(#jackclip)" }, box);
    const springP = el("path", { fill: "none", stroke: "#cfd8e6", "stroke-width": 3, "stroke-linejoin": "round" }, jack);
    const face = el("g", {}, jack);
    [["#fe428e", -14, -8], ["#4fe3ff", 14, -8], ["#9bff6a", 0, -16]].forEach(([c, x, y]) => el("circle", { cx: x, cy: y, r: 9, fill: c, stroke: "#3b1d00", "stroke-width": 2 }, face));
    el("circle", { cx: 0, cy: 0, r: 16, fill: "#fff8ee", stroke: "#3b1d00", "stroke-width": 2.5 }, face);
    el("circle", { cx: -6, cy: -3, r: 4.4, fill: "#fff", stroke: "#111", "stroke-width": 1.6 }, face);
    el("circle", { cx: 6, cy: -3, r: 4.4, fill: "#fff", stroke: "#111", "stroke-width": 1.6 }, face);
    const fp = [el("circle", { r: 2, fill: "#111" }, face), el("circle", { r: 2, fill: "#111" }, face)];
    el("circle", { cx: 0, cy: 3, r: 3.6, fill: "#ff3b3b" }, face);
    el("path", { d: "M -8 8 Q 0 15 8 8", fill: "#7a1020", stroke: "#3b1d00", "stroke-width": 1.6 }, face);
    const T = K.title(svg, { text: "April Fools' Day", x: 392, y: 72, size: 40, font: "Archivo Black, sans-serif", weight: 400, ls: 0, fill: "#fe428e", glow: "#fe428e", glowOp: 0.35, shadow: [2, 3, "#1a0430", 0.7], shine: "#ffffff", halfW: 210, sub: "Is this profile real? 🤔", subSize: 16, subY: 100, subFill: "#f2e6ff", sparks: [[178, 44, 0.3, "#ffd23f"], [606, 48, 1.4, "#4fe3ff"]], shineAt: 0.5 });
    return (t) => {
      st(t); conf(t); qs(t);
      // pato balança; pupilas soltas
      const tilt = 6 * Math.sin(TAU * t / 2);
      set(duck, { transform: tf(96, 100 + 3 * Math.sin(TAU * t / 1), tilt) });
      set(head, { transform: `rotate(${(4 * Math.sin(TAU * (t - 0.15) / 2)).toFixed(2)},-14,6)` });
      const wob = (k) => [2.4 * Math.sin(TAU * (t / 0.5 + k)), 2 * Math.cos(TAU * (t / 1 + k))];
      [[-22, -16], [-6, -16]].forEach(([x, y], i) => { const [dx, dy] = wob(i * 0.3); set(pupils[i], { cx: (x + dx * 0.8).toFixed(1), cy: (y + dy * 0.8).toFixed(1) }); });
      // caixa: treme 0.5–0.9, abre em 0.95, mola, recolhe 3.2–3.5, fecha 3.7
      const shake = t > 0.5 && t < 0.92 ? 2.2 * Math.sin(TAU * t * 14) : 0;
      set(box, { transform: tf(732 + shake, 142) });
      const lidA = keys(t, [[0, 0], [0.92, 0], [1.02, -118, E.out3], [3.42, -118], [3.72, 0, E.in2], [4, 0]]);
      set(lid, { transform: `translate(-30,-44) rotate(${lidA.toFixed(1)},0,0)` });
      let L;
      if (t < 0.95) L = 0;
      else if (t < 3.15) L = 46 + spring(t, 0.95, 16, 2.4, 3.2) - 46 * Math.exp(-30 * (t - 0.95));
      else L = 46 * (1 - E.in2(clamp((t - 3.15) / 0.3)));
      let sp = "M 0 -44";
      const n = 8;
      for (let i = 1; i <= n; i++) sp += ` L ${i % 2 ? -7 : 7} ${(-44 - (L * i) / n).toFixed(1)}`;
      set(springP, { d: sp + ` L 0 ${(-44 - L).toFixed(1)}` });
      const sway = t > 0.95 && t < 3.3 ? spring(t, 0.95, 22, 1.6, 2.2) : 0;
      set(face, { transform: tf(0, -44 - L - 14, sway) });
      [[-6, -3], [6, -3]].forEach(([x, y], i) => { const [dx, dy] = wob(0.5 + i * 0.4); set(fp[i], { cx: (x + dx * 0.9).toFixed(1), cy: (y + dy * 0.9).toFixed(1) }); });
      // título vira de ponta-cabeça 2.0–3.0
      const sy = keys(t, [[0, 1], [2.0, 1], [2.25, -1, E.outBack], [2.7, -1], [2.95, 1, E.outBack], [4, 1]]);
      set(T.g, { transform: `translate(0,78) scale(1,${sy.toFixed(3)}) translate(0,-78)` });
      T.render(t);
    };
  });

  // ---------------------------------------------------------------- towel_day
  add("towel_day", (svg) => {
    K.bg(svg, "#0a1a3a", "#13306b");
    const st = K.stars(svg, 50, 42, 145, "#fff");
    // planeta com anel e lua
    const pl = el("radialGradient", { id: "plg", cx: "35%", cy: "35%", r: "70%" }, K.defs(svg));
    el("stop", { offset: 0, "stop-color": "#ffb36b" }, pl); el("stop", { offset: 1, "stop-color": "#c2410c" }, pl);
    const PX = 762, PY = 74;
    const ringBack = el("path", { d: `M ${PX - 44} ${PY} A 44 11 -14 0 1 ${PX + 44} ${PY}`, fill: "none", stroke: "#ffd9a0", "stroke-width": 4, opacity: 0.8, transform: `rotate(-14,${PX},${PY})` }, svg);
    const moonB = el("circle", { r: 4.5, fill: "#cfd8e6" }, svg);
    el("circle", { cx: PX, cy: PY, r: 24, fill: "url(#plg)" }, svg);
    el("path", { d: `M ${PX - 22} ${PY - 6} Q ${PX} ${PY - 12} ${PX + 22} ${PY - 4} M ${PX - 23} ${PY + 6} Q ${PX} ${PY} ${PX + 23} ${PY + 8}`, fill: "none", stroke: "#ff8a3d", "stroke-width": 3, opacity: 0.6 }, svg);
    el("path", { d: `M ${PX - 44} ${PY} A 44 11 -14 0 0 ${PX + 44} ${PY}`, fill: "none", stroke: "#ffe7bf", "stroke-width": 4, transform: `rotate(-14,${PX},${PY})` }, svg);
    const moonF = el("circle", { r: 4.5, fill: "#e6edf7" }, svg);
    // varal e toalha
    el("path", { d: "M 8 22 Q 120 38 236 22", fill: "none", stroke: "#cfd8e6", "stroke-width": 1.6 }, svg);
    el("rect", { x: 4, y: 16, width: 6, height: 134, fill: "#5a3a22" }, svg);
    el("rect", { x: 234, y: 16, width: 6, height: 134, fill: "#5a3a22" }, svg);
    const TX0 = 74, TW = 84, TY0 = 30, TH = 82, N = 16;
    const towel = el("g", {}, svg);
    const bands = [];
    for (let j = 0; j < N; j++) {
      const stripe = j === 3 || j === 4 || j === N - 4;
      bands.push(el("path", { fill: stripe ? "#fff2d9" : j === N - 5 ? "#ffd23f" : "#ff6b6b" }, towel));
    }
    const edge = el("path", { fill: "none", stroke: "#7a1f2b", "stroke-width": 1.6, "stroke-linejoin": "round" }, towel);
    const fringe = el("path", { fill: "none", stroke: "#fff2d9", "stroke-width": 1.4 }, towel);
    const t42 = el("text", { "text-anchor": "middle", "font-family": "Archivo Black, sans-serif", "font-size": 26, fill: "#fff2d9", stroke: "#7a1f2b", "stroke-width": 1.2, "paint-order": "stroke" }, towel);
    t42.textContent = "42";
    const pins = [el("rect", { width: 5, height: 12, rx: 1.5, fill: "#ffd23f", stroke: "#5a3a22", "stroke-width": 1 }, svg), el("rect", { width: 5, height: 12, rx: 1.5, fill: "#4fc3ff", stroke: "#5a3a22", "stroke-width": 1 }, svg)];
    const T = K.title(svg, { text: "Towel Day: Don't Panic", x: 470, y: 72, size: 38, fill: "#ffc600", glow: "#ffc600", glowOp: 0.3, shine: "#ffffff", halfW: 225, sub: "The answer is 42", subSize: 17, subY: 100, subFill: "#d9e6ff", sparks: [[256, 42, 0.4], [690, 92, 1.6], [560, 112, 2.9]] });
    const lineY = (x) => 22 + 16 * (1 - Math.pow((x - 122) / 114, 2)) * 0.98;
    return (t) => {
      st(t);
      const dx = (j) => { const v = j / N; return 11 * Math.pow(v, 1.3) * Math.sin(TAU * (t / 2) - j * 0.32) + 4 * v * Math.sin(TAU * t / 1 - j * 0.6) * 0.4; };
      const top = (x) => lineY(x) + 4;
      const yj = (j) => TY0 + (TH * j) / N;
      let L = [], R = [];
      for (let j = 0; j <= N; j++) {
        const o = dx(j), sw = 1 + 0.03 * Math.sin(TAU * (t / 2) - j * 0.3);
        const yl = j === 0 ? top(TX0) : yj(j), yr = j === 0 ? top(TX0 + TW) : yj(j) + 1.5 * Math.sin(TAU * t / 2 - j * 0.4);
        L.push([TX0 + o, yl]); R.push([TX0 + o + TW * sw, yr]);
      }
      for (let j = 0; j < N; j++) set(bands[j], { d: `M ${L[j][0].toFixed(1)} ${L[j][1].toFixed(1)} L ${R[j][0].toFixed(1)} ${R[j][1].toFixed(1)} L ${R[j + 1][0].toFixed(1)} ${(R[j + 1][1] + 0.4).toFixed(1)} L ${L[j + 1][0].toFixed(1)} ${(L[j + 1][1] + 0.4).toFixed(1)} Z` });
      set(edge, { d: "M " + L.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L ") + " L " + R.slice().reverse().map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L ") + " Z" });
      let fr = "";
      for (let i = 0; i <= 10; i++) { const a = L[N], b = R[N], x = a[0] + ((b[0] - a[0]) * i) / 10, y = a[1] + ((b[1] - a[1]) * i) / 10; fr += `M ${x.toFixed(1)} ${y.toFixed(1)} l ${(dx(N) * 0.1).toFixed(1)} 5 `; }
      set(fringe, { d: fr });
      const jm = 9;
      set(t42, { transform: `translate(${(L[jm][0] + TW / 2).toFixed(1)},${(yj(jm) + 9).toFixed(1)}) skewX(${(dx(jm + 1) - dx(jm - 1)).toFixed(1)})` });
      set(pins[0], { x: (L[0][0] + 6).toFixed(1), y: (L[0][1] - 9).toFixed(1) });
      set(pins[1], { x: (R[0][0] - 11).toFixed(1), y: (R[0][1] - 9).toFixed(1) });
      // lua do planeta
      const a = TAU * t / D, mx = 52 * Math.cos(a), my = 13 * Math.sin(a);
      const r = -14 * Math.PI / 180, x = PX + mx * Math.cos(r) - my * Math.sin(r), y = PY + mx * Math.sin(r) + my * Math.cos(r);
      const front = Math.sin(a) > 0;
      set(moonF, { cx: x.toFixed(1), cy: y.toFixed(1), opacity: front ? 1 : 0 });
      set(moonB, { cx: x.toFixed(1), cy: y.toFixed(1), opacity: front ? 0 : 1 });
      T.render(t);
    };
  });

  // ---------------------------------------------------------------- back_future
  add("back_future", (svg) => {
    K.bg(svg, "#1a0b2e", "#3b0f4f");
    const st = K.stars(svg, 40, 77, 95, "#fde2ff");
    const HZ = 112, VX = 415;
    // sol listrado
    const sg = el("linearGradient", { id: "sung", x1: 0, y1: 0, x2: 0, y2: 1 }, K.defs(svg));
    el("stop", { offset: 0, "stop-color": "#ffe66b" }, sg); el("stop", { offset: 0.55, "stop-color": "#ff7e5f" }, sg); el("stop", { offset: 1, "stop-color": "#ff2fd2" }, sg);
    const mask = el("mask", { id: "sunm" }, K.defs(svg));
    el("rect", { x: 600, y: 0, width: 230, height: HZ, fill: "#fff" }, mask);
    const gaps = [];
    for (let i = 0; i < 6; i++) gaps.push(el("rect", { x: 600, width: 230, fill: "#000" }, mask));
    el("circle", { cx: 712, cy: HZ - 6, r: 52, fill: "#ff2fd2", opacity: 0.35, filter: "url(#big)" }, svg);
    el("circle", { cx: 712, cy: HZ - 6, r: 44, fill: "url(#sung)", mask: "url(#sunm)" }, svg);
    // montanhas
    el("path", { d: `M 0 ${HZ} L 0 78 L 40 92 L 86 64 L 130 88 L 176 70 L 230 96 L 270 ${HZ} Z`, fill: "#12051f", stroke: "#ff7edb", "stroke-width": 1.2, "stroke-linejoin": "round" }, svg);
    el("path", { d: `M 560 ${HZ} L 610 94 L 640 102 L 690 ${HZ} Z M 760 ${HZ} L 800 90 L 830 96 L 830 ${HZ} Z`, fill: "#12051f", stroke: "#ff7edb", "stroke-width": 1.2, "stroke-linejoin": "round" }, svg);
    // chão com grade
    el("rect", { x: 0, y: HZ, width: W, height: H - HZ, fill: "#13041f" }, svg);
    const grid = el("g", { stroke: "#ff2fd2", "stroke-width": 1 }, svg);
    for (let i = -14; i <= 14; i++) el("line", { x1: VX + i * 4, y1: HZ, x2: VX + i * 70, y2: H, opacity: 0.6 }, grid);
    const hl = [];
    for (let k = 0; k < 6; k++) hl.push(el("line", { x1: 0, x2: W, stroke: "#ff2fd2", "stroke-width": 1.2 }, svg));
    el("line", { x1: 0, y1: HZ, x2: W, y2: HZ, stroke: "#ff9be6", "stroke-width": 1.6 }, svg);
    // rastros de fogo
    const trails = [128, 142].map((y) => ({ y, glow: el("path", { fill: "#ff7a1a", filter: "url(#soft)", opacity: 0.8 }, svg), core: el("path", { fill: "#ffd23f" }, svg) }));
    const streak = el("ellipse", { rx: 22, ry: 6, fill: "#fff", filter: "url(#soft)" }, svg);
    const flash = el("rect", { width: W, height: H, fill: "#bfe9ff", opacity: 0 }, svg);
    const chrome = K.grad(svg, "chrome", ["#ffffff", "#ffd1f3", "#ff7edb", "#8a3cff"]);
    const T = K.title(svg, { text: "Back to the Future Day", x: 362, y: 66, size: 38, font: "Outfit, sans-serif", weight: 900, italic: true, ls: 0, fill: chrome, glow: "#ff2fd2", glowOp: 0.5, stroke: "#2a0838", strokeW: 1.4, shine: "#ffffff", halfW: 225, sub: "Where we're going, we don't need roads", subSize: 15, subY: 93, subFill: "#fde2ff", sparks: [[140, 40, 2.2, "#7ef3ff"], [590, 44, 3.3, "#ffe66b"]] });
    return (t) => {
      st(t);
      // listras do sol descem (período 1 s)
      gaps.forEach((g, i) => {
        const p = ((i + (t % 1)) / 6);
        const y = HZ - 46 + p * 46, h = 1 + p * 5;
        set(g, { y: y.toFixed(1), height: h.toFixed(1) });
      });
      hl.forEach((l, k) => {
        const z = ((k + (t % 1)) / 6);
        const y = HZ + (H - HZ) * Math.pow(z, 2.2);
        set(l, { y1: y.toFixed(1), y2: y.toFixed(1), opacity: (0.25 + 0.75 * z).toFixed(2) });
      });
      // carro invisível 0.8–1.3; fogo fica e some até 3.6
      const u = clamp((t - 0.8) / 0.5), head = -30 + (W + 60) * E.in2(u);
      const life = t < 0.8 ? 0 : t < 2.6 ? 1 : Math.max(0, 1 - (t - 2.6) / 1.0);
      set(streak, { cx: head.toFixed(1), cy: 135, opacity: t > 0.8 && t < 1.3 ? 1 : 0 });
      trails.forEach((tr, j) => {
        if (life <= 0) { set(tr.glow, { d: "" }); set(tr.core, { d: "" }); return; }
        const end = Math.min(head, W + 10);
        let dg = `M -10 ${tr.y}`, dc = `M -10 ${tr.y}`;
        for (let x = -10; x <= end; x += 6) {
          const fl = (0.5 + 0.5 * Math.sin(TAU * (t * 4 + x * 0.071 + j * 0.3))) * (0.6 + 0.4 * Math.sin(TAU * (t * 2 + x * 0.023)));
          dg += ` L ${x} ${(tr.y - (2.5 + 5 * fl) * life).toFixed(1)}`;
          dc += ` L ${x} ${(tr.y - (1 + 2.2 * fl) * life).toFixed(1)}`;
        }
        set(tr.glow, { d: dg + ` L ${end} ${tr.y + 1} L -10 ${tr.y + 1} Z`, opacity: (0.85 * life).toFixed(2) });
        set(tr.core, { d: dc + ` L ${end} ${tr.y + 0.5} L -10 ${tr.y + 0.5} Z`, opacity: life.toFixed(2) });
      });
      set(flash, { opacity: keys(t, [[0, 0], [1.24, 0], [1.3, 0.45, E.out3], [1.5, 0, E.inOut], [4, 0]]).toFixed(2) });
      T.render(t);
    };
  });

  // ---------------------------------------------------------------- earth_day
  add("earth_day", (svg) => {
    K.bg(svg, "#0f2a1a", "#1d4d2f");
    const st = K.stars(svg, 18, 5, 70, "#e3f7d3");
    const GX = 104, GY = 76, R = 50, L = Math.round(TAU * R);
    const d = K.defs(svg);
    const cp = el("clipPath", { id: "globe" }, d); el("circle", { cx: GX, cy: GY, r: R }, cp);
    const oc = el("radialGradient", { id: "ocean", cx: "40%", cy: "38%", r: "70%" }, d);
    el("stop", { offset: 0, "stop-color": "#4cb3ff" }, oc); el("stop", { offset: 1, "stop-color": "#1a4f9c" }, oc);
    const sh = el("radialGradient", { id: "gshade", cx: "35%", cy: "30%", r: "75%" }, d);
    el("stop", { offset: 0.45, "stop-color": "#000", "stop-opacity": 0 }, sh); el("stop", { offset: 1, "stop-color": "#020b1a", "stop-opacity": 0.6 }, sh);
    // órbita (metade de trás)
    const orbit = (front) => el("path", { d: `M ${GX - 74} ${GY} A 74 15 0 0 ${front ? 0 : 1} ${GX + 74} ${GY}`, fill: "none", stroke: "#9be564", "stroke-width": 1.4, opacity: 0.55, "stroke-dasharray": "3 4", transform: `rotate(-16,${GX},${GY})` }, svg);
    orbit(false);
    const leafB = el("g", {}, svg);
    el("circle", { cx: GX, cy: GY, r: R + 6, fill: "#9be564", opacity: 0.35, filter: "url(#glow)" }, svg);
    const globe = el("g", { "clip-path": "url(#globe)" }, svg);
    el("circle", { cx: GX, cy: GY, r: R, fill: "url(#ocean)" }, globe);
    const land = el("g", {}, globe);
    const LANDS = [
      "M 10 -30 Q 30 -44 52 -30 Q 60 -14 44 -6 Q 36 10 24 2 Q 8 -8 10 -30 Z",
      "M 40 8 Q 54 6 58 22 Q 54 42 44 46 Q 36 30 40 8 Z",
      "M 112 -36 Q 150 -46 176 -30 Q 186 -16 168 -10 Q 150 -14 140 -2 Q 120 -6 112 -36 Z",
      "M 128 4 Q 146 0 150 18 Q 144 36 130 30 Q 122 16 128 4 Z",
      "M 214 -14 Q 236 -24 252 -12 Q 256 6 238 10 Q 218 6 214 -14 Z",
      "M 260 22 Q 280 18 290 30 Q 280 40 264 36 Z",
      "M 70 -48 Q 100 -54 130 -48 L 130 -44 Q 100 -46 70 -44 Z",
    ];
    for (const k of [-1, 0, 1]) for (const p of LANDS) el("path", { d: p, fill: "#5cc85a", stroke: "#2e7d32", "stroke-width": 1.5, transform: `translate(${k * L},0)` }, land);
    const cl = el("g", { opacity: 0.75 }, globe);
    for (const k of [-1, 0, 1, 2]) [[20, -18, 16], [110, 12, 20], [200, -30, 14], [250, 26, 12]].forEach(([x, y, w]) => el("ellipse", { cx: x + k * L, cy: y, rx: w, ry: 4, fill: "#fff" }, cl));
    el("circle", { cx: GX, cy: GY, r: R, fill: "url(#gshade)" }, globe);
    el("circle", { cx: GX, cy: GY, r: R, fill: "none", stroke: "#0c2b18", "stroke-width": 2 }, svg);
    orbit(true);
    const leafF = el("g", {}, svg);
    const leafShape = (g) => { el("path", { d: "M -7 0 Q 0 -8 7 0 Q 0 8 -7 0 Z", fill: "#9be564", stroke: "#2e7d32", "stroke-width": 1.2 }, g); el("path", { d: "M -7 0 L 7 0", stroke: "#2e7d32", "stroke-width": 1 }, g); };
    leafShape(leafB); leafShape(leafF);
    const leaves = K.fall(svg, { n: 18, kind: "leaf", colors: ["#9be564", "#5cc85a", "#c6f08a", "#3fa34d"], size: [2.6, 4], seed: 17, x0: 180, w: 640, sway: 14 });
    // colina e cata-ventos
    el("path", { d: "M 660 150 Q 730 112 830 118 L 830 150 Z", fill: "#2f7a3f" }, svg);
    el("path", { d: "M 600 150 Q 680 128 760 150 Z", fill: "#3f9150" }, svg);
    const turb = [[742, 128, 48, 0], [798, 120, 40, 0.37]].map(([x, y, h, ph]) => {
      el("path", { d: `M ${x - 2} ${y} L ${x - 1} ${y - h} L ${x + 1} ${y - h} L ${x + 2} ${y} Z`, fill: "#eef5ee" }, svg);
      const b = el("g", {}, svg);
      for (let i = 0; i < 3; i++) el("path", { d: "M 0 0 Q 3 -10 1 -22 Q -2 -12 -2 0 Z", fill: "#ffffff", stroke: "#9fb7a4", "stroke-width": 0.8, transform: `rotate(${i * 120})` }, b);
      el("circle", { r: 2.4, fill: "#cfd8d0" }, b);
      return { b, x, y: y - h, ph };
    });
    const T = K.title(svg, { text: "Happy Earth Day", x: 432, y: 74, size: 44, font: "Poppins, sans-serif", weight: 800, ls: 0, fill: "#9be564", glow: "#5cc85a", glowOp: 0.35, shine: "#ffffff", halfW: 200, sub: "Green code for a green world", subSize: 16, subY: 102, subFill: "#e3f7d3", sparks: [[236, 46, 0.3, "#e3f7d3"], [630, 52, 1.8, "#c6f08a"]] });
    return (t) => {
      st(t);
      set(land, { transform: `translate(${(GX - R - (t / D) * L).toFixed(2)},${GY})` });
      set(cl, { transform: `translate(${(GX - R - (t / D) * 2 * L).toFixed(2)},${GY})` });
      const a = TAU * t / D, ox = 74 * Math.cos(a), oy = 15 * Math.sin(a), r = -16 * Math.PI / 180;
      const x = GX + ox * Math.cos(r) - oy * Math.sin(r), y = GY + ox * Math.sin(r) + oy * Math.cos(r);
      const front = Math.sin(a) > 0;
      const tr = `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(a * 180 / Math.PI * 2).toFixed(1)})`;
      set(leafF, { transform: tr, opacity: front ? 1 : 0 });
      set(leafB, { transform: tr, opacity: front ? 0 : 0.8 });
      leaves(t);
      turb.forEach((tb) => set(tb.b, { transform: `translate(${tb.x},${tb.y}) rotate(${(360 * (t / 2 + tb.ph)).toFixed(1)})` }));
      T.render(t);
    };
  });

  // ---------------------------------------------------------------- halloween
  add("halloween", (svg) => {
    K.bg(svg, "#1b0f24", "#3a1636");
    const st = K.stars(svg, 30, 13, 90, "#f5d0a9");
    const MX = 728, MY = 50;
    el("circle", { cx: MX, cy: MY, r: 40, fill: "#ffe9b0", opacity: 0.35, filter: "url(#big)" }, svg);
    el("circle", { cx: MX, cy: MY, r: 28, fill: "#fff1c1" }, svg);
    [[-9, -8, 5], [8, 6, 6], [10, -12, 3], [-6, 12, 3.5]].forEach(([x, y, r]) => el("circle", { cx: MX + x, cy: MY + y, r, fill: "#efdca0" }, svg));
    // morcegos (atrás do título)
    const bats = [[0.0, 34, 1, 1], [0.45, 22, 0.75, 0.5], [0.7, 46, 0.6, 1]].map(([ph, y, s, sp]) => {
      const g = el("g", {}, svg);
      const wl = el("path", { d: "M 0 0 Q -8 -10 -20 -6 Q -16 -2 -18 4 Q -12 0 -8 4 Q -4 0 0 2 Z", fill: "#0d0612" }, g);
      const wr = el("path", { d: "M 0 0 Q 8 -10 20 -6 Q 16 -2 18 4 Q 12 0 8 4 Q 4 0 0 2 Z", fill: "#0d0612" }, g);
      el("ellipse", { cx: 0, cy: 1, rx: 4, ry: 5.5, fill: "#0d0612" }, g);
      el("path", { d: "M -3 -3 L -4 -8 L -1 -4 M 3 -3 L 4 -8 L 1 -4", fill: "#0d0612", stroke: "#0d0612", "stroke-width": 1.4 }, g);
      return { g, wl, wr, ph, y, s, sp };
    });
    // aranha
    const thread = el("line", { x1: 662, y1: 0, x2: 662, stroke: "#d8c8e0", "stroke-width": 0.8, opacity: 0.7 }, svg);
    const spider = el("g", {}, svg);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) el("path", { d: `M 0 0 Q ${s * 8} ${-6 + i * 3} ${s * 11} ${-2 + i * 4}`, fill: "none", stroke: "#0d0612", "stroke-width": 1.4 }, spider);
    el("ellipse", { cx: 0, cy: 0, rx: 5.5, ry: 6.5, fill: "#0d0612" }, spider);
    el("circle", { cx: -2, cy: 1, r: 1, fill: "#ff5a5a" }, spider); el("circle", { cx: 2, cy: 1, r: 1, fill: "#ff5a5a" }, spider);
    // fantasminha
    const ghost = el("g", {}, svg);
    const gBody = el("path", { fill: "#f6f1ff", stroke: "#cfc4e6", "stroke-width": 1.2 }, ghost);
    el("ellipse", { cx: -6, cy: -6, rx: 2.8, ry: 4, fill: "#2a1636" }, ghost);
    el("ellipse", { cx: 6, cy: -6, rx: 2.8, ry: 4, fill: "#2a1636" }, ghost);
    const gm = el("ellipse", { cx: 0, cy: 4, rx: 3, ry: 3.5, fill: "#2a1636" }, ghost);
    el("ellipse", { cx: -11, cy: 1, rx: 3, ry: 1.8, fill: "#ffb1c2", opacity: 0.6 }, ghost);
    el("ellipse", { cx: 11, cy: 1, rx: 3, ry: 1.8, fill: "#ffb1c2", opacity: 0.6 }, ghost);
    // chão
    el("path", { d: "M 0 150 L 0 130 Q 120 118 260 134 Q 420 146 560 132 Q 700 120 830 128 L 830 150 Z", fill: "#120818" }, svg);
    el("path", { d: "M 780 130 L 780 108 Q 780 98 790 98 Q 800 98 800 108 L 800 130 Z", fill: "#2a2235", stroke: "#4a3d5c", "stroke-width": 1.2 }, svg);
    const rip = el("text", { x: 790, y: 116, "text-anchor": "middle", "font-family": "Oswald, sans-serif", "font-size": 7, fill: "#8d7fa3" }, svg); rip.textContent = "RIP";
    // abóboras
    const pumpkins = [[58, 132, 1.0, 0], [110, 138, 0.72, 0.3], [742, 136, 0.82, 0.6]].map(([x, y, s, ph]) => {
      const g = el("g", { transform: `translate(${x},${y}) scale(${s})` }, svg);
      const halo = el("ellipse", { cx: 0, cy: -2, rx: 30, ry: 22, fill: "#ff8a1f", filter: "url(#big)", opacity: 0.4 }, g);
      [[-12, 15], [12, 15], [0, 17]].forEach(([cx, rx]) => el("ellipse", { cx, cy: -12, rx, ry: 14, fill: "#ff8a1f", stroke: "#8a3a00", "stroke-width": 1.6 }, g));
      el("path", { d: "M -2 -26 Q 0 -34 6 -36", fill: "none", stroke: "#3f7a2a", "stroke-width": 3.5, "stroke-linecap": "round" }, g);
      const face = el("path", { d: "M -13 -16 L -7 -22 L -3 -14 Z M 13 -16 L 7 -22 L 3 -14 Z M -2 -12 L 0 -9 L 2 -12 Z M -14 -6 L -9 -4 L -7 -7 L -3 -3 L 0 -6 L 3 -3 L 7 -7 L 9 -4 L 14 -6 Q 8 4 0 4 Q -8 4 -14 -6 Z", fill: "#ffd23f" }, g);
      return { halo, face, ph };
    });
    const T = K.title(svg, { text: "Happy Halloween", x: 432, y: 74, size: 44, fill: "#ff9a3c", glow: "#ff5a00", glowOp: 0.45, stroke: "#2a0f00", strokeW: 1.2, shine: "#ffe2a8", halfW: 200, sub: "Trick or treat? Let's code some spooky features", subSize: 15, subY: 102, subFill: "#f5d0a9", sparks: [[238, 46, 1.0, "#ffe2a8"], [622, 92, 2.6, "#c9a6ff"]] });
    return (t) => {
      st(t);
      bats.forEach((b) => {
        const u = (t / (D / (b.sp === 1 ? 1 : 2)) * (b.sp === 1 ? 1 : 1) + b.ph) % 1;
        const x = -60 + u * (W + 120), y = b.y + 7 * Math.sin(TAU * (t / 1 + b.ph));
        const f = Math.cos(TAU * (t / 0.25 + b.ph));
        set(b.g, { transform: tf(x, y, 0, b.s, b.s) });
        set(b.wl, { transform: `scale(1,${(0.35 + 0.65 * f).toFixed(2)})` });
        set(b.wr, { transform: `scale(1,${(0.35 + 0.65 * f).toFixed(2)})` });
      });
      const sy = 34 + 16 * (0.5 - 0.5 * Math.cos(TAU * t / D));
      set(thread, { y2: (sy - 5).toFixed(1) });
      set(spider, { transform: tf(662, sy, 6 * Math.sin(TAU * t / 2)) });
      const gx = 178 + 5 * Math.sin(TAU * t / D), gy = 62 + 6 * Math.sin(TAU * t / 2);
      let dd = "M -16 4 Q -18 -22 0 -22 Q 18 -22 16 4";
      const n = 4;
      for (let i = 0; i <= n; i++) {
        const x = 16 - (32 * i) / n, y = 18 + 3 * Math.sin(TAU * (t / 1) + i * 1.6);
        dd += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
        if (i < n) dd += ` L ${(x - 32 / n / 2).toFixed(1)} ${(13 + 2 * Math.sin(TAU * t / 1 + i)).toFixed(1)}`;
      }
      set(gBody, { d: dd + " Z" });
      set(gm, { ry: (3 + 1.2 * Math.sin(TAU * t / 2)).toFixed(2) });
      set(ghost, { transform: tf(gx, gy, 4 * Math.sin(TAU * (t - 0.3) / D)) });
      pumpkins.forEach((p) => {
        const fl = 0.55 + 0.25 * Math.sin(TAU * (t * 3 + p.ph)) + 0.2 * Math.sin(TAU * (t * 5 + p.ph * 2));
        set(p.halo, { opacity: (0.2 + 0.35 * fl).toFixed(2) });
        set(p.face, { opacity: (0.7 + 0.3 * fl).toFixed(2) });
      });
      T.render(t);
    };
  });

  // ---------------------------------------------------------------- sexta_13
  add("sexta_13", (svg) => {
    K.bg(svg, "#07070b", "#1d1022");
    const st = K.stars(svg, 22, 66, 70, "#c9b8d6");
    // nuvens escuras
    const clouds = [[120, 18, 90], [420, 10, 120], [690, 20, 100]].map(([x, y, w]) => el("ellipse", { cx: x, cy: y, rx: w, ry: 16, fill: "#2a2035", opacity: 0.7, filter: "url(#glow)" }, svg));
    const bolt = el("path", { d: "M 676 0 L 666 26 L 676 26 L 660 58 L 674 56 L 656 92", fill: "none", stroke: "#e9e4ff", "stroke-width": 2.4, "stroke-linejoin": "round", filter: "url(#soft)" }, svg);
    const bolt2 = el("path", { d: "M 676 0 L 666 26 L 676 26 L 660 58 L 674 56 L 656 92", fill: "none", stroke: "#ffffff", "stroke-width": 1.2, "stroke-linejoin": "round" }, svg);
    // cerca
    const fence = el("g", {}, svg);
    el("rect", { x: 0, y: 122, width: 250, height: 6, fill: "#0e0b14", stroke: "#2c2238", "stroke-width": 1 }, fence);
    for (let x = 6; x < 250; x += 22) {
      const h = 34 + ((x * 7) % 9);
      el("path", { d: `M ${x} 150 L ${x} ${150 - h} L ${x + 8} ${150 - h - 7} L ${x + 16} ${150 - h} L ${x + 16} 150 Z`, fill: "#0e0b14", stroke: "#2c2238", "stroke-width": 1.2 }, fence);
    }
    // gato preto
    const cat = el("g", { transform: "translate(150,120) scale(1.3)" }, svg);
    const tail = el("path", { fill: "none", stroke: "#000", "stroke-width": 5, "stroke-linecap": "round" }, cat);
    el("path", { d: "M -14 0 Q -18 -26 0 -30 Q 18 -26 14 0 Z", fill: "#000", stroke: "#3a2a4a", "stroke-width": 1 }, cat);
    const headG = el("g", {}, cat);
    el("circle", { cx: 0, cy: -36, r: 11, fill: "#000", stroke: "#3a2a4a", "stroke-width": 1 }, headG);
    el("path", { d: "M -10 -40 L -9 -52 L -2 -45 Z M 10 -40 L 9 -52 L 2 -45 Z", fill: "#000", stroke: "#3a2a4a", "stroke-width": 1 }, headG);
    const eyes = el("g", {}, headG);
    for (const s of [-1, 1]) {
      el("ellipse", { cx: s * 4.6, cy: -37, rx: 3.4, ry: 2.6, fill: "#c6ff3d", filter: "url(#soft)", opacity: 0.8 }, eyes);
      el("ellipse", { cx: s * 4.6, cy: -37, rx: 3, ry: 2.3, fill: "#d6ff5a" }, eyes);
      el("ellipse", { cx: s * 4.6, cy: -37, rx: 0.8, ry: 2.1, fill: "#000" }, eyes);
    }
    // folhinha 13
    const cal = el("g", {}, svg);
    el("line", { x1: 0, y1: 0, x2: -18, y2: 14, stroke: "#8d7fa3", "stroke-width": 1 }, cal);
    el("line", { x1: 0, y1: 0, x2: 18, y2: 14, stroke: "#8d7fa3", "stroke-width": 1 }, cal);
    el("rect", { x: -32, y: 14, width: 64, height: 76, rx: 4, fill: "#f2efe9", stroke: "#1b1b1b", "stroke-width": 1.5 }, cal);
    el("rect", { x: -32, y: 14, width: 64, height: 18, rx: 4, fill: "#b71c1c" }, cal);
    el("rect", { x: -32, y: 26, width: 64, height: 6, fill: "#b71c1c" }, cal);
    const fr = el("text", { x: 0, y: 27.5, "text-anchor": "middle", "font-family": "Oswald, sans-serif", "font-weight": 700, "font-size": 11, "letter-spacing": 1.5, fill: "#fff" }, cal); fr.textContent = "FRIDAY";
    const n13 = el("text", { x: 0, y: 78, "text-anchor": "middle", "font-family": "Oswald, sans-serif", "font-weight": 700, "font-size": 44, fill: "#1b1b1b" }, cal); n13.textContent = "13";
    el("path", { d: "M 14 40 L 8 52 L 16 58 L 10 72", fill: "none", stroke: "#7a0c0c", "stroke-width": 1.2 }, cal);
    el("circle", { cx: 0, cy: 0, r: 2.4, fill: "#8d7fa3" }, cal);
    // névoa
    const fog = [[100, 146, 160], [420, 150, 200], [720, 146, 170]].map(([x, y, w], i) => ({ e: el("ellipse", { cx: x, cy: y, rx: w, ry: 10, fill: "#6a5a80", opacity: 0.25, filter: "url(#big)" }, svg), x, i }));
    const flash = el("rect", { width: W, height: H, fill: "#d9d4ff", opacity: 0 }, svg);
    const T = K.title(svg, { text: "Friday the 13th", x: 440, y: 74, size: 48, font: "Oswald, sans-serif", weight: 700, ls: 3, fill: "#ececec", glow: "#ff2a2a", glowOp: 0.35, shine: "#ff6b6b", halfW: 180, shineAt: 2.4, sub: "Rule #1: never deploy on a Friday the 13th", subSize: 15, subY: 103, subFill: "#c9b8d6", sparks: [] });
    return (t) => {
      st(t);
      const fl = keys(t, [[0, 0], [1.18, 0], [1.21, 0.6, E.out3], [1.28, 0.05, E.inOut], [1.34, 0.45, E.out3], [1.6, 0, E.inOut], [4, 0]]);
      set(flash, { opacity: (fl * 0.38).toFixed(3) });
      const bo = t > 1.18 && t < 1.62 ? Math.min(1, fl * 2.2) : 0;
      set(bolt, { opacity: bo.toFixed(2) }); set(bolt2, { opacity: bo.toFixed(2) });
      clouds.forEach((c, i) => set(c, { transform: `translate(${(10 * Math.sin(TAU * (t / D) + i)).toFixed(1)},0)`, opacity: (0.6 + 0.4 * fl).toFixed(2) }));
      // rabo do gato
      const a = Math.sin(TAU * t / 2), b = Math.sin(TAU * (t - 0.25) / 2);
      set(tail, { d: `M 10 -4 Q ${(26 + 4 * a).toFixed(1)} 0 ${(28 + 6 * a).toFixed(1)} -16 Q ${(30 + 9 * b).toFixed(1)} -30 ${(20 + 12 * b).toFixed(1)} -34` });
      set(headG, { transform: `rotate(${(4 * Math.sin(TAU * t / D)).toFixed(2)},0,-30)` });
      const bl = Math.max(blink(t, 2.6, 0.18), blink(t, 2.85, 0.14));
      set(eyes, { transform: `translate(0,-37) scale(1,${Math.max(0.08, 1 - bl).toFixed(2)}) translate(0,37)` });
      set(cal, { transform: `translate(760,22) rotate(${(5 * Math.sin(TAU * t / 2)).toFixed(2)})` });
      fog.forEach((f) => set(f.e, { cx: (f.x + 24 * Math.sin(TAU * (t / D) + f.i * 2)).toFixed(1) }));
      set(T.main, { opacity: (1 - 0.5 * (t > 1.2 && t < 1.4 ? Math.abs(Math.sin(TAU * t * 12)) : 0)).toFixed(2), fill: fl > 0.2 ? "#ffffff" : "#ececec" });
      T.render(t);
    };
  });
})();
