// TUDO QUE VOCÊ VAI QUERER MUDAR ESTÁ AQUI: nome do jogo, textos, clubes, países, eventos e conquistas.

const JOGO = {
  nome: 'meu jogo',                       // aparece no topo e no cartão de resumo
  titulo: 'Construa sua carreira no futebol',
  texto: 'Escolha de onde você vem, tome as decisões que importam e veja até onde o destino leva a sua carreira.',
  anoInicial: 2027,
  ritmos: {                               // anos = quantas temporadas passam entre uma decisão e outra
    intensa: { nome: 'Intensa', anos: 1, txt: 'Decisões em toda temporada, uma carreira detalhada.' },
    normal: { nome: 'Normal', anos: 2, txt: 'Decisões a cada 2 temporadas, o meio-termo.' },
    expressa: { nome: 'Expressa', anos: 3, txt: 'Decisões a cada 3 temporadas, para jogar rapidinho.' }
  }
};

// sigla | nome | força da seleção | camisa 1 | camisa 2 | bandeira
// bandeira: v = listras em pé, h = listras deitadas, e as cores. O último item é um desenho extra opcional.
const PAISES = `
ALE|Alemanha|86|#ffffff|#141414|h #000 #d00 #fc0
ARG|Argentina|89|#7cc6ea|#ffffff|h #74acdf #fff #74acdf|sol
BEL|Bélgica|82|#d3182b|#141414|v #000 #fae042 #ed2939
BOL|Bolívia|68|#0b8a48|#ffffff|h #d52b1e #f9e300 #007934
BRA|Brasil|88|#ffe015|#1f9d49|h #009c3b|brasil
CAN|Canadá|76|#d3182b|#ffffff|v #f00 #fff #fff #f00|ponto #f00
CHI|Chile|74|#d3182b|#1b45a6|h #fff #d52b1e|canto #0039a6
COL|Colômbia|82|#ffe015|#14387f|h #fcd116 #fcd116 #003893 #ce1126
CRO|Croácia|82|#ffffff|#d3182b|h #f00 #fff #171796|ponto #f00
EQU|Equador|79|#ffe015|#14387f|h #fd0 #fd0 #034ea2 #ed1c24|ponto #8a5a2b
ESP|Espanha|90|#d3182b|#f6cf1c|h #aa151b #f1bf00 #f1bf00 #aa151b
EUA|Estados Unidos|77|#ffffff|#14387f|h #b22234 #fff #b22234 #fff #b22234 #fff #b22234|canto #3c3b6e
FRA|França|90|#1b3fa0|#ffffff|v #002395 #fff #ed2939
ING|Inglaterra|88|#ffffff|#14284f|h #fff|cruz #ce1124
ITA|Itália|84|#1b5fc4|#ffffff|v #009246 #fff #ce2b37
MEX|México|78|#0b6b3a|#ffffff|v #006847 #fff #ce1126|ponto #8a5a2b
HOL|Países Baixos|86|#f07c1a|#ffffff|h #ae1c28 #fff #21468b
PAR|Paraguai|77|#d3182b|#ffffff|h #d52b1e #fff #0038a8
PER|Peru|71|#ffffff|#d3182b|v #d91023 #fff #d91023
POR|Portugal|87|#b3142c|#0b6b3a|v #060 #060 #f00 #f00 #f00|ponto #fd0
RUS|Rússia|75|#d3182b|#ffffff|h #fff #0039a6 #d52b1e
TUR|Turquia|80|#d3182b|#ffffff|h #e30a17|ponto #fff
URU|Uruguai|82|#7cc6ea|#141414|h #fff #0038a8 #fff #0038a8 #fff #0038a8 #fff|canto #fff
VEN|Venezuela|71|#7a1535|#ffffff|h #fc0 #00247d #cf142b
`.trim().split('\n').map(l => { const [id, nome, forca, c1, c2, band, extra] = l.split('|'); const [dir, ...cores] = band.split(' '); return { id, nome, forca: +forca, c1, c2, dir, cores, extra }; });

