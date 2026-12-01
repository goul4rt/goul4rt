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
    "sexta_13": dict(title="Friday the 13th", sub="Rule #1: never deploy on a Friday the 13th",
                     emoji="🐈‍⬛", label="Friday the 13th", countdown=0,
                     bg=("#07070b", "#1d1022"), fg="#ececec", sub_fg="#c9b8d6",
                     particles=[("static", "dot:#9d8fb0", 22), ("fly", "🦇", 2)], corners="",
                     loop="flicker", fx=("cascade", "glitch")),
    "pascoa": dict(title="Happy Easter", sub="egg.hatch() → 🐣",
                   emoji="🐣", label="Easter", countdown=7,
                   bg=("#1f2a44", "#3a2d5c"), fg="#ffd6f5", sub_fg="#fff3c4",
                   particles=[("twinkle", "dot:#fff3a8", 10), ("rise", "🦋", 2)], corners="",
                   fx=("cascade", "wave"), accent=["#b5f5ff", "#fff3a8"], sub_mono=True),
    "ada_lovelace": dict(title="Happy Ada Lovelace Day", sub="The first published algorithm, 1843",
                         emoji="⚙️", label="Ada Lovelace Day", countdown=0,
                         bg=("#1a1426", "#2e2140"), fg="#e6c07b", sub_fg="#efe3cf",
                         particles=[("static", "dot:#e6c07b", 18), ("twinkle", "dot:#e6c07b", 6)], corners="",
                         fx=("cascade", "wave"), accent=["#fff4d6"]),
    "turing": dict(title="Happy Birthday, Alan Turing", sub="“Can machines think?” (1950)",
                   emoji="🔐", label="Alan Turing's birthday", countdown=0,
                   bg=("#11151c", "#1f2733"), fg="#f2d492", sub_fg="#dfe6ee",
                   particles=[("static", "dot:#f2d492", 16)], corners="",
                   fx=("type",)),
    "sysadmin": dict(title="Happy SysAdmin Day", sub="Thank the people who keep it at 99.999%",
                     emoji="🖥️", label="SysAdmin Day", countdown=0,
                     bg=("#0b1220", "#131f36"), fg="#7ee0ff", sub_fg="#cfe8ff",
                     particles=[("static", "dot:#7ee0ff", 16)], corners="",
                     fx=("cascade", "wave"), accent=["#7cff9b"]),
    "backup_day": dict(title="World Backup Day", sub="Don't be an April Fool: back up your data",
                       emoji="💾", label="World Backup Day", countdown=0,
                       bg=("#07202a", "#0c3442"), fg="#5eead4", sub_fg="#d6fff8",
                       particles=[("static", "dot:#5eead4", 18)], corners="",
                       fx=("cascade",)),
    "criancas": dict(title="Feliz Dia das Crianças", sub="Brincar também é programar",
                     emoji="🪁", label="Dia das Crianças", countdown=0,
                     bg=("#0b3d91", "#1f7ae0"), fg="#ffe14d", sub_fg="#ffffff",
                     particles=[("fall", "conf:#ff5e7e,#ffe14d,#7cff9b,#ffffff,#ff9f43", 14)], corners="",
                     fx=("cascade", "wave"), accent=["#ff7eb6", "#7cff9b", "#ffffff"]),
    "namorados": dict(title="Feliz Dia dos Namorados", sub='git merge --no-ff "nós dois"',
                      emoji="💞", label="Dia dos Namorados", countdown=0,
                      bg=("#2a0a1f", "#4a0f2e"), fg="#ff6fa8", sub_fg="#ffe0ef",
                      particles=[("rise", "💕", 6), ("rise", "💌", 3)], corners="",
                      loop="beat", beat=1.2, fx=("cascade", "wave"), accent=["#ffffff"], sub_mono=True),
    "leap_day": dict(title="Happy Leap Day", sub="February 29: the date your tests forgot",
                     emoji="🐸", label="Leap Day", countdown=0,
                     bg=("#10213a", "#1e3a5f"), fg="#9ad1ff", sub_fg="#e3f1ff",
                     particles=[("static", "dot:#9ad1ff", 18)], corners="",
                     loop="sway", fx=("cascade",)),
    "linux": dict(title="Happy Birthday, Linux", sub="“just a hobby, won't be big and professional” (Linus, 1991)",
                  emoji="🐧", label="Linux's birthday", countdown=0,
                  bg=("#0e0e0e", "#262626"), fg="#ffcc00", sub_fg="#eeeeee",
                  particles=[("static", "dot:#ffcc00", 14)], corners="",
                  fx=("type",)),
    "mulher": dict(title="International Women's Day", sub="Ada, Grace, Hedy, Katherine, Margaret… and the next one",
                   emoji="💜", label="International Women's Day", countdown=0,
                   bg=("#2d0b3a", "#4b1460"), fg="#f5b0ff", sub_fg="#f6e6ff",
                   particles=[("rise", "💜", 5), ("fall", "🌸", 6)], corners="",
                   fx=("cascade", "wave"), accent=["#ffffff"]),
    "pirate": dict(title="Talk Like a Pirate Day", sub="git checkout treasure  # arr!",
                   emoji="🏴‍☠️", label="Talk Like a Pirate Day", countdown=0,
                   bg=("#062a3a", "#0b4a5e"), fg="#ffd27a", sub_fg="#e6f6ff",
                   particles=[("static", "dot:#ffffff", 16)], corners="",
                   loop="sway", fx=("cascade",), sub_mono=True),
    "pride": dict(title="Happy Pride", sub="Everyone belongs in tech",
                  emoji="🏳️‍🌈", label="Pride", countdown=0,
                  bg=("#141428", "#24244a"), fg="#ffffff", sub_fg="#ececff",
                  particles=[("fall", "conf:#e40303,#ff8c00,#ffed00,#008026,#24408e,#732982", 20)], corners="",
                  fx=("cascade", "wave"), accent=["#ff5c5c", "#ffb347", "#ffed6b", "#5fd47a", "#6f8cff", "#c77dff"]),
    "aniversario": dict(title="It's my birthday!", sub="One more year of shipping",
                        emoji="🎂", label="my birthday", countdown=0,
                        bg=("#2b1340", "#5a1f63"), fg="#ffd166", sub_fg="#fde8ff",
                        particles=[("fall", "conf:#ffd166,#ff6fa8,#6ee7f9,#b388ff,#7cff9b", 22)], corners="",
                        loop="beat", beat=1.0, fx=("cascade", "wave"), accent=["#ff6fa8", "#6ee7f9"]),
    "delfus": dict(title="Happy birthday, Delfus", sub="Keeping 350+ Discord servers safe from scams",
                   emoji="🛡️", label="Delfus's birthday", countdown=0,
                   bg=("#0a1630", "#16285a"), fg="#8ab4ff", sub_fg="#e3ecff",
                   particles=[("static", "dot:#8ab4ff", 22), ("twinkle", "dot:#ffffff", 8)], corners="",
                   fx=("cascade", "wave"), accent=["#ffffff"]),
}

