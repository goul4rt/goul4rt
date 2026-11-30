#!/usr/bin/env python3
"""Enfeites das datas comemorativas: faixa SVG animada, contagem regressiva e emoji dos títulos.

As faixas ficam em banners/<data>.svg e são geradas por este script:
    python3 scripts/festive.py
O sorteio das partículas usa o nome da data como semente, então gerar de novo dá o mesmo arquivo.

Cada faixa tem três partes:
- partículas (neve, confete, morcegos...) em três camadas de profundidade;
- uma cena própria da data (lua com nuvem, terminal digitando, sabres de luz, carro a 88 mph...);
- um título com entrada e loop próprios (letra a letra, glitch, zoom, contagem 3-2-1, batimento...).
Tudo em CSS dentro do SVG, porque o GitHub mostra a faixa como <img> e não roda JavaScript.
"""

from __future__ import annotations

import math
import random
from datetime import date
from pathlib import Path

ROOT = Path(__file__).parent.parent
BANNER_DIR = ROOT / "banners"
BANNER_URL = "https://raw.githubusercontent.com/goul4rt/goul4rt/main/banners/{key}.svg"

W, H = 830, 150
CX, TY, SY = W / 2, H / 2 - 4, H / 2 + 30  # centro, linha do título, linha do subtítulo

# label: nome da data na contagem regressiva; countdown: quantos dias antes ela aparece (0 = não aparece)
# intro: rise | zoom | count; loop: breathe | beat | flip | sway | flicker
# fx: cascade (letra a letra) | type (letra a letra seco, de máquina) | wave (cor passeando nas letras) | glitch
FESTIVE = {
    "halloween": dict(title="Happy Halloween", sub="Trick or treat? Let's code some spooky features",
                      emoji="🎃", label="Halloween", countdown=14,
                      bg=("#1b0f24", "#3a1636"), fg="#ff9a3c", sub_fg="#f5d0a9",
                      particles=[("fly", "🦇", 5), ("static", "dot:#f5d0a9", 18)], corners="🎃",
                      loop="flicker", fx=("cascade",)),
    "natal": dict(title="Merry Christmas", sub="May your code compile and your bugs be few",
                  emoji="🎄", label="Christmas Eve", countdown=23,
                  bg=("#0b1d33", "#14365a"), fg="#ffffff", sub_fg="#cfe3ff",
                  particles=[("fall", "dot:#ffffff", 26), ("static", "dot:#ffffff", 22)], corners="🎄",
                  fx=("cascade", "wave"), accent=["#ffd23f", "#ff6b6b"]),
    "ano_novo": dict(title="Happy New Year", sub="New year, new commits, new features",
                     emoji="🎆", label="New Year's Eve", countdown=5,
                     bg=("#0d0821", "#251049"), fg="#ffd166", sub_fg="#e8dcff",
                     particles=[("burst", "#ff5e7e,#ffd166,#6ee7f9,#b388ff,#7cff9b", 6), ("static", "dot:#ffffff", 30),
                                ("fall", "conf:#ffd166,#ff5e7e,#6ee7f9,#b388ff", 14)],
                     corners="🥂", corner_loop="clink", intro="count", fx=("cascade", "wave"), accent=["#ffffff"]),
    "programador": dict(title="Happy Programmer's Day", sub="Day 256 of the year, 0x100 in hex",
                        emoji="💻", label="Programmer's Day", countdown=7,
                        bg=("#0a0f0a", "#0f2416"), fg="#7cff9b", sub_fg="#b9f5c8",
                        particles=[("fall", "col:#3ddc84:01", 16)], corners="",
                        fx=("type", "glitch")),
    "independencia": dict(title="Independência do Brasil", sub="Desenvolvendo o futuro do Brasil",
                          emoji="🇧🇷", label="Independência", countdown=7,
                          bg=("#00602a", "#002776"), fg="#ffdf00", sub_fg="#ffffff",
                          particles=[("fall", "conf:#ffdf00,#009c3b,#ffffff,#3e7bfa", 22), ("burst", "#ffdf00,#7cff9b,#ffffff", 3)],
                          corners="", fx=("cascade", "wave"), accent=["#ffffff"]),
    "carnaval": dict(title="Happy Carnival", sub="It's time to code and samba",
                     emoji="🎭", label="Carnaval", countdown=7,
                     bg=("#3b0a45", "#0a3d62"), fg="#ffd23f", sub_fg="#ffe8f6",
                     particles=[("fall", "conf:#ff3fa4,#ffd23f,#3ff2ff,#7cff6b,#ff7a3f", 24), ("rise", "🎭", 3)],
                     corners="🎉", corner_loop="beat", loop="beat", beat=.5,
                     fx=("cascade", "wave"), accent=["#ff3fa4", "#3ff2ff", "#7cff6b"]),
    "sao_joao": dict(title="Happy São João", sub="Let's code to the sound of forró",
                     emoji="🌽", label="São João", countdown=7,
                     bg=("#2b1206", "#5a2a0c"), fg="#ffcc4d", sub_fg="#ffe3c4",
                     particles=[("flags", "#ff4d4d,#ffcc4d,#4dd2ff,#7dff6b,#ff8c42,#c77dff", 0), ("twinkle", "dot:#ffcc4d", 8)],
                     corners="", loop="sway", fx=("cascade",)),
    "star_wars": dict(title="May the 4th be with you", sub="May the Force be with your code",
                      emoji="⚔️", label="May the 4th", countdown=0,
                      bg=("#000000", "#0b0b1a"), fg="#ffe81f", sub_fg="#d9d9d9",
                      particles=[("static", "dot:#ffffff", 50), ("twinkle", "dot:#ffffff", 14)], corners="",
                      intro="zoom", D=1.1),
    "pi_day": dict(title="Happy Pi Day", sub="π = 3.14159265358979…",
                   emoji="🥧", label="Pi Day", countdown=0,
                   bg=("#0d1b2a", "#1b3a5c"), fg="#8fd3ff", sub_fg="#d6ecff",
                   particles=[("fall", "txt:#5aa9e6:3.14159265", 10)], corners="🥧",
                   fx=("cascade", "wave"), accent=["#ffffff"]),
    "grace_hopper": dict(title="Happy Birthday, Grace Hopper", sub="“The most dangerous phrase: we've always done it this way”",
                         emoji="👩‍💻", label="Grace Hopper's birthday", countdown=0,
                         bg=("#1e2127", "#2c313a"), fg="#61afef", sub_fg="#d7dae0",
                         particles=[("static", "dot:#e5c07b", 20), ("twinkle", "dot:#e5c07b", 10)], corners="",
                         fx=("type",)),
    "video_game_day": dict(title="Happy Video Game Day", sub="Pause the game and push the code",
                           emoji="🎮", label="Video Game Day", countdown=0,
                           bg=("#191a21", "#282a36"), fg="#ff79c6", sub_fg="#f8f8f2",
                           particles=[("static", "dot:#bd93f9", 24), ("twinkle", "dot:#8be9fd", 8)], corners="🕹️",
                           font="mono", fx=("type", "wave"), accent=["#8be9fd", "#50fa7b", "#f1fa8c"]),
    "valentines": dict(title="Happy Valentine's Day", sub='console.log("I ❤️ code")',
                       emoji="💖", label="Valentine's Day", countdown=0,
                       bg=("#3d0a24", "#6b1240"), fg="#ff8fc7", sub_fg="#ffe0ef",
                       particles=[("rise", "💖", 8), ("rise", "💗", 5)], corners="",
                       loop="beat", beat=1.2, fx=("cascade", "wave"), accent=["#ffffff"], sub_mono=True),
    "april_fools": dict(title="April Fools' Day", sub="Is this profile real? 🤔",
                        emoji="🤡", label="April Fools' Day", countdown=0,
                        bg=("#2a0845", "#6441a5"), fg="#fe428e", sub_fg="#f2e6ff",
                        particles=[("fall", "🤡", 7), ("fall", "🃏", 5)], corners="",
                        loop="flip", fx=("cascade",)),
    "towel_day": dict(title="Towel Day: Don't Panic", sub="The answer is 42",
                      emoji="🚀", label="Towel Day", countdown=0,
                      bg=("#0a1a3a", "#13306b"), fg="#ffc600", sub_fg="#d9e6ff",
                      particles=[("static", "dot:#ffffff", 40), ("twinkle", "dot:#ffffff", 10), ("fly", "🚀", 1)], corners="",
                      fx=("cascade",)),
    "back_future": dict(title="Back to the Future Day", sub="Where we're going, we don't need roads",
                        emoji="⚡", label="Back to the Future Day", countdown=0,
                        bg=("#1a0b2e", "#3b0f4f"), fg="#ff7edb", sub_fg="#fde2ff",
                        particles=[("static", "dot:#ffffff", 22), ("twinkle", "⚡", 3)], corners="",
                        fx=("cascade", "glitch")),
    "earth_day": dict(title="Happy Earth Day", sub="Green code for a green world",
                      emoji="🌍", label="Earth Day", countdown=0,
                      bg=("#0f2a1a", "#1d4d2f"), fg="#9be564", sub_fg="#e3f7d3",
                      particles=[("fall", "🍃", 8), ("fall", "🌱", 3)], corners="🌍",
                      fx=("cascade", "wave"), accent=["#ffffff"]),
}

