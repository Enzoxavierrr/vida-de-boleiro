# Simulador de carreira

Jogo de navegador em que você cria um jogador de futebol aos 16 anos e decide a carreira dele até a aposentadoria.

Site estático, sem instalação nem build. Para jogar localmente:

    python3 -m http.server 4174

Depois abra http://localhost:4174.

- `dados.js`: nome do jogo, textos, clubes, países, eventos e conquistas
- `motor.js`: regras da simulação
- `app.js`: telas
- `estilo.css`: visual
- `teste.js`: `node teste.js` simula milhares de carreiras para conferir o equilíbrio

Os nomes de clubes servem só para identificar os times na simulação. O projeto não tem vínculo com eles.