STAR_MILESTONES = (500, 1000, 2000, 5000)
for _n in STAR_MILESTONES:
    FESTIVE[f"stars_{_n}"] = dict(
        title=f"lgpd-skills hit {_n:,} stars", sub="Thank you! 19 open-source Agent Skills for LGPD audits",
        emoji="⭐", label="", countdown=0, stars=_n,
        bg=("#0d1530", "#1b2a5c"), fg="#ffd84d", sub_fg="#e6ecff",
        particles=[("fall", "⭐", 8), ("static", "dot:#ffffff", 30), ("twinkle", "dot:#ffd84d", 10)], corners="",
        fx=("cascade", "wave"), accent=["#ffffff"])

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
.grow{{animation-name:grow;animation-timing-function:{OUT};animation-fill-mode:both}}
@keyframes grow{{from{{stroke-dashoffset:100}}to{{stroke-dashoffset:0}}}}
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


HOP = (f"@keyframes hop{{0%{{transform:translateY(0);animation-timing-function:{OUT}}}"
       f"50%{{transform:translateY(var(--hop,-16px));animation-timing-function:{IN}}}100%{{transform:translateY(0)}}}}")


def _walker(char, size, y, dur, delay, inner_cls="", inner_dur=.55, rtl=True, hop=None):
    """Bicho atravessando a faixa no chão: pulando (hop) ou balançando (inner_cls)."""
    cls = "walkl" if rtl else "walkr"
    inner = _emoji(char, size)
    if hop:
        inner = f'<g class="hop" style="--hop:{hop}px;animation-duration:{inner_dur}s">{inner}</g>'
    elif inner_cls:
        inner = f'<g {_anim(inner_cls, inner_dur, 0)}>{inner}</g>'
    return f'<g transform="translate(0,{y})"><g {_anim(cls, dur, delay)}>{inner}</g></g>'


WALK_CSS = f"""
.walkl{{animation:walkl {SINE} infinite}}
.walkr{{animation:walkr {SINE} infinite}}
.hop{{animation-name:hop;animation-iteration-count:infinite}}
.waddle{{animation:waddle {SINE} infinite alternate;transform-box:fill-box;transform-origin:bottom center}}
@keyframes walkl{{from{{transform:translateX(880px)}}to{{transform:translateX(-60px)}}}}
@keyframes walkr{{from{{transform:translateX(-60px)}}to{{transform:translateX(880px)}}}}
@keyframes waddle{{from{{transform:rotate(-9deg)}}to{{transform:rotate(9deg)}}}}
{HOP}
"""


def _sc_sexta_13(f, rnd, D):
    cracks = []
    for k in range(6):
        a = k * 60 + rnd.uniform(-20, 20)
        pts, r = ["M0 0"], 0
        while r < 46:
            r += rnd.uniform(8, 14)
            aa = math.radians(a + rnd.uniform(-14, 14))
            pts.append(f"L{r * math.cos(aa):.1f} {r * math.sin(aa):.1f}")
        cracks.append(f'<path d="{" ".join(pts)}" pathLength="100" stroke-dasharray="100" stroke="#ffffff" stroke-width="1" '
                      f'fill="none" opacity=".55" {_at("grow", .5, D + 1.2 + k * .05)}/>')
    back = [f'<g transform="translate(0,128)"><g class="drift" style="animation-duration:11s"><ellipse cx="200" rx="260" ry="18" fill="#b9a6d1" opacity=".16" filter="url(#soft)"/></g></g>',
            f'<g transform="translate(0,140)"><g class="drift" style="animation-duration:8s;animation-delay:-4s"><ellipse cx="620" rx="280" ry="16" fill="#b9a6d1" opacity=".14" filter="url(#soft)"/></g></g>']
    front = [f'<g transform="translate(764,50)">{"".join(cracks)}</g>',
             f'<text x="16" y="22" font-family="{MONO}" font-size="11" fill="#ff4d5e" class="segv">Segmentation fault (core dumped)</text>',
             _walker("🐈‍⬛", 30, 132, 12, 3, "bob", .45)]
    css = WALK_CSS + f"""
.drift{{animation:drift {SINE} infinite alternate}}
.segv{{animation:segv 5s steps(1) infinite}}
@keyframes drift{{from{{transform:translateX(-50px)}}to{{transform:translateX(50px)}}}}
@keyframes segv{{0%,60%{{opacity:0}}61%,64%{{opacity:1}}65%,67%{{opacity:0}}68%,90%{{opacity:1}}91%,100%{{opacity:0}}}}
"""
    return back, front, css


