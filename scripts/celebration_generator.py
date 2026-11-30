#!/usr/bin/env python3
"""
Script para gerar README.md com decorações comemorativas
"""

from datetime import date, datetime, timedelta
from pathlib import Path

import festive

TEMPLATE = Path(__file__).parent / "README.template.md"

# Decorações para cada data comemorativa
CELEBRATIONS = {
    'halloween': {
        'dates': [(10, 31)],  # 31 de outubro
        'header': '🎃👻 <h3 align="center">Happy Halloween! 🦇🕷️</h3>\n<div align="center"><h4>🕸️ Trick or Treat? Let\'s code some spooky features! 🕸️</h4></div>',
        'theme': 'halloween',
        'gif_url': 'https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExdHM1NTJrYmhhNnlrNnpoa3IyajQxcTNvMWNuMzc2azYxbXB5eGpjZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/uHWzPe1dPgkEj2UXZb/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>🎃 Happy Halloween! 🎃</h3>\n  <p>May your code be bug-free and your commits be clean! 👻</p>\n</div>\n'
    },
    'natal': {
        'dates': [(12, 24), (12, 25)],  # 24 e 25 de dezembro
        'header': '🎄🎅 <h3 align="center">Merry Christmas! ⛄🎁</h3>\n<div align="center"><h4>🌟 May your code compile and your bugs be few! 🌟</h4></div>',
        'theme': 'nord',
        'gif_url': 'https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExc3RxMnpkOXFseGNrbXVtb3V6OGM5eHFlb2FyeDFvMDFqejExMGJzbyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/QaYqakQZPUdUv1YG2a/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>🎄 Merry Christmas! 🎄</h3>\n  <p>Wishing you clean code and successful deployments! 🎅</p>\n</div>\n'
    },
    'ano_novo': {
        'dates': [(1, 1), (12, 31)],  # 31 de dezembro e 1 de janeiro
        'header': '🎆🎊 <h3 align="center">Happy New Year! 🥳🎉</h3>\n<div align="center"><h4>✨ New year, new commits, new features! ✨</h4></div>',
        'theme': 'radical',
        'gif_url': 'https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExMjIxNTBoN2lmaGZra2dlcGJhanNuaHg0aGYxNzU2ODR6emEwcnpmdSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/QMkPpxPDYY0fu/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>🎊 Happy New Year! 🎊</h3>\n  <p>Here\'s to another year of amazing code! 🚀</p>\n</div>\n'
    },
    'programador': {
        'dates': [],  # 256º dia do ano, calculado por programmer_day()
        'header': '💻🚀 <h3 align="center">Happy Programmer\'s Day! 👨‍💻👩‍💻</h3>\n<div align="center"><h4>🎯 Celebrating the art of coding! 🎯</h4></div>',
        'theme': 'synthwave',
        'gif_url': 'https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExN3o2czVqNjdzOTh4cnFidzk2a2Y1ZXZ1OWl3c2N0ZWdlNnpwdWM2dSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/zOvBKUUEERdNm/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>💻 Programmer\'s Day! 💻</h3>\n  <p>Keep calm and code on! 🚀</p>\n</div>\n'
    },
    'independencia': {
        'dates': [(9, 7)],  # 7 de setembro
        'header': '🇧🇷 <h3 align="center">Independência do Brasil! 🟢🟡</h3>\n<div align="center"><h4>💚 Desenvolvendo o futuro do Brasil! 💛</h4></div>',
        'theme': 'chartreuse-dark',
        'gif_url': 'https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExdjdjMnJqNW1veTlybjhhOWR1OHFic2U3YjR0eHJiMXJwdWF1cHd5byZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/1wmOUUYKe1CpOLFjE3/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>🇧🇷 Independence Day! 🇧🇷</h3>\n  <p>Coding with pride Brazilian! 💚💛</p>\n</div>\n'
    },
    'carnaval': {
        'dates': [],  # calculadas a cada ano por carnival_dates()
        'header': '🎭🎊 <h3 align="center">Happy Carnival! 🎉🎺</h3>\n<div align="center"><h4>🎵 It\'s time to code and samba! 🎵</h4></div>',
        'theme': 'radical',
        'gif_url': 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExcXZxZmZ1ZnJ5bnV5OGNkb3NjdnN5bnl5ZnJ5Y3lmcnlmcnlmcnlmcnkmZXA9djFfaW50ZXJuYWxfZ2lmX2J5X2lkJmN0PWc/l0MYt5jPR6QX5pnqM/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>🎊 Happy Carnival! 🎊</h3>\n  <p>Enjoy, Dance, Code! 🎭</p>\n</div>\n'
    },
    'sao_joao': {
        'dates': [(6, 23), (6, 24)],
        'header': '🌽🔥 <h3 align="center">Happy São João! 🎆🪗</h3>\n<div align="center"><h4>🎵 Let\'s code to the sound of forró! 🎵</h4></div>',
        'theme': 'solarized-dark',
        'gif_url': 'https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExbjBpY3RtdHc0czJwaWNtdzNmMTZqemNydW91NjJpaXpnanA0NGY1ciZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/geALIfiLlUqnSYn0xf/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>🌽 Code Party! 🌽</h3>\n  <p>May your bugs be few and your firework be big! 🔥</p>\n</div>\n'
    },
    'star_wars': {
        'dates': [(5, 4)],
        'header': '⚔️🌌 <h3 align="center">May the 4th be with you! 🚀✨</h3>\n<div align="center"><h4>🌟 May the Force be with your code! 🌟</h4></div>',
        'theme': 'midnight-purple',
        'gif_url': 'https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExdHJ2ZGduYWt6MnZlaDlsYnJta3ZuZDltdmJxODAwY25iYWJlZng3dSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/vClpSH8XE4Kv7kYXm4/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>⚔️ May the 4th! ⚔️</h3>\n  <p>Do or do not. There is no try. - Yoda 🐸</p>\n</div>\n'
    },
    'pi_day': {
        'dates': [(3, 14)],
        'header': '🥧🔢 <h3 align="center">Happy Pi Day! π = 3.14159...</h3>\n<div align="center"><h4>🎯 Celebrating math and programming! 🎯</h4></div>',
        'theme': 'algolia',
        'gif_url': 'https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExdnhkeHVoMG0zbXk0YTc1cWVqemwyM3Uyb3BlZ2Mzc2Z4MW9vaXVybyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3o7abqjEIIzjz8O9kQ/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>π Pi Day π</h3>\n  <p>3.14159265358979323846... 🥧</p>\n</div>\n'
    },
    'grace_hopper': {
        'dates': [(12, 9)],
        'header': '👩‍💻🎂 <h3 align="center">Happy Birthday Grace Hopper! 🌟</h3>\n<div align="center"><h4>💻 Celebrating a programming pioneer! 💻</h4></div>',
        'theme': 'onedark',
        'gif_url': 'https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExeDNwejljaXkzdzUya2JpMjllazY5M3p5cndoM3poeTJuNmtvOGh1NiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l378eVk7KxCOuJfPO/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>👩‍💻 Grace Hopper Day 👩‍💻</h3>\n  <p>"The most dangerous phrase: We\'ve always done it this way" 💡</p>\n</div>\n'
    },
    'video_game_day': {
        'dates': [(8, 29)],
        'header': '🎮🕹️ <h3 align="center">Happy Video Game Day! 👾🏆</h3>\n<div align="center"><h4>🎯 Game On! 🎯</h4></div>',
        'theme': 'dracula',
        'gif_url': 'https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExMjU0N3F1ZzdkY3FscmU5Zndmc25hNnlpaXhneWw0N3hkbmVyaXcxMiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/w9caYWTMGjZWU/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>🎮 Game Day! 🎮</h3>\n  <p>Pause the game and push the code! 🕹️</p>\n</div>\n'
    },
    'valentines': {
        'dates': [(2, 14)],
        'header': '💘💗 <h3 align="center">Happy Valentine\'s Day! 💝💖</h3>\n<div align="center"><h4>💕 Spread the love! 💕</h4></div>',
        'theme': 'buefy',
        'gif_url': 'https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExY2d6eXg2MGFyenJjYW4zYjdkMjZ2M2x4bWlxNmN4Y3J6NjNwZDJ5NCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/7k3ThwwMXnHCE/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>💖 Valentine\'s Day! 💖</h3>\n  <p>console.log("I ❤️ code!") 💻</p>\n</div>\n'
    },
    'april_fools': {
        'dates': [(4, 1)],
        'header': '🤡😜 <h3 align="center">April Fools Day! 🎪🃏</h3>\n<div align="center"><h4>🎭 Is this profile real? 🤔</h4></div>',
        'theme': 'radical',
        'gif_url': 'https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExcnphZTVhZXh3NTdydmdjMHlzeXBnNTVjOHQ1YWVpMXM2OXM3MXUybyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3osxY5p129OPafgkw0/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>🤡 Happy April Fools! 🤡</h3>\n  <p>// TODO: Fix bugs (Just kidding, they\'re features!) </p>\n</div>\n'
    },
    'towel_day': {
        'dates': [(5, 25)],
        'header': '🔭🌌 <h3 align="center">Towel Day! Don\'t Panic! 🚀</h3>\n<div align="center"><h4>🌟 The Answer is 42! 🌟</h4></div>',
        'theme': 'cobalt',
        'gif_url': 'https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExdm91bGRpbjE4cDhjaG9iNHFubWs3ejl1NTA4M2d1dHEzMTlwNXkwdSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/Wj41AdDUSiPK0/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>🚀 Don\'t Panic! 🚀</h3>\n  <p>Always know where your towel is! 🧖</p>\n</div>\n'
    },
    'back_future': {
        'dates': [(10, 21)],
        'header': '⚡🚗 <h3 align="center">Back to the Future Day! 🕐⏰</h3>\n<div align="center"><h4>🌟 Where we\'re going, we don\'t need roads! 🌟</h4></div>',
        'theme': 'synthwave',
        'gif_url': 'https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExaGJxdDRncmIweWRjcDF2enBtMjU3aG4xZHdsM2YyMjA1a2t2bXRxYSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/Y7XaQbkGZ7lLB1yvzq/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>⚡ 1.21 Gigawatts! ⚡</h3>\n  <p>Great Scott! The code is working! 🚀</p>\n</div>\n'
    },
    'earth_day': {
        'dates': [(4, 22)],
        'header': '🌍🌱 <h3 align="center">Earth Day! 🌳🌿</h3>\n<div align="center"><h4>♻️ Coding for a sustainable future! ♻️</h4></div>',
        'theme': 'apprentice',
        'gif_url': 'https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExZmxnOXlxeGZ6OGdveGx2M2ZkcWFobGtkdXVkbHJ4NmNvbGh0dXpnbSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l1KVcrdl7rJpFnY2s/giphy.gif',
        'footer': '\n\n<div align="center">\n  <h3>🌍 Save the Planet! 🌍</h3>\n  <p>Green code for a green world! 🌱</p>\n</div>\n'
    },
}