const LIGAS = { BRA1: 'Brasileirão', BRA2: 'Brasileirão Série B', BRA3: 'Brasileirão Série C', ING1: 'Premier League', ING2: 'Championship', ESP1: 'LaLiga', ESP2: 'LaLiga 2', ITA1: 'Serie A', ITA2: 'Serie B', ALE1: 'Bundesliga', ALE2: '2. Bundesliga', FRA1: 'Ligue 1', FRA2: 'Ligue 2', POR1: 'Primeira Liga', POR2: 'Segunda Liga', TUR1: 'Süper Lig', UCR1: 'Liga Ucraniana', ARA1: 'Saudi Pro League', ARG1: 'Liga Profesional', EUA1: 'MLS', CAN1: 'MLS', JAP1: 'J1 League', URU1: 'Liga Uruguaya', CHI1: 'Liga de Primera', COL1: 'Liga Colombiana', EQU1: 'LigaPro', PAR1: 'Liga Paraguaya', PER1: 'Liga 1', BOL1: 'Liga Boliviana', VEN1: 'Liga Venezolana', MEX1: 'Liga MX', HOL1: 'Eredivisie', BEL1: 'Pro League', CRO1: 'HNL', RUS1: 'Liga Russa', SUE1: 'Allsvenskan', ROM1: 'Superliga' };