def _egg(color, band, rnd):
    zig = " ".join(f"L{-9 + k * 3:.0f} {(-1 if k % 2 else 2)}" for k in range(7))
    return (f'<ellipse cy="-12" rx="9.5" ry="12.5" fill="{color}"/>'
            f'<path d="M-9 0 {zig}" transform="translate(0,-12)" stroke="{band}" stroke-width="2" fill="none"/>'
            f'<circle cx="-3" cy="-17" r="1.6" fill="#ffffff" opacity=".8"/><circle cx="4" cy="-7" r="1.4" fill="{band}"/>')


def _sc_pascoa(f, rnd, D):
    back = ['<path d="M0 136 Q60 128 120 136 T240 134 T420 138 T620 134 T830 136 V150 H0Z" fill="#2f6b3a" opacity=".9"/>']
    colors = [("#ffb3d9", "#ffffff"), ("#b5f5ff", "#ff8fc7"), ("#fff3a8", "#7cc8ff"), ("#c8b6ff", "#fff3a8"),
              ("#b8f5c0", "#ff8fc7"), ("#ffd1a8", "#7c6cff")]
    front = []
    for i, x in enumerate((58, 104, 150, 680, 726, 772)):
        c, b = colors[i]
        chick = ""
        if i == 2:
            chick = f'<g class="peek">{_emoji("🐣", 18, 0, -10)}</g>'
        front.append(f'<g transform="translate({x},140)">{chick}<g {_at("pop", .6, D + .5 + i * .14)}>'
                     f'<g {_anim("wobble", rnd.uniform(1.6, 2.4), rnd.uniform(0, 2))}>{_egg(c, b, rnd)}</g></g></g>')
    front.append(_walker("🐇", 22, 124, 10, 2, hop=-18, inner_dur=.6))
    css = WALK_CSS + f"""
.wobble{{animation:wobble {SINE} infinite alternate;transform-box:fill-box;transform-origin:bottom center}}
.peek{{animation:peek 5s {OUT_BACK} infinite}}
@keyframes wobble{{from{{transform:rotate(-7deg)}}to{{transform:rotate(7deg)}}}}
@keyframes peek{{0%,40%{{transform:translateY(10px)}}50%,85%{{transform:translateY(-6px)}}95%,100%{{transform:translateY(10px)}}}}
"""
    return back, front, css


def _gear(teeth, ro, ri, fill="#b8893b"):
    pts = []
    n = teeth * 4
    for k in range(n):
        a = 2 * math.pi * k / n
        r = ro if k % 4 in (0, 1) else ri
        pts.append(f"{r * math.cos(a):.1f},{r * math.sin(a):.1f}")
    return (f'<polygon points="{" ".join(pts)}" fill="{fill}" stroke="#6e4f1d" stroke-width="1"/>'
            f'<circle r="{ri * .55:.1f}" fill="#2a1f35" stroke="#6e4f1d"/><circle r="{ri * .18:.1f}" fill="{fill}"/>')


def _sc_ada_lovelace(f, rnd, D):
    gears = [(70, 58, 12, 30, 24, 12, 1, "#c99a45"), (102, 90, 8, 21, 16, 8, -1, "#b8893b"),
             (762, 54, 14, 34, 27, 14, -1, "#c99a45"), (727, 88, 8, 21, 16, 8, 1, "#a87d33")]
    front = []
    for x, y, t, ro, ri, period, sign, col in gears:
        front.append(f'<g transform="translate({x},{y})"><g class="{"cw" if sign > 0 else "ccw"}" style="animation-duration:{period}s">'
                     f'{_gear(t, ro, ri, col)}</g></g>')
    terms = ["B₂ = 1/6", "B₄ = −1/30", "B₆ = 1/42", "B₈ = −1/30"]
    for k, t in enumerate(terms):
        front.append(f'<text x="{CX - 210 + k * 140}" y="140" font-family="{MONO}" font-size="11" fill="#e6c07b" text-anchor="middle" '
                     f'opacity=".6" {_at("in", .8, D + 1 + k * .45)}>{t}</text>')
    css = """
.cw{animation:cw linear infinite}
.ccw{animation:ccw linear infinite}
@keyframes cw{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes ccw{from{transform:rotate(0)}to{transform:rotate(-360deg)}}
"""
    return [], front, css


def _sc_turing(f, rnd, D):
    abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZA"
    rotors = []
    for j, (x, dur) in enumerate(((22, 3.9), (54, 9.1), (86, 15.6))):
        strip = "".join(f'<text x="13" y="{24 + k * 20}" text-anchor="middle">{c}</text>' for k, c in enumerate(abc))
        rotors.append(
            f'<clipPath id="rw{j}"><rect x="{x}" y="46" width="26" height="22" rx="3"/></clipPath>'
            f'<rect x="{x - 3}" y="34" width="32" height="46" rx="5" fill="#3b2f1c" stroke="#8a6d3b"/>'
            f'<rect x="{x}" y="46" width="26" height="22" rx="3" fill="#efe6cf"/>'
            f'<g clip-path="url(#rw{j})"><g transform="translate({x},38)" font-family="{MONO}" font-size="16" font-weight="700" fill="#2a2216">'
            f'<g class="rot" style="animation-duration:{dur}s;animation-delay:-{rnd.uniform(0, dur):.1f}s">{strip}</g></g></g>')
    lamps = []
    for r, row in enumerate(("QWERTZUIO", "ASDFGHJK", "PYXCVBNML")):
        for k, ch in enumerate(row):
            x, y = 706 + k * 14 + (7 if r == 1 else 0), 50 + r * 18
            lamps.append(f'<circle cx="{x}" cy="{y}" r="6" fill="#2a2f38" stroke="#4a5262"/>'
                         f'<circle cx="{x}" cy="{y}" r="6" fill="#ffd36b" {_anim("lamp", rnd.uniform(3, 7), rnd.uniform(0, 7))}/>'
                         f'<text x="{x}" y="{y + 2.5}" font-family="{MONO}" font-size="7" fill="#11151c" text-anchor="middle">{ch}</text>')
    front = ["".join(rotors), "".join(lamps)]
    css = """
.rot{animation:rot steps(26) infinite}
.lamp{animation:lamp infinite;opacity:0}
@keyframes rot{from{transform:translateY(0)}to{transform:translateY(-520px)}}
@keyframes lamp{0%,100%{opacity:0}3%,10%{opacity:1}14%{opacity:0}}
"""
    return [], front, css