# Motion: regras do LottieFiles/motion-design-skill (timing, easing, coreografia).
# - deslocamento sem velocidade constante: loops em seno, entradas em ease-out, aceleração em ease-in;
#   linear só no que precisa emendar sem tranco (letreiro dos dígitos, varredura do eletro)
# - três camadas de profundidade (paralaxe): perto 1x, meio 0,5x, longe 0,2x, com tamanho e brilho menores
# - sequência: preparação (fundo e cena surgem), ação (título entra, subtítulo 200 ms depois),
#   resolução (o título fica vivo com um loop próprio e um brilho passa por ele)
# - prefers-reduced-motion desliga tudo
SINE = "cubic-bezier(.37,0,.63,1)"
OUT_BACK = "cubic-bezier(.34,1.56,.64,1)"
OUT = "cubic-bezier(.22,1,.36,1)"
IN = "cubic-bezier(.55,0,1,.45)"

FONT = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif"
MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"
EMO = 'text-anchor="middle" dominant-baseline="middle"'
TITLE_ORIGIN = f"transform-box:view-box;transform-origin:{CX:.0f}px {TY - 12:.0f}px"

CSS = f"""
.fall{{animation:fall {SINE} infinite}}
.rise{{animation:rise {SINE} infinite}}
.fly{{animation:fly {SINE} infinite}}
.bob{{animation:bob {SINE} infinite alternate}}
.sway{{animation:sway {SINE} infinite alternate}}
.tw{{animation:tw {SINE} infinite}}
.flap{{animation:flap {SINE} infinite alternate;transform-box:fill-box;transform-origin:center}}
.rocket{{animation:rocket {OUT} infinite}}
.burst{{animation:burst {OUT} infinite}}
.flag{{animation:flag {SINE} infinite alternate;transform-box:fill-box;transform-origin:top center}}
.float{{animation:float 4.2s {SINE} infinite alternate}}
.clink{{animation:clink 1.6s {SINE} infinite alternate;transform-box:fill-box;transform-origin:bottom center}}
.lub{{animation-name:beat;animation-timing-function:{SINE};animation-iteration-count:infinite;transform-box:fill-box;transform-origin:center}}
.in{{animation:in .9s {OUT} both}}
.shift{{animation:shift 12s {SINE} infinite alternate}}
@keyframes fall{{from{{transform:translateY(-30px)}}to{{transform:translateY(185px)}}}}
@keyframes rise{{from{{transform:translateY(185px)}}to{{transform:translateY(-35px)}}}}
@keyframes fly{{from{{transform:translateX(-80px)}}to{{transform:translateX(910px)}}}}
@keyframes bob{{from{{transform:translateY(-8px)}}to{{transform:translateY(8px)}}}}
@keyframes sway{{from{{transform:translateX(-12px) rotate(-10deg)}}to{{transform:translateX(12px) rotate(10deg)}}}}
@keyframes tw{{0%,100%{{opacity:0}}50%{{opacity:1}}}}
@keyframes flap{{from{{transform:scale(1,1)}}to{{transform:scale(1,.45)}}}}
@keyframes rocket{{0%{{transform:translateY(var(--h));opacity:1}}30%{{transform:translateY(0);opacity:1}}31%,100%{{opacity:0}}}}
@keyframes burst{{0%,30%{{transform:scale(0);opacity:0}}31%{{transform:scale(.15);opacity:1}}75%{{transform:translateY(4px) scale(1);opacity:.9}}100%{{transform:translateY(12px) scale(1.08);opacity:0}}}}
@keyframes flag{{from{{transform:rotate(-8deg)}}to{{transform:rotate(8deg)}}}}
@keyframes float{{from{{transform:translateY(-6px) rotate(-4deg)}}to{{transform:translateY(6px) rotate(4deg)}}}}
@keyframes clink{{from{{transform:rotate(-12deg)}}to{{transform:rotate(12deg)}}}}
@keyframes in{{from{{opacity:0}}to{{opacity:1}}}}
@keyframes shift{{from{{opacity:0}}to{{opacity:.55}}}}
@keyframes hero{{from{{opacity:0;transform:translateY(22px)}}to{{opacity:1;transform:translateY(0)}}}}
@keyframes zoom{{from{{opacity:0;transform:scale(3)}}to{{opacity:1;transform:scale(1)}}}}
@keyframes sub{{from{{opacity:0;transform:translateY(12px)}}to{{opacity:1;transform:translateY(0)}}}}
@keyframes pop{{from{{opacity:0;transform:scale(.3)}}to{{opacity:1;transform:scale(1)}}}}
@keyframes chin{{from{{fill-opacity:0}}to{{fill-opacity:1}}}}
@keyframes breathe{{from{{transform:scale(.985)}}to{{transform:scale(1.015)}}}}
@keyframes beat{{0%{{transform:scale(1)}}14%{{transform:scale(1.07)}}28%{{transform:scale(1)}}42%{{transform:scale(1.04)}}70%,100%{{transform:scale(1)}}}}
@keyframes flip{{0%,78%{{transform:scaleY(1)}}84%,94%{{transform:scaleY(-1)}}100%{{transform:scaleY(1)}}}}
@keyframes tilt{{from{{transform:rotate(-2.5deg)}}to{{transform:rotate(2.5deg)}}}}
@keyframes flicker{{0%,40%,44%,47%,100%{{opacity:1}}42%{{opacity:.25}}45%{{opacity:.55}}}}
@keyframes shine{{0%{{transform:translateX(-200px)}}35%,100%{{transform:translateX(1030px)}}}}
@keyframes gA{{0%,86%,100%{{opacity:0;transform:none}}87%{{opacity:.9;transform:translate(-4px,1px)}}90%{{opacity:.9;transform:translate(3px,-1px)}}93%{{opacity:.9;transform:translate(-2px,0)}}95%{{opacity:0}}}}
@keyframes gB{{0%,86%,100%{{opacity:0;transform:none}}87%{{opacity:.9;transform:translate(4px,-1px)}}90%{{opacity:.9;transform:translate(-3px,1px)}}93%{{opacity:.9;transform:translate(2px,0)}}95%{{opacity:0}}}}
@keyframes jit{{0%,86%,95%,100%{{transform:none}}88%{{transform:skewX(-8deg)}}91%{{transform:skewX(6deg) translateX(2px)}}}}
@media (prefers-reduced-motion:reduce){{*{{animation:none!important}}}}
"""

