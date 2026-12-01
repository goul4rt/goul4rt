// Lote 4: linux, mulher, pirate, pride, aniversario, delfus, stars_N.
(function () {
  const K = window.PolarBanner.kit;
  const { D, TAU, INK, el, set, rng, E, clamp, wrap, W, H } = K;
  const add = window.PolarBanner.add;
  const NB = " ";

  function radial(svg, id, inner, outer) {
    const g = el("radialGradient", { id, cx: "50%", cy: "40%", r: "60%" }, K.defs(svg));
    el("stop", { offset: "0", "stop-color": inner }, g);
    el("stop", { offset: "1", "stop-color": outer }, g);
    return `url(#${id})`;
  }

  // ---------- linux ----------
  add("linux", (svg) => {
    K.bg(svg, "#0e0e0e", "#262626");
    for (let y = 1; y < H; y += 3) el("rect", { x: 0, y, width: W, height: 1, fill: "#ffffff", opacity: 0.025 }, svg);
    el("ellipse", { cx: 509, cy: 78, rx: 230, ry: 46, fill: "#ffcc00", opacity: 0.06, filter: "url(#big)" }, svg);

    const win = el("g", {}, svg);
    el("rect", { x: 22, y: 22, width: 236, height: 108, rx: 7, fill: "#101010", stroke: "#3a3a3a", "stroke-width": 1.5 }, win);
    el("path", { d: "M 22 36 L 22 29 Q 22 22 29 22 L 251 22 Q 258 22 258 29 L 258 36 Z", fill: "#2a2a2a" }, win);
    ["#ff5f56", "#ffbd2e", "#27c93f"].forEach((c, i) => el("circle", { cx: 32 + i * 10, cy: 29, r: 3, fill: c }, win));
    el("text", { x: 140, y: 32, "text-anchor": "middle", "font-family": "JetBrains Mono, monospace", "font-size": 7.5, fill: "#8a8a8a" }, win).textContent = "tty1 — boot";
    const clip = el("clipPath", { id: "lxclip" }, K.defs(svg));
    el("rect", { x: 26, y: 39, width: 228, height: 70 }, clip);
    const body = el("g", { "clip-path": "url(#lxclip)" }, win);
    const scroll = el("g", {}, body);
    const LINES = [
      "Started Linux version 0.01", "Mounted root filesystem", "Started Network Manager", "Reached target Multi-User",
      "Started OpenSSH server", "Started Journal Service", "Listening on D-Bus socket", "Reached target Graphical",
    ];
    const LH = 11.5;
    for (let i = 0; i < 16; i++) {
      const tx = el("text", { x: 30, y: 49 + i * LH, "font-family": "JetBrains Mono, monospace", "font-size": 8, fill: "#d0d0d0" }, scroll);
      const a = el("tspan", { fill: "#d0d0d0" }, tx); a.textContent = "[" + NB + NB;
      const b = el("tspan", { fill: "#3ddc84", "font-weight": 700 }, tx); b.textContent = "OK";
      const c = el("tspan", { fill: "#d0d0d0" }, tx); c.textContent = NB + NB + "] " + LINES[i % 8];
    }
    const prompt = el("text", { x: 30, y: 122, "font-family": "JetBrains Mono, monospace", "font-size": 8, fill: "#ffcc00" }, win);
    prompt.textContent = "linux login:";
    const cursor = el("rect", { x: 92, y: 115, width: 5, height: 9, fill: "#ffcc00" }, win);

    // disquete 1991
    const fl = el("g", {}, svg);
    el("rect", { x: -20, y: -21, width: 40, height: 42, rx: 3, fill: "#2f3b52", stroke: "#11161f", "stroke-width": 1.5 }, fl);
    el("rect", { x: -11, y: -21, width: 20, height: 13, fill: "#b8c2cc" }, fl);
    el("rect", { x: 3, y: -19, width: 4, height: 9, fill: "#2f3b52" }, fl);
    el("rect", { x: -14, y: 2, width: 28, height: 16, rx: 1.5, fill: "#f4f1e8" }, fl);
    el("text", { x: 0, y: 13, "text-anchor": "middle", "font-family": "JetBrains Mono, monospace", "font-size": 7, "font-weight": 700, fill: "#222" }, fl).textContent = "1991";

    const T = K.title(svg, {
      text: "Happy Birthday, Linux", x: 509, y: 76, size: 36, font: "Outfit, sans-serif", weight: 800, fill: "#ffcc00", glowOp: 0.3,
      sub: "“just a hobby, won't be big and professional” (Linus, 1991)", subFont: "JetBrains Mono, monospace", subSize: 10.5, subWeight: 500, subFill: "#eeeeee", subY: 100,
      shine: "#fff6c8", halfW: 210, sparks: [[300, 52, 0.4, "#fff2a8"], [716, 58, 1.9], [540, 40, 3.0]],
    });
    return (t) => {
      const st = 2 * t, step = Math.floor(st), frac = st - step;
      const shift = step + E.out3(clamp(frac / 0.25));
      set(scroll, { transform: `translate(0,${(-shift * LH).toFixed(2)})` });
      set(cursor, { opacity: Math.floor(t / 0.5) % 2 ? 0 : 1 });
      set(fl, { transform: `translate(790,${(70 + 3 * Math.sin(TAU * t / 2)).toFixed(2)}) rotate(${(-10 + 3 * Math.sin(TAU * t / 4)).toFixed(2)})` });
      T.render(t);
    };
  });

  // ---------- mulher ----------
  add("mulher", (svg) => {
    K.bg(svg, "#2d0b3a", "#4b1460");
    const starR = K.stars(svg, 28, 41, 140, "#f6e6ff");
    const petals = K.fall(svg, { n: 16, seed: 9, kind: "petal", colors: ["#f5b0ff", "#ff8fc7", "#ffd6f5"], size: [1.6, 2.6], sway: 14 });
    function flower(x, y, R, col, center, t0, base) {
      const g = el("g", {}, svg);
      const bx = base;
      el("path", { d: `M ${bx} 152 Q ${(bx + x) / 2 + (x > 415 ? 10 : -10)} ${(152 + y) / 2} ${x} ${y}`, fill: "none", stroke: "#5fbf73", "stroke-width": 2.6, "stroke-linecap": "round" }, g);
      const mx = (bx + x) / 2, my = (152 + y) / 2 + 8;
      el("path", { d: `M ${mx} ${my} q ${x > 415 ? 12 : -12} -8 ${x > 415 ? 18 : -18} 2 q ${x > 415 ? -8 : 8} 6 ${x > 415 ? -18 : 18} -2 Z`, fill: "#4fae63" }, g);
      const head = el("g", {}, g);
      const pet = el("g", {}, head);
      const n = 6;
      for (let i = 0; i < n; i++) el("ellipse", { cx: 0, cy: -R * 0.58, rx: R * 0.36, ry: R * 0.6, fill: col, stroke: "#2d0b3a", "stroke-width": 1, transform: `rotate(${(360 * i) / n})` }, pet);
      el("circle", { r: R * 0.3, fill: center, stroke: "#2d0b3a", "stroke-width": 1 }, head);
      return { g, head, pet, x, y, t0, bx };
    }
    const F = [
      flower(38, 92, 18, "#f5b0ff", "#ffd23f", 0.0, 30), flower(96, 70, 14, "#ff8fc7", "#fff3c4", 1.3, 80), flower(70, 120, 11, "#c77dff", "#ffd23f", 2.4, 66), flower(128, 108, 9, "#ffd6f5", "#ff8fc7", 3.3, 118),
      flower(792, 90, 18, "#ff8fc7", "#ffd23f", 0.7, 800), flower(734, 68, 14, "#f5b0ff", "#fff3c4", 2.0, 752), flower(764, 120, 11, "#ffd6f5", "#ff8fc7", 3.0, 766), flower(702, 110, 9, "#c77dff", "#ffd23f", 1.6, 712),
    ];
    const T = K.title(svg, {
      text: "International Women's Day", x: 415, y: 76, size: 33, font: "Playfair Display, serif", weight: 900, fill: "#f5b0ff", ls: 0,
      sub: "Ada, Grace, Hedy, Katherine, Margaret… and the next one", subSize: 14, subFill: "#f6e6ff", subY: 102,
      shine: "#ffffff", halfW: 250, sparks: [[178, 50, 0.3], [652, 56, 1.4], [415, 30, 2.6, "#ffd6f5"]],
    });
    return (t) => {
      starR(t); petals(t);
      for (const f of F) {
        const u = wrap(t - f.t0);
        let o;
        if (u < 0.55) o = 0.15 + 0.85 * E.outBack(u / 0.55);
        else if (u < 3.2) o = 1;
        else if (u < 3.6) o = 1 - 0.85 * E.inOut((u - 3.2) / 0.4);
        else o = 0.15;
        set(f.g, { transform: `rotate(${(3 * Math.sin(TAU * (t / 4 + f.t0 / 4))).toFixed(2)},${f.bx},152)` });
        set(f.head, { transform: `translate(${f.x},${f.y})` });
        set(f.pet, { transform: `scale(${o.toFixed(3)}) rotate(${(20 * u / 4).toFixed(1)})` });
      }
      T.render(t);
    };
  });

  // ---------- pirate ----------
  add("pirate", (svg) => {
    K.bg(svg, "#062a3a", "#0b4a5e");
    const starR = K.stars(svg, 30, 51, 90, "#e6f6ff");
    el("circle", { cx: 690, cy: 30, r: 30, fill: "#fff3c4", opacity: 0.2, filter: "url(#glow)" }, svg);
    el("circle", { cx: 690, cy: 30, r: 14, fill: "#fff6d8" }, svg);
    const wBack = K.waves(svg, { fill: "#0f6a80", y: 122, a: 3.5, k: 5, dir: 1, op: 0.9 });
    // navio
    const ship = el("g", {}, svg);
    const sails = el("g", {}, ship);
    el("line", { x1: 0, y1: 0, x2: 0, y2: -78, stroke: "#4a2c16", "stroke-width": 3 }, ship);
    el("line", { x1: -26, y1: -6, x2: -26, y2: -52, stroke: "#4a2c16", "stroke-width": 2.4 }, ship);
    const sail1 = el("path", { fill: "#f3ead7", stroke: "#8a7a5c", "stroke-width": 1.2 }, sails);
    const sail2 = el("path", { fill: "#eadfc6", stroke: "#8a7a5c", "stroke-width": 1.2 }, sails);
    el("circle", { cx: 2, cy: -44, r: 5, fill: "#1b1b22" }, ship);
    el("path", { d: "M -3 -37 L 7 -37 M -3 -51 L 7 -51", stroke: "#1b1b22", "stroke-width": 0 }, ship);
    const flag = el("path", { fill: "#111" }, ship);
    el("circle", { cx: 9, cy: -76, r: 2.6, fill: "#fff" }, ship);
    el("path", { d: "M -58 -2 L 60 -2 L 46 22 L -46 22 Z", fill: "#6b3e1f", stroke: "#2b1a0e", "stroke-width": 1.6, "stroke-linejoin": "round" }, ship);
    el("path", { d: "M -56 4 L 58 4", stroke: "#d9a441", "stroke-width": 2 }, ship);
    [-30, -8, 14, 36].forEach((x) => el("circle", { cx: x, cy: 12, r: 3, fill: "#2b1a0e", stroke: "#d9a441", "stroke-width": 1 }, ship));
    const wFront = K.waves(svg, { fill: "#0d5a70", y: 132, a: 4.5, k: 4, dir: -1 });
    const foam = K.waves(svg, { fill: "#e6f6ff", y: 141, a: 3, k: 6, dir: 1, op: 0.18 });

    const pol = K.polar(svg, {
      x: 12, y: -10, s: 0.34,
      hat(B) {
        const g = el("g", {}, B.front);
        el("path", { d: "M -82 -62 C -80 -150 80 -150 82 -62 Z", fill: "#1d1b26", stroke: INK, "stroke-width": 7, "stroke-linejoin": "round" }, g);
        el("path", { d: "M -128 -52 Q -108 -128 -56 -98 Q 0 -150 56 -98 Q 108 -128 128 -52 Q 0 -88 -128 -52 Z", fill: "#2a2633", stroke: INK, "stroke-width": 7, "stroke-linejoin": "round" }, g);
        el("path", { d: "M -118 -58 Q 0 -90 118 -58", fill: "none", stroke: "#ffd27a", "stroke-width": 6 }, g);
        el("circle", { cx: 0, cy: -104, r: 15, fill: "#fff", stroke: INK, "stroke-width": 4 }, g);
        el("circle", { cx: -5, cy: -106, r: 3.6, fill: INK }, g);
        el("circle", { cx: 5, cy: -106, r: 3.6, fill: INK }, g);
        el("path", { d: "M -22 -84 L 22 -72 M 22 -84 L -22 -72", stroke: "#fff", "stroke-width": 6, "stroke-linecap": "round" }, g);
        // tapa-olho
        el("path", { d: "M -106 -34 L -52 -20 M -24 -16 L 102 -44", stroke: INK, "stroke-width": 5, "stroke-linecap": "round" }, B.front);
        el("ellipse", { cx: -38, cy: -8, rx: 19, ry: 17, fill: "#111", stroke: INK, "stroke-width": 4 }, B.front);
        return () => {};
      },
      prop(B) {
        const g = el("g", {}, B.props);
        el("rect", { x: -62, y: -30, width: 124, height: 62, rx: 6, fill: "#8b5a2b", stroke: INK, "stroke-width": 6 }, g);
        el("path", { d: "M -64 -28 Q 0 -78 64 -28 Z", fill: "#a56a33", stroke: INK, "stroke-width": 6, "stroke-linejoin": "round" }, g);
        el("path", { d: "M -36 -42 L -36 32 M 36 -42 L 36 32", stroke: "#ffd27a", "stroke-width": 8 }, g);
        el("rect", { x: -10, y: -22, width: 20, height: 22, rx: 3, fill: "#ffd27a", stroke: INK, "stroke-width": 4 }, g);
        const coins = el("g", {}, g);
        [[-48, -38], [-28, -50], [22, -50], [46, -38]].forEach(([x, y]) => el("ellipse", { cx: x, cy: y, rx: 9, ry: 6, fill: "#ffd23f", stroke: "#a86b00", "stroke-width": 3 }, coins));
        const glint = el("path", { d: K.sparkle(22), fill: "#fffbe0" }, g);
        return (t) => {
          set(g, { transform: `translate(0,${124})` });
          const u = wrap(t - 1.2) / 0.6, k = u < 1 ? Math.sin(Math.PI * u) : 0;
          set(glint, { transform: `translate(30,-52) rotate(${(u * 90).toFixed(1)}) scale(${k.toFixed(3)})` });
        };
      },
      act(t) {
        const wink = K.keys(t, [[0, 0], [2.6, 0], [2.72, 1, E.out3], [3.1, 1], [3.24, 0], [4, 0]]);
        return { happyR: wink, cheek: wink * 0.25, tilt: -wink * 5, paws: [[-66, 146, -8], [66, 147, 8]] };
      },
    });

    const T = K.title(svg, {
      text: "Talk Like a Pirate Day", x: 430, y: 74, size: 37, font: "Poppins, sans-serif", weight: 800, fill: "#ffd27a", ls: -0.4,
      sub: "git checkout treasure" + NB + NB + "# arr!", subFont: "JetBrains Mono, monospace", subSize: 13, subWeight: 600, subFill: "#e6f6ff", subY: 99,
      shine: "#fff8dc", halfW: 240, sparks: [[195, 52, 0.5], [664, 50, 2.0], [470, 30, 3.2]],
    });
    return (t) => {
      starR(t); wBack(t);
      const rock = 4 * Math.sin(TAU * t / 2);
      set(ship, { transform: `translate(748,${(116 + 2 * Math.sin(TAU * t / 2 + 0.6)).toFixed(2)}) rotate(${rock.toFixed(2)})` });
      const b = 6 * Math.sin(TAU * t / 2 + 1);
      set(sail1, { d: `M 4 -70 Q ${30 + b} -48 4 -10 Z` });
      set(sail2, { d: `M -24 -48 Q ${-6 + b * 0.7} -30 -24 -10 Z` });
      const fw = 3 * Math.sin(TAU * t / 1);
      set(flag, { d: `M 1 -82 Q 9 ${(-84 + fw).toFixed(1)} 17 -82 L 17 -71 Q 9 ${(-73 + fw).toFixed(1)} 1 -71 Z` });
      wFront(t); foam(t); pol(t); T.render(t);
    };
  });

  // ---------- pride ----------
  add("pride", (svg) => {
    K.bg(svg, "#141428", "#24244a");
    const starR = K.stars(svg, 30, 61, 120, "#ececff");
    const RB = ["#e40303", "#ff8c00", "#ffed00", "#008026", "#004dff", "#750787"];
    const hearts = K.fall(svg, { n: 16, seed: 17, kind: "heart", colors: RB, size: [2.6, 4], rise: true, fade: true, sway: 10, spin: false });
    const halo = el("path", { fill: "#ffffff", opacity: 0.08, filter: "url(#glow)" }, svg);
    const stripes = RB.map((c) => el("path", { fill: c }, svg));
    const shine = el("path", { fill: "none", stroke: "#ffffff", "stroke-width": 1.2, opacity: 0.35 }, svg);
    const T = K.title(svg, {
      text: "Happy Pride", x: 415, y: 62, size: 48, font: "Poppins, sans-serif", weight: 900, fill: "#ffffff", glow: "#ff8fc7", glowOp: 0.35,
      sub: "Everyone belongs in tech", subSize: 15.5, subFill: "#ececff", subY: 88,
      shine: "#ffed00", halfW: 170, sparks: [[248, 40, 0.3, "#ffed00"], [588, 44, 1.5, "#ff8fc7"], [300, 82, 2.6, "#7cd3ff"], [540, 84, 3.3, "#b7ff9e"]],
    });
    const c = (x, t) => 122 + 8 * Math.sin(TAU * (x / 415 - t / 2)) + 3 * Math.sin(TAU * (x / 207.5 + t / 4));
    return (t) => {
      starR(t); hearts(t);
      const SW = 5, top = -15;
      stripes.forEach((p, i) => {
        let a = "", b = [];
        for (let x = -10; x <= W + 10; x += 10) {
          const y = c(x, t) + top + i * SW;
          a += (x === -10 ? "M " : " L ") + x + " " + y.toFixed(1);
          b.push(` L ${x} ${(y + SW + 0.6).toFixed(1)}`);
        }
        set(p, { d: a + b.reverse().join("") + " Z" });
      });
      let hd = "", hb = [];
      for (let x = -10; x <= W + 10; x += 10) { hd += (x === -10 ? "M " : " L ") + x + " " + (c(x, t) - 18).toFixed(1); hb.push(` L ${x} ${(c(x, t) + 18).toFixed(1)}`); }
      set(halo, { d: hd + hb.reverse().join("") + " Z" });
      let sd = "";
      for (let x = -10; x <= W + 10; x += 10) sd += (x === -10 ? "M " : " L ") + x + " " + (c(x, t) - 14).toFixed(1);
      set(shine, { d: sd });
      T.render(t);
    };
  });

  // ---------- aniversario ----------
  add("aniversario", (svg) => {
    K.bg(svg, "#2b1340", "#5a1f63");
    const COL = ["#ffd166", "#ff5e7e", "#6ee7f9", "#b388ff", "#7cff9b"];
    const bunt = K.bunting(svg, { colors: COL, hooks: [-10, 280, 560, 840], sag: 12, y: 0, step: 22, w: 14, h: 17 });
    const conf = K.fall(svg, { n: 30, seed: 71, kind: "conf", colors: COL, size: [2, 3.4], sway: 10 });
    // balões à direita
    const balloons = [[706, 70, "#ff5e7e", 0], [742, 50, "#ffd166", 0.25], [776, 72, "#6ee7f9", 0.5], [808, 54, "#b388ff", 0.75]].map(([x, y, col, ph]) => {
      const g = el("g", {}, svg);
      const str = el("path", { fill: "none", stroke: "#fde8ff", "stroke-width": 0.9, opacity: 0.7 }, svg);
      el("ellipse", { cx: 0, cy: 0, rx: 14, ry: 17.5, fill: col, stroke: "#2b1340", "stroke-width": 1.4 }, g);
      el("path", { d: "M -3 17 L 3 17 L 0 13 Z", fill: col, stroke: "#2b1340", "stroke-width": 1 }, g);
      el("ellipse", { cx: -5, cy: -7, rx: 3.4, ry: 5.5, fill: "#fff", opacity: 0.45 }, g);
      return { g, str, x, y, ph };
    });
    let cake = null;
    const pol = K.polar(svg, {
      x: 12, y: -10, s: 0.34,
      hat(B) {
        const g = el("g", {}, B.front);
        el("path", { d: "M -42 0 L 0 -112 L 42 0 Z", fill: "#ff5e7e", stroke: INK, "stroke-width": 7, "stroke-linejoin": "round" }, g);
        el("path", { d: "M -28 -38 L 28 -38 M -14 -76 L 14 -76", stroke: "#ffd166", "stroke-width": 9 }, g);
        el("path", { d: "M -46 2 Q 0 14 46 2", fill: "none", stroke: INK, "stroke-width": 7, "stroke-linecap": "round" }, g);
        el("circle", { cx: 0, cy: -114, r: 15, fill: "#6ee7f9", stroke: INK, "stroke-width": 5 }, g);
        return (t) => set(g, { transform: `translate(34,-80) rotate(${(16 + 5 * Math.sin(TAU * (t - 0.25) / 2)).toFixed(2)})` });
      },
      prop(B) {
        const g = el("g", {}, B.props);
        el("ellipse", { cx: 0, cy: 34, rx: 82, ry: 12, fill: "#e8e2f0", stroke: INK, "stroke-width": 6 }, g);
        el("rect", { x: -66, y: -18, width: 132, height: 52, rx: 8, fill: "#ffb3c7", stroke: INK, "stroke-width": 6 }, g);
        el("path", { d: "M -66 -8 Q -55 8 -44 -4 Q -33 10 -22 -4 Q -11 10 0 -4 Q 11 10 22 -4 Q 33 10 44 -4 Q 55 8 66 -8 L 66 -18 L -66 -18 Z", fill: "#fff6fb", stroke: INK, "stroke-width": 4, "stroke-linejoin": "round" }, g);
        [-42, -14, 14, 42].forEach((x, i) => el("circle", { cx: x, cy: 16, r: 5, fill: COL[i % 5] }, g));
        el("rect", { x: -6, y: -60, width: 12, height: 44, rx: 3, fill: "#6ee7f9", stroke: INK, "stroke-width": 4 }, g);
        el("path", { d: "M -6 -50 L 6 -44 M -6 -36 L 6 -30", stroke: "#fff", "stroke-width": 3 }, g);
        const halo = el("circle", { cx: 0, cy: -76, r: 22, fill: "#ffd166", filter: "url(#big)", opacity: 0.6 }, g);
        const flame = el("path", { d: "M 0 -94 Q 11 -78 0 -64 Q -11 -78 0 -94 Z", fill: "#ffb000", stroke: "#ff6a00", "stroke-width": 2 }, g);
        const core = el("path", { d: "M 0 -84 Q 5 -76 0 -68 Q -5 -76 0 -84 Z", fill: "#fff6c2" }, g);
        cake = { g, flame, core, halo };
        return (t) => {
          set(g, { transform: "translate(0,126)" });
          const f = 1 + 0.12 * Math.sin(TAU * t / 0.25) + 0.08 * Math.sin(TAU * t / 0.5 + 1);
          const sk = 6 * Math.sin(TAU * t / 1 + 0.4);
          const tf = `translate(0,-64) scale(${(1 / f).toFixed(3)},${f.toFixed(3)}) skewX(${sk.toFixed(2)}) translate(0,64)`;
          set(flame, { transform: tf }); set(core, { transform: tf });
          set(halo, { opacity: (0.45 + 0.25 * f).toFixed(2) });
        };
      },
      act(t) {
        const wink = K.keys(t, [[0, 0], [2.6, 0], [2.72, 1, E.out3], [3.1, 1], [3.24, 0], [4, 0]]);
        return { happyR: wink, cheek: wink * 0.3, tilt: wink * 5, paws: [[-70, 154, -8], [70, 155, 8]] };
      },
    });
    const T = K.title(svg, {
      text: "It's my birthday!", x: 430, y: 78, size: 44, font: "Poppins, sans-serif", weight: 900, fill: "#ffd166", ls: -0.5,
      sub: "One more year of shipping", subSize: 15.5, subFill: "#fde8ff", subY: 104,
      shine: "#ffffff", halfW: 230, sparks: [[206, 52, 0.4], [654, 50, 1.6], [430, 36, 2.8, "#ffd6f5"]],
    });
    return (t) => {
      bunt(t); conf(t);
      for (const b of balloons) {
        const bx = b.x + 3 * Math.sin(TAU * (t / 4 + b.ph)), by = b.y + 4 * Math.sin(TAU * (t / 2 + b.ph));
        set(b.g, { transform: `translate(${bx.toFixed(1)},${by.toFixed(1)}) rotate(${(4 * Math.sin(TAU * (t / 2 + b.ph + 0.2))).toFixed(1)})` });
        set(b.str, { d: `M ${bx.toFixed(1)} ${(by + 18).toFixed(1)} Q ${(bx + 8 * Math.sin(TAU * (t / 2 + b.ph))).toFixed(1)} ${((by + 150) / 2 + 10).toFixed(1)} 758 152` });
      }
      pol(t); T.render(t);
    };
  });

  // ---------- delfus ----------
  add("delfus", (svg) => {
    K.bg(svg, "#0a1630", "#16285a");
    const starR = K.stars(svg, 34, 81, 140, "#e3ecff");
    const shg = el("linearGradient", { id: "dfsh", x1: 0, y1: 0, x2: 0, y2: 1 }, K.defs(svg));
    el("stop", { offset: "0", "stop-color": "#5b8cff" }, shg);
    el("stop", { offset: "1", "stop-color": "#1c3aa8" }, shg);
    const SX = 628, SY = 74;
    const rings = [0, 1].map(() => el("circle", { cx: SX, cy: SY, fill: "none", stroke: "#8ab4ff", "stroke-width": 2 }, svg));
    const shieldGlow = el("path", { d: "M 0 -42 L 34 -30 L 32 6 Q 28 30 0 44 Q -28 30 -32 6 L -34 -30 Z", fill: "#5b8cff", filter: "url(#glow)", transform: `translate(${SX},${SY})` }, svg);
    const shield = el("g", {}, svg);
    el("path", { d: "M 0 -42 L 34 -30 L 32 6 Q 28 30 0 44 Q -28 30 -32 6 L -34 -30 Z", fill: "url(#dfsh)", stroke: "#cfe0ff", "stroke-width": 2.5, "stroke-linejoin": "round" }, shield);
    el("path", { d: "M 0 -34 L 26 -25 L 24 4 Q 21 23 0 34 Z", fill: "#ffffff", opacity: 0.12 }, shield);
    const check = el("path", { d: "M -14 2 L -4 13 L 16 -12", fill: "none", stroke: "#fff", "stroke-width": 6, "stroke-linecap": "round", "stroke-linejoin": "round", pathLength: 100, "stroke-dasharray": 100 }, shield);

    const MSGS = [["free_gifts", "#ff9f43", "Free nitro! claim now →", "gift-n1tro.ru/claim"], ["steam_support", "#a29bfe", "You won a skin, log in:", "steamcommunlty.co/login"]];
    const cards = MSGS.map(([name, col, l1, l2], i) => {
      const g = el("g", {}, svg);
      el("rect", { x: -64, y: -21, width: 128, height: 42, rx: 6, fill: "#1d2442", stroke: "#3a4677", "stroke-width": 1.2 }, g);
      el("circle", { cx: -50, cy: -8, r: 7, fill: col }, g);
      el("text", { x: -39, y: -5, "font-family": "Inter, sans-serif", "font-weight": 700, "font-size": 8, fill: "#e3ecff" }, g).textContent = name;
      el("text", { x: -39, y: 7, "font-family": "Inter, sans-serif", "font-size": 7.5, fill: "#cfd8f5" }, g).textContent = l1;
      el("text", { x: -39, y: 16, "font-family": "Inter, sans-serif", "font-size": 7.5, fill: "#7fa6ff", "text-decoration": "underline" }, g).textContent = l2;
      const stamp = el("g", {}, g);
      el("rect", { x: -64, y: -21, width: 128, height: 42, rx: 6, fill: "#ff3b5c", opacity: 0.16 }, stamp);
      el("path", { d: "M -12 -12 L 12 12 M 12 -12 L -12 12", stroke: "#ff3b5c", "stroke-width": 6, "stroke-linecap": "round" }, stamp);
      el("rect", { x: 18, y: -9, width: 42, height: 14, rx: 7, fill: "#ff3b5c" }, stamp);
      el("text", { x: 39, y: 1.5, "text-anchor": "middle", "font-family": "Inter, sans-serif", "font-weight": 800, "font-size": 7, fill: "#fff" }, stamp).textContent = "BLOCKED";
      return { g, stamp, t0: i * 2 };
    });
    const T = K.title(svg, {
      text: "Happy birthday, Delfus", x: 318, y: 74, size: 38, font: "Poppins, sans-serif", weight: 800, fill: "#8ab4ff", ls: -0.4,
      sub: "Keeping 350+ Discord servers safe from scams", subSize: 14.5, subFill: "#e3ecff", subY: 100,
      shine: "#ffffff", halfW: 240, sparks: [[86, 50, 0.4], [554, 48, 1.7], [330, 32, 3.0]],
    });
    return (t) => {
      starR(t);
      let hitAge = 9;
      for (const c of cards) {
        const u = wrap(t - c.t0);
        const vis = u < 2;
        const inP = E.out3(clamp(u / 0.35));
        const outP = E.in2(clamp((u - 1.55) / 0.35));
        const shake = u > 0.9 && u < 1.3 ? 3 * Math.sin(TAU * (u - 0.9) * 10) * (1 - (u - 0.9) / 0.4) : 0;
        set(c.g, { transform: `translate(${(752 + 40 * (1 - inP) + shake).toFixed(1)},${(74 + 26 * outP).toFixed(1)})`, opacity: vis ? (inP * (1 - outP)).toFixed(2) : 0 });
        const s = u < 0.9 ? 0 : E.outBack(clamp((u - 0.9) / 0.2));
        set(c.stamp, { transform: `scale(${(u < 0.9 ? 0 : 1.6 - 0.6 * s).toFixed(3)})`, opacity: u < 0.9 ? 0 : clamp((u - 0.9) / 0.08).toFixed(2) });
        if (u >= 0.85 && u < 2) hitAge = Math.min(hitAge, u - 0.85);
      }
      rings.forEach((r, i) => {
        const a = hitAge - i * 0.12;
        const on = a >= 0 && a < 0.7;
        set(r, { r: (40 + 40 * E.out3(clamp(a / 0.7))).toFixed(1), opacity: on ? (0.8 * (1 - a / 0.7)).toFixed(2) : 0 });
      });
      const pop = hitAge < 0.4 ? Math.sin(Math.PI * hitAge / 0.4) : 0;
      set(shield, { transform: `translate(${SX},${(SY + 2 * Math.sin(TAU * t / 2)).toFixed(2)}) scale(${(1 + 0.08 * pop).toFixed(3)})` });
      set(shieldGlow, { opacity: (0.35 + 0.4 * pop + 0.1 * Math.sin(TAU * t / 2)).toFixed(2) });
      const cu = wrap(t - 0.85) % 2;
      set(check, { "stroke-dashoffset": (100 * (1 - E.out3(clamp(cu / 0.3)))).toFixed(1) });
      T.render(t);
    };
  });

  // ---------- stars_N ----------
  function starsScene(N) {
    return (svg) => {
      K.bg(svg, "#0d1530", "#1b2a5c");
      const starR = K.stars(svg, 40, 91 + N, 150, "#e6ecff");
      const CX = 82, CY = 74;
      const fill = radial(svg, "stg", "#fff3a6", "#ffb300");
      const glow = el("path", { d: K.star5(CX, CY, 52, 22), fill: "#ffd84d", filter: "url(#big)" }, svg);
      const r = rng(N);
      const flyers = [];
      for (let i = 0; i < 12; i++) {
        const a = (TAU * i) / 12 + r() * 0.4, dist = 120 + r() * 80;
        flyers.push({ p: el("path", { d: K.star5(0, 0, 4 + r() * 2.5, 1.8 + r()), fill: ["#ffd84d", "#fff3a6", "#ffe27a"][i % 3] }, svg), a, dist, ph: i / 12, per: i % 2 ? D / 2 : D, sw: (r() - 0.5) * 1.2 });
      }
      const star = el("g", {}, svg);
      el("path", { d: K.star5(0, 0, 40, 17), fill, stroke: "#a86b00", "stroke-width": 2.2, "stroke-linejoin": "round" }, star);
      el("path", { d: K.star5(0, 0, 26, 11), fill: "#fff8cc", opacity: 0.35 }, star);
      // botão de estrela genérico
      const bx = 712, by = 64;
      const btn = el("g", {}, svg);
      el("rect", { x: bx, y: by, width: 104, height: 26, rx: 6, fill: "#18234a", stroke: "#5a6a9c", "stroke-width": 1.2 }, btn);
      el("line", { x1: bx + 52, y1: by, x2: bx + 52, y2: by + 26, stroke: "#5a6a9c", "stroke-width": 1.2 }, btn);
      const bstar = el("path", { d: K.star5(0, 0, 6.5, 2.8), fill: "#ffd84d" }, btn);
      el("text", { x: bx + 22, y: by + 17, "font-family": "Inter, sans-serif", "font-weight": 700, "font-size": 10.5, fill: "#e6ecff" }, btn).textContent = "Star";
      el("text", { x: bx + 78, y: by + 17, "text-anchor": "middle", "font-family": "Inter, sans-serif", "font-weight": 800, "font-size": 11, fill: "#ffd84d" }, btn).textContent = N.toLocaleString("en-US");
      const T = K.title(svg, {
        text: `lgpd-skills hit ${N.toLocaleString("en-US")} stars`, x: 410, y: 74, size: 34, font: "Poppins, sans-serif", weight: 800, fill: "#ffd84d", ls: -0.4,
        sub: "Thank you! 19 open-source Agent Skills for LGPD audits", subSize: 13.5, subFill: "#e6ecff", subY: 99,
        shine: "#ffffff", halfW: 260, sparks: [[160, 50, 0.4], [664, 56, 1.6], [420, 32, 2.9]],
      });
      return (t) => {
        starR(t);
        let arrive = 9;
        for (const f of flyers) {
          const u = (t / f.per + f.ph) % 1;
          const k = E.in2(u);
          const d = f.dist * (1 - k);
          const a = f.a + f.sw * (1 - k);
          const x = CX + d * Math.cos(a), y = CY + d * Math.sin(a) * 0.55;
          set(f.p, { transform: `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(u * 360).toFixed(1)}) scale(${(1.2 - k).toFixed(2)})`, opacity: (Math.min(1, u * 5) * (u > 0.94 ? 0 : 1)).toFixed(2) });
          const age = (1 - u) * f.per;
          if (u > 0.85) arrive = Math.min(arrive, 0);
        }
        const beat = 0.5 + 0.5 * Math.sin(TAU * t / 1);
        set(star, { transform: `translate(${CX},${CY}) rotate(${(72 * t / D).toFixed(2)}) scale(${(1 + 0.03 * beat).toFixed(3)})` });
        set(glow, { opacity: (0.35 + 0.35 * beat).toFixed(2) });
        const bp = wrap(t - 0.5) / 1 % 1;
        const pop = bp < 0.3 ? Math.sin(Math.PI * bp / 0.3) : 0;
        set(bstar, { transform: `translate(${bx + 12},${by + 13}) scale(${(1 + 0.45 * pop).toFixed(3)}) rotate(${(pop * 36).toFixed(1)})` });
        T.render(t);
      };
    };
  }
  for (const N of [500, 1000, 2000, 5000]) add(`stars_${N}`, starsScene(N));
})();
