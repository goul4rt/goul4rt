# Faixas das datas comemorativas

Projeto [HyperFrames](https://github.com/heygen-com/hyperframes) que gera as faixas de `banners/<data>.webp`
(1660×300, 4 s em loop, mostradas a 830 px no README).

Uma composição só (`index.html`) desenha qualquer data pela variável `tema`:

- `assets/kit.js`: fundo, título, partículas, fogos, bandeirinhas e o Polar;
- `assets/polar.js`: o urso e os acessórios dele;
- `assets/banner.js` e `assets/scenes*.js`: uma cena por data, registrada com `PolarBanner.add("<data>", fn)`.

Tudo é função do tempo `t` (0 a 4 s) e todo período divide 4 s, então o loop fecha sem emenda.
Sorteios usam semente fixa: renderizar de novo dá o mesmo quadro.

```bash
npx --yes hyperframes@0.8.140 preview        # abre no navegador; ?tema=natal escolhe a data
./render_all.sh natal ano_novo               # renders/webp/<data>.webp
cp renders/webp/*.webp ../../banners/
```

`render_all.sh` precisa do ffmpeg com libwebp. `sheet.py` e `review.py` (Playwright) montam folhas de quadros
para revisar as cenas. As fontes ficam em `assets/fonts` (SIL OFL 1.1, ver `OFL.txt`).