# camada: (nome, fração das partículas, escala de tamanho, opacidade, fator de duração)
LAYERS = [("far", .35, .55, .45, 2.2), ("mid", .4, .8, .75, 1.5), ("near", .25, 1.0, 1.0, 1.0)]


def _esc(text: str) -> str:
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def _anim(cls: str, dur: float, delay: float) -> str:
    """Loop já em andamento quando a faixa abre (atraso negativo)."""
    return f'class="{cls}" style="animation-duration:{dur:.2f}s;animation-delay:-{delay:.2f}s"'


def _at(cls: str, dur: float, delay: float) -> str:
    """Animação que começa num momento da coreografia (atraso positivo)."""
    return f'class="{cls}" style="animation-duration:{dur:.2f}s;animation-delay:{delay:.2f}s"'


def _emoji(char: str, size: float, x: float = 0, y: float = 0) -> str:
    return f'<text x="{x:.0f}" y="{y:.0f}" font-size="{size:.0f}" {EMO}>{char}</text>'


def _layer(rnd: random.Random):
    r, acc = rnd.random(), 0.0
    for name, share, size, alpha, slow in LAYERS:
        acc += share
        if r <= acc:
            return name, size, alpha, slow
    return LAYERS[-1][0], *LAYERS[-1][2:]


def _item(spec: str, rnd: random.Random, size: float = 1.0) -> str:
    """Uma partícula desenhada na origem: ponto, confete, texto, coluna de código ou emoji."""
    if spec.startswith("dot:"):
        return f'<circle r="{rnd.uniform(1.6, 3.4) * size:.1f}" fill="{spec[4:]}"/>'
    if spec.startswith("conf:"):
        color = rnd.choice(spec[5:].split(","))
        w, h = 6 * size, 11 * size
        return (f'<rect x="{-w / 2:.1f}" y="{-h / 2:.1f}" width="{w:.1f}" height="{h:.1f}" rx="1.5" fill="{color}" '
                f'transform="rotate({rnd.randint(0, 180)})"/>')
    if spec.startswith("txt:"):
        _, color, chars = spec.split(":", 2)
        return (f'<text font-family="{MONO}" font-size="{rnd.randint(14, 19) * size:.0f}" '
                f'fill="{color}">{_esc(rnd.choice(chars))}</text>')
    if spec.startswith("col:"):
        # coluna de "chuva de código": a cabeça (embaixo) clara, a cauda apagando
        _, color, chars = spec.split(":", 2)
        n, fs = 6, 13 * size
        spans = "".join(
            f'<tspan x="0" dy="{0 if k == 0 else fs:.0f}" fill="{"#d8ffe0" if k == n - 1 else color}" '
            f'fill-opacity="{(k + 1) / n:.2f}">{rnd.choice(chars)}</tspan>' for k in range(n))
        return f'<text y="{-fs * n:.0f}" font-family="{MONO}" font-size="{fs:.0f}" font-weight="700">{spans}</text>'
    return f'<text font-size="{rnd.randint(20, 28) * size:.0f}" {EMO}>{spec}</text>'


def _particles(kind: str, spec: str, n: int, rnd: random.Random) -> list[str]:
    out = []
    if kind == "static":
        for _ in range(n):
            x, y = rnd.uniform(6, W - 6), rnd.uniform(6, H - 6)
            out.append(f'<g transform="translate({x:.0f},{y:.0f})" opacity="{rnd.uniform(.15, .45):.2f}">{_item(spec, rnd, .5)}</g>')
    elif kind in ("fall", "rise"):
        for _ in range(n):
            _, size, alpha, slow = _layer(rnd)
            x = rnd.uniform(10, W - 10)
            out.append(f'<g transform="translate({x:.0f},0)" opacity="{alpha}"><g {_anim("sway", rnd.uniform(1.8, 3.2) * slow ** .5, rnd.uniform(0, 3))}>'
                       f'<g {_anim(kind, rnd.uniform(5, 7) * slow, rnd.uniform(0, 18))}>{_item(spec, rnd, size)}</g></g></g>')
    elif kind == "fly":
        for _ in range(n):
            _, size, alpha, slow = _layer(rnd)
            y = rnd.uniform(25, H - 25)
            inner = _item(spec, rnd, size)
            if spec == "🦇":
                inner = f'<g {_anim("flap", rnd.uniform(.16, .24), rnd.uniform(0, .3))}>{inner}</g>'
            out.append(f'<g transform="translate(0,{y:.0f})" opacity="{alpha}"><g {_anim("fly", rnd.uniform(8, 11) * slow, rnd.uniform(0, 26))}>'
                       f'<g {_anim("bob", rnd.uniform(.7, 1.3), rnd.uniform(0, 1))}>{inner}</g></g></g>')
    elif kind == "twinkle":
        for _ in range(n):
            x, y = rnd.uniform(10, W - 10), rnd.uniform(10, H - 10)
            out.append(f'<g transform="translate({x:.0f},{y:.0f})"><g {_anim("tw", rnd.uniform(1.6, 3.2), rnd.uniform(0, 3))}>'
                       f'{_item(spec, rnd)}</g></g>')
    elif kind == "burst":
        colors = spec.split(",")
        for i in range(n):
            x, y = rnd.uniform(70, W - 70), rnd.uniform(28, H - 55)
            dur, delay = rnd.uniform(2.4, 3.2), rnd.uniform(0, 3.2)
            color = colors[i % len(colors)]
            dots = "".join(f'<circle cx="{38 * math.cos(a * math.pi / 8):.1f}" cy="{38 * math.sin(a * math.pi / 8):.1f}" r="2.4" fill="{color}"/>'
                           for a in range(16))
            inner = "".join(f'<circle cx="{20 * math.cos(a * math.pi / 4 + .4):.1f}" cy="{20 * math.sin(a * math.pi / 4 + .4):.1f}" r="1.6" fill="#ffffff"/>'
                            for a in range(8))
            out.append(f'<g transform="translate({x:.0f},{y:.0f})">'
                       f'<g style="--h:{H - y + 10:.0f}px"><circle r="2" fill="{color}" {_anim("rocket", dur, delay)}/></g>'
                       f'<g {_anim("burst", dur, delay)}>{dots}{inner}</g></g>')
    elif kind == "flags":
        colors = spec.split(",")
        out.append(f'<path d="M0 6 Q{W / 2} 22 {W} 6" stroke="#e8d3b0" stroke-width="1.5" fill="none"/>')
        for i, x in enumerate(range(20, W, 40)):
            t = x / W
            y = 6 + 2 * 16 * t * (1 - t)  # acompanha a curva do varal
            out.append(f'<g transform="translate({x},{y:.1f})"><polygon points="-8,0 8,0 0,13" fill="{colors[i % len(colors)]}" '
                       f'{_anim("flag", rnd.uniform(1.4, 2.4), rnd.uniform(0, 2))}/></g>')
    return out