def _rack(x, rnd):
    out = [f'<rect x="{x}" y="28" width="70" height="104" rx="5" fill="#070b14" stroke="#3b4a66"/>']
    for u in range(6):
        y = 34 + u * 16
        out.append(f'<rect x="{x + 5}" y="{y}" width="60" height="12" rx="2" fill="#111a2c" stroke="#26334d"/>')
        for k in range(3):
            c = rnd.choice(["#3ddc84", "#3ddc84", "#ffb020", "#4dc3ff"])
            out.append(f'<circle cx="{x + 12 + k * 7}" cy="{y + 6}" r="1.8" fill="{c}" {_anim("tw", rnd.uniform(.4, 2.2), rnd.uniform(0, 2))}/>')
        out.append(f'<rect x="{x + 38}" y="{y + 4}" width="22" height="4" rx="1" fill="#1f2b44"/>'
                   f'<rect x="{x + 38}" y="{y + 4}" width="22" height="4" rx="1" fill="#4dc3ff" opacity=".7" '
                   f'class="act" style="animation-duration:{rnd.uniform(.8, 2):.2f}s;animation-delay:-{rnd.uniform(0, 2):.2f}s"/>')
    return "".join(out)


def _sc_sysadmin(f, rnd, D):
    packets = []
    for k in range(5):
        rtl = k % 2
        packets.append(f'<rect y="-2" width="8" height="4" rx="1" fill="{"#7cff9b" if rtl else "#7ee0ff"}" '
                       f'class="{"pktl" if rtl else "pktr"}" style="animation-duration:{rnd.uniform(2.6, 3.6):.2f}s;animation-delay:-{rnd.uniform(0, 3):.2f}s"/>')
    front = [_rack(18, rnd), _rack(W - 88, rnd),
             f'<line x1="88" x2="{W - 88}" y1="124" y2="124" stroke="#3b4a66" stroke-dasharray="3 5"/>',
             f'<g transform="translate(0,124)">{"".join(packets)}</g>',
             f'<text x="{CX}" y="142" font-family="{MONO}" font-size="11" fill="#7ee0ff" text-anchor="middle" opacity=".75" class="in">'
             f'$ uptime → up 4242 days, 0 incidents<tspan class="cur2">▋</tspan></text>']
    css = """
.act{animation:act steps(4) infinite;transform-box:fill-box;transform-origin:left center}
.pktr{animation:pktr linear infinite}
.pktl{animation:pktl linear infinite}
.cur2{animation:cur2 1s steps(1) infinite}
@keyframes act{from{transform:scaleX(.1)}to{transform:scaleX(1)}}
@keyframes pktr{from{transform:translateX(90px)}to{transform:translateX(734px)}}
@keyframes pktl{from{transform:translateX(734px)}to{transform:translateX(90px)}}
@keyframes cur2{50%{fill-opacity:0}}
"""
    return [], front, css


def _sc_backup_day(f, rnd, D):
    db = ('<g transform="translate(762,0)">'
          '<path d="M-30 46 V104 A30 9 0 0 0 30 104 V46" fill="#0f5566" stroke="#5eead4" stroke-width="1.5"/>'
          '<path d="M-30 66 A30 9 0 0 0 30 66 M-30 86 A30 9 0 0 0 30 86" fill="none" stroke="#5eead4" stroke-width="1.5" opacity=".6"/>'
          '<ellipse cy="46" rx="30" ry="9" fill="#167a8e" stroke="#5eead4" stroke-width="1.5"/>'
          '<circle cx="20" cy="76" r="2" fill="#7cff9b" class="tw" style="animation-duration:.8s"/>'
          '<circle cx="20" cy="96" r="2" fill="#7cff9b" class="tw" style="animation-duration:1.3s"/>'
          f'<rect x="-30" y="122" width="60" height="5" rx="2.5" fill="#ffffff" opacity=".15"/>'
          f'<rect x="-30" y="122" width="60" height="5" rx="2.5" fill="#5eead4" class="bk"/>'
          f'<g transform="translate(0,26)"><g class="ok">{_emoji("✅", 16)}</g></g></g>')
    files = []
    for k, ch in enumerate(["📄", "🖼️", "📁", "🎵"]):
        files.append(f'<g transform="translate(58,94)"><g class="fx" style="animation-delay:{-k * 1.5:.1f}s">'
                     f'<g class="fy" style="animation-delay:{-k * 1.5:.1f}s">{_emoji(ch, 16)}</g></g></g>')
    front = [_emoji("💻", 32, 52, 108), *files, db]
    css = f"""
.fx{{animation:fx 6s {SINE} infinite}}
.fy{{animation:fy 6s infinite}}
.bk{{animation:bk 6s {OUT} infinite;transform-box:fill-box;transform-origin:left center}}
.ok{{animation:ok 6s {OUT_BACK} infinite;transform-box:fill-box;transform-origin:center}}
@keyframes fx{{0%{{transform:translateX(0);opacity:0}}5%{{opacity:1}}60%{{transform:translateX(704px);opacity:1}}66%,100%{{transform:translateX(704px);opacity:0}}}}
@keyframes fy{{0%{{transform:translateY(0) scale(1);animation-timing-function:{OUT}}}30%{{transform:translateY(-78px) scale(1.1);animation-timing-function:{IN}}}60%,100%{{transform:translateY(-44px) scale(.5)}}}}
@keyframes bk{{0%{{transform:scaleX(0)}}85%,92%{{transform:scaleX(1)}}100%{{transform:scaleX(0)}}}}
@keyframes ok{{0%,84%{{transform:scale(0);opacity:0}}88%,96%{{transform:scale(1);opacity:1}}100%{{transform:scale(0);opacity:0}}}}
"""
    return [], front, css