// nome | país | divisão | força | cor 1 | cor 2 | desenho (l liso, v listras em pé, h deitadas, f faixa, m metade, b faixa no meio)
const CLUBES = `
Flamengo|BRA|1|83|#c4122e|#141414|h
Palmeiras|BRA|1|83|#0b6b3a|#ffffff|l
Cruzeiro|BRA|1|80|#1b45a6|#ffffff|l
Botafogo|BRA|1|78|#141414|#ffffff|v
Fluminense|BRA|1|78|#7a1535|#0c6b45|v
Atlético-MG|BRA|1|78|#141414|#ffffff|v
Corinthians|BRA|1|78|#ffffff|#141414|l
São Paulo|BRA|1|77|#ffffff|#d3182b|b
Internacional|BRA|1|77|#d3182b|#ffffff|l
Grêmio|BRA|1|77|#1d8fd1|#141414|v
Bahia|BRA|1|77|#1562b5|#d3182b|b
Vasco|BRA|1|76|#141414|#ffffff|f
Santos|BRA|1|76|#ffffff|#141414|l
RB Bragantino|BRA|1|75|#ffffff|#c4122e|l
Athletico-PR|BRA|1|75|#c4122e|#141414|v
Mirassol|BRA|1|74|#f6cf1c|#0b6b3a|l
Vitória|BRA|1|73|#c4122e|#141414|h
Coritiba|BRA|1|72|#ffffff|#0b6b3a|b
Chapecoense|BRA|1|70|#0b8a48|#ffffff|l
Remo|BRA|1|70|#14284f|#ffffff|l
Fortaleza|BRA|2|73|#1b45a6|#d3182b|h
Sport|BRA|2|71|#c4122e|#141414|h
Ceará|BRA|2|71|#141414|#ffffff|v
Juventude|BRA|2|69|#0b8a48|#ffffff|v
Goiás|BRA|2|69|#0b6b3a|#ffffff|l
Atlético-GO|BRA|2|68|#c4122e|#141414|h
América-MG|BRA|2|68|#0b6b3a|#141414|v
Criciúma|BRA|2|68|#f6cf1c|#141414|l
Novorizontino|BRA|2|68|#f6cf1c|#141414|v
Cuiabá|BRA|2|67|#0b8a48|#f6cf1c|l
Avaí|BRA|2|66|#1d6fc4|#ffffff|v
Vila Nova|BRA|2|66|#d3182b|#ffffff|l
CRB|BRA|2|65|#d3182b|#ffffff|b
Operário-PR|BRA|2|65|#141414|#ffffff|v
Ponte Preta|BRA|2|64|#ffffff|#141414|f
Botafogo-SP|BRA|2|64|#d3182b|#141414|b
Athletic|BRA|2|64|#141414|#ffffff|h
Náutico|BRA|2|64|#d3182b|#ffffff|v
Londrina|BRA|2|63|#5fb4e5|#ffffff|v
São Bernardo|BRA|2|63|#f6cf1c|#141414|l
Paysandu|BRA|3|63|#5fb4e5|#ffffff|v
Santa Cruz|BRA|3|61|#d3182b|#141414|h
Guarani|BRA|3|62|#0b6b3a|#ffffff|l
Figueirense|BRA|3|61|#141414|#ffffff|v
Volta Redonda|BRA|3|61|#f6cf1c|#141414|l
Amazonas|BRA|3|61|#f6cf1c|#141414|v
Ituano|BRA|3|60|#d3182b|#141414|l
Ferroviária|BRA|3|60|#7a1535|#ffffff|l
Brusque|BRA|3|59|#f6cf1c|#0b8a48|m
Caxias|BRA|3|59|#7a1535|#1d6fc4|v
Ypiranga|BRA|3|58|#f6cf1c|#0b8a48|v
Botafogo-PB|BRA|3|59|#141414|#d3182b|b
Confiança|BRA|3|58|#1d6fc4|#ffffff|l
Maringá|BRA|3|58|#141414|#d3182b|l
Floresta|BRA|3|57|#0b8a48|#ffffff|l
Anápolis|BRA|3|57|#d3182b|#1b45a6|v
Itabaiana|BRA|3|57|#1b45a6|#d3182b|v
Barra|BRA|3|57|#f6cf1c|#1b45a6|m
Inter de Limeira|BRA|3|57|#141414|#ffffff|v
ABC|BRA|3|58|#ffffff|#141414|v
Manchester City|ING|1|92|#8cc4ea|#ffffff|l
Liverpool|ING|1|91|#c4122e|#ffffff|l
Arsenal|ING|1|91|#d3182b|#ffffff|l
Chelsea|ING|1|88|#1740a8|#ffffff|l
Newcastle|ING|1|85|#141414|#ffffff|v
West Ham|ING|1|80|#7a1535|#8cc4ea|l
Wolverhampton|ING|1|78|#f2a516|#141414|l
Real Madrid|ESP|1|93|#ffffff|#c9a94a|l
Barcelona|ESP|1|92|#1b45a6|#a01438|v
Atlético de Madrid|ESP|1|87|#d3182b|#ffffff|v
Real Betis|ESP|1|82|#0b8a48|#ffffff|v
Villarreal|ESP|1|83|#f6cf1c|#1b45a6|l
Girona|ESP|1|78|#d3182b|#ffffff|v
Inter de Milão|ITA|1|90|#1740a8|#141414|v
Milan|ITA|1|87|#c4122e|#141414|v
Juventus|ITA|1|87|#ffffff|#141414|v
Roma|ITA|1|84|#8e1f2f|#f2a516|l
Udinese|ITA|1|77|#ffffff|#141414|v
Bayern|ALE|1|92|#d3182b|#ffffff|l
Borussia Dortmund|ALE|1|87|#f6dc1c|#141414|l
Bayer Leverkusen|ALE|1|86|#d3182b|#141414|l
Wolfsburg|ALE|1|78|#5fb236|#ffffff|l
PSG|FRA|1|92|#14284f|#d3182b|b
Olympique de Marseille|FRA|1|84|#ffffff|#4fa9dd|l
Lyon|FRA|1|82|#ffffff|#1b45a6|b
Benfica|POR|1|84|#d3182b|#ffffff|l
Porto|POR|1|84|#1b45a6|#ffffff|v
Sporting|POR|1|84|#0b8a48|#ffffff|h
Braga|POR|1|79|#d3182b|#ffffff|l
Famalicão|POR|1|73|#1b45a6|#ffffff|l
Galatasaray|TUR|1|83|#f2a516|#a01438|m
Fenerbahçe|TUR|1|82|#14284f|#f6dc1c|v
Shakhtar Donetsk|UCR|1|78|#f07c1a|#141414|h
Al-Hilal|ARA|1|82|#1740a8|#ffffff|l
Al-Nassr|ARA|1|80|#f6dc1c|#1740a8|l
Al-Ittihad|ARA|1|80|#f6cf1c|#141414|v
Boca Juniors|ARG|1|77|#14387f|#f6cf1c|b
River Plate|ARG|1|77|#ffffff|#d3182b|f
Inter Miami|EUA|1|76|#f4b5cd|#141414|l
Orlando City|EUA|1|72|#5b2d8e|#ffffff|l
Kashima Antlers|JAP|1|71|#a01438|#14284f|l
Vissel Kobe|JAP|1|71|#8e1f2f|#ffffff|l
Norwich|ING|2|73|#f6e01c|#0b8a48|m
Leeds|ING|2|75|#ffffff|#1b45a6|l
Millwall|ING|2|69|#14387f|#ffffff|l
Wrexham|ING|2|67|#d3182b|#ffffff|l
Zaragoza|ESP|2|68|#ffffff|#1b45a6|l
Málaga|ESP|2|67|#5fb4e5|#ffffff|v
Real Oviedo|ESP|2|70|#1b45a6|#ffffff|l
Torino|ITA|1|78|#8e1f2f|#ffffff|l
Palermo|ITA|2|69|#f4a9c4|#141414|l
Bari|ITA|2|66|#ffffff|#d3182b|l
Hamburgo|ALE|1|75|#ffffff|#1b45a6|b
Hertha Berlim|ALE|2|70|#1b45a6|#ffffff|v
Nuremberg|ALE|2|68|#8e1f2f|#141414|l
Saint-Étienne|FRA|2|70|#0b8a48|#ffffff|l
Nantes|FRA|1|75|#f6dc1c|#0b8a48|l
Bastia|FRA|2|65|#1b45a6|#ffffff|l
Gil Vicente|POR|1|71|#d3182b|#1b45a6|l
Académico Viseu|POR|2|63|#141414|#ffffff|l
Samsunspor|TUR|1|75|#d3182b|#ffffff|l
Göztepe|TUR|1|73|#f6cf1c|#d3182b|v
Racing|ARG|1|75|#7cc6ea|#ffffff|v
Independiente|ARG|1|73|#d3182b|#ffffff|l
Rosario Central|ARG|1|74|#14387f|#f6cf1c|v
Argentinos Jrs.|ARG|1|72|#d3182b|#ffffff|f
Talleres|ARG|1|71|#14284f|#ffffff|v
Ind. Rivadavia|ARG|1|67|#14148a|#ffffff|l
Aldosivi|ARG|1|64|#0b8a48|#f6cf1c|v
Peñarol|URU|1|72|#f6cf1c|#141414|v
Nacional|URU|1|72|#ffffff|#1b45a6|l
Defensor|URU|1|66|#5b2d8e|#ffffff|l
Danubio|URU|1|63|#ffffff|#141414|f
Colo-Colo|CHI|1|72|#ffffff|#141414|l
U. de Chile|CHI|1|71|#1740a8|#d3182b|l
Cobresal|CHI|1|63|#f07c1a|#ffffff|l
Atlético Nacional|COL|1|73|#0b8a48|#ffffff|v
Millonarios|COL|1|71|#1b45a6|#ffffff|l
Deportes Tolima|COL|1|67|#8e1f2f|#f6cf1c|l
Barcelona SC|EQU|1|69|#f6dc1c|#141414|l
LDU Quito|EQU|1|72|#ffffff|#d3182b|l
Macará|EQU|1|62|#5fb4e5|#ffffff|l
Olimpia|PAR|1|69|#ffffff|#141414|b
Cerro Porteño|PAR|1|70|#1b45a6|#d3182b|v
Guaraní|PAR|1|64|#f6cf1c|#141414|v
Universitario|PER|1|68|#f3ead0|#8e1f2f|l
Alianza Lima|PER|1|68|#14387f|#ffffff|v
Cienciano|PER|1|61|#d3182b|#ffffff|l
Bolívar|BOL|1|67|#7cc6ea|#ffffff|l
The Strongest|BOL|1|65|#f6cf1c|#141414|v
Blooming|BOL|1|60|#5fb4e5|#ffffff|l
Caracas|VEN|1|63|#d3182b|#141414|l
Dep. Táchira|VEN|1|64|#f6cf1c|#141414|v
Zamora|VEN|1|59|#ffffff|#141414|v
Tigres UANL|MEX|1|77|#f2b01e|#1b45a6|l
América|MEX|1|77|#f6e79a|#14284f|l
Chivas|MEX|1|75|#d3182b|#ffffff|v
Puebla|MEX|1|68|#ffffff|#1b45a6|f
Toronto FC|CAN|1|70|#c4122e|#ffffff|l
Vancouver Whitecaps|CAN|1|72|#ffffff|#14284f|l
CF Montréal|CAN|1|67|#141414|#1b45a6|v
LA Galaxy|EUA|1|72|#ffffff|#14284f|f
San Jose Earthquakes|EUA|1|68|#1b45a6|#141414|l
Ajax|HOL|1|81|#ffffff|#d3182b|m
PSV|HOL|1|83|#d3182b|#ffffff|v
Twente|HOL|1|76|#d3182b|#ffffff|l
Volendam|HOL|1|67|#f07c1a|#ffffff|l
Club Brugge|BEL|1|81|#1b45a6|#141414|v
Anderlecht|BEL|1|77|#5b2d8e|#ffffff|l
Westerlo|BEL|1|70|#f6dc1c|#1b45a6|l
Dinamo Zagreb|CRO|1|77|#1b45a6|#ffffff|l
Hajduk Split|CRO|1|73|#ffffff|#1b45a6|l
Osijek|CRO|1|66|#ffffff|#1b45a6|b
Zenit|RUS|1|78|#2f9bd8|#ffffff|l
Spartak Moscou|RUS|1|77|#d3182b|#ffffff|b
Rostov|RUS|1|70|#f6dc1c|#1b45a6|m
GAIS|SUE|1|65|#0b8a48|#141414|v
Malmö|SUE|1|71|#7cc6ea|#ffffff|l
Csíkszereda|ROM|1|62|#1b45a6|#141414|v
Cluj|ROM|1|69|#7a1535|#ffffff|l
`.trim().split('\n').map((l, id) => { const [nome, pais, div, forca, c1, c2, pad] = l.split('|'); return { id, nome, pais, div: +div, forca: +forca, c1, c2, pad }; });