# ---------------------------------------------------------------- cenas
# Cada cena devolve (fundo, frente, css). O fundo vai atrás das partículas; a frente, na frente delas e atrás do título.
# D é o momento em que o título entra, para a cena se encaixar na coreografia.

def _sc_halloween(f, rnd, D):
    back = ['<circle cx="742" cy="40" r="46" fill="#ffcf70" class="glow"/>',
            '<circle cx="742" cy="40" r="24" fill="#ffe7b0"/>',
            '<circle cx="733" cy="33" r="4" fill="#f0d08e"/><circle cx="751" cy="47" r="3" fill="#f0d08e"/><circle cx="749" cy="29" r="2" fill="#f0d08e"/>',
            '<g transform="translate(742,54)"><g class="drift"><ellipse rx="36" ry="8" fill="#2b1838"/>'
            '<ellipse cx="-14" cy="-6" rx="18" ry="8" fill="#2b1838"/><ellipse cx="12" cy="-5" rx="14" ry="7" fill="#2b1838"/></g></g>']
    front = ['<g transform="translate(118,0)"><g class="dangle"><line y1="-40" y2="40" stroke="#cdb6e0" stroke-width=".8" opacity=".7"/>'
             f'{_emoji("🕷️", 20, 0, 50)}</g></g>',
             f'<g transform="translate(0,132)"><g class="ghost"><g {_anim("bob", 1.4, .3)}>{_emoji("👻", 26)}</g></g></g>']
    css = f"""
.glow{{animation:glow 4s {SINE} infinite alternate}}
.drift{{animation:drift 9s {SINE} infinite alternate}}
.dangle{{animation:dangle 3.4s {SINE} infinite alternate}}
.ghost{{animation:ghost 13s {SINE} -2s infinite}}
@keyframes glow{{from{{opacity:.08}}to{{opacity:.24}}}}
@keyframes drift{{from{{transform:translateX(-46px)}}to{{transform:translateX(32px)}}}}
@keyframes dangle{{from{{transform:translateY(-14px)}}to{{transform:translateY(12px)}}}}
@keyframes ghost{{0%{{transform:translateX(-40px);opacity:0}}15%{{opacity:.85}}45%{{opacity:.12}}60%{{opacity:.85}}90%{{opacity:.6}}100%{{transform:translateX(870px);opacity:0}}}}
"""
    return back, front, css


def _sc_natal(f, rnd, D):
    back = ['<path d="M0 128 Q200 108 420 126 T830 118 V150 H0Z" fill="#9fb8d6" opacity=".35"/>',
            '<path d="M0 138 Q140 122 300 136 T620 132 T830 130 V150 H0Z" fill="#e4eefb" opacity=".9"/>']
    wire = "M0 2 " + "".join(f"Q{x + 52} 22 {x + 104} 2 " for x in range(0, W, 104))
    front = [f'<path d="{wire}" stroke="#2c4a33" stroke-width="1.5" fill="none"/>']
    colors = ["#ff4d4d", "#ffd23f", "#4dff88", "#4dc3ff"]
    i = 0
    for x0 in range(0, W, 104):
        for t in (.25, .75):
            x, y = x0 + 104 * t, 2 + 40 * t * (1 - t) + 4
            c = colors[i % 4]
            front.append(f'<g transform="translate({x:.0f},{y:.1f})"><g {_anim("blink", 1.6, (16 - i) * .2 % 1.6)}>'
                         f'<circle r="8" fill="{c}" opacity=".35"/><ellipse rx="3" ry="4.5" fill="{c}"/></g></g>')
            i += 1
    front.append(f'<g transform="translate(0,32)"><g class="sleigh"><g {_anim("bob", 1.1, 0)}>'
                 f'<text font-size="17" dominant-baseline="middle">🦌🦌🛷</text></g></g></g>')
    css = f"""
.blink{{animation:blink {SINE} infinite}}
.sleigh{{animation:sleigh 15s {SINE} -5s infinite}}
@keyframes blink{{0%,100%{{opacity:.25}}50%{{opacity:1}}}}
@keyframes sleigh{{from{{transform:translateX(900px)}}to{{transform:translateX(-120px)}}}}
"""
    return back, front, css


def _sc_ano_novo(f, rnd, D):
    front = [f'<text x="{CX}" y="{TY + 14}" font-family="{FONT}" font-size="66" font-weight="900" text-anchor="middle" '
             f'fill="{f["fg"]}" {_at("cnt", .62, .15 + i * .6)}>{n}</text>' for i, n in enumerate("321")]
    front.append(f'<rect width="{W}" height="{H}" fill="#ffffff" opacity="0" {_at("flash", .9, D)}/>')
    css = f"""
.cnt{{animation-name:cnt;animation-timing-function:{OUT};animation-fill-mode:both;transform-box:fill-box;transform-origin:center}}
.flash{{animation-name:flash;animation-timing-function:{OUT}}}
@keyframes cnt{{0%{{opacity:0;transform:scale(1.8)}}25%{{opacity:1;transform:scale(1)}}80%{{opacity:1}}100%{{opacity:0;transform:scale(.7)}}}}
@keyframes flash{{from{{opacity:.35}}to{{opacity:0}}}}
"""
    return [], front, css


def _sc_programador(f, rnd, D):
    term = [
        '<rect width="152" height="74" rx="7" fill="#030703" stroke="#1f6b35"/>',
        '<circle cx="11" cy="10" r="2.6" fill="#ff5f57"/><circle cx="20" cy="10" r="2.6" fill="#febc2e"/><circle cx="29" cy="10" r="2.6" fill="#28c840"/>',
        f'<g font-family="{MONO}" font-size="10.5" class="term">',
        '<text x="8" y="32" fill="#7cff9b">$ echo $((2**8))</text>',
        '<rect x="7" y="22" width="142" height="13" fill="#030703" class="ty1"/>',
        '<text x="8" y="47" fill="#d8ffe0" class="out">256</text>',
        '<text x="8" y="62" fill="#7cff9b">$ git push</text>',
        '<rect x="7" y="52" width="142" height="13" fill="#030703" class="ty2"/>',
        '<rect x="71" y="54" width="6" height="10" fill="#7cff9b" class="cur"/>',
        '</g>',
    ]
    front = [f'<g transform="translate(14,38)" opacity=".95"><g class="in">{"".join(term)}</g></g>']
    css = """
.ty1,.ty2{transform-box:fill-box;transform-origin:right}
.ty1{animation:ty1 8s steps(16) infinite}
.ty2{animation:ty2 8s steps(10) infinite}
.out{animation:out 8s infinite}
.cur{animation:cur 8s infinite}
.term{animation:term 8s infinite}
@keyframes ty1{0%{transform:scaleX(1)}25%,100%{transform:scaleX(0)}}
@keyframes ty2{0%,42%{transform:scaleX(1)}60%,100%{transform:scaleX(0)}}
@keyframes out{0%,33%{opacity:0}34%,100%{opacity:1}}
@keyframes cur{0%,62%,70%,78%,86%{opacity:0}66%,74%,82%,90%,100%{opacity:1}}
@keyframes term{0%,93%{opacity:1}98%,100%{opacity:0}}
"""
    return [], front, css


