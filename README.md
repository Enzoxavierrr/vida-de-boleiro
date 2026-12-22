# Vida de Boleiro

Jogo de navegador em que você cria um jogador de futebol aos 16 anos e decide a carreira dele até a aposentadoria.

Site estático, sem instalação nem build. Para jogar localmente:

    python3 -m http.server 4174

Depois abra http://localhost:4174.

- `dados.js`: nome do jogo, textos, clubes, países, campeonatos, eventos e conquistas
- `escudos/` e `bandeiras/`: imagens. O número do arquivo do escudo é o primeiro campo do clube em `dados.js`
- `motor.js`: regras da simulação
- `app.js`: telas
- `estilo.css`: visual
- `teste.js`: `node teste.js` simula milhares de carreiras para conferir o equilíbrio

Nomes e escudos pertencem aos clubes e servem só para identificar os times na simulação. O projeto não tem vínculo com eles. Lista de times e escudos obtida da ESPN em dezembro de 2026; bandeiras do projeto flag-icons (licença MIT).