# Tema e GIF padrão
DEFAULT_THEME = 'tokyonight'
DEFAULT_GIF = 'https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExNDhsNDM1YWt5OHYzbTVoamRyMW1kZzJncTJobXA2c2Q4Y2VpMXVnZiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/82nxC1u2BC8VU1wiZq/giphy.gif'


def carnival_dates(year):
    """Sábado a terça de Carnaval: a terça cai 47 dias antes da Páscoa"""
    a, b, c = year % 19, year // 100, year % 100
    d, e = b // 4, b % 4
    f = (b + 8) // 25
    g = (b - f + 1) // 3
    h = (19 * a + b - d - g + 15) % 30
    i, k = c // 4, c % 4
    l = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 22 * l) // 451
    month = (h + l - 7 * m + 114) // 31
    day = (h + l - 7 * m + 114) % 31 + 1
    tuesday = date(year, month, day) - timedelta(days=47)
    return [((tuesday - timedelta(days=n)).month, (tuesday - timedelta(days=n)).day) for n in range(3, -1, -1)]


def programmer_day(year):
    """256º dia do ano: 13/09, ou 12/09 em ano bissexto"""
    d = date(year, 1, 1) + timedelta(days=255)
    return (d.month, d.day)


def dates_for(key, year):
    if key == 'carnaval':
        return carnival_dates(year)
    if key == 'programador':
        return [programmer_day(year)]
    return CELEBRATIONS[key]['dates']