def _flag_br() -> str:
    return ('<rect width="60" height="42" fill="#009c3b"/><polygon points="30,4 56,21 30,38 4,21" fill="#ffdf00"/>'
            '<circle cx="30" cy="21" r="10" fill="#002776"/><path d="M20.5 18 Q30 15 39.6 22" stroke="#fff" stroke-width="1.6" fill="none"/>')


def _sc_independencia(f, rnd, D):
    front = []
    for x, d in ((26, 0), (W - 92, 1.1)):
        front.append(f'<g transform="translate({x},30)"><line y1="-4" y2="92" stroke="#e6e6e6" stroke-width="2"/>'
                     f'<g transform="translate(1,0)"><g {_anim("wave", 2.2, d)}>{_flag_br()}</g></g></g>')
    css = f"""
.wave{{animation:fwave {SINE} infinite alternate;transform-box:fill-box;transform-origin:left center}}
@keyframes fwave{{from{{transform:skewY(-6deg) scaleX(.92)}}to{{transform:skewY(5deg) scaleX(1)}}}}
"""
    return [], front, css


def _cord(x0, y0, ang, length, loops, r, color, i):
    """Serpentina: um cicloide (fio de telefone) girado e esticado."""
    pts = []
    steps = 90
    for k in range(steps + 1):
        t = k / steps * loops * 2 * math.pi
        u = t / (loops * 2 * math.pi) * length - r * math.sin(t) * 1.3
        v = r * math.cos(t) - r
        x = x0 + u * math.cos(ang) - v * math.sin(ang)
        y = y0 + u * math.sin(ang) + v * math.cos(ang)
        pts.append(f"{x:.1f} {y:.1f}")
    d = "M" + " L".join(pts)
    return (f'<path d="{d}" pathLength="100" stroke="{color}" stroke-width="2.6" stroke-linecap="round" fill="none" '
            f'stroke-dasharray="100" {_anim("cord", 6, i * 1.5)}/>')


def _sc_carnaval(f, rnd, D):
    back = [_cord(0, 22, math.radians(12), 230, 6, 11, "#ff3fa4", 0),
            _cord(W, 18, math.radians(168), 230, 6, 11, "#3ff2ff", 1),
            _cord(0, 146, math.radians(-5), 220, 5, 10, "#7cff6b", 2),
            _cord(W, 146, math.radians(185), 220, 5, 10, "#ff7a3f", 3)]
    css = f"""
.cord{{animation:cord {OUT} infinite}}
@keyframes cord{{0%{{stroke-dashoffset:100;opacity:1}}45%{{stroke-dashoffset:0;opacity:1}}80%{{stroke-dashoffset:0;opacity:1}}100%{{stroke-dashoffset:0;opacity:0}}}}
"""
    return back, [], css


def _sc_sao_joao(f, rnd, D):
    sparks = []
    for _ in range(9):
        dx = rnd.uniform(-26, 26)
        sparks.append(f'<circle r="{rnd.uniform(1.2, 2.2):.1f}" fill="{rnd.choice(["#ffcc4d", "#ff8c42", "#fff1b8"])}" '
                      f'style="--dx:{dx:.0f}px;animation-duration:{rnd.uniform(1.4, 2.4):.2f}s;animation-delay:-{rnd.uniform(0, 2.4):.2f}s" class="spark"/>')
    front = [f'<g transform="translate(72,134)">{_emoji("🪵", 22, 0, 0)}'
             f'<g transform="translate(0,-14)">{"".join(sparks)}</g>'
             f'<g transform="translate(0,-16)"><g class="fire">{_emoji("🔥", 34, 0, -2)}</g></g></g>',
             f'<g transform="translate(760,0)"><g {_anim("sway", 3.4, 0)}><g {_anim("rise", 16, 4)}>{_emoji("🏮", 24)}</g></g></g>',
             f'<g transform="translate(700,0)"><g {_anim("sway", 3.0, 1)}><g {_anim("rise", 21, 13)}>{_emoji("🏮", 16)}</g></g></g>']
    css = f"""
.spark{{animation-name:spark;animation-timing-function:{OUT};animation-iteration-count:infinite}}
.fire{{animation:fire .35s {SINE} infinite alternate;transform-box:fill-box;transform-origin:bottom center}}
@keyframes spark{{from{{transform:translate(0,0);opacity:1}}to{{transform:translate(var(--dx),-95px);opacity:0}}}}
@keyframes fire{{from{{transform:scale(1,1) skewX(-3deg)}}to{{transform:scale(1.07,.9) skewX(3deg)}}}}
"""
    return [], front, css


def _saber(x, y, ang, color, delay):
    return (f'<g transform="translate({x},{y}) rotate({ang})">'
            f'<rect x="-22" y="-3.5" width="22" height="7" rx="2" fill="#9aa0a6"/><rect x="-16" y="-3.5" width="3" height="7" fill="#3c4043"/>'
            f'<g {_at("ignite", .5, delay)}><g class="hum">'
            f'<rect x="0" y="-5" width="96" height="10" rx="5" fill="{color}" filter="url(#blur)" opacity=".9"/>'
            f'<rect x="0" y="-2" width="94" height="4" rx="2" fill="#ffffff"/></g></g></g>')


def _sc_star_wars(f, rnd, D):
    streaks = []
    for _ in range(40):
        a = rnd.uniform(0, 2 * math.pi)
        r0 = rnd.uniform(6, 20)
        r1 = r0 + rnd.uniform(8, 22)
        streaks.append(f'<line x1="{r0 * math.cos(a):.1f}" y1="{r0 * math.sin(a) * .55:.1f}" x2="{r1 * math.cos(a):.1f}" '
                       f'y2="{r1 * math.sin(a) * .55:.1f}" stroke="#dfe9ff" stroke-width="1.2" vector-effect="non-scaling-stroke"/>')
    back = [f'<g transform="translate({CX},{H / 2})"><g {_at("hyper", 1.3, 0)}>{"".join(streaks)}</g></g>']
    front = [_saber(64, 128, -58, "#3da5ff", D + .7), _saber(W - 64, 128, -122, "#ff3b3b", D + .9)]
    css = f"""
.hyper{{animation-name:hyper;animation-timing-function:{IN};animation-fill-mode:both}}
.ignite{{animation-name:ignite;animation-timing-function:{OUT};animation-fill-mode:both;transform-box:fill-box;transform-origin:left center}}
.hum{{animation:hum .12s {SINE} infinite alternate}}
@keyframes hyper{{0%{{transform:scale(.3);opacity:0}}20%{{opacity:1}}100%{{transform:scale(14);opacity:0}}}}
@keyframes ignite{{from{{transform:scaleX(0)}}to{{transform:scaleX(1)}}}}
@keyframes hum{{from{{opacity:.85}}to{{opacity:1}}}}
"""
    return back, front, css