// g e a = gols e assistências por jogo. x e y = lugar no campinho, em %.
const POSICOES = {
  PE: { g: .28, a: .16, x: 17, y: 14 }, CA: { g: .4, a: .11, x: 50, y: 10 }, PD: { g: .28, a: .16, x: 83, y: 14 }, MEI: { g: .22, a: .22, x: 50, y: 26 },
  ME: { g: .16, a: .18, x: 19, y: 38 }, MC: { g: .1, a: .15, x: 50, y: 42 }, MD: { g: .16, a: .18, x: 81, y: 38 }, VOL: { g: .05, a: .07, x: 50, y: 60 },
  LE: { g: .04, a: .12, x: 17, y: 66 }, LD: { g: .04, a: .12, x: 83, y: 66 }, ZAG: { g: .06, a: .02, x: 50, y: 76 }, GOL: { g: 0, a: .005, x: 50, y: 92 }
};

// EVENTOS. Cada um tem duas opções. Em "ef" ficam os resultados: p = chance em %, tipo = cor (bom, ruim, neutro).
// O que um resultado pode mudar: ovr (para sempre), tmp (OVR só no próximo período), min (parte dos jogos perdida, 0 a 1), titular (joga tudo).
// Uma opção { sair: 1 } vira uma proposta de outro clube. "quando" limita a idade ou a situação em que o evento aparece.
const EVENTOS = [
  { id: 'fisco', quando: S => S.fora, tit: 'Problemas com o fisco', txt: 'Uma investigação sobre seus impostos ameaça sua permanência no país.', ops: [{ ficar: 1, ef: [{ p: 100, tipo: 'ruim', txt: '-3 OVR temporário, cabeça longe', tmp: -3 }] }, { sair: 1 }] },
  { id: 'vaga', tit: 'Disputa pela vaga', txt: 'O clube contratou outro jogador para a sua posição.', ops: [{ t: 'Competir', ef: [{ p: 50, tipo: 'bom', txt: 'Titular', titular: 1 }, { p: 50, tipo: 'ruim', txt: 'Pouca rotação', min: .5 }] }, { sair: 1 }] },
  { id: 'suborno', tit: 'Proposta suspeita', txt: 'Um desconhecido oferece dinheiro e favores para você entregar o próximo jogo.', ops: [{ t: 'Aceitar', ef: [{ p: 50, tipo: 'bom', txt: '+2 OVR', ovr: 2 }, { p: 50, tipo: 'ruim', txt: 'Você é suspenso', min: .75 }] }, { t: 'Recusar', ef: [{ p: 100, tipo: 'neutro', txt: 'Nada acontece' }] }] },
  { id: 'posicao', quando: S => S.pos !== 'GOL', tit: 'Fora de posição', txt: 'O treinador precisa de você cobrindo outro setor do campo.', ops: [{ t: 'Aceitar', ef: [{ p: 100, tipo: 'ruim', txt: 'Titular, com -2 OVR temporário', tmp: -2, titular: 1 }] }, { t: 'Recusar', ef: [{ p: 100, tipo: 'ruim', txt: 'Menos minutos', min: .35 }] }] },
  { id: 'polemica', tit: 'Entrevista polêmica', txt: 'Depois de uma derrota dura, você criticou o treinador na frente das câmeras.', ops: [{ t: 'Pedir desculpas', ef: [{ p: 100, tipo: 'ruim', txt: 'Seus minutos diminuem', min: .3 }] }, { sair: 1 }] },
  { id: 'treino', tit: 'Treino dobrado', txt: 'Um período especial de treinos pode elevar seu jogo, mas o corpo pode cobrar.', ops: [{ t: 'Fazer', ef: [{ p: 65, tipo: 'bom', txt: '+4 OVR', ovr: 4 }, { p: 35, tipo: 'ruim', txt: '-3 OVR', ovr: -3 }] }, { t: 'Treino normal', ef: [{ p: 100, tipo: 'neutro', txt: 'Sem mudanças' }] }] },
  { id: 'lesao', tit: 'Lesão no joelho', txt: 'Os médicos dão duas opções: operar agora ou tratar sem cirurgia.', ops: [{ t: 'Operar', ef: [{ p: 100, tipo: 'ruim', txt: 'Perde metade dos jogos', min: .5 }] }, { t: 'Tratar e jogar', ef: [{ p: 50, tipo: 'bom', txt: 'Recuperação total' }, { p: 50, tipo: 'ruim', txt: '-4 OVR', ovr: -4 }] }] },
  { id: 'tecnico', tit: 'Técnico novo', txt: 'O treinador que confiava em você caiu. O novo quer ver serviço.', ops: [{ t: 'Mostrar no treino', ef: [{ p: 60, tipo: 'bom', txt: 'Vira peça-chave', titular: 1 }, { p: 40, tipo: 'ruim', txt: 'Vai para o banco', min: .4 }] }, { sair: 1 }] },
  { id: 'festa', quando: S => S.idade <= 28, tit: 'Noite longa', txt: 'Os amigos chamaram para uma festa dois dias antes de um jogo grande.', ops: [{ t: 'Ir', ef: [{ p: 50, tipo: 'bom', txt: 'Ninguém viu, +1 OVR de alegria', ovr: 1 }, { p: 50, tipo: 'ruim', txt: 'Vazou: menos minutos', min: .35 }] }, { t: 'Ficar em casa', ef: [{ p: 100, tipo: 'neutro', txt: 'Nada acontece' }] }] },
  { id: 'mentor', quando: S => S.idade <= 22, tit: 'Conselho de veterano', txt: 'Um ídolo do clube se ofereceu para treinar com você depois do expediente.', ops: [{ t: 'Treinar com ele', ef: [{ p: 75, tipo: 'bom', txt: '+3 OVR', ovr: 3 }, { p: 25, tipo: 'ruim', txt: 'Cansaço: -2 OVR temporário', tmp: -2 }] }, { t: 'Seguir sozinho', ef: [{ p: 100, tipo: 'neutro', txt: 'Sem mudanças' }] }] },
  { id: 'capitao', quando: S => S.idade >= 23, tit: 'Faixa de capitão', txt: 'O elenco quer você como capitão. A responsabilidade vem junto.', ops: [{ t: 'Assumir', ef: [{ p: 60, tipo: 'bom', txt: '+2 OVR e vaga garantida', ovr: 2, titular: 1 }, { p: 40, tipo: 'ruim', txt: '-2 OVR temporário pela pressão', tmp: -2 }] }, { t: 'Passar a vez', ef: [{ p: 100, tipo: 'neutro', txt: 'Nada acontece' }] }] },
  { id: 'dieta', quando: S => S.idade >= 29, tit: 'Vida de atleta', txt: 'Uma nutricionista promete esticar sua carreira se você mudar tudo no prato.', ops: [{ t: 'Mudar a dieta', ef: [{ p: 70, tipo: 'bom', txt: '+3 OVR', ovr: 3 }, { p: 30, tipo: 'ruim', txt: '-2 OVR temporário', tmp: -2 }] }, { t: 'Continuar igual', ef: [{ p: 100, tipo: 'neutro', txt: 'Sem mudanças' }] }] }
];

