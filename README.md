# Vida de Boleiro

Simulador de carreira de jogador de futebol, em português e direto no navegador. Você começa na base aos 16 anos, escolhe clubes, toma decisões dentro e fora de campo e descobre até onde chega antes de pendurar as chuteiras.

**[Jogar agora](https://vida-de-boleiro.vercel.app)**

![Tela da carreira, com o histórico do jogador à esquerda e a classificação da temporada à direita](docs/carreira.jpg)

## Como funciona

1. Escolha o ritmo. O padrão é uma decisão por temporada, ano a ano; também dá para jogar de 2 em 2 ou de 3 em 3.
2. Crie o jogador: país, nome, número, perna dominante e posição.
3. Assine com um dos três clubes que querem você na base.
4. Responda às propostas, aos empréstimos e aos imprevistos. Eles são sorteados, e você sempre pode recusar um empréstimo.
5. Aposente-se e compartilhe o resumo.

## O que tem no jogo

- **442 clubes de 15 países**, com escudos e cores.
- **Campeonatos simulados jogo a jogo**, com classificação completa, acesso, rebaixamento e vagas continentais.
- **Títulos com nome e ano**: Séries A, B e C, Copa do Brasil, estaduais, Copa do Nordeste, Libertadores, Champions League, copas nacionais e torneios de seleções.
- **Comemoração e vitrine**: cada taça aparece na tela e vai para a vitrine, que acompanha a carreira inteira.
- **Avaliação de cada temporada**: sua nota e o desempenho do clube em relação ao esperado.
- **12 eventos de carreira**, com as chances de cada resultado à vista.
- **16 conquistas**, que continuam salvas de uma carreira para outra.
- **Progresso salvo no navegador**, sem cadastro.

<img src="docs/celular.jpg" width="300" alt="Tela no celular, com aviso de campeão, propostas de clubes e resumo da temporada">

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
| `app.js` | Telas e interação |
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

**Taça:** a lista `TACAS` liga o nome do título a uma imagem da pasta `tacas/`. Sem imagem, o jogo usa um desenho.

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
- Bandeiras: [flag-icons](https://github.com/lipis/flag-icons), licença MIT.

Nomes e escudos pertencem aos respectivos clubes e servem só para identificá-los. O projeto não tem vínculo com clubes, ligas ou federações.

Feito por [Enzo Xavier](https://github.com/Enzoxavierrr).