def _sc_pi_day(f, rnd, D):
    r = 15
    c = 2 * math.pi * r
    digits = "3.14159265358979323846264338327950288419716939937510582097494459230781640628620899862803482534211706798214808651"
    span = 1100
    ticker = "".join(f'<text x="{k * span}" y="14" font-family="{MONO}" font-size="11" fill="#8fd3ff" textLength="{span - 20}" '
                     f'lengthAdjust="spacing">{digits}</text>' for k in range(2))
    back = [f'<g opacity=".35"><g class="tick">{ticker}</g></g>']
    front = [f'<g transform="translate(26,{H - 22 - r})">'
             f'<line x1="0" y1="{r}" x2="{c:.2f}" y2="{r}" stroke="#ffd166" stroke-width="2.5" stroke-dasharray="{c:.2f}" class="unroll"/>'
             f'<g class="roll"><circle r="{r}" fill="none" stroke="#8fd3ff" stroke-width="2.5"/>'
             f'<circle cy="{r}" r="3" fill="#ffd166"/><line y1="0" y2="{r}" stroke="#8fd3ff" stroke-width="1" opacity=".6"/></g>'
             f'<text x="0" y="{r + 14}" font-family="{MONO}" font-size="10" fill="#d6ecff" text-anchor="middle">0</text>'
             f'<text x="{c:.1f}" y="{r + 14}" font-family="{MONO}" font-size="11" fill="#ffd166" text-anchor="middle" class="pin">π</text></g>']
    css = f"""
.tick{{animation:tick 40s linear infinite}}
.roll{{animation:roll 6s {SINE} infinite}}
.unroll{{animation:unroll 6s {SINE} infinite}}
.pin{{animation:pin 6s {SINE} infinite}}
@keyframes tick{{from{{transform:translateX(0)}}to{{transform:translateX(-{span}px)}}}}
@keyframes roll{{0%,12%{{transform:none;opacity:1}}62%,88%{{transform:translateX({c:.2f}px) rotate(360deg);opacity:1}}100%{{transform:translateX({c:.2f}px) rotate(360deg);opacity:0}}}}
@keyframes unroll{{0%,12%{{stroke-dashoffset:{c:.2f};opacity:1}}62%,88%{{stroke-dashoffset:0;opacity:1}}100%{{stroke-dashoffset:0;opacity:0}}}}
@keyframes pin{{0%,60%{{opacity:0}}66%,88%{{opacity:1}}100%{{opacity:0}}}}
"""
    return back, front, css


def _sc_grace_hopper(f, rnd, D):
    front = [f'<g transform="translate(0,138)"><g class="crawl"><g class="inch">{_emoji("🐛", 18)}</g></g></g>',
             f'<g transform="translate(782,36)"><g class="lx"><g class="ly"><g {_anim("flap", .18, 0)}>{_emoji("🦋", 20)}</g></g></g></g>',
             f'<g transform="translate(16,22)" font-family="{MONO}" font-size="10" fill="#98c379" opacity=".55" class="in">'
             f'<text>9/9 15:45</text><text y="13">first actual case</text><text y="26">of bug being found.</text></g>']
    css = f"""
.crawl{{animation:crawl 18s {SINE} infinite}}
.inch{{animation:inch .5s {SINE} infinite alternate;transform-box:fill-box;transform-origin:bottom center}}
.lx{{animation:lx 4.6s {SINE} infinite alternate}}
.ly{{animation:ly 2.9s {SINE} infinite alternate}}
@keyframes crawl{{from{{transform:translateX(-30px)}}to{{transform:translateX(870px)}}}}
@keyframes inch{{from{{transform:scale(1,1)}}to{{transform:scale(1.15,.85)}}}}
@keyframes lx{{from{{transform:translateX(-32px)}}to{{transform:translateX(30px)}}}}
@keyframes ly{{from{{transform:translateY(-14px)}}to{{transform:translateY(16px)}}}}
"""
    return [], front, css


def _sc_video_game_day(f, rnd, D):
    inv = "".join(_emoji("👾", 16, 230 + k * 62, 0) for k in range(7))
    hud = (f'<g font-family="{MONO}" font-size="11" font-weight="700" class="in">'
           f'<text x="14" y="18" fill="#f8f8f2">SCORE 000256</text>'
           f'<text x="{W - 14}" y="18" fill="#f8f8f2" text-anchor="end">HI 999999</text>'
           f'<text x="14" y="{H - 10}" fill="#50fa7b" class="blink1">1UP</text>'
           f'<text x="{W - 14}" y="{H - 10}" fill="#f1fa8c" text-anchor="end" class="blink1">INSERT COIN</text></g>')
    front = [f'<g transform="translate(0,26)"><g class="march">{inv}</g></g>',
             f'<g transform="translate(0,136)"><g class="ship">'
             f'<rect x="-1.5" y="-14" width="3" height="10" fill="#50fa7b" class="laser"/>'
             f'<g transform="rotate(-45)">{_emoji("🚀", 18)}</g></g></g>',
             hud]
    css = f"""
.march{{animation:march 4s steps(5) infinite alternate}}
.ship{{animation:ship 5s {SINE} infinite alternate}}
.laser{{animation:laser .9s {OUT} infinite}}
.blink1{{animation:blink1 1.2s steps(1) infinite}}
@keyframes march{{from{{transform:translateX(-50px)}}to{{transform:translateX(50px)}}}}
@keyframes ship{{from{{transform:translateX(160px)}}to{{transform:translateX(670px)}}}}
@keyframes laser{{from{{transform:translateY(0);opacity:1}}to{{transform:translateY(-110px);opacity:0}}}}
@keyframes blink1{{0%{{opacity:1}}50%{{opacity:0}}}}
"""
    return [], front, css


def _sc_valentines(f, rnd, D):
    beat = f.get("beat", 1.2)
    ecg = "M0 134 " + "h60 l6 -6 l6 6 h10 l5 8 l7 -30 l7 40 l6 -18 h12 l8 -8 l8 8 h31 " * 6
    heart = "M0 -8 C-10 -22 -32 -10 -16 6 L0 20 L16 6 C32 -10 10 -22 0 -8Z"
    back = [f'<g transform="translate({CX},{H / 2 - 12})"><g class="lub" style="animation-duration:{beat}s">'
            f'<path d="{heart}" transform="scale(3.4)" fill="{f["fg"]}" opacity=".13"/></g></g>',
            f'<path d="{ecg}" fill="none" stroke="#ff8fc7" stroke-width="1.5" opacity=".18"/>',
            f'<path d="{ecg}" pathLength="100" fill="none" stroke="#ffd0e6" stroke-width="2.2" stroke-linecap="round" '
            f'stroke-dasharray="14 86" filter="url(#blur)" class="sweep"/>',
            f'<path d="{ecg}" pathLength="100" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="14 86" class="sweep"/>']
    css = """
.sweep{animation:sweep 7.2s linear infinite}
@keyframes sweep{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
"""
    return back, [], css


def _sc_april_fools(f, rnd, D):
    x0 = CX - 110
    front = [f'<g class="in"><rect x="{x0}" y="12" width="220" height="7" rx="3.5" fill="#ffffff" opacity=".18"/>'
             f'<rect x="{x0}" y="12" width="220" height="7" rx="3.5" fill="{f["fg"]}" class="load"/>'
             f'<text x="{CX}" y="33" font-family="{MONO}" font-size="10" fill="#f2e6ff" text-anchor="middle" opacity=".75">'
             f'loading the real profile… 99%</text></g>']
    css = f"""
.load{{animation:load 6s {OUT} infinite;transform-box:fill-box;transform-origin:left center}}
@keyframes load{{0%{{transform:scaleX(0)}}30%{{transform:scaleX(.72)}}55%{{transform:scaleX(.95)}}75%,94%{{transform:scaleX(.99)}}100%{{transform:scaleX(0)}}}}
"""
    return [], front, css