def _kite(x, y, col, col2, d):
    tail = "M0 26 q-6 8 0 16 t0 16 t0 16 t0 16"
    bows = "".join(f'<path d="M-4 {30 + k * 16} L4 {34 + k * 16} M4 {30 + k * 16} L-4 {34 + k * 16}" stroke="{col2}" stroke-width="2.5"/>' for k in range(4))
    return (f'<g transform="translate({x},{y})"><g {_anim("kite", 2.8, d)}>'
            f'<line x1="0" y1="26" x2="{-40 if x < CX else 40}" y2="140" stroke="#ffffff" stroke-width=".7" opacity=".6"/>'
            f'<g {_anim("tail", 1.1, d)}><path d="{tail}" stroke="#ffffff" stroke-width="1" fill="none" opacity=".8"/>{bows}</g>'
            f'<polygon points="0,-24 17,0 0,26 -17,0" fill="{col}"/><polygon points="0,-24 17,0 0,0" fill="{col2}" opacity=".85"/>'
            f'<line x1="0" y1="-24" x2="0" y2="26" stroke="#ffffff" stroke-width="1" opacity=".7"/>'
            f'<line x1="-17" y1="0" x2="17" y2="0" stroke="#ffffff" stroke-width="1" opacity=".7"/></g></g>')


def _sc_criancas(f, rnd, D):
    clouds = []
    for x, y, s, dur in ((180, 26, 1, 14), (640, 20, .8, 11), (440, 132, .7, 17)):
        clouds.append(f'<g transform="translate({x},{y}) scale({s})"><g class="drift" style="animation-duration:{dur}s">'
                      f'<ellipse rx="34" ry="10" fill="#ffffff" opacity=".28"/><ellipse cx="-12" cy="-7" rx="16" ry="9" fill="#ffffff" opacity=".28"/>'
                      f'<ellipse cx="12" cy="-6" rx="14" ry="8" fill="#ffffff" opacity=".28"/></g></g>')
    bubbles = []
    for _ in range(8):
        r = rnd.uniform(5, 12)
        x = rnd.choice([rnd.uniform(20, 180), rnd.uniform(650, 810)])
        bubbles.append(f'<g transform="translate({x:.0f},0)"><g {_anim("sway", rnd.uniform(2, 3.4), rnd.uniform(0, 3))}>'
                       f'<g {_anim("bubble", rnd.uniform(5, 8), rnd.uniform(0, 8))}>'
                       f'<circle r="{r:.1f}" fill="#ffffff" fill-opacity=".1" stroke="#ffffff" stroke-opacity=".75" stroke-width="1.2"/>'
                       f'<circle cx="{-r * .35:.1f}" cy="{-r * .35:.1f}" r="{r * .22:.1f}" fill="#ffffff" opacity=".8"/></g></g></g>')
    back = clouds
    front = [_kite(92, 44, "#ff5e7e", "#ffe14d", 0), _kite(742, 40, "#7cff9b", "#4dc3ff", 1.2), *bubbles]
    css = f"""
.drift{{animation:drift {SINE} infinite alternate}}
.kite{{animation:kite {SINE} infinite alternate;transform-box:fill-box;transform-origin:center}}
.tail{{animation:tail {SINE} infinite alternate;transform-box:fill-box;transform-origin:top center}}
.bubble{{animation:bubble {SINE} infinite}}
@keyframes drift{{from{{transform:translateX(-40px)}}to{{transform:translateX(40px)}}}}
@keyframes kite{{from{{transform:rotate(-10deg) translateY(-5px)}}to{{transform:rotate(10deg) translateY(5px)}}}}
@keyframes tail{{from{{transform:rotate(-12deg)}}to{{transform:rotate(12deg)}}}}
@keyframes bubble{{0%{{transform:translateY(170px) scale(1);opacity:0}}10%{{opacity:1}}85%{{transform:translateY(10px) scale(1);opacity:1}}100%{{transform:translateY(0) scale(1.5);opacity:0}}}}
"""
    return back, front, css


def _sc_namorados(f, rnd, D):
    period = 7
    main = f'<path d="M40 136 H{W - 40}" pathLength="100" stroke-dasharray="100" stroke="#ff6fa8" stroke-width="3" fill="none" class="gdraw"/>'
    branch = ('<path d="M120 136 C150 136 150 118 182 118 H362 C394 118 400 136 432 136" pathLength="100" stroke-dasharray="100" '
              'stroke="#c77dff" stroke-width="3" fill="none" class="gdraw2"/>')
    commits = []
    for x, y, c in ((80, 136, "#ff6fa8"), (200, 136, "#ff6fa8"), (230, 118, "#c77dff"), (310, 118, "#c77dff"),
                    (320, 136, "#ff6fa8"), (560, 136, "#ff6fa8"), (680, 136, "#ff6fa8"), (780, 136, "#ff6fa8")):
        commits.append(f'<circle cx="{x}" cy="{y}" r="4.5" fill="#2a0a1f" stroke="{c}" stroke-width="2.5" class="cm" '
                       f'style="animation-delay:{x / W * period * .55:.2f}s"/>')
    heart = (f'<g transform="translate(432,136)"><g class="cm" style="animation-delay:{432 / W * period * .55 + .2:.2f}s;transform-box:fill-box;transform-origin:center">'
             f'<g class="lub" style="animation-duration:1.2s">{_emoji("❤️", 20)}</g></g></g>')
    front = [main, branch, *commits, heart,
             f'<text x="80" y="152" font-family="{MONO}" font-size="9" fill="#ff6fa8" opacity=".7" text-anchor="middle" class="in">main</text>']
    css = f"""
.gdraw,.gdraw2{{animation:gdraw {period}s {SINE} infinite}}
.cm{{animation:cm {period}s {OUT_BACK} infinite;opacity:0}}
@keyframes gdraw{{0%{{stroke-dashoffset:100;opacity:1}}55%,88%{{stroke-dashoffset:0;opacity:1}}96%,100%{{stroke-dashoffset:0;opacity:0}}}}
@keyframes cm{{0%{{opacity:0}}3%,{88 - 1:.0f}%{{opacity:1}}{96 - 1:.0f}%,100%{{opacity:0}}}}
"""
    return [], front, css


