// O Polar: urso-polar dos GIFs do perfil. Tudo é função de t (loop de D s).
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#1b2a3d", FUR = "#ffffff", SHADE = "#dbe6f2", TAU = Math.PI * 2;
  const D = 4;

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function set(e, attrs) { for (const k in attrs) e.setAttribute(k, attrs[k]); }
  function rng(seed) {
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const E = {
    lin: (x) => x,
    out3: (x) => 1 - Math.pow(1 - x, 3),
    in2: (x) => x * x,
    inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    outBack: (x) => { const s = 1.9; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); },
  };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const wrap = (x) => ((x % D) + D) % D;
  // ks: [[tempo, valor, ease da chegada]]
  function keys(t, ks) {
    if (t <= ks[0][0]) return ks[0][1];
    for (let i = 1; i < ks.length; i++) {
      if (t <= ks[i][0]) {
        const [t0, v0] = ks[i - 1], [t1, v1, ez] = ks[i];
        return v0 + (v1 - v0) * (ez || E.inOut)((t - t0) / (t1 - t0));
      }
    }
    return ks[ks.length - 1][1];
  }
  // mola amortecida a partir de um instante (vale qualquer quadro isolado)
  function spring(t, t0, amp, freq = 2.2, damp = 5) {
    const u = t - t0;
    if (u < 0) return 0;
    return amp * Math.exp(-damp * u) * Math.sin(TAU * freq * u);
  }

  // ---------- o urso ----------
  function bear(svg) {
    const root = el("g", {}, svg);
    const body = el("g", {}, root);
    const stroke = { stroke: INK, "stroke-width": 7, "stroke-linejoin": "round", "stroke-linecap": "round" };
    el("path", { d: "M -150 300 C -150 165 -105 100 0 100 C 105 100 150 165 150 300 Z", fill: FUR, ...stroke }, body);
    el("path", { d: "M -70 300 C -70 215 -40 175 0 175 C 40 175 70 215 70 300 Z", fill: SHADE }, body);
    const head = el("g", {}, body);
    const back = el("g", {}, head); // atrás da cabeça (chapéu de trás, orelhas)
    for (const sx of [-1, 1]) {
      el("circle", { cx: 76 * sx, cy: -70, r: 31, fill: FUR, ...stroke }, back);
      el("circle", { cx: 76 * sx, cy: -70, r: 15, fill: "#c9d7e6" }, back);
    }
    el("ellipse", { cx: 0, cy: 0, rx: 110, ry: 98, fill: FUR, ...stroke }, head);
    const cheeks = [];
    for (const sx of [-1, 1]) {
      const g = el("g", { transform: `translate(${66 * sx},30)` }, head);
      el("ellipse", { cx: 0, cy: 0, rx: 17, ry: 10, fill: "#ffb1c2", opacity: 0.85 }, g);
      cheeks.push(g);
    }
    el("ellipse", { cx: 0, cy: 36, rx: 50, ry: 36, fill: FUR, ...stroke }, head);
    const mouth = el("path", { d: "M 0 28 L 0 44 M -15 42 Q -7 52 0 44 Q 7 52 15 42", fill: "none", ...stroke, "stroke-width": 5 }, head);
    el("ellipse", { cx: 0, cy: 22, rx: 18, ry: 12, fill: INK }, head);
    el("ellipse", { cx: -5, cy: 18, rx: 5, ry: 3, fill: "#fff", opacity: 0.8 }, head);
    const eyes = [];
    for (const sx of [-1, 1]) {
      const g = el("g", { transform: `translate(${38 * sx},-8)` }, head);
      const open = el("g", {}, g);
      el("ellipse", { cx: 0, cy: 0, rx: 10, ry: 12.5, fill: INK }, open);
      el("circle", { cx: 3, cy: -4.5, r: 3.6, fill: "#fff" }, open);
      const happy = el("path", { d: "M -12 3 Q 0 -10 12 3", fill: "none", ...stroke, "stroke-width": 6, opacity: 0 }, g);
      eyes.push({ open, happy });
    }
    const front = el("g", {}, head); // na frente da cabeça (aba do chapéu)
    const props = el("g", {}, body);  // presente etc., entre o corpo e as patas
    const paws = [];
    for (const sx of [-1, 1]) {
      const g = el("g", {}, body);
      el("ellipse", { cx: 0, cy: 0, rx: 30, ry: 25, fill: FUR, ...stroke }, g);
      el("path", { d: "M -9 -6 L -9 4 M 0 -8 L 0 4 M 9 -6 L 9 4", stroke: "#b8c8da", "stroke-width": 3.5, "stroke-linecap": "round" }, g);
      paws.push(g);
    }
    return {
      root, body, head, back, front, props, paws, mouth,
      pose(p) {
        set(root, { transform: `translate(240,${268 + (p.y || 0)})` });
        set(body, { transform: `translate(0,110) scale(${p.sx || 1},${p.sy || 1}) translate(0,-110)` });
        set(head, { transform: `translate(${p.hx || 0},${p.hy || 0}) rotate(${p.tilt || 0},0,90)` });
        eyes.forEach((e, i) => {
          const b = i ? p.blinkR : p.blinkL;
          const h = i ? p.happyR : p.happyL;
          set(e.open, { transform: `scale(1,${Math.max(0.08, 1 - (b || 0)) * (1 - (h || 0))})`, opacity: h > 0.5 ? 0 : 1 });
          set(e.happy, { opacity: h > 0.5 ? 1 : 0 });
        });
        cheeks.forEach((c, i) => {
          const s = 1 + (p.cheek || 0);
          set(c, { transform: `translate(${(i ? 66 : -66) * (1 + (p.cheek || 0) * 0.08)},30) scale(${s})` });
        });
        const pw = p.paws || [[-62, 152], [62, 152]];
        paws.forEach((g, i) => set(g, { transform: `translate(${pw[i][0]},${pw[i][1]}) rotate(${pw[i][2] || 0})` }));
      },
    };
  }

  function blink(t, t0, len = 0.16) {
    const u = (t - t0) / len;
    return u < 0 || u > 1 ? 0 : Math.sin(Math.PI * u);
  }

  function glowFilter(defs, id, sd) {
    const f = el("filter", { id, x: "-100%", y: "-100%", width: "300%", height: "300%" }, defs);
    el("feGaussianBlur", { stdDeviation: sd }, f);
  }

  // ---------- Natal ----------
  function natalBear(svg) {
    const B = bear(svg);
    // gorro
    const hatBack = el("path", { fill: "#e53950", stroke: INK, "stroke-width": 7, "stroke-linejoin": "round" }, B.back);
    const hatBand = el("path", { d: "M -96 -58 C -70 -92 70 -92 96 -58 C 98 -44 96 -36 92 -30 C 60 -58 -60 -58 -92 -30 C -98 -38 -99 -48 -96 -58 Z", fill: "#fff", stroke: INK, "stroke-width": 7, "stroke-linejoin": "round" }, B.front);
    const pom = el("circle", { r: 18, fill: "#fff", stroke: INK, "stroke-width": 6 }, B.front);
    // presente
    const gift = el("g", {}, B.props);
    el("rect", { x: -58, y: -42, width: 116, height: 84, rx: 8, fill: "#2fb36b", stroke: INK, "stroke-width": 7 }, gift);
    el("rect", { x: -11, y: -42, width: 22, height: 84, fill: "#ffd23f", stroke: INK, "stroke-width": 4 }, gift);
    el("rect", { x: -66, y: -58, width: 132, height: 24, rx: 6, fill: "#38c97b", stroke: INK, "stroke-width": 7 }, gift);
    el("rect", { x: -11, y: -58, width: 22, height: 24, fill: "#ffd23f", stroke: INK, "stroke-width": 4 }, gift);
    const bow = el("g", {}, gift);
    el("path", { d: "M 0 -58 C -30 -88 -48 -60 -30 -56 C -20 -54 -8 -56 0 -58 C 8 -56 20 -54 30 -56 C 48 -60 30 -88 0 -58 Z", fill: "#ffd23f", stroke: INK, "stroke-width": 5, "stroke-linejoin": "round" }, bow);
    el("circle", { cx: 0, cy: -58, r: 7, fill: "#ffb000", stroke: INK, "stroke-width": 4 }, bow);

    return function (t) {
        // atuação: balanço contínuo, pisca em 0.9, pulinho do presente em 1.5, piscadela em 2.7
        const hop = keys(t, [[0, 0], [1.45, 0], [1.6, 8, E.out3], [1.85, -14, E.out3], [2.1, 0, E.in2], [4, 0]]);
        const land = spring(t, 2.1, 1, 2.6, 6);
        const wink = keys(t, [[0, 0], [2.65, 0], [2.78, 1, E.out3], [3.15, 1], [3.3, 0], [4, 0]]);
        const bob = 4 * Math.sin(TAU * t / 2);
        const tilt = 5 * Math.sin(TAU * t / 4) + wink * 6;
        B.pose({
          y: bob + hop * 0.35 + land * 3,
          sy: 1 + 0.012 * Math.cos(TAU * t / 2) - land * 0.02 + (hop > 0 ? hop * 0.003 : 0),
          sx: 1 + land * 0.015,
          tilt,
          hy: hop * 0.15,
          blinkL: blink(t, 0.9), blinkR: blink(t, 0.9),
          happyR: wink,
          cheek: wink * 0.25,
          paws: [[-60, 150 + hop * 0.9, -8], [60, 150 + hop * 0.9 + 1, 8]],
        });
        set(gift, { transform: `translate(0,${128 + hop}) rotate(${land * 4})` });
        set(bow, { transform: `rotate(${spring(t, 2.1, 9, 3, 4) + 2 * Math.sin(TAU * t / 2)},0,-58)` });
        // gorro: a ponta segue o balanço com atraso
        const sw = 14 * Math.sin(TAU * (t - 0.3) / 2) - tilt * 0.6 + spring(t, 2.1, 10, 2.2, 3.5);
        const a = (-58 + sw) * Math.PI / 180, L = 150;
        const ax = 10 + L * Math.cos(a), ay = -70 + L * Math.sin(a);
        set(hatBack, { d: `M -92 -60 C -80 -150 -20 -170 ${(ax * 0.55).toFixed(1)} ${(ay * 0.75).toFixed(1)} Q ${ax.toFixed(1)} ${(ay - 4).toFixed(1)} ${ax.toFixed(1)} ${ay.toFixed(1)} C ${(ax * 0.7 + 30).toFixed(1)} ${(ay * 0.5).toFixed(1)} 80 -110 92 -60 Z` });
        set(pom, { cx: ax.toFixed(1), cy: ay.toFixed(1) });
    };
  }

  function natal(svg) {
    const defs = el("defs", {}, svg);
    const bg = el("radialGradient", { id: "nbg", cx: "50%", cy: "35%", r: "75%" }, defs);
    el("stop", { offset: "0", "stop-color": "#1f4a7a" }, bg);
    el("stop", { offset: "1", "stop-color": "#0a1730" }, bg);
    glowFilter(defs, "glow", 6);
    el("rect", { width: 480, height: 480, fill: "url(#nbg)" }, svg);

    const r = rng(7);
    const back = el("g", {}, svg);
    const flakes = [];
    function addFlakes(n, parent, big) {
      for (let i = 0; i < n; i++) {
        const sz = big ? 5 + r() * 3 : 2 + r() * 2.6;
        const c = el("circle", { r: sz, fill: "#fff", opacity: big ? 0.95 : 0.55 + r() * 0.4 }, parent);
        flakes.push({ c, x: r() * 480, ph: r(), per: big ? D / 2 : D / (1 + Math.floor(r() * 2)), sw: 6 + r() * 14, sp: r(), big });
      }
    }
    addFlakes(46, back, false);

    // cordão de luzes
    const cord = (x) => 34 + 0.00042 * (x - 240) * (x - 240) * -1 + 40;
    let d = "M -10 " + cord(-10);
    for (let x = 0; x <= 490; x += 10) d += ` L ${x} ${cord(x)}`;
    el("path", { d, fill: "none", stroke: "#0d3b22", "stroke-width": 4 }, svg);
    const COLORS = ["#ff4d5e", "#ffd23f", "#3ddc84", "#4fc3ff"];
    const bulbs = [];
    for (let i = 0; i < 9; i++) {
      const x = 22 + i * 54.5, y = cord(x) + 9;
      const col = COLORS[i % 4];
      const halo = el("circle", { cx: x, cy: y + 2, r: 13, fill: col, filter: "url(#glow)" }, svg);
      el("rect", { x: x - 4, y: y - 11, width: 8, height: 7, rx: 2, fill: "#2c3e50" }, svg);
      const b = el("ellipse", { cx: x, cy: y + 2, rx: 6.5, ry: 9, fill: col, stroke: INK, "stroke-width": 2.5 }, svg);
      bulbs.push({ halo, b, i });
    }

    const natalR = natalBear(svg);

    const front = el("g", {}, svg);
    addFlakes(7, front, true);

    return function render(t) {
      for (const f of flakes) {
        const u = ((t / f.per) + f.ph) % 1;
        const y = -20 + u * 520;
        const x = f.x + f.sw * Math.sin(TAU * (t / (D / 2) + f.sp));
        set(f.c, { cx: x.toFixed(1), cy: y.toFixed(1) });
      }
      for (const b of bulbs) {
        const on = 0.5 + 0.5 * Math.sin(TAU * (t / 1 + b.i * 0.37));
        set(b.halo, { opacity: (0.15 + 0.75 * on).toFixed(2) });
        set(b.b, { opacity: (0.55 + 0.45 * on).toFixed(2) });
      }
      natalR(t);
    };
  }

  // ---------- Ano Novo ----------
  function anoNovo(svg) {
    const defs = el("defs", {}, svg);
    const bg = el("linearGradient", { id: "abg", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: "0", "stop-color": "#140736" }, bg);
    el("stop", { offset: "1", "stop-color": "#3a1470" }, bg);
    glowFilter(defs, "glow", 4);
    el("rect", { width: 480, height: 480, fill: "url(#abg)" }, svg);

    const r = rng(11);
    const stars = [];
    for (let i = 0; i < 28; i++) {
      const c = el("circle", { cx: r() * 480, cy: r() * 300, r: 1.2 + r() * 1.6, fill: "#fff" }, svg);
      stars.push({ c, ph: r(), per: D / (1 + Math.floor(r() * 3)) });
    }

    const BURSTS = [
      { t0: 0.1, x: 392, y: 118, col: "#ffd23f", R: 92 },
      { t0: 1.45, x: 84, y: 245, col: "#ff4fa3", R: 80 },
      { t0: 2.75, x: 300, y: 62, col: "#4fe3ff", R: 84 },
    ];
    for (const b of BURSTS) {
      b.g = el("g", { filter: "" }, svg);
      b.trail = el("line", { stroke: b.col, "stroke-width": 4, "stroke-linecap": "round" }, b.g);
      b.head = el("circle", { r: 5, fill: "#fff" }, b.g);
      b.flash = el("circle", { cx: b.x, cy: b.y, r: 30, fill: b.col, filter: "url(#glow)" }, b.g);
      b.parts = [];
      const n = 16;
      for (let i = 0; i < n; i++) {
        const a = (TAU * i) / n + 0.2;
        const line = el("line", { stroke: i % 2 ? b.col : "#fff", "stroke-width": 6, "stroke-linecap": "round" }, b.g);
        b.parts.push({ a, line });
      }
    }

    const confetti = [];
    const CC = ["#ffd23f", "#ff4fa3", "#4fe3ff", "#3ddc84", "#ff8a3d"];
    const back = el("g", {}, svg);
    for (let i = 0; i < 26; i++) {
      const g = el("g", {}, back);
      el("rect", { x: -6, y: -3, width: 12, height: 6, rx: 1.5, fill: CC[i % 5] }, g);
      confetti.push({ g, x: r() * 480, ph: r(), per: D / (1 + Math.floor(r() * 2)), sp: r(), spin: (r() < 0.5 ? -1 : 1) * (1 + Math.floor(r() * 2)) });
    }

    const B = bear(svg);
    B.mouth.setAttribute("opacity", 0);
    // chapéu de festa
    const hat = el("g", {}, B.front);
    el("path", { d: "M -46 0 L 0 -118 L 46 0 Z", fill: "#7c4dff", stroke: INK, "stroke-width": 7, "stroke-linejoin": "round" }, hat);
    el("path", { d: "M -30 -40 L 30 -40 M -16 -78 L 16 -78", stroke: "#ffd23f", "stroke-width": 9 }, hat);
    el("path", { d: "M -50 2 Q 0 14 50 2", fill: "none", stroke: INK, "stroke-width": 7, "stroke-linecap": "round" }, hat);
    const hatPom = el("g", {}, hat);
    for (let i = 0; i < 6; i++) {
      const a = (TAU * i) / 6;
      el("line", { x1: 0, y1: -118, x2: 18 * Math.cos(a), y2: -118 + 18 * Math.sin(a), stroke: i % 2 ? "#ff4fa3" : "#ffd23f", "stroke-width": 7, "stroke-linecap": "round" }, hatPom);
    }
    // língua de sogra
    const horn = el("g", {}, B.head);
    const hornBase = el("path", { fill: "none", stroke: "#ff3d7f", "stroke-width": 15, "stroke-linecap": "round", "stroke-linejoin": "round" }, horn);
    const hornStripe = el("path", { fill: "none", stroke: "#ffd23f", "stroke-width": 15, "stroke-dasharray": "9 13", "stroke-linejoin": "round" }, horn);
    el("rect", { x: -4, y: 38, width: 22, height: 15, rx: 4, fill: "#ffd23f", stroke: INK, "stroke-width": 5 }, horn);
    // taça de espumante na pata
    const glass = el("g", {}, B.props);
    el("path", { d: "M -16 -60 L 16 -60 L 10 -18 Q 0 -10 -10 -18 Z", fill: "#ffe48a", stroke: INK, "stroke-width": 5, "stroke-linejoin": "round" }, glass);
    el("path", { d: "M 0 -14 L 0 14 M -14 16 L 14 16", stroke: INK, "stroke-width": 5, "stroke-linecap": "round" }, glass);
    const bubbles = [];
    for (let i = 0; i < 4; i++) bubbles.push({ c: el("circle", { r: 2.4, fill: "#fff" }, glass), ph: i / 4, x: -6 + i * 4 });

    function hornPath(ext) {
      const N = 30, L = 176, l = L / N;
      let x = 16, y = 46, ang = 0.12;
      let d = `M ${x} ${y}`;
      for (let i = 0; i < N; i++) {
        const s = i / N;
        ang += -(1 - ext) * 0.62 * Math.pow(s, 0.6) + ext * 0.012 * Math.sin(s * 9 + ext * 3);
        x += l * Math.cos(ang);
        y += l * Math.sin(ang);
        d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      return d;
    }

    return function render(t) {
      for (const s of stars) set(s.c, { opacity: (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(TAU * (t / s.per + s.ph)))).toFixed(2) });
      for (const b of BURSTS) {
        const u = wrap(t - b.t0);
        const rise = clamp(u / 0.45);
        const vis = u < 0.45;
        const ry = 480 + (b.y - 480) * E.out3(rise);
        set(b.trail, { x1: b.x, y1: (ry + 40 * (1 - rise) + 8).toFixed(1), x2: b.x, y2: ry.toFixed(1), opacity: vis ? 0.8 : 0 });
        set(b.head, { cx: b.x, cy: ry.toFixed(1), opacity: vis ? 1 : 0 });
        const p = clamp((u - 0.45) / 1.3);
        const on = u >= 0.45 && u < 1.75;
        set(b.flash, { opacity: on ? Math.max(0, 0.9 - p * 4).toFixed(2) : 0, r: 18 + 40 * p });
        const rr = b.R * E.out3(p), drop = 30 * p * p;
        for (const q of b.parts) {
          const r1 = rr, r0 = Math.max(0, rr - 34 * (1 - p) - 8);
          set(q.line, {
            x1: (b.x + r0 * Math.cos(q.a)).toFixed(1), y1: (b.y + r0 * Math.sin(q.a) + drop * 0.7).toFixed(1),
            x2: (b.x + r1 * Math.cos(q.a)).toFixed(1), y2: (b.y + r1 * Math.sin(q.a) + drop).toFixed(1),
            opacity: on ? (1 - p * p).toFixed(2) : 0,
          });
        }
      }
      for (const c of confetti) {
        const u = ((t / c.per) + c.ph) % 1;
        const x = c.x + 12 * Math.sin(TAU * (t / (D / 2) + c.sp));
        const sq = Math.cos(TAU * (t / (D / 2) * c.spin + c.sp));
        set(c.g, { transform: `translate(${x.toFixed(1)},${(-20 + u * 520).toFixed(1)}) rotate(${(360 * t / D * c.spin + c.sp * 360).toFixed(1)}) scale(1,${sq.toFixed(2)})` });
      }
      // atuação: inspira (0.75) e sopra (1.0-1.7), dois toques curtos (2.6-3.4)
      const inhale = keys(t, [[0, 0], [0.7, 0], [0.95, 1, E.out3], [1.05, 0, E.in2], [2.45, 0], [2.6, 0.7, E.out3], [2.7, 0, E.in2], [4, 0]]);
      const ext = keys(t, [[0, 0], [1.0, 0], [1.25, 1, E.outBack], [1.65, 1], [1.9, 0, E.inOut], [2.7, 0], [2.85, 1, E.outBack], [2.97, 0.55, E.inOut], [3.1, 1, E.outBack], [3.4, 1], [3.62, 0, E.inOut], [4, 0]]);
      const bob = 4 * Math.sin(TAU * t / 2);
      const tilt = 4 * Math.sin(TAU * t / 4) - ext * 4;
      B.pose({
        y: bob - inhale * 4,
        sy: 1 + 0.012 * Math.cos(TAU * t / 2) + inhale * 0.035,
        sx: 1 - inhale * 0.01,
        tilt,
        blinkL: blink(t, 0.35), blinkR: blink(t, 0.35),
        happyL: ext > 0.45 ? 1 : 0, happyR: ext > 0.45 ? 1 : 0,
        cheek: ext * 0.45,
        paws: [[-58, 150, -6], [62, 132 + inhale * -6, 10]],
      });
      set(hornBase, { d: hornPath(ext) });
      set(hornStripe, { d: hornPath(ext) });
      set(hat, { transform: `translate(-34,-78) rotate(${-20 + 6 * Math.sin(TAU * (t - 0.25) / 2) + spring(t, 1.25, 6, 2.4, 4)})` });
      set(hatPom, { transform: `rotate(${(90 * t) % 360},0,-118)` });
      set(glass, { transform: `translate(64,${108 - inhale * 6}) rotate(${8 + 3 * Math.sin(TAU * t / 2)})` });
      for (const bb of bubbles) {
        const u = (t * 1.5 + bb.ph) % 1;
        set(bb.c, { cx: bb.x + 1.5 * Math.sin(TAU * u * 2), cy: (-24 - u * 30).toFixed(1), opacity: u > 0.9 ? 0 : 0.9 });
      }
    };
  }

  const SCENES = { natal, ano_novo: anoNovo };
  window.Polar = {
    D, TAU, INK, el, set, rng, E, keys, spring, blink, clamp, wrap, glowFilter, bear, natalBear,
    scene(key, svg) { return SCENES[key](svg); },
  };
})();
