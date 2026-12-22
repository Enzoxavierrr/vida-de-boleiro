// TUDO QUE VOCÊ VAI QUERER MUDAR ESTÁ AQUI: nome do jogo, textos, clubes, países, eventos e conquistas.

const JOGO = {
  idolo: 1 / 40,   // chance de o clube da base nunca vender você
  nome: 'Vida de Boleiro',                // aparece no topo e no cartão de resumo
  titulo: 'Construa sua carreira no futebol',
  texto: 'Escolha de onde você vem, tome as decisões que importam e veja até onde o destino leva a sua carreira.',
  anoInicial: 2027,
  ritmos: {                               // anos = quantas temporadas passam entre uma decisão e outra
    intensa: { nome: 'Intensa', anos: 1, txt: 'Uma decisão por temporada: 16, 17, 18 anos e assim por diante.' },
    normal: { nome: 'Normal', anos: 2, txt: 'Decisões a cada 2 temporadas, o meio-termo.' },
    expressa: { nome: 'Expressa', anos: 3, txt: 'Decisões a cada 3 temporadas, para jogar rapidinho.' }
  }
};

// sigla | nome | força da seleção | camisa cor 1 | camisa cor 2 | arquivo da bandeira | confederação
const PAISES = `
ALE|Alemanha|86|#ffffff|#141414|de|EURO
ARA|Arábia Saudita|72|#0b7a3b|#ffffff|sa|ASIA
ARG|Argentina|89|#7cc6ea|#ffffff|ar|SULA
BRA|Brasil|88|#ffe015|#1f9d49|br|SULA
CHI|Chile|74|#d3182b|#ffffff|cl|SULA
COL|Colômbia|82|#ffe015|#14387f|co|SULA
ESP|Espanha|90|#c4122e|#f6cf1c|es|EURO
EUA|Estados Unidos|77|#ffffff|#14387f|us|NORTE
FRA|França|90|#1b3fa0|#ffffff|fr|EURO
HOL|Holanda|86|#f07c1a|#ffffff|nl|EURO
ING|Inglaterra|88|#ffffff|#14284f|gb-eng|EURO
ITA|Itália|84|#1b5fc4|#ffffff|it|EURO
MEX|México|78|#0b6b3a|#ffffff|mx|NORTE
POR|Portugal|87|#b3142c|#0b6b3a|pt|EURO
URU|Uruguai|82|#7cc6ea|#141414|uy|SULA
`.trim().split('\n').map(l => { const [id, nome, forca, c1, c2, band, conf] = l.split('|'); return { id, nome, forca: +forca, c1, c2, band, conf }; });