def _sc_leap_day(f, rnd, D):
    cal = (f'<g transform="translate(26,34)"><rect width="74" height="80" rx="7" fill="#f4f8ff"/>'
           f'<rect width="74" height="22" rx="7" fill="#ff5e5e"/><rect y="14" width="74" height="8" fill="#ff5e5e"/>'
           f'<text x="37" y="16" font-family="{FONT}" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">FEB</text>'
           f'<g class="page"><text x="37" y="66" font-family="{FONT}" font-size="38" font-weight="900" fill="#1e3a5f" text-anchor="middle" class="n28">28</text>'
           f'<text x="37" y="66" font-family="{FONT}" font-size="38" font-weight="900" fill="#ff5e5e" text-anchor="middle" class="n29">29</text></g></g>')
    code = (f'<text x="{CX}" y="20" font-family="{MONO}" font-size="10" fill="#9ad1ff" opacity=".5" text-anchor="middle" class="in">'
            f'year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)</text>')
    front = [cal, code, _walker("🐸", 24, 138, 9, 1, hop=-14, inner_dur=.7, rtl=False)]
    css = WALK_CSS + f"""
.page{{animation:page 6s {SINE} infinite;transform-box:fill-box;transform-origin:center}}
.n28{{animation:n28 6s steps(1) infinite}}
.n29{{animation:n29 6s steps(1) infinite}}
@keyframes page{{0%,36%{{transform:scaleY(1)}}42%{{transform:scaleY(0)}}48%,86%{{transform:scaleY(1)}}92%{{transform:scaleY(0)}}98%,100%{{transform:scaleY(1)}}}}
@keyframes n28{{0%{{opacity:1}}42%{{opacity:0}}92%{{opacity:1}}}}
@keyframes n29{{0%{{opacity:0}}42%{{opacity:1}}92%{{opacity:0}}}}
"""
    return [], front, css


def _sc_linux(f, rnd, D):
    lines = ["Linux version 0.01", "[  OK  ] Mounted /", "[  OK  ] Started udev", "[  OK  ] Reached target Network",
             "[  OK  ] Started OpenSSH", "[  OK  ] Started cron", "[  OK  ] Started containerd", "[  OK  ] Reached target Multi-User",
             "login: _"]
    lh = 11
    ok = '<tspan fill="#3ddc84">OK</tspan>'
    txt = "".join(f'<text x="8" y="{lh * (k + 1)}" fill="{"#ffcc00" if k in (0, len(lines) - 1) else "#d0d0d0"}">'
                  f'{_esc(l).replace("OK", ok)}</text>' for k, l in enumerate(lines))
    term = (f'<g transform="translate(14,34)"><rect width="164" height="82" rx="6" fill="#050505" stroke="#444"/>'
            f'<clipPath id="tl"><rect x="2" y="2" width="160" height="78"/></clipPath>'
            f'<g clip-path="url(#tl)" font-family="{MONO}" font-size="8.5"><g class="boot">{txt}</g></g></g>')
    front = [term, _walker("🐧", 22, 136, 14, 5, "waddle", .35, rtl=True),
             f'<g transform="translate(772,80)"><g class="pop"><g class="float">{_emoji("🎂", 34)}</g></g></g>']
    n = len(lines)
    css = WALK_CSS + f"""
.boot{{animation:boot 9s steps({n}) infinite}}
@keyframes boot{{0%{{transform:translateY({lh * n + 10}px)}}75%,100%{{transform:translateY({10 - lh * (n - 6)}px)}}}}
"""
    return [], front, css


def _flower(x, delay, char):
    return (f'<g transform="translate({x},{H - 2})"><g {_anim("sprsway", 3.2, delay)}>'
            f'<path d="M0 0 C-3 -12 5 -22 0 -38" stroke="#7bd389" stroke-width="3" fill="none" stroke-linecap="round" '
            f'pathLength="100" stroke-dasharray="100" {_at("grow", 1.2, .5 + delay)}/>'
            f'<g transform="translate(1,-18) rotate(-30)"><ellipse cx="8" rx="8" ry="3.5" fill="#9be564" {_at("leaf", .5, 1.3 + delay)}/></g>'
            f'<g transform="translate(0,-44)"><g {_at("pop", .6, 1.5 + delay)}>{_emoji(char, 20)}</g></g></g></g>')


def _sc_mulher(f, rnd, D):
    front = [_flower(x, d, c) for x, d, c in ((50, 0, "🌷"), (96, .4, "🌸"), (142, .8, "🌷"),
                                             (688, .2, "🌸"), (734, .6, "🌷"), (780, 1.0, "🌸"))]
    css = f"""
.sprsway{{animation:sprsway {SINE} infinite alternate;transform-box:fill-box;transform-origin:bottom center}}
.leaf{{animation-name:pop;animation-timing-function:{OUT_BACK};animation-fill-mode:both;transform-box:fill-box;transform-origin:left center}}
@keyframes sprsway{{from{{transform:rotate(-5deg)}}to{{transform:rotate(5deg)}}}}
"""
    return [], front, css