def _sc_towel_day(f, rnd, D):
    back = [f'<text x="104" y="112" font-family="{FONT}" font-size="100" font-weight="900" fill="{f["fg"]}" text-anchor="middle" class="ft">42</text>']
    planet = ('<g transform="rotate(-16)"><ellipse rx="34" ry="8" fill="none" stroke="#ffd27a" stroke-width="2.5" opacity=".7"/></g>'
              '<circle r="19" fill="#5b8cff"/><circle cx="6" cy="5" r="15" fill="#3b63c9" opacity=".6"/>'
              '<circle cx="-6" cy="-6" r="4" fill="#9fc0ff" opacity=".7"/>'
              '<g transform="rotate(-16)"><path d="M-34 0 A34 8 0 0 0 34 0" fill="none" stroke="#ffd27a" stroke-width="2.5"/></g>')
    front = [f'<g transform="translate(748,46)"><g class="float">{planet}</g></g>',
             f'<g transform="translate(226,0)"><g {_anim("sway", 3.6, 0)}><g {_anim("fall", 11, 2)}>{_emoji("🐋", 24)}</g></g></g>',
             f'<g transform="translate(640,0)"><g {_anim("sway", 3.0, 1)}><g {_anim("fall", 11, 7.5)}>{_emoji("🌸", 20)}</g></g></g>']
    css = f"""
.ft{{animation:ft 5s {SINE} infinite alternate}}
@keyframes ft{{from{{opacity:.05}}to{{opacity:.16}}}}
"""
    return back, front, css


def _sc_back_future(f, rnd, D):
    hz = 114
    grid = [f'<line x1="{CX + k * 16:.0f}" y1="{hz}" x2="{CX + k * 120:.0f}" y2="{H}" stroke="#ff7edb" stroke-width="1" opacity=".35"/>'
            for k in range(-9, 10)]
    grid += [f'<line x1="0" x2="{W}" y1="{hz}" y2="{hz}" stroke="#ff7edb" stroke-width="1" {_anim("gridh", 2.4, k * .6)}/>' for k in range(4)]
    sun_stripes = "".join(f'<rect x="700" y="{hz - 22 + k * 6}" width="96" height="{1.5 + k * .8:.1f}" fill="#2a0d3f"/>' for k in range(4))
    back = [f'<g clip-path="url(#hz)"><circle cx="748" cy="{hz}" r="34" fill="url(#sun)"/>{sun_stripes}</g>',
            f'<rect y="{hz}" width="{W}" height="{H - hz}" fill="#14061f" opacity=".7"/>',
            *grid,
            f'<line x1="0" x2="{W}" y1="{hz}" y2="{hz}" stroke="#ff7edb" stroke-width="1.5"/>']
    front = [f'<line x1="0" x2="{W}" y1="138" y2="138" stroke="#ff8c2e" stroke-width="2.5" pathLength="100" stroke-dasharray="100" class="trail"/>',
             f'<line x1="0" x2="{W}" y1="144" y2="144" stroke="#ffd23f" stroke-width="2.5" pathLength="100" stroke-dasharray="100" class="trail"/>',
             f'<g transform="translate(0,134)"><g class="drive"><g transform="scale(-1,1)">{_emoji("🚗", 24)}</g></g></g>',
             f'<text x="16" y="24" font-family="{MONO}" font-size="13" font-weight="700" fill="#ff8c2e" class="mph">88 MPH</text>',
             f'<rect width="{W}" height="{H}" fill="#e9f3ff" class="zap"/>']
    css = f"""
.gridh{{animation:gridh {IN} infinite}}
.drive{{animation:drive 7s {IN} infinite}}
.trail{{animation:trail 7s {IN} infinite}}
.zap{{animation:zap 7s {OUT} infinite;opacity:0}}
.mph{{animation:mph 7s {SINE} infinite}}
@keyframes gridh{{from{{transform:translateY(0);opacity:0}}25%{{opacity:.6}}to{{transform:translateY({H - hz}px);opacity:.9}}}}
@keyframes drive{{0%{{transform:translateX(-60px)}}55%,100%{{transform:translateX(900px)}}}}
@keyframes trail{{0%{{stroke-dashoffset:100;opacity:1}}50%{{stroke-dashoffset:0;opacity:1}}85%,100%{{stroke-dashoffset:0;opacity:0}}}}
@keyframes zap{{0%,52%{{opacity:0}}55%{{opacity:.5}}58%{{opacity:.1}}60%{{opacity:.35}}75%,100%{{opacity:0}}}}
@keyframes mph{{0%,40%{{opacity:.35}}54%,62%{{opacity:1}}80%,100%{{opacity:.35}}}}
"""
    return back, front, css


def _sprout(x, delay):
    return (f'<g transform="translate({x},{H - 4})"><g {_anim("sprsway", 3.2, delay)}>'
            f'<path d="M0 0 C-3 -12 5 -22 0 -40" stroke="#7bd389" stroke-width="3" fill="none" stroke-linecap="round" '
            f'pathLength="100" stroke-dasharray="100" {_at("grow", 1.4, .6 + delay)}/>'
            f'<g transform="translate(1,-26) rotate(-35)"><ellipse cx="10" rx="10" ry="4.5" fill="#9be564" {_at("leaf", .6, 1.6 + delay)}/></g>'
            f'<g transform="translate(0,-36) rotate(-145)"><ellipse cx="9" rx="9" ry="4" fill="#9be564" {_at("leaf", .6, 1.9 + delay)}/></g>'
            f'</g></g>')


def _sc_earth_day(f, rnd, D):
    rays = "".join(f'<line x1="0" y1="-15" x2="0" y2="-21" stroke="#ffd166" stroke-width="2.4" stroke-linecap="round" transform="rotate({a})"/>'
                   for a in range(0, 360, 45))
    front = [f'<g transform="translate(722,24)"><g class="spin">{rays}</g><circle r="10" fill="#ffd166"/></g>',
             _sprout(178, 0), _sprout(650, .5), _sprout(200, .9)]
    css = f"""
.spin{{animation:spin 6s {SINE} infinite alternate}}
.sprsway{{animation:sprsway {SINE} infinite alternate;transform-box:fill-box;transform-origin:bottom center}}
.grow{{animation-name:grow;animation-timing-function:{OUT};animation-fill-mode:both}}
.leaf{{animation-name:pop;animation-timing-function:{OUT_BACK};animation-fill-mode:both;transform-box:fill-box;transform-origin:left center}}
@keyframes spin{{from{{transform:rotate(-25deg)}}to{{transform:rotate(25deg)}}}}
@keyframes sprsway{{from{{transform:rotate(-5deg)}}to{{transform:rotate(5deg)}}}}
@keyframes grow{{from{{stroke-dashoffset:100}}to{{stroke-dashoffset:0}}}}
"""
    return [], front, css


SCENES = {
    "halloween": _sc_halloween, "natal": _sc_natal, "ano_novo": _sc_ano_novo, "programador": _sc_programador,
    "independencia": _sc_independencia, "carnaval": _sc_carnaval, "sao_joao": _sc_sao_joao, "star_wars": _sc_star_wars,
    "pi_day": _sc_pi_day, "grace_hopper": _sc_grace_hopper, "video_game_day": _sc_video_game_day,
    "valentines": _sc_valentines, "april_fools": _sc_april_fools, "towel_day": _sc_towel_day,
    "back_future": _sc_back_future, "earth_day": _sc_earth_day,
}