// Competições de cada país. ligas = divisões, da primeira para baixo. sobem = quantos trocam de divisão.
// vagas = até que posição a liga dá vaga em cada torneio continental, do mais forte para o mais fraco.
const TORNEIOS = {
  BRA: { ligas: ['Brasileirão Série A', 'Brasileirão Série B', 'Brasileirão Série C'], sobem: 4, copas: ['Copa do Brasil'], supercopa: 'Supercopa do Brasil', vagas: [6, 12] },
  ARG: { ligas: ['Campeonato Argentino'], copas: ['Copa Argentina'], supercopa: 'Supercopa Argentina', vagas: [6, 12] },
  URU: { ligas: ['Campeonato Uruguaio'], copas: ['Copa AUF Uruguay'], supercopa: 'Supercopa Uruguaia', vagas: [4, 8] },
  COL: { ligas: ['Campeonato Colombiano'], copas: ['Copa Colombia'], supercopa: 'Superliga Colombiana', vagas: [4, 8] },
  CHI: { ligas: ['Campeonato Chileno'], copas: ['Copa Chile', 'Copa de la Liga'], supercopa: 'Supercopa do Chile', vagas: [4, 8] },
  MEX: { ligas: ['Liga MX'], copas: ['Leagues Cup'], supercopa: 'Campeón de Campeones', vagas: [6] },
  EUA: { ligas: ['MLS'], copas: ['US Open Cup', 'Leagues Cup'], vagas: [8] },
  ING: { ligas: ['Premier League', 'Championship'], sobem: 3, copas: ['FA Cup', 'Copa da Liga Inglesa'], supercopa: 'Community Shield', vagas: [5, 7, 8] },
  ESP: { ligas: ['LaLiga', 'LaLiga 2'], sobem: 3, copas: ['Copa do Rei'], supercopa: 'Supercopa da Espanha', vagas: [5, 7, 8] },
  ITA: { ligas: ['Serie A Italiana', 'Serie B Italiana'], sobem: 3, copas: ['Copa da Itália'], supercopa: 'Supercopa da Itália', vagas: [4, 6, 7] },
  ALE: { ligas: ['Bundesliga', '2. Bundesliga'], sobem: 2, copas: ['Copa da Alemanha'], supercopa: 'Supercopa da Alemanha', vagas: [4, 6, 7] },
  FRA: { ligas: ['Ligue 1', 'Ligue 2'], sobem: 2, copas: ['Copa da França'], supercopa: 'Supercopa da França', vagas: [4, 5, 6] },
  POR: { ligas: ['Campeonato Português'], copas: ['Taça de Portugal', 'Taça da Liga'], supercopa: 'Supertaça de Portugal', vagas: [2, 4, 5] },
  HOL: { ligas: ['Eredivisie'], copas: ['Copa da Holanda'], supercopa: 'Supercopa da Holanda', vagas: [2, 4, 6] },
  ARA: { ligas: ['Campeonato Saudita'], copas: ['Copa do Rei Saudita'], supercopa: 'Supercopa Saudita', vagas: [4] }
};
const CONTINENTAIS = { SULA: ['Libertadores', 'Copa Sul-Americana'], EURO: ['Champions League', 'Europa League', 'Conference League'], NORTE: ['Copa dos Campeões da Concacaf'], ASIA: ['Champions League da Ásia'] };
// Jogo único para quem ganhou um torneio continental (os dois mais fortes de cada continente).
const TIRA_TEIMA = { SULA: 'Recopa Sul-Americana', EURO: 'Supercopa da UEFA' }, INTERCONTINENTAL = 'Copa Intercontinental';
// Foto de cada taça, na pasta tacas/. Título sem foto aqui usa o desenho do jogo.
const TACAS = {
  'Olimpíadas': 'olimpiadas.png',
  'Premier League': 'premier-league.png',
  'Championship': 'championship.png',
  'Bundesliga': 'bundesliga.png',
  'Serie A Italiana': 'serie-a-italiana.png',
  'Ligue 1': 'ligue-1.png',
  'LaLiga': 'laliga.png',
  'Eredivisie': 'eredivisie.png',
  'Campeonato Português': 'campeonato-portugues.png',
  'MLS': 'mls.png',
  'Liga MX': 'liga-mx.png',
  'Brasileirão Série A': 'brasileirao-serie-a.png',
  'Serie B Italiana': 'serie-b-italiana.png',
  '2. Bundesliga': '2-bundesliga.png',
  'LaLiga 2': 'laliga-2.png',
  'Ligue 2': 'ligue-2.png',
  'Brasileirão Série B': 'brasileirao-serie-b.png',
  'Campeonato Argentino': 'campeonato-argentino.png',
  'Copa do Mundo': 'copa-do-mundo.png',
  'Campeonato Uruguaio': 'campeonato-uruguaio.png',
  'Champions League': 'champions-league.png',
  'Europa League': 'europa-league.png',
  'FA Cup': 'fa-cup.png',
  'Copa do Rei': 'copa-do-rei.png',
  'Copa da França': 'copa-da-franca.png',
  'Copa da Alemanha': 'copa-da-alemanha.png',
  'Liga das Nações': 'liga-das-nacoes.png',
  'Campeonato Colombiano': 'campeonato-colombiano.png',
  'Copa América': 'copa-america.png',
  'Copa Argentina': 'copa-argentina.png',
  'Libertadores': 'libertadores.png',
  'Eurocopa': 'eurocopa.png',
  'Mundial de Clubes': 'mundial-de-clubes.png',
  'Copa da Itália': 'copa-da-italia.png',
  'Supercopa da Itália': 'supercopa-da-italia.png',
  'Taça de Portugal': 'taca-de-portugal.png',
  'Supercopa da Espanha': 'supercopa-da-espanha.png',
  'Supercopa da UEFA': 'supercopa-da-uefa.png',
  'Copa da Liga Inglesa': 'copa-da-liga-inglesa.png',
  'Community Shield': 'community-shield.png',
  'Campeonato Chileno': 'campeonato-chileno.png',
  'Campeonato Saudita': 'campeonato-saudita.png',
  'Champions League da Ásia': 'champions-league-da-asia.png',
  'Copa dos Campeões da Concacaf': 'copa-dos-campeoes-da-concacaf.png',
  'Copa Sul-Americana': 'copa-sul-americana.png',
  'Copa do Brasil': 'copa-do-brasil.png',
  'Conference League': 'conference-league.png',
  'Copa AUF Uruguay': 'copa-auf-uruguay.png',
  'Recopa Sul-Americana': 'recopa-sul-americana.png',
  'Copa do Nordeste': 'copa-do-nordeste.png',
  'Campeonato Baiano': 'campeonato-baiano.png',
  'Campeonato Catarinense': 'campeonato-catarinense.png',
  'Campeonato Carioca': 'campeonato-carioca.png',
  'Campeonato Cearense': 'campeonato-cearense.png',
  'Gauchão': 'gauchao.png',
  'Copa Intercontinental': 'copa-intercontinental.png',
  'Supercopa do Chile': 'supercopa-do-chile.png',
  'Campeonato Mineiro': 'campeonato-mineiro.png',
  'Campeonato Paranaense': 'campeonato-paranaense.png',
  'Paulistão': 'paulistao.png',
  'Campeonato Pernambucano': 'campeonato-pernambucano.png'
};
// Prêmios individuais: o nome inteiro ou só a primeira palavra (Artilheiro da Copa do Mundo, Craque da LaLiga...)
const PREMIOS = { 'Bola de Ouro': 'bola-de-ouro.png', 'Chuteira de Ouro': 'chuteira-de-ouro.png', Artilheiro: 'artilheiro.png', Craque: 'craque.png' };
// Torneios de seleções. Copa do Mundo, Olimpíadas e Mundial Sub-20 valem para todos.
const TORNEIOS_SELECAO = {
  continental: { SULA: 'Copa América', EURO: 'Eurocopa', NORTE: 'Copa Ouro', ASIA: 'Copa da Ásia' },
  anoContinental: { SULA: a => a % 4 === 0, EURO: a => a % 4 === 0, NORTE: a => a % 2 === 1, ASIA: a => a % 4 === 3 },
  sub20: { SULA: 'Sul-Americano Sub-20', EURO: 'Europeu Sub-19' },
  finalissima: ['SULA', 'EURO']           // campeões da Copa América e da Eurocopa jogam no ano seguinte
};
const ESTADUAIS = { SP: 'Paulistão', RJ: 'Campeonato Carioca', MG: 'Campeonato Mineiro', RS: 'Gauchão', PR: 'Campeonato Paranaense', SC: 'Campeonato Catarinense', BA: 'Campeonato Baiano', PE: 'Campeonato Pernambucano', CE: 'Campeonato Cearense', GO: 'Campeonato Goiano', PA: 'Campeonato Paraense', MT: 'Campeonato Mato-Grossense', AL: 'Campeonato Alagoano', RN: 'Campeonato Potiguar', PB: 'Campeonato Paraibano', SE: 'Campeonato Sergipano', AM: 'Campeonato Amazonense' };
const NORDESTE = ['BA', 'PE', 'CE', 'AL', 'RN', 'PB', 'SE'];