def _sc_pirate(f, rnd, D):
    def wave(y, amp, color, op):
        d = f"M0 {y} " + "".join(f"q25 {-amp} 50 0 t50 0 " for _ in range(18)) + f"V{H} H0Z"
        return f'<path d="{d}" fill="{color}" opacity="{op}"/>'
    back = [f'<g class="sea" style="animation-duration:6s">{wave(128, 7, "#0b6a84", .7)}</g>']
    trail = []
    pts = [(706, 34), (722, 46), (716, 60), (734, 68), (752, 62), (766, 50)]
    for k, (x, y) in enumerate(pts):
        trail.append(f'<circle cx="{x}" cy="{y}" r="2" fill="#8b4513" class="dotp" style="animation-delay:{k * .35:.2f}s"/>')
    mp = (f'<g transform="rotate(-4 750 52)"><rect x="692" y="20" width="118" height="66" rx="4" fill="#e8d3a2" stroke="#b08a4e"/>'
          f'{"".join(trail)}'
          f'<g transform="translate(784,42)"><g class="xm" style="animation-delay:{len(pts) * .35:.2f}s">'
          f'<path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke="#d62828" stroke-width="3" stroke-linecap="round"/></g></g></g>')
    front = [mp,
             f'<g transform="translate(0,124)"><g class="sail"><g class="rock">{_emoji("⛵", 30)}</g></g></g>',
             f'<g class="sea" style="animation-duration:4s;animation-direction:reverse">{wave(136, 6, "#0e86a4", .85)}</g>',
             f'<g transform="translate(44,48)"><g {_anim("bob", 1.6, 0)}><g {_anim("flap", .3, 0)}>{_emoji("🦜", 26)}</g></g></g>']
    css = f"""
.sea{{animation-name:sea;animation-timing-function:linear;animation-iteration-count:infinite}}
.sail{{animation:sail 24s {SINE} infinite alternate}}
.rock{{animation:rock 2.4s {SINE} infinite alternate;transform-box:fill-box;transform-origin:bottom center}}
.dotp{{animation:dotp 6s {OUT_BACK} infinite;opacity:0}}
.xm{{animation:xm 6s {OUT_BACK} infinite;transform-box:fill-box;transform-origin:center;opacity:0}}
@keyframes sea{{from{{transform:translateX(0)}}to{{transform:translateX(-100px)}}}}
@keyframes sail{{from{{transform:translateX(180px)}}to{{transform:translateX(620px)}}}}
@keyframes rock{{from{{transform:rotate(-7deg) translateY(-2px)}}to{{transform:rotate(6deg) translateY(2px)}}}}
@keyframes dotp{{0%{{opacity:0}}4%,80%{{opacity:1}}90%,100%{{opacity:0}}}}
@keyframes xm{{0%{{opacity:0;transform:scale(0)}}6%,70%{{opacity:1;transform:scale(1)}}80%,100%{{opacity:0;transform:scale(1)}}}}
"""
    return back, front, css


def _sc_pride(f, rnd, D):
    colors = ["#e40303", "#ff8c00", "#ffed00", "#008026", "#24408e", "#732982"]
    front = []
    for cx in (76, W - 76):
        for k, c in enumerate(colors):
            r = 62 - k * 7
            front.append(f'<path d="M{cx - r} {H + 4} A{r} {r} 0 0 1 {cx + r} {H + 4}" pathLength="100" stroke-dasharray="100" '
                         f'stroke="{c}" stroke-width="7" fill="none" {_at("grow", 1.1, .3 + k * .12)}/>')
        front.append(f'<g transform="translate({cx},{H - 18})"><g {_at("pop", .6, D + .8)}><g class="float">{_emoji("✨", 18)}</g></g></g>')
    return [], front, ""


def _sc_stars(f, rnd, D):
    n = f["stars"]
    digits = str(n)
    dh = 26
    cols = []
    x0 = 52
    for j, dch in enumerate(digits):
        cycles = len(digits) - j
        seq = "0123456789" * cycles + "".join(str(i) for i in range(int(dch) + 1))
        strip = "".join(f'<text x="0" y="{(k + 1) * dh - 6}" text-anchor="middle">{c}</text>' for k, c in enumerate(seq))
        x = x0 + j * 20
        cols.append(f'<clipPath id="od{j}"><rect x="{x - 10}" y="52" width="20" height="{dh}"/></clipPath>'
                    f'<g clip-path="url(#od{j})"><g transform="translate({x},52)" font-family="{MONO}" font-size="22" font-weight="800" fill="#ffd84d">'
                    f'<g class="odo" style="--to:{-(len(seq) - 1) * dh}px;animation-duration:{2.2 + j * .5:.1f}s;animation-delay:{D + .3:.2f}s">'
                    f'{strip}</g></g></g>')
    w = 20 * len(digits) + 34
    box = (f'<rect x="16" y="46" width="{w + 6}" height="38" rx="8" fill="#0a1024" stroke="#ffd84d" stroke-opacity=".5"/>'
           f'{_emoji("⭐", 20, 31, 66)}')
    front = [box, *cols, f'<g transform="translate(772,78)"><g class="pop"><g class="float">{_emoji("🏆", 36)}</g></g></g>']
    css = f"""
.odo{{animation-name:odo;animation-timing-function:{OUT};animation-fill-mode:both}}
@keyframes odo{{from{{transform:translateY(0)}}to{{transform:translateY(var(--to))}}}}
"""
    return [], front, css


def _cake(x, y, blow=True):
    """Bolo com três velas: as chamas tremem, apagam com um sopro e a fumaça sobe."""
    out = [f'<g transform="translate({x},{y})">',
           '<rect x="-34" y="-8" width="68" height="30" rx="5" fill="#ff8fc7"/>',
           '<path d="M-34 0 q8.5 8 17 0 t17 0 t17 0 t17 0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>',
           '<rect x="-40" y="20" width="80" height="6" rx="3" fill="#e6e6f0"/>']
    for k, cx in enumerate((-18, 0, 18)):
        out.append(f'<rect x="{cx - 2.5}" y="-26" width="5" height="18" rx="1.5" fill="{["#6ee7f9", "#ffd166", "#b388ff"][k]}"/>')
        out.append(f'<g transform="translate({cx},-30)"><g class="flame" style="animation-delay:-{k * .13:.2f}s">'
                   f'<path d="M0 -9 C4 -4 4 1 0 2 C-4 1 -4 -4 0 -9Z" fill="#ffb020"/><path d="M0 -5 C2 -2 2 1 0 1.5 C-2 1 -2 -2 0 -5Z" fill="#fff3a8"/></g>'
                   f'<circle r="3" fill="#cfcfe0" class="smoke" style="animation-delay:{k * .08:.2f}s"/></g>')
    out.append('</g>')
    return "".join(out)