# ---------------------------------------------------------------- título

def _title(f, D, font):
    """Título com letras em <tspan>: entram uma a uma e, com 'wave', a cor passeia por elas."""
    fx = f.get("fx", ())
    typing = "type" in fx
    step = .05 if typing else .035
    parts = []
    for i, ch in enumerate(f["title"]):
        if ch == " ":
            parts.append(" ")
            continue
        anims = []
        if typing or "cascade" in fx:
            anims.append(f"chin {'.01s steps(1)' if typing else '.5s ' + OUT} {D + .15 + i * step:.2f}s both")
        if "wave" in fx:
            anims.append(f"wave 2.6s {SINE} -{(len(f['title']) - i) * .11:.2f}s infinite")
        style = f' style="animation:{", ".join(anims)}"' if anims else ""
        parts.append(f"<tspan{style}>{_esc(ch)}</tspan>")
    attrs = f'x="{CX}" y="{TY}" text-anchor="middle" font-family="{font}" font-size="36" font-weight="800"'
    plain = _esc(f["title"])
    main = f'<text {attrs} fill="{f["fg"]}">{"".join(parts)}</text>'
    if "glitch" in fx:
        g = f"4.5s steps(1) {D + 2:.1f}s infinite"
        main = (f'<text {attrs} fill="#00e5ff" opacity="0" style="animation:gA {g}">{plain}</text>'
                f'<text {attrs} fill="#ff2bd6" opacity="0" style="animation:gB {g}">{plain}</text>'
                f'<g style="animation:jit {g};transform-box:fill-box;transform-origin:center">{main}</g>')
    return main, f"<text {attrs}>{plain}</text>"


def _wave_css(f):
    colors = [f["fg"], *f.get("accent", ["#ffffff"])]
    n = len(colors)
    stops = "".join(f"{k * 100 / n:.0f}%{{fill:{c}}}" for k, c in enumerate(colors)) + f"100%{{fill:{f['fg']}}}"
    return f"@keyframes wave{{{stops}}}"


LOOPS = {
    "breathe": "breathe 3.6s {SINE} {d}s infinite alternate",
    "beat": "beat {beat}s {SINE} {d}s infinite",
    "flip": "flip 7s {OUT_BACK} {d}s infinite",
    "sway": "tilt 2.4s {SINE} {d}s infinite alternate",
    "flicker": "flicker 5s steps(1) {d}s infinite",
}


def banner_svg(key: str) -> str:
    f = FESTIVE[key]
    rnd = random.Random(key)
    intro = f.get("intro", "rise")
    D = f.get("D", 2.0 if intro == "count" else .25)
    static, moving = [], []
    for kind, spec, n in f["particles"]:
        (static if kind == "static" else moving).extend(_particles(kind, spec, n, rnd))
    back, front, scene_css = SCENES[key](f, random.Random(key + ":scene"), D)

    corners = ""
    if f.get("corners"):
        cl = f.get("corner_loop", "float")
        extra = f"animation-duration:{f.get('beat', .5)}s;" if cl == "beat" else ""
        cls = "lub" if cl == "beat" else cl
        corners = "".join(
            f'<g transform="translate({x},{H / 2 + 4})"><g class="pop"><g class="{cls}" style="{extra}animation-delay:-{d}s">'
            f'<text font-size="38" {EMO}>{f["corners"]}</text></g></g></g>'
            for x, d in ((36, 0), (W - 36, .8)))

    font = MONO if f.get("font") == "mono" else FONT
    title, clip = _title(f, D, font)
    loop = LOOPS[f.get("loop", "breathe")].format(SINE=SINE, OUT_BACK=OUT_BACK, beat=f.get("beat", 1.2), d=f"{D + 1:.2f}")
    hero = f"zoom 1.3s {OUT} {D}s both" if intro == "zoom" else f"hero .8s {OUT_BACK} {D}s both"
    dyn = f"""
.hero{{animation:{hero};{TITLE_ORIGIN}}}
.lp{{animation:{loop};{TITLE_ORIGIN}}}
.sub{{animation:sub .6s {OUT} {D + .2:.2f}s both}}
.pop{{animation:pop .6s {OUT_BACK} {D + .4:.2f}s both;transform-box:fill-box;transform-origin:center}}
.shine{{animation:shine 6s {OUT} {D + 1.4:.2f}s infinite}}
{_wave_css(f)}
"""
    label = _esc(f"{f['title']}. {f['sub']}")
    sub_font = MONO if f.get("sub_mono") else FONT
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="{label}">
<title>{label}</title>
<style>{CSS}{dyn}{scene_css}</style>
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{f["bg"][0]}"/><stop offset="1" stop-color="{f["bg"][1]}"/></linearGradient>
<linearGradient id="bg2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{f["bg"][0]}"/><stop offset="1" stop-color="{f["bg"][1]}"/></linearGradient>
<linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe259"/><stop offset="1" stop-color="#ff4fa3"/></linearGradient>
<filter id="blur" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="3"/></filter>
<clipPath id="r"><rect width="{W}" height="{H}" rx="14"/></clipPath>
<clipPath id="hz"><rect width="{W}" height="114"/></clipPath>
<clipPath id="tc">{clip}</clipPath>
</defs>
<g clip-path="url(#r)">
<rect width="{W}" height="{H}" fill="url(#bg)"/><rect width="{W}" height="{H}" fill="url(#bg2)" class="shift"/>
<g class="in">{"".join(back)}</g>
<g class="in">{"".join(static)}</g>
<g class="in">{"".join(moving)}</g>
{"".join(front)}
{corners}
<g class="hero"><g class="lp">{title}
<g clip-path="url(#tc)"><g class="shine"><rect y="0" width="160" height="{H}" fill="url(#gl)" transform="skewX(-20)"/></g></g></g></g>
<text class="sub" x="{CX}" y="{SY}" text-anchor="middle" font-family="{sub_font}" font-size="17" fill="{f["sub_fg"]}">{_esc(f["sub"])}</text>
</g></svg>
'''


def banner_html(key: str) -> str:
    f = FESTIVE[key]
    alt = _esc(f"{f['title']}. {f['sub']}")
    return f'<p align="center"><img src="{BANNER_URL.format(key=key)}" alt="{alt}" width="830" /></p>\n'


def heading_emoji(key: str | None) -> str:
    return FESTIVE[key]["emoji"] if key else "🤖"


def countdown_line(today: date, next_dates: dict[str, date]) -> str:
    """'🎄 12 days to Christmas' para a data mais próxima dentro da janela dela, ou ''."""
    best = None
    for key, when in next_dates.items():
        days = (when - today).days
        window = FESTIVE[key]["countdown"]
        if 0 < days <= window and (best is None or days < best[0]):
            best = (days, key)
    if not best:
        return ""
    days, key = best
    f = FESTIVE[key]
    word = "day" if days == 1 else "days"
    return f'\n<sub>{f["emoji"]} {days} {word} to {f["label"]}</sub>\n'


def main() -> None:
    BANNER_DIR.mkdir(exist_ok=True)
    for key in FESTIVE:
        (BANNER_DIR / f"{key}.svg").write_text(banner_svg(key), encoding="utf-8")
    print(f"{len(FESTIVE)} faixas em {BANNER_DIR}")


if __name__ == "__main__":
    main()
