<img src="favicon.svg" alt="Logo do Vida de Boleiro" width="88">

# Vida de Boleiro

Simulador de carreira de jogador de futebol, em português e direto no navegador. Você começa na base aos 16 anos, escolhe clubes, toma decisões dentro e fora de campo e descobre até onde chega antes de pendurar as chuteiras.

**[Jogar agora](https://vida-de-boleiro.vercel.app)**

![Tela da carreira: ficha do jogador e taças à esquerda, resumo e propostas no centro, classificação à direita](docs/carreira.jpg)

## Como funciona

1. Escolha o ritmo. O padrão é uma decisão por temporada, ano a ano; também dá para jogar de 2 em 2 ou de 3 em 3.
2. Crie o jogador: país, nome, número, perna dominante e posição.
3. Assine com um dos quatro clubes que querem você na base.
4. Responda às propostas, aos empréstimos e aos imprevistos. Toda janela tem quatro opções, e você sempre pode ficar no seu clube. Se ele quiser vender você, ficar custa parte dos jogos.
5. A partir dos 36 anos, decida a cada janela se ainda dá para jogar. O limite é 45.
6. Aposente-se e compartilhe o resumo.

## O que tem no jogo

- **442 clubes de 15 países**, com escudos e cores.
- **Campeonatos simulados jogo a jogo**, com classificação completa, acesso, rebaixamento e vagas continentais.
- **Títulos com foto da taça**: Séries A e B, Copa do Brasil, estaduais, Copa do Nordeste, Libertadores, Champions League, Mundial de Clubes e copas nacionais.
- **Seleção**: convocações para a base, as Olimpíadas e a principal, com Copa do Mundo, Copa América, Eurocopa e Liga das Nações.
- **Prêmios individuais**: Bola de Ouro, Chuteira de Ouro, artilharias e craque de cada competição.
- **Efeito do jogador**: o clube fica mais forte quando você chega e cresce a cada boa temporada. O resumo da temporada mostra onde o time estaria sem você e onde terminou.
- **Corrida dos prêmios**: artilharia, Chuteira de Ouro e Bola de Ouro têm ranking, com sua posição e quanto faltou. Bola e Chuteira de Ouro são só para quem joga a primeira divisão. Na Chuteira, cada gol tem peso 2 nas cinco grandes ligas da Europa e 1,5 nas outras.
- **Roleta**: nas decisões com mais de um resultado possível, a luz corre entre as opções até parar.
- **Comemoração e vitrine**: cada taça aparece na tela e vai para a vitrine, que acompanha a carreira inteira.
- **Avaliação de cada temporada**: sua nota e o desempenho do clube em relação ao esperado.
- **18 eventos de carreira**. Seis deles são escolhas de evolução, que só aparecem em clube menor e ajudam a crescer.
- **Potencial que cresce**: temporadas com nota boa aumentam o quanto você ainda pode evoluir. A partir de 85 de OVR, cada ponto fica mais difícil, e passar de 93 é raro.
- **16 conquistas**, que continuam salvas de uma carreira para outra.
- **Papel no clube**: cada proposta diz se querem você como estrela, titular, rotação ou promessa, e isso muda seus jogos e sua evolução.
- **Seu foco**: um painel em cima dos títulos, para mudar quando quiser entre equilíbrio, evoluir, título ou ídolo.
- **Volta para casa**: a partir dos 33 anos, quem já chegou a 91 de OVR pode voltar ao primeiro clube da carreira.
- **Escudo do dia**: um escudo borrado por dia, igual para todos. São seis chances, com uma dica a cada erro, botão para passar quando não souber, sequência de dias, resultado para copiar e modo treino.
- **Progresso salvo no navegador**, sem cadastro.

<img src="docs/celular.jpg" width="300" alt="Tela no celular, com a ficha do jogador, o resumo da temporada e as propostas de clubes">

## Rodar no computador

Não há dependências para instalar nem etapa de build. Com Python 3:

```bash
git clone https://github.com/Enzoxavierrr/vida-de-boleiro.git
cd vida-de-boleiro
python3 -m http.server 4174
```

Abra <http://localhost:4174>.

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `index.html` | Página que carrega o jogo |
| `dados.js` | Textos, países, clubes, campeonatos, posições, eventos e conquistas |
| `motor.js` | Regras da simulação, sem nada de tela |
| `escudo.js` | Regras do Escudo do dia: sorteio, dicas e estatísticas |
| `app.js` | Telas e interação |
| `logo.svg`, `favicon.svg` | Logo do header e versão pequena para a aba do navegador |
| `estilo.css` | Visual; as cores principais ficam no começo do arquivo |
| `escudos/`, `bandeiras/`, `tacas/` | Imagens dos clubes, países e troféus |
| `teste.js` | Simulação em massa para conferir regras e equilíbrio |

## Personalizar

Quase todo o conteúdo fica em `dados.js`.

**Clube:** uma linha na lista `CLUBES`. O primeiro campo é também o nome do arquivo em `escudos/`.

```text
número | nome | país | divisão | força | cor | estado (só no Brasil)
```

**Evento:** um item na lista `EVENTOS`, com duas opções. As chances (`p`) de cada opção precisam somar 100.

```js
{ id: 'treino', tit: 'Treino dobrado', txt: 'Um período especial de treinos pode elevar seu jogo, mas o corpo pode cobrar.', ops: [
  { t: 'Fazer', ef: [
    { p: 65, tipo: 'bom', txt: '+4 OVR', ovr: 4 },
    { p: 35, tipo: 'ruim', txt: '-3 OVR', ovr: -3 }
  ] },
  { t: 'Treino normal', ef: [{ p: 100, tipo: 'neutro', txt: 'Sem mudanças' }] }
] }
```

**Campeonato:** divisões, copas e vagas de cada país ficam em `TORNEIOS`.

**Taça:** a lista `TACAS` liga o nome do título a uma imagem da pasta `tacas/`. Torneio sem imagem fica fora do jogo: para incluir um, coloque a foto na pasta e o nome na lista. Os prêmios individuais ficam em `PREMIOS`, e os torneios de seleção em `TORNEIOS_SELECAO`.

## Testar

Com o Node.js instalado:

```bash
node teste.js        # até 3.000 carreiras
node teste.js 500    # versão rápida
```

O teste para com erro se uma tabela não fechar, uma divisão ficar com o número errado de clubes ou as chances de um evento não somarem 100. No fim, mostra a distribuição de OVR, jogos, gols e títulos.

## Publicação

O site está na Vercel e é atualizado a cada commit na branch `main`.

## Limites da simulação

- Todas as ligas são por pontos corridos, inclusive as que têm mata-mata na vida real.
- A força dos clubes é uma estimativa.
- A Champions League da Ásia só tem clubes sauditas.
- A lista da Série C é uma seleção de clubes, não a edição oficial.

## Créditos

- Inspirado no [Copero](https://copero.com.ar/).
- Lista de times e escudos: ESPN, dezembro de 2026.
- Fotos das taças: [TheSportsDB](https://www.thesportsdb.com/).
- Fotos dos prêmios, do Wikimedia Commons, com o fundo recortado:
  - Bola de Ouro: [Camp Nou Experience (Ank Kumar, INFOSYS) 02](https://commons.wikimedia.org/wiki/File:Camp_Nou_Experience_%28Ank_Kumar,_INFOSYS%29_02.jpg), de Ank Kumar, CC BY-SA 4.0.
  - Chuteira de Ouro: [2011 ESM European Golden Shoe Award CR7 Museum](https://commons.wikimedia.org/wiki/File:2011_ESM_European_Golden_Shoe_Award_CR7_Museum.jpg), de Tkotw12, CC BY-SA 4.0.
  - Artilheiro: [Messi's Golden Shoe (51937265513)](https://commons.wikimedia.org/wiki/File:Messi%27s_Golden_Shoe_%2851937265513%29.jpg), de Radek Kucharski from Warsaw, Poland, CC BY 2.0.
  - Craque (placa desfocada): [Cristiano Ronaldo's 2008 Ballon d'Or trophy, Real Madrid Museum, Santiago Bernabéu, Madrid, Spain (Ank Kumar, Infosys Limited) 01](https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo%27s_2008_Ballon_d%27Or_trophy,_Real_Madrid_Museum,_Santiago_Bernab%C3%A9u,_Madrid,_Spain_%28Ank_Kumar,_Infosys_Limited%29_01.jpg), de Ank Kumar, CC BY-SA 4.0.
  - Medalha olímpica: [Médailles - JO Rio 2016](https://commons.wikimedia.org/wiki/File:M%C3%A9dailles_-_JO_Rio_2016.jpg), de Renhour48, CC0.
- Bandeiras: [flag-icons](https://github.com/lipis/flag-icons), licença MIT.

Nomes e escudos pertencem aos respectivos clubes e servem só para identificá-los. O projeto não tem vínculo com clubes, ligas ou federações.

Feito por [Enzo Xavier](https://github.com/Enzoxavierrr).