// número do escudo (escudos/NUMERO.png) | nome | país | divisão | força | cor | estado (só no Brasil)
const CLUBES = `
819|Flamengo|BRA|1|84|#c60000|RJ
2029|Palmeiras|BRA|1|84|#417505|SP
2022|Cruzeiro|BRA|1|80|#0093ec|MG
3445|Fluminense|BRA|1|79|#7e0202|RJ
9967|Bahia|BRA|1|78|#c60000|BA
3458|Athletico-PR|BRA|1|76|#d80518|PR
2674|Santos|BRA|1|76|#000000|SP
6079|RB Bragantino|BRA|1|75|#000000|SP
3454|Vasco|BRA|1|76|#000000|RJ
7632|Atlético-MG|BRA|1|78|#000000|MG
2026|São Paulo|BRA|1|78|#c60000|SP
874|Corinthians|BRA|1|79|#000000|SP
3456|Coritiba|BRA|1|73|#417505|PR
6273|Grêmio|BRA|1|77|#0093ec|RS
9169|Mirassol|BRA|1|72|#fedc00|SP
3457|Vitória|BRA|1|71|#c6101c|BA
6086|Botafogo|BRA|1|78|#000000|RJ
1936|Internacional|BRA|1|77|#c60000|RS
4936|Remo|BRA|1|70|#265891|PA
9318|Chapecoense|BRA|1|69|#417505|SC
18127|Novorizontino|BRA|2|71|#ffd704|SP
6270|Juventude|BRA|2|71|#417505|RS
9973|Vila Nova|BRA|2|70|#c60000|GO
6272|Fortaleza|BRA|2|72|#555b66|CE
10357|Atlético-GO|BRA|2|69|#ff0000|GO
9971|Criciúma|BRA|2|69|#f8e71c|SC
9970|CRB|BRA|2|68|#c60000|AL
7635|Sport|BRA|2|70|#c60000|PE
18187|Operário-PR|BRA|2|67|#c60000|PR
3395|Goiás|BRA|2|67|#417505|GO
11268|São Bernardo|BRA|2|66|#ffd700|SP
10281|Botafogo-SP|BRA|2|66|#c60000|SP
20851|Athletic|BRA|2|65|#000000|MG
17313|Cuiabá|BRA|2|65|#004526|MT
7633|Náutico|BRA|2|64|#c60000|PE
9969|Ceará|BRA|2|64|#010101|CE
9966|Avaí|BRA|2|63|#0093ec|SC
17333|Londrina|BRA|2|63|#0093ec|PR
6154|América-MG|BRA|2|62|#417505|MG
3459|Ponte Preta|BRA|2|62|#000000|SP
17|Rosario Central|ARG|1|75|#ffff00
2975|Instituto|ARG|1|73|#c60000
5|Boca Juniors|ARG|1|78|#fcb000
3|Argentinos Juniors|ARG|1|72|#c60000
9|Gimnasia La Plata|ARG|1|72|#288a00
21|Vélez Sarsfield|ARG|1|71|#0070b0
8950|Defensa y Justicia|ARG|1|71|#ffff00
12|Lanús|ARG|1|71|#9f0000
16|River Plate|ARG|1|79|#c60000
10060|Barracas Central|ARG|1|70|#000000
14|Newell's|ARG|1|70|#c60000
4|Belgrano|ARG|1|70|#0060f0
11|Independiente|ARG|1|73|#c60000
9744|Ind. Rivadavia|ARG|1|69|#000061
11972|Gimnasia Mendoza|ARG|1|69|#c60000
10|Huracán|ARG|1|68|#c60000
20|Unión|ARG|1|68|#c60000
10158|Sarmiento|ARG|1|68|#288a00
7764|Platense|ARG|1|67|#000000
7767|Tigre|ARG|1|67|#c60000
9785|Atlético Tucumán|ARG|1|67|#0093ec
18|San Lorenzo|ARG|1|66|#0060f0
8|Estudiantes|ARG|1|75|#c60000
235|Banfield|ARG|1|66|#288a00
15|Racing|ARG|1|76|#409fff
19|Talleres|ARG|1|65|#000000
17702|Deportivo Riestra|ARG|1|65|#212121
9739|Aldosivi|ARG|1|65|#288a00
11989|Central Córdoba|ARG|1|64|#c60000
19685|Estudiantes RC|ARG|1|64|#008bd0
5492|Liverpool Montevidéu|URU|1|67|#c60000
19002|City Torque|URU|1|66|#6bc7f5
2683|Peñarol|URU|1|72|#000000
2684|Nacional|URU|1|72|#345bbc
9903|Racing Montevidéu|URU|1|65|#107436
5490|Cerro|URU|1|64|#6bc7f5
10000|Deportivo Maldonado|URU|1|63|#000000
5501|Wanderers|URU|1|63|#1a1a1a
6866|Progreso|URU|1|62|#212121
8416|Juventud|URU|1|62|#023396
9999|Boston River|URU|1|61|#212121
1007|Defensor Sporting|URU|1|60|#3e188b
21403|Albion FC|URU|1|60|#c60000
4817|Danubio|URU|1|59|#0a0a0a
131688|Central Español|URU|1|59|#c60000
9902|Cerro Largo|URU|1|58|#c60000
5488|Santa Fe|COL|1|70|#e33439
6137|Bucaramanga|COL|1|70|#212121
5484|Millonarios|COL|1|69|#0202db
2690|Ind. Medellín|COL|1|69|#d70000
5264|Atlético Nacional|COL|1|73|#06933c
9761|Alianza FC|COL|1|68|#ffff00
4815|Junior Barranquilla|COL|1|67|#c60000
5480|Boyacá Chicó FC|COL|1|67|#0202db
6101|Cúcuta Deportivo|COL|1|66|#320101
5489|Deportes Tolima|COL|1|66|#5b0528
5485|Deportivo Pasto|COL|1|65|#fc0100
5486|Deportivo Pereira|COL|1|65|#ffff00
4928|Fortaleza (COL)|COL|1|64|#dc0000
7445|Inter de Bogotá|COL|1|64|#c5a065
10309|Jaguares de Córdoba|COL|1|63|#329bd4
7915|Llaneros FC|COL|1|63|#000000
9762|Águilas Doradas|COL|1|62|#ffff00
8109|América de Cali|COL|1|62|#ff0000
2919|Once Caldas|COL|1|61|#000000
2672|Deportivo Cali|COL|1|61|#046d04
2688|Colo Colo|CHI|1|71|#050505
4139|Univ. de Chile|CHI|1|71|#0232cc
885|Univ. Católica|CHI|1|67|#0a4f8d
4129|Everton (CHI)|CHI|1|66|#212121
8186|Coquimbo Unido|CHI|1|66|#fbe805
19195|Limache|CHI|1|65|#c60000
4137|La Serena|CHI|1|64|#c22222
7427|Ñublense|CHI|1|64|#c22222
8110|Dep. Concepción|CHI|1|63|#800080
4422|Palestino|CHI|1|63|#2a1b07
4134|Huachipato|CHI|1|62|#023396
6072|O'Higgins|CHI|1|61|#517ab7
4138|Audax Italiano|CHI|1|61|#046904
4133|Cobresal|CHI|1|60|#fd0000
10144|Unión La Calera|CHI|1|60|#fd0000
5362|Univ. de Concepción|CHI|1|59|#0c4da2
219|Chivas|MEX|1|76|#ef0107
218|Cruz Azul|MEX|1|78|#0000ff
227|América|MEX|1|78|#001c58
223|Toluca|MEX|1|78|#ef0107
220|Monterrey|MEX|1|78|#001c58
216|Atlas|MEX|1|73|#ef0107
234|Pachuca|MEX|1|73|#001c58
228|León|MEX|1|72|#008000
10125|Tijuana|MEX|1|72|#ef0107
225|Santos Laguna|MEX|1|71|#15926d
233|Pumas UNAM|MEX|1|71|#ffffff
222|Querétaro|MEX|1|70|#212121
231|Puebla|MEX|1|70|#0032a8
15720|San Luis|MEX|1|69|#ef0107
232|Tigres UANL|MEX|1|78|#ffd011
226|Atlante|MEX|1|68|#022789
229|Necaxa|MEX|1|68|#ef0107
17851|FC Juárez|MEX|1|67|#89f442
18986|Nashville SC|EUA|1|74|#ece83a
9727|Vancouver|EUA|1|74|#12284c
20232|Inter Miami|EUA|1|78|#231f20
185|FC Dallas|EUA|1|73|#c6093b
189|New England|EUA|1|73|#022166
182|Chicago Fire|EUA|1|72|#7ccdef
21300|Charlotte FC|EUA|1|72|#0085ca
21812|St. Louis City|EUA|1|72|#ec1458
191|San Jose|EUA|1|72|#003da6
10739|Philadelphia|EUA|1|71|#051f31
6077|Houston Dynamo|EUA|1|71|#ff6b00
18966|LAFC|EUA|1|75|#c7a36f
183|Columbus Crew|EUA|1|70|#fedd00
9723|Portland Timbers|EUA|1|70|#2c5234
9726|Seattle Sounders|EUA|1|70|#2dc84d
4771|Real Salt Lake|EUA|1|69|#a32035
18267|FC Cincinnati|EUA|1|69|#003087
17362|Minnesota United|EUA|1|69|#9bcde4
12011|Orlando City|EUA|1|68|#60269e
17606|New York City|EUA|1|68|#9fd2ff
187|LA Galaxy|EUA|1|68|#00235d
184|Colorado Rapids|EUA|1|67|#8a2432
190|New York Red Bulls|EUA|1|67|#ba0c2f
22529|San Diego FC|EUA|1|67|#697a7c
7318|Toronto FC|EUA|1|67|#aa182c
18418|Atlanta United|EUA|1|66|#9d2235
20906|Austin FC|EUA|1|66|#00b140
193|D.C. United|EUA|1|66|#d61018
9720|CF Montréal|EUA|1|65|#003da6
186|Kansas City|EUA|1|65|#a7c6ed
359|Arsenal|ING|1|92|#e20520
331|Brighton|ING|1|84|#0606fa
382|Manchester City|ING|1|92|#99c5ea
364|Liverpool|ING|1|91|#d11317
357|Leeds|ING|1|82|#ffcd00
337|Brentford|ING|1|82|#f42727
362|Aston Villa|ING|1|85|#660e36
361|Newcastle|ING|1|85|#0b1b3d
306|Hull City|ING|1|80|#f28800
363|Chelsea|ING|1|88|#144992
349|Bournemouth|ING|1|79|#f42727
367|Tottenham|ING|1|84|#0b1426
393|Nottingham Forest|ING|1|82|#c8102e
368|Everton|ING|1|78|#0606fa
388|Coventry City|ING|1|77|#87cced
366|Sunderland|ING|1|77|#eb172b
370|Fulham|ING|1|76|#cc0000
384|Crystal Palace|ING|1|76|#0202fb
373|Ipswich Town|ING|1|75|#0000fa
360|Manchester United|ING|1|87|#da020e
369|Middlesbrough|ING|2|75|#f42727
383|West Bromwich|ING|2|75|#091453
380|Wolverhampton|ING|2|74|#fdb913
336|Stoke City|ING|2|74|#f42727
392|Birmingham|ING|2|73|#0000fa
376|Southampton|ING|2|73|#ed1a3b
371|West Ham|ING|2|73|#7c2c3b
318|Swansea City|ING|2|72|#1d428a
381|Norwich City|ING|2|72|#ffff00
398|Sheffield United|ING|2|71|#f42727
334|QPR|ING|2|71|#0000d4
352|Wrexham|ING|2|71|#c8142f
358|Bolton|ING|2|70|#1a1a1a
385|Portsmouth|ING|2|70|#0000fa
365|Blackburn|ING|2|70|#0000fa
347|Cardiff City|ING|2|69|#0000fa
372|Charlton|ING|2|69|#c8142f
391|Millwall|ING|2|68|#091453
314|Lincoln City|ING|2|68|#c8142f
395|Watford|ING|2|68|#ffff00
374|Derby County|ING|2|67|#abebc5
333|Bristol City|ING|2|67|#f42727
379|Burnley|ING|2|66|#6c1d45
394|Preston|ING|2|66|#87cced
83|Barcelona|ESP|1|93|#990000
86|Real Madrid|ESP|1|93|#1b4d3e
1068|Atlético de Madrid|ESP|1|88|#ca3624
244|Real Betis|ESP|1|83|#288a00
243|Sevilla|ESP|1|79|#d81022
93|Athletic Bilbao|ESP|1|83|#c8142f
102|Villarreal|ESP|1|84|#ffff00
96|Alavés|ESP|1|78|#0000ff
89|Real Sociedad|ESP|1|82|#3366cc
88|Espanyol|ESP|1|77|#3366cc
101|Rayo Vallecano|ESP|1|76|#cd0000
87|Racing Santander|ESP|1|76|#3b6c1a
90|La Coruña|ESP|1|75|#3366cc
97|Osasuna|ESP|1|75|#cd0000
94|Valencia|ESP|1|74|#ff6f00
2922|Getafe|ESP|1|74|#0000ff
85|Celta Vigo|ESP|1|73|#6cace4
1538|Levante|ESP|1|73|#c8142f
3751|Elche|ESP|1|72|#288a00
99|Málaga|ESP|1|72|#b9e8f0
4438|Castellón|ESP|2|71|#000000
6832|Almería|ESP|2|71|#c8142f
3752|Eibar|ESP|2|70|#c00000
84|Mallorca|ESP|2|70|#c8142f
12597|Burgos|ESP|2|69|#c60000
9812|Girona|ESP|2|69|#c60000
3747|Granada|ESP|2|69|#c8142f
8447|Córdoba|ESP|2|68|#288a00
95|Real Valladolid|ESP|2|68|#7a2d9d
3788|Sporting Gijón|ESP|2|68|#c8142f
98|Las Palmas|ESP|2|67|#ffff00
92|Real Oviedo|ESP|2|67|#e23627
11487|Sabadell|ESP|2|66|#c60000
245|Tenerife|ESP|2|66|#008bc4
7320|Eldense|ESP|2|66|#c60000
20179|FC Andorra|ESP|2|65|#c60000
2737|Albacete|ESP|2|65|#bc0814
17534|Leganés|ESP|2|65|#6cace4
20983|Real Sociedad B|ESP|2|64|#c60000
3842|Cádiz|ESP|2|64|#ffff00
131858|Celta B|ESP|2|63|#6cace4
5404|Ceuta|ESP|2|63|#000000
112|Lazio|ITA|1|82|#74bde7
110|Inter de Milão|ITA|1|90|#00239c
103|Milan|ITA|1|87|#e4002b
104|Roma|ITA|1|85|#990a2c
2572|Como|ITA|1|78|#4169e1
111|Juventus|ITA|1|87|#e8a2b0
4057|Frosinone|ITA|1|77|#facf08
107|Bologna|ITA|1|77|#04043d
105|Atalanta|ITA|1|84|#1157bf
114|Napoli|ITA|1|88|#0677d2
239|Torino|ITA|1|75|#9f0000
4007|Monza|ITA|1|75|#c8142f
2925|Cagliari|ITA|1|74|#282846
3263|Genoa|ITA|1|74|#08305d
3997|Sassuolo|ITA|1|73|#0fa653
109|Fiorentina|ITA|1|73|#4c1d84
113|Lecce|ITA|1|72|#fced0b
118|Udinese|ITA|1|72|#19161d
17530|Venezia|ITA|1|71|#000000
115|Parma|ITA|1|71|#19161d
2923|Palermo|ITA|2|69|#f9bed4
2573|Modena|ITA|2|69|#000000
3991|Mantova|ITA|2|68|#ff0000
4055|Avellino|ITA|2|68|#1a1a1a
3346|Ascoli|ITA|2|68|#aa0001
11139|Südtirol|ITA|2|67|#c60000
3988|Carrarese|ITA|2|67|#000000
4059|Benevento|ITA|2|66|#c60000
3956|Pisa|ITA|2|66|#1a1a1a
119|Hellas Verona|ITA|2|66|#00239c
4050|Cremonese|ITA|2|65|#ff0000
3337|Cesena|ITA|2|65|#1a1a1a
2734|Sampdoria|ITA|2|65|#2234a4
3345|Arezzo|ITA|2|64|#000000
3257|Catanzaro|ITA|2|64|#000000
3952|Padova|ITA|2|63|#aa0001
3975|Juve Stabia|ITA|2|63|#000000
11137|Virtus Entella|ITA|2|63|#c60000
2574|Empoli|ITA|2|62|#005bdd
120|Vicenza|ITA|2|62|#1a1a1a
131|Bayer Leverkusen|ALE|1|86|#da0308
132|Bayern de Munique|ALE|1|93|#dc052d
126|Freiburg|ALE|1|80|#da0308
124|Borussia Dortmund|ALE|1|87|#ffee00
11420|RB Leipzig|ALE|1|85|#740c14
3841|Augsburg|ALE|1|78|#03915c
10388|Elversberg|ALE|1|77|#000000
7911|Hoffenheim|ALE|1|77|#003399
137|Werder Bremen|ALE|1|76|#03915c
125|Eintracht Frankfurt|ALE|1|76|#272726
122|Colônia|ALE|1|75|#da0308
2950|Mainz 05|ALE|1|75|#da0308
134|Stuttgart|ALE|1|74|#da0308
127|Hamburgo|ALE|1|73|#1a26af
3307|Paderborn|ALE|1|73|#0000dd
133|Schalke 04|ALE|1|72|#0000dd
268|M'gladbach|ALE|1|72|#03915c
598|Union Berlin|ALE|1|71|#da0308
129|Hertha Berlim|ALE|2|71|#0000dd
10382|Magdeburg|ALE|2|71|#0068b2
138|Wolfsburg|ALE|2|70|#81f733
269|Nuremberg|ALE|2|70|#9f0000
130|Kaiserslautern|ALE|2|69|#8c273d
121|Bochum|ALE|2|69|#aac4f2
7017|Dynamo Dresden|ALE|2|68|#f2a71d
6418|Heidenheim|ALE|2|68|#da0308
2506|Arminia Bielefeld|ALE|2|67|#00599f
2428|Hannover 96|ALE|2|67|#179d33
270|St. Pauli|ALE|2|66|#442e23
3067|Braunschweig|ALE|2|66|#ffde16
7884|Holstein Kiel|ALE|2|65|#0754ba
3812|Darmstadt|ALE|2|65|#003399
123|Energie Cottbus|ALE|2|64|#cc0000
7013|Osnabrück|ALE|2|64|#000000
3070|Greuther Fürth|ALE|2|63|#288a00
4471|Karlsruher SC|ALE|2|63|#2563b8
160|PSG|FRA|1|94|#011f68
176|Olympique de Marselha|FRA|1|84|#011f68
6851|Paris FC|FRA|1|78|#000000
167|Lyon|FRA|1|82|#1a1a1a
174|Monaco|FRA|1|83|#e91514
169|Rennes|FRA|1|76|#ef2f24
166|Lille|FRA|1|82|#c2051b
273|Lorient|FRA|1|75|#f46100
6997|Brest|FRA|1|74|#ef2f24
175|Lens|FRA|1|74|#e91514
2502|Nice|FRA|1|73|#ef2f24
179|Toulouse|FRA|1|73|#560080
2697|Le Mans|FRA|1|72|#d62b11
180|Strasbourg|FRA|1|71|#0000bf
170|Troyes|FRA|1|71|#0000bf
172|Auxerre|FRA|1|70|#1a1a1a
7868|Angers|FRA|1|70|#1a1a1a
3236|Le Havre|FRA|1|69|#011f68
178|Saint-Étienne|FRA|2|68|#51cc5f
3267|Nancy|FRA|2|68|#ef2f24
3243|Reims|FRA|2|67|#ef2f24
274|Montpellier|FRA|2|67|#011f68
7732|Dunkerque|FRA|2|66|#005a9c
177|Metz|FRA|2|66|#8c3140
11884|Red Star|FRA|2|66|#c60000
3170|Dijon|FRA|2|65|#ef2f24
10678|Pau|FRA|2|65|#0070b1
18066|Annecy|FRA|2|64|#c60000
7869|Boulogne|FRA|2|64|#fb2e29
165|Nantes|FRA|2|63|#ffff00
171|Guingamp|FRA|2|63|#ef2f24
7719|Rodez|FRA|2|63|#a5042b
272|Sochaux|FRA|2|62|#ffff00
3266|Laval|FRA|2|62|#1a1a1a
3171|Clermont|FRA|2|61|#8c3140
6994|Grenoble|FRA|2|61|#005da3
437|Porto|POR|1|85|#0000dd
1929|Benfica|POR|1|85|#ca281d
2250|Sporting|POR|1|86|#008127
12215|Santa Clara|POR|1|71|#c60000
3699|Gil Vicente|POR|1|71|#de1f26
15784|Arouca|POR|1|70|#ffea01
2994|Braga|POR|1|80|#de1f26
21607|Acadêmico de Viseu|POR|1|69|#c60000
21613|Alverca|POR|1|68|#0047ab
12698|Famalicão|POR|1|68|#183760
3472|Nacional da Madeira|POR|1|67|#000099
5309|Vitória de Guimarães|POR|1|67|#ffffff
3696|Moreirense|POR|1|66|#288a00
21610|Estrela da Amadora|POR|1|65|#3b8132
3822|Rio Ave|POR|1|65|#3b8649
21581|Casa Pia|POR|1|64|#c60000
552|Marítimo|POR|1|64|#008222
12216|Estoril|POR|1|63|#ffea01
148|PSV|HOL|1|84|#ef2f24
139|Ajax|HOL|1|81|#df1b27
152|Twente|HOL|1|73|#f31522
146|Heerenveen|HOL|1|72|#003eff
140|AZ Alkmaar|HOL|1|72|#ef2f24
142|Feyenoord|HOL|1|82|#ef2f24
143|Fortuna Sittard|HOL|1|70|#fcee33
147|NEC|HOL|1|70|#ef2f24
145|Groningen|HOL|1|69|#30565c
3706|Go Ahead Eagles|HOL|1|69|#f80017
2566|Excelsior|HOL|1|68|#b41226
3736|Cambuur|HOL|1|68|#fcee33
153|Utrecht|HOL|1|67|#f31522
2565|PEC Zwolle|HOL|1|66|#0000d4
151|Sparta Rotterdam|HOL|1|66|#f31522
3735|Telstar|HOL|1|65|#c60000
2726|ADO Den Haag|HOL|1|65|#307b64
156|Willem II|HOL|1|64|#1a316b
929|Al Hilal|ARA|1|84|#1c31ce
817|Al Nassr|ARA|1|83|#f7f316
22022|Al Qadsiah|ARA|1|77|#ffd700
8346|Al Ahli|ARA|1|82|#078543
2276|Al Ittihad|ARA|1|81|#ffff00
793|Al Shabab|ARA|1|69|#ffac1c
130899|Neom|ARA|1|69|#259eee
22028|Al Kholood|ARA|1|68|#008000
8363|Al Ettifaq|ARA|1|68|#00b32c
131746|Al Diriyah|ARA|1|67|#000000
21827|Al Fayha|ARA|1|67|#fa8228
21829|Al Khaleej|ARA|1|66|#196f3d
21446|Al Faisaly|ARA|1|66|#70111c
21964|Al Hazem|ARA|1|65|#ffd700
18459|Al Taawoun|ARA|1|65|#eef209
21965|Al Riyadh|ARA|1|64|#c60000
13033|Al Fateh|ARA|1|64|#26ba09
21833|Abha|ARA|1|63|#aed6f1
15424|Paysandu|BRA|3|63|#0093ec|PA
3448|Guarani|BRA|3|63|#417505|SP
4806|Volta Redonda|BRA|3|62|#010101|RJ
4929|Santa Cruz|BRA|3|62|#c60000|PE
21888|Amazonas|BRA|3|62|#c60000|AM
17317|Botafogo-PB|BRA|3|61|#c60000|PB
17131|Caxias|BRA|3|61|#1c60aa|RS
3461|Figueirense|BRA|3|61|#000000|SC
7531|CSA|BRA|3|60|#265891|AL
9965|ABC|BRA|3|60|#000000|RN
4875|Confiança|BRA|3|59|#265891|SE
4773|Portuguesa|BRA|3|59|#417505|SP
4935|Ypiranga|BRA|3|59|#ffd65a|RS
7634|América-RN|BRA|3|58|#000000|RN
13143|Joinville|BRA|3|58|#c60000|SC
17339|Tombense|BRA|3|58|#c60000|MG
18424|Anápolis|BRA|3|57|#c60000|GO
6214|Itabaiana|BRA|3|57|#000000|SE
6196|ASA|BRA|3|57|#000000|AL
18959|Manaus|BRA|3|56|#006838|AM
`.trim().split('\n').map(l => { const [id, nome, pais, div, forca, cor, uf] = l.split('|'); return { id: +id, nome, pais, div: +div, forca: +forca, cor, uf, filial: / B$/.test(nome) && pais === 'ESP' }; });