def today():
    return datetime.now().date()


def get_current_key(day=None):
    """Chave da data comemorativa de hoje, ou None"""
    day = day or today()
    for key in CELEBRATIONS:
        if (day.month, day.day) in dates_for(key, day.year):
            return key
    return None


def get_current_celebration():
    """Retorna a celebração atual baseada na data de hoje"""
    key = get_current_key()
    return CELEBRATIONS[key] if key else None


def next_dates(day):
    """Próxima ocorrência de cada data (hoje conta), para a contagem regressiva"""
    out = {}
    for key in CELEBRATIONS:
        options = [date(y, m, d) for y in (day.year, day.year + 1) for m, d in dates_for(key, y)]
        future = [o for o in options if o >= day]
        if future:
            out[key] = min(future)
    return out


def generate_readme(day=None):
    """Monta o README a partir do template, com os enfeites da data comemorativa se houver"""
    day = day or today()
    key = get_current_key(day)
    c = CELEBRATIONS[key] if key else {}
    readme = TEMPLATE.read_text(encoding='utf-8')
    for k, value in {
        '{{BANNER}}': festive.banner_html(key) if key else '',
        '{{COUNTDOWN}}': '' if key else festive.countdown_line(day, next_dates(day)),
        '{{EMOJI}}': festive.heading_emoji(key),
        '{{FOOTER}}': c.get('footer', ''),
        '{{THEME}}': c.get('theme', DEFAULT_THEME),
        '{{GIF}}': c.get('gif_url', DEFAULT_GIF),
    }.items():
        readme = readme.replace(k, value)
    return readme.lstrip('\n')


def main():
    """Função principal"""
    print("🎨 Gerando README com decorações comemorativas...")
    
    readme_content = generate_readme()
    
    # Caminho do README
    readme_path = Path(__file__).parent.parent / 'README.md'
    
    # Escreve o README
    readme_path.write_text(readme_content, encoding='utf-8')
    
    celebration = get_current_celebration()
    if celebration:
        print(f"✨ README atualizado com decoração comemorativa!")
    else:
        print("📄 README atualizado (sem decoração especial hoje)")


if __name__ == '__main__':
    main()