const CONQUISTAS = {
  fim: ['Fim de jogo', 'Terminar uma carreira'], liga: ['Campeão nacional', 'Ganhar um campeonato de primeira divisão'], liberta: ['Dono da América', 'Ganhar a Libertadores'], champions: ['Dono da Europa', 'Ganhar a Champions League'], mundo: ['Campeão do mundo', 'Ganhar a Copa do Mundo'], bola: ['O melhor de todos', 'Ganhar a Bola de Ouro'],
  selecao: ['Convocado', 'Jogar pela sua seleção'], ovr90: ['Fora de série', 'Chegar a 90 de OVR'], g300: ['Goleador', 'Marcar 300 gols'], j700: ['Incansável', 'Fazer 700 jogos'], t10: ['Sala de troféus', 'Ganhar 10 títulos'], fiel: ['Fidelidade', 'Jogar a carreira inteira em um clube'], mala: ['Mala pronta', 'Jogar em 8 clubes'], mundo4: ['Volta ao mundo', 'Jogar em 5 países'], acesso: ['De volta à elite', 'Conquistar um acesso'], queda: ['Dias difíceis', 'Ser rebaixado']
};

if (typeof module !== 'undefined') module.exports = { JOGO, PAISES, LIGAS, CLUBES, POSICOES, EVENTOS, CONQUISTAS };