// g e a = gols e assistências por jogo. x e y = lugar no campinho, em %.
const POSICOES = {
  PE: { g: .28, a: .16, x: 17, y: 14 }, CA: { g: .4, a: .15, x: 50, y: 10 }, PD: { g: .28, a: .16, x: 83, y: 14 }, MEI: { g: .22, a: .22, x: 50, y: 26 },
  ME: { g: .16, a: .18, x: 19, y: 38 }, MC: { g: .1, a: .15, x: 50, y: 42 }, MD: { g: .16, a: .18, x: 81, y: 38 }, VOL: { g: .05, a: .07, x: 50, y: 60 },
  LE: { g: .04, a: .12, x: 17, y: 66 }, LD: { g: .04, a: .12, x: 83, y: 66 }, ZAG: { g: .06, a: .02, x: 50, y: 76 }, GOL: { g: 0, a: .005, x: 50, y: 92 }
};

// EVENTOS. Cada um tem duas opções. Em "ef" ficam os resultados: p = chance em %, tipo = cor (bom, ruim, neutro).
// O que um resultado pode mudar: ovr (para sempre), tmp (OVR só no próximo período), min (parte dos jogos perdida, 0 a 1), titular (joga tudo).
// Uma opção { sair: 1 } vira uma proposta de outro clube. "quando" limita a idade ou a situação em que o evento aparece.
// Nos sorteios, o lado bom sempre tem a maior chance (o teste confere).
const EVENTOS = [
  { id: 'fisco', quando: S => S.fora, tit: 'Problemas com o fisco', txt: 'Uma investigação sobre seus impostos ameaça sua permanência no país.', ops: [{ ficar: 1, ef: [{ p: 65, tipo: 'bom', txt: 'Tudo esclarecido' }, { p: 35, tipo: 'ruim', txt: '-3 OVR temporário, cabeça longe', tmp: -3 }] }, { sair: 1 }] },
  { id: 'vaga', tit: 'Disputa pela vaga', txt: 'O clube contratou outro jogador para a sua posição.', ops: [{ t: 'Competir', ef: [{ p: 70, tipo: 'bom', txt: 'Titular e +1 OVR', ovr: 1, titular: 1 }, { p: 30, tipo: 'ruim', txt: 'Pouca rotação', min: .5 }] }, { sair: 1 }] },
  { id: 'suborno', tit: 'Proposta suspeita', txt: 'Um desconhecido oferece dinheiro e favores para você entregar o próximo jogo.', ops: [{ t: 'Aceitar', ef: [{ p: 60, tipo: 'bom', txt: '+2 OVR', ovr: 2 }, { p: 40, tipo: 'ruim', txt: 'Você é suspenso', min: .75 }] }, { t: 'Recusar', ef: [{ p: 100, tipo: 'neutro', txt: 'Nada acontece' }] }] },
  { id: 'posicao', quando: S => S.pos !== 'GOL', tit: 'Fora de posição', txt: 'O treinador precisa de você cobrindo outro setor do campo.', ops: [{ t: 'Aceitar', ef: [{ p: 70, tipo: 'bom', txt: 'Titular e +2 OVR', ovr: 2, titular: 1 }, { p: 30, tipo: 'ruim', txt: 'Titular, com -2 OVR temporário', tmp: -2, titular: 1 }] }, { t: 'Recusar', ef: [{ p: 60, tipo: 'bom', txt: 'O técnico entende' }, { p: 40, tipo: 'ruim', txt: 'Menos minutos', min: .35 }] }] },
  { id: 'polemica', tit: 'Entrevista polêmica', txt: 'Depois de uma derrota dura, você criticou o treinador na frente das câmeras.', ops: [{ t: 'Pedir desculpas', ef: [{ p: 70, tipo: 'bom', txt: 'O grupo te apoia: titular', titular: 1 }, { p: 30, tipo: 'ruim', txt: 'Seus minutos diminuem', min: .3 }] }, { sair: 1 }] },
  { id: 'treino', tit: 'Treino dobrado', txt: 'Um período especial de treinos pode elevar seu jogo, mas o corpo pode cobrar.', ops: [{ t: 'Fazer', ef: [{ p: 75, tipo: 'bom', txt: '+4 OVR', ovr: 4 }, { p: 25, tipo: 'ruim', txt: '-3 OVR', ovr: -3 }] }, { t: 'Treino normal', ef: [{ p: 100, tipo: 'neutro', txt: 'Sem mudanças' }] }] },
  { id: 'lesao', tit: 'Lesão no joelho', txt: 'Os médicos dão duas opções: operar agora ou tratar sem cirurgia.', ops: [{ t: 'Operar', ef: [{ p: 75, tipo: 'bom', txt: 'Volta logo, perde poucos jogos', min: .2 }, { p: 25, tipo: 'ruim', txt: 'Perde metade dos jogos', min: .5 }] }, { t: 'Tratar e jogar', ef: [{ p: 65, tipo: 'bom', txt: 'Recuperação total' }, { p: 35, tipo: 'ruim', txt: '-4 OVR', ovr: -4 }] }] },
  { id: 'tecnico', tit: 'Técnico novo', txt: 'O treinador que confiava em você caiu. O novo quer ver serviço.', ops: [{ t: 'Mostrar no treino', ef: [{ p: 70, tipo: 'bom', txt: 'Peça-chave e +1 OVR', ovr: 1, titular: 1 }, { p: 30, tipo: 'ruim', txt: 'Vai para o banco', min: .4 }] }, { sair: 1 }] },
  { id: 'festa', quando: S => S.idade <= 28, tit: 'Noite longa', txt: 'Os amigos chamaram para uma festa dois dias antes de um jogo grande.', ops: [{ t: 'Ir', ef: [{ p: 60, tipo: 'bom', txt: 'Ninguém viu, +1 OVR de alegria', ovr: 1 }, { p: 40, tipo: 'ruim', txt: 'Vazou: menos minutos', min: .35 }] }, { t: 'Ficar em casa', ef: [{ p: 100, tipo: 'neutro', txt: 'Nada acontece' }] }] },
  { id: 'mentor', quando: S => S.idade <= 22, tit: 'Conselho de veterano', txt: 'Um ídolo do clube se ofereceu para treinar com você depois do expediente.', ops: [{ t: 'Treinar com ele', ef: [{ p: 80, tipo: 'bom', txt: '+3 OVR', ovr: 3 }, { p: 20, tipo: 'ruim', txt: 'Cansaço: -2 OVR temporário', tmp: -2 }] }, { t: 'Seguir sozinho', ef: [{ p: 100, tipo: 'neutro', txt: 'Sem mudanças' }] }] },
  { id: 'capitao', quando: S => S.idade >= 23, tit: 'Faixa de capitão', txt: 'O elenco quer você como capitão. A responsabilidade vem junto.', ops: [{ t: 'Assumir', ef: [{ p: 75, tipo: 'bom', txt: '+2 OVR e vaga garantida', ovr: 2, titular: 1 }, { p: 25, tipo: 'ruim', txt: '-2 OVR temporário pela pressão', tmp: -2 }] }, { t: 'Passar a vez', ef: [{ p: 100, tipo: 'neutro', txt: 'Nada acontece' }] }] },
  { id: 'dieta', quando: S => S.idade >= 29, tit: 'Vida de atleta', txt: 'Uma nutricionista promete esticar sua carreira se você mudar tudo no prato.', ops: [{ t: 'Mudar a dieta', ef: [{ p: 75, tipo: 'bom', txt: '+3 OVR', ovr: 3 }, { p: 25, tipo: 'ruim', txt: '-2 OVR temporário', tmp: -2 }] }, { t: 'Continuar igual', ef: [{ p: 100, tipo: 'neutro', txt: 'Sem mudanças' }] }] },
  // Escolhas de evolução (evolui: 1): só em clube menor, até os 29 anos.
  { id: 'preparador', evolui: 1, quando: S => S.menor, tit: 'Trabalho por conta própria', txt: 'O clube treina pouco. Se quiser evoluir, vai ter que correr atrás.', ops: [{ t: 'Contratar um preparador', ef: [{ p: 75, tipo: 'bom', txt: '+2 OVR', ovr: 2 }, { p: 25, tipo: 'ruim', txt: 'Exagerou: -2 OVR temporário', tmp: -2 }] }, { t: 'Treinar mais com o grupo', ef: [{ p: 80, tipo: 'bom', txt: 'Entrosado: titular e +1 OVR', ovr: 1, titular: 1 }, { p: 20, tipo: 'neutro', txt: 'Nada muda' }] }] },
  { id: 'olheiro', evolui: 1, quando: S => S.menor, tit: 'Olheiro na arquibancada', txt: 'Um clube grande mandou gente para ver você jogar hoje.', ops: [{ t: 'Chamar o jogo', ef: [{ p: 65, tipo: 'bom', txt: 'Partidaço: +3 OVR', ovr: 3 }, { p: 35, tipo: 'ruim', txt: 'Forçou demais: -2 OVR temporário', tmp: -2 }] }, { t: 'Jogar para o time', ef: [{ p: 85, tipo: 'bom', txt: '+1 OVR', ovr: 1 }, { p: 15, tipo: 'neutro', txt: 'Passou despercebido' }] }] },
  { id: 'lama', evolui: 1, quando: S => S.menor, tit: 'O campo virou lama', txt: 'O gramado do CT não aguenta mais a chuva. Um centro particular abriu as portas para você.', ops: [{ t: 'Pagar do próprio bolso', ef: [{ p: 80, tipo: 'bom', txt: '+2 OVR', ovr: 2 }, { p: 20, tipo: 'ruim', txt: 'O técnico não gostou: menos minutos', min: .2 }] }, { t: 'Treinar na lama', ef: [{ p: 70, tipo: 'bom', txt: 'Ficou casca grossa: +1 OVR', ovr: 1 }, { p: 30, tipo: 'ruim', txt: 'Torceu o pé: perde alguns jogos', min: .2 }] }] },
  { id: 'analista', evolui: 1, quando: S => S.menor, tit: 'Raio-X do seu jogo', txt: 'O analista do clube separou todos os seus lances da temporada.', ops: [{ t: 'Corrigir os defeitos', ef: [{ p: 80, tipo: 'bom', txt: '+2 OVR', ovr: 2 }, { p: 20, tipo: 'ruim', txt: 'Pensou demais: -1 OVR temporário', tmp: -1 }] }, { t: 'Afiar o ponto forte', ef: [{ p: 65, tipo: 'bom', txt: '+3 OVR', ovr: 3 }, { p: 35, tipo: 'neutro', txt: 'Nada muda' }] }] },
  { id: 'referencia', evolui: 1, quando: S => S.menor && S.idade >= 19, tit: 'O time joga por você', txt: 'O treinador quer montar o esquema inteiro em volta do seu futebol.', ops: [{ t: 'Assumir a responsabilidade', ef: [{ p: 75, tipo: 'bom', txt: 'Titular e +2 OVR', ovr: 2, titular: 1 }, { p: 25, tipo: 'ruim', txt: 'Titular, com -2 OVR temporário', tmp: -2, titular: 1 }] }, { t: 'Dividir o protagonismo', ef: [{ p: 85, tipo: 'bom', txt: 'Titular e +1 OVR', ovr: 1, titular: 1 }, { p: 15, tipo: 'neutro', txt: 'Nada muda' }] }] },
  { id: 'ferias', evolui: 1, quando: S => S.menor, tit: 'Férias ou treino?', txt: 'Um ex-jogador abriu uma clínica de alto nível, bem no meio das suas férias.', ops: [{ t: 'Ir para a clínica', ef: [{ p: 75, tipo: 'bom', txt: '+3 OVR', ovr: 3 }, { p: 25, tipo: 'ruim', txt: 'Voltou esgotado: perde alguns jogos', min: .25 }] }, { t: 'Descansar com a família', ef: [{ p: 80, tipo: 'bom', txt: 'Cabeça leve: +1 OVR', ovr: 1 }, { p: 20, tipo: 'neutro', txt: 'Nada muda' }] }] }
];

