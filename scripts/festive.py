#!/usr/bin/env python3
"""Enfeites das datas comemorativas: faixa animada, contagem regressiva e emoji dos títulos.

As faixas ficam em banners/<data>.webp (1660x300, 4 s em loop) e são feitas no HyperFrames,
a partir do projeto em motion/banners (ver o README de lá). Este módulo só diz ao
celebration_generator.py o texto de cada data e onde está a faixa dela.
"""

from __future__ import annotations

from datetime import date

BANNER_URL = "https://raw.githubusercontent.com/goul4rt/goul4rt/main/banners/{key}.webp"

# label: nome da data na contagem regressiva; countdown: quantos dias antes ela aparece (0 = não aparece)
FESTIVE = {
    'halloween': dict(title='Happy Halloween', sub="Trick or treat? Let's code some spooky features",
                   emoji='🎃', label='Halloween', countdown=14),
    'natal': dict(title='Merry Christmas', sub='May your code compile and your bugs be few',
               emoji='🎄', label='Christmas Eve', countdown=23),
    'ano_novo': dict(title='Happy New Year', sub='New year, new commits, new features',
                  emoji='🎆', label="New Year's Eve", countdown=5),
    'programador': dict(title="Happy Programmer's Day", sub='Day 256 of the year, 0x100 in hex',
                     emoji='💻', label="Programmer's Day", countdown=7),
    'independencia': dict(title='Independência do Brasil', sub='Desenvolvendo o futuro do Brasil',
                       emoji='🇧🇷', label='Independência', countdown=7),
    'carnaval': dict(title='Happy Carnival', sub="It's time to code and samba",
                  emoji='🎭', label='Carnaval', countdown=7),
    'sao_joao': dict(title='Happy São João', sub="Let's code to the sound of forró",
                  emoji='🌽', label='São João', countdown=7),
    'star_wars': dict(title='May the 4th be with you', sub='May the Force be with your code',
                   emoji='⚔️', label='May the 4th', countdown=0),
    'pi_day': dict(title='Happy Pi Day', sub='π = 3.14159265358979…',
                emoji='🥧', label='Pi Day', countdown=0),
    'grace_hopper': dict(title='Happy Birthday, Grace Hopper', sub="“The most dangerous phrase: we've always done it this way”",
                      emoji='👩\u200d💻', label="Grace Hopper's birthday", countdown=0),
    'video_game_day': dict(title='Happy Video Game Day', sub='Pause the game and push the code',
                        emoji='🎮', label='Video Game Day', countdown=0),
    'valentines': dict(title="Happy Valentine's Day", sub='console.log("I ❤️ code")',
                    emoji='💖', label="Valentine's Day", countdown=0),
    'april_fools': dict(title="April Fools' Day", sub='Is this profile real? 🤔',
                     emoji='🤡', label="April Fools' Day", countdown=0),
    'towel_day': dict(title="Towel Day: Don't Panic", sub='The answer is 42',
                   emoji='🚀', label='Towel Day', countdown=0),
    'back_future': dict(title='Back to the Future Day', sub="Where we're going, we don't need roads",
                     emoji='⚡', label='Back to the Future Day', countdown=0),
    'earth_day': dict(title='Happy Earth Day', sub='Green code for a green world',
                   emoji='🌍', label='Earth Day', countdown=0),
    'sexta_13': dict(title='Friday the 13th', sub='Rule #1: never deploy on a Friday the 13th',
                  emoji='🐈\u200d⬛', label='Friday the 13th', countdown=0),
    'pascoa': dict(title='Happy Easter', sub='egg.hatch() → 🐣',
                emoji='🐣', label='Easter', countdown=7),
    'ada_lovelace': dict(title='Happy Ada Lovelace Day', sub='The first published algorithm, 1843',
                      emoji='⚙️', label='Ada Lovelace Day', countdown=0),
    'turing': dict(title='Happy Birthday, Alan Turing', sub='“Can machines think?” (1950)',
                emoji='🔐', label="Alan Turing's birthday", countdown=0),
    'sysadmin': dict(title='Happy SysAdmin Day', sub='Thank the people who keep it at 99.999%',
                  emoji='🖥️', label='SysAdmin Day', countdown=0),
    'backup_day': dict(title='World Backup Day', sub="Don't be an April Fool: back up your data",
                    emoji='💾', label='World Backup Day', countdown=0),
    'criancas': dict(title='Feliz Dia das Crianças', sub='Brincar também é programar',
                  emoji='🪁', label='Dia das Crianças', countdown=0),
    'namorados': dict(title='Feliz Dia dos Namorados', sub='git merge --no-ff "nós dois"',
                   emoji='💞', label='Dia dos Namorados', countdown=0),
    'leap_day': dict(title='Happy Leap Day', sub='February 29: the date your tests forgot',
                  emoji='🐸', label='Leap Day', countdown=0),
    'linux': dict(title='Happy Birthday, Linux', sub="“just a hobby, won't be big and professional” (Linus, 1991)",
               emoji='🐧', label="Linux's birthday", countdown=0),
    'mulher': dict(title="International Women's Day", sub='Ada, Grace, Hedy, Katherine, Margaret… and the next one',
                emoji='💜', label="International Women's Day", countdown=0),
    'pirate': dict(title='Talk Like a Pirate Day', sub='git checkout treasure  # arr!',
                emoji='🏴\u200d☠️', label='Talk Like a Pirate Day', countdown=0),
    'pride': dict(title='Happy Pride', sub='Everyone belongs in tech',
               emoji='🏳️\u200d🌈', label='Pride', countdown=0),
    'aniversario': dict(title="It's my birthday!", sub='One more year of shipping',
                     emoji='🎂', label='my birthday', countdown=0),
    'delfus': dict(title='Happy birthday, Delfus', sub='Keeping 350+ Discord servers safe from scams',
                emoji='🛡️', label="Delfus's birthday", countdown=0),
}

STAR_MILESTONES = (500, 1000, 2000, 5000)
for _n in STAR_MILESTONES:
    FESTIVE[f"stars_{_n}"] = dict(
        title=f"lgpd-skills hit {_n:,} stars", sub="Thank you! 19 open-source Agent Skills for LGPD audits",
        emoji="⭐", label="", countdown=0, stars=_n)


def _esc(text: str) -> str:
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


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