CAKE_CSS = f"""
.flame{{animation:flame 6s {SINE} infinite;transform-box:fill-box;transform-origin:bottom center}}
.smoke{{animation:smoke 6s {OUT} infinite;opacity:0}}
@keyframes flame{{0%,62%{{transform:scale(1,1);opacity:1}}6%,18%,30%,42%,54%{{transform:scale(.9,1.12)}}12%,24%,36%,48%,60%{{transform:scale(1.08,.92)}}66%,90%{{transform:scale(.2,.2);opacity:0}}100%{{transform:scale(1,1);opacity:1}}}}
@keyframes smoke{{0%,64%{{transform:translateY(0) scale(.6);opacity:0}}68%{{opacity:.7}}90%,100%{{transform:translateY(-34px) scale(2.2);opacity:0}}}}
"""


def _balloon(x, color, dur, delay):
    return (f'<g transform="translate({x},0)"><g {_anim("sway", 3.2, delay % 3)}><g {_anim("rise", dur, delay)}>'
            f'<path d="M0 22 q-4 8 2 16 t-2 16" stroke="#ffffff" stroke-width=".8" fill="none" opacity=".7"/>'
            f'<ellipse rx="12" ry="15" fill="{color}"/><path d="M-3 15 L3 15 L0 20Z" fill="{color}"/>'
            f'<ellipse cx="-4" cy="-6" rx="3" ry="5" fill="#ffffff" opacity=".35"/></g></g></g>')


def _sc_aniversario(f, rnd, D):
    front = [_cake(92, 112), _balloon(720, "#ff6fa8", 9, 1), _balloon(762, "#6ee7f9", 11, 6), _balloon(800, "#ffd166", 10, 3),
             _balloon(40, "#b388ff", 12, 8)]
    return [], front, CAKE_CSS


def _sc_delfus(f, rnd, D):
    shield = ('<path d="M0 -34 L28 -24 V2 C28 20 14 30 0 36 C-14 30 -28 20 -28 2 V-24Z" fill="#1f3c88" stroke="#8ab4ff" stroke-width="2.5"/>'
              '<path d="M-11 0 L-3 9 L13 -9" fill="none" stroke="#7cff9b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" class="check"/>')
    scan = '<rect x="-30" y="-2" width="60" height="3" fill="#8ab4ff" opacity=".7" class="scan"/>'
    msgs = []
    for k, (txt, y) in enumerate((("free nitro 🎁 click here", 34), ("@everyone claim your airdrop", 66), ("steam gift → bit.ly/…", 98))):
        msgs.append(f'<g transform="translate(624,{y})"><g class="msg" style="animation-delay:{k * 1.3:.1f}s">'
                    f'<rect width="190" height="22" rx="6" fill="#0d1b3d" stroke="#3b5bab"/>'
                    f'<text x="10" y="15" font-family="{MONO}" font-size="10" fill="#c9d6ff">{_esc(txt)}</text>'
                    f'<g transform="translate(176,11)"><g class="xban" style="animation-delay:{k * 1.3:.1f}s">{_emoji("⛔", 13)}</g></g></g></g>')
    front = [f'<g transform="translate(86,70)"><g class="lub" style="animation-duration:2.4s">{shield}</g>'
             f'<clipPath id="shc"><path d="M0 -34 L28 -24 V2 C28 20 14 30 0 36 C-14 30 -28 20 -28 2 V-24Z"/></clipPath>'
             f'<g clip-path="url(#shc)">{scan}</g></g>',
             *msgs]
    css = f"""
.scan{{animation:scan 2.4s {SINE} infinite alternate}}
.check{{stroke-dasharray:40;animation:chk 4s {OUT} infinite}}
.msg{{animation:msg 4s {OUT} infinite;opacity:0}}
.xban{{animation:xban 4s {OUT_BACK} infinite;transform-box:fill-box;transform-origin:center;opacity:0}}
@keyframes scan{{from{{transform:translateY(-30px)}}to{{transform:translateY(30px)}}}}
@keyframes chk{{0%{{stroke-dashoffset:40}}30%,90%{{stroke-dashoffset:0}}100%{{stroke-dashoffset:40}}}}
@keyframes msg{{0%{{opacity:0;transform:translateX(30px)}}10%,45%{{opacity:1;transform:translateX(0)}}60%,100%{{opacity:0;transform:translateX(0)}}}}
@keyframes xban{{0%,22%{{opacity:0;transform:scale(0)}}30%,45%{{opacity:1;transform:scale(1)}}60%,100%{{opacity:0;transform:scale(1)}}}}
"""
    return [], front, css


SCENES = {
    "aniversario": _sc_aniversario, "delfus": _sc_delfus,
    "sexta_13": _sc_sexta_13, "pascoa": _sc_pascoa, "ada_lovelace": _sc_ada_lovelace, "turing": _sc_turing,
    "sysadmin": _sc_sysadmin, "backup_day": _sc_backup_day, "criancas": _sc_criancas, "namorados": _sc_namorados,
    "leap_day": _sc_leap_day, "linux": _sc_linux, "mulher": _sc_mulher, "pirate": _sc_pirate, "pride": _sc_pride,
    **{f"stars_{n}": _sc_stars for n in STAR_MILESTONES},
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
<filter id="soft" x="-30%" y="-300%" width="160%" height="700%"><feGaussianBlur stdDeviation="10"/></filter>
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