const CONQUISTAS = {
  fim: ['Fim de jogo', 'Terminar uma carreira'], liga: ['Campeão nacional', 'Ganhar um campeonato de primeira divisão'], liberta: ['Dono da América', 'Ganhar a Libertadores'], champions: ['Dono da Europa', 'Ganhar a Champions League'], mundo: ['Campeão do mundo', 'Ganhar a Copa do Mundo'], bola: ['O melhor de todos', 'Ganhar a Bola de Ouro'],
  selecao: ['Convocado', 'Jogar pela sua seleção'], ovr90: ['Fora de série', 'Chegar a 90 de OVR'], g300: ['Goleador', 'Marcar 300 gols'], j700: ['Incansável', 'Fazer 700 jogos'], t10: ['Sala de troféus', 'Ganhar 10 títulos'], fiel: ['Fidelidade', 'Jogar 6 temporadas seguidas no mesmo clube'], idolo: ['Ídolo eterno', 'Jogar a carreira inteira em um clube'], mala: ['Mala pronta', 'Jogar em 8 clubes'], mundo4: ['Volta ao mundo', 'Jogar em 5 países'], acesso: ['De volta à elite', 'Conquistar um acesso'], queda: ['Dias difíceis', 'Ser rebaixado'],
  chuteira: ['Pé calibrado', 'Ganhar a Chuteira de Ouro'], planeta: ['Dono do planeta', 'Ganhar o Mundial de Clubes'], artcopa: ['Goleador do mundo', 'Ser artilheiro da Copa do Mundo'], ouro: ['Medalha no peito', 'Ganhar o ouro olímpico'], amarelinha: ['Orgulho nacional', 'Ganhar 3 títulos pela seleção']
};

if (typeof module !== 'undefined') module.exports = { JOGO, PAISES, TORNEIOS, CONTINENTAIS, TIRA_TEIMA, INTERCONTINENTAL, TACAS, PREMIOS, TORNEIOS_SELECAO, ESTADUAIS, NORDESTE, CLUBES, POSICOES, EVENTOS, CONQUISTAS };
