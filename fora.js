// Carreira completa (em teste): coletivas, mensagens e pressão ligadas ao modo carreira. A tela fica em fora-tela.js.
// O estado fica em S.vida. Para o motor, só sai S.extra: OVR, minutos e chance de o clube vender você.
const Fora = (() => {
  const no = typeof module !== 'undefined', M = no ? require('./motor.js') : Motor;

  const GENTE = {
    mae: ['Mãe', '#e58fb1'], emp: ['Nando, empresário', '#ffce3a'], parca: ['Bolinha, parça', '#ff9d5c'], cap: ['Capitão do time', '#7db8ff'],
    mkt: ['Marketing do clube', '#5fe0a5'], duda: ['Duda', '#c9a2ff'], irma: ['Sua irmã', '#ff8f8f'], rep: ['Repórter', '#d9dfe6'], org: ['Torcida', '#f4f8f0'], prof: ['Professor da escolinha', '#b5e06a'],
  };
  // O que aparece em "Sua história". Quem está em TROCA some quando o segundo acontece.
  const MARCAS = { casamae: 'Casa para a mãe', carro: 'Carro importado', carrosimples: 'Carro popular', duda: 'Namoro com Duda', casado: 'Casamento com Duda', filho: 'Filho', instituto: 'Projeto social', restaurante: 'Restaurante próprio', caramelo: 'Cachorro caramelo', estudo: 'Diploma', campinho: 'Campinho do bairro', musica: 'Música gravada', livro: 'Biografia' };
  const TROCA = { duda: 'casado' };

  /* Uma situação:
     de: quem manda (GENTE) | msg: mensagem | se: quando pode aparecer | peso: chance de aparecer (padrão 1; 99 ou mais é obrigatória)
     ops: respostas. r: o que você responde | c: custo em salários de um ano | m: marca que fica
          ef: [chance, resposta que chega, { t: torcida, g: vestiário, f: família, d: dinheiro em salários }] */
  const SITUACOES = [
    { id: 'primeiro', de: 'mae', msg: 'Filho, vi que caiu seu primeiro salário! Não vai fazer besteira, hein?', se: c => c.i === 0, peso: 99, ops: [
      { r: 'Já mandei metade pra senhora', ef: [[100, 'Eu chorei aqui na cozinha. Te amo.', { f: 12, d: -.15 }]] },
      { r: 'Comprei um tênis, mãe', ef: [[100, 'Um tênis desse preço?! Tá bom, você merece.', { g: 5, d: -.1 }]] },
      { r: 'Vou guardar tudo', ef: [[100, 'Isso! Puxou a sua avó.', { f: 5, d: .1 }]] }] },
    { id: 'casamae', de: 'irma', msg: 'A mãe continua pagando aluguel. Ela nunca vai te pedir, mas eu tô pedindo.', se: c => c.i >= 3, peso: 3, ops: [
      { r: 'Escolhe a casa. Eu pago.', c: .9, m: 'casamae', ef: [[100, 'Ela tá sentada no chão da sala nova, sem acreditar.', { f: 20, t: 4 }]] },
      { r: 'Pago o aluguel dela', c: .15, ef: [[100, 'Já ajuda muito. Obrigada.', { f: 7 }]] },
      { r: 'Agora não dá', ef: [[100, 'Tá bom. Só não esquece da gente.', { f: -9 }]] }] },
    { id: 'carro', de: 'parca', msg: 'Achei O CARRO. Importado, teto solar, ronca bonito. É a sua cara!', se: c => c.i >= 2, ops: [
      { r: 'Manda separar', c: .8, m: 'carro', ef: [[60, 'Chegamos no treino e o estacionamento parou.', { g: 7, t: 3 }], [40, 'Saiu foto em todo lugar. "Jogar que é bom..."', { t: -7, g: 3 }]] },
      { r: 'Fico com um popular', c: .15, m: 'carrosimples', ef: [[100, 'Tu é craque e anda de popular. Virou meme do bem!', { t: 8 }]] },
      { r: 'Vou de carona com você', ef: [[100, 'Então racha a gasolina, estrela.', { g: 4 }]] }] },
    { id: 'aniversario', de: 'mae', msg: 'Domingo é meu aniversário. Vai ter bolo de cenoura. Você vem?', ops: [
      { r: 'Tô chegando de surpresa', c: .05, ef: [[75, 'Melhor presente da minha vida!', { f: 13 }], [25, 'Que alegria! Mas o técnico ligou aqui perguntando de você...', { f: 11, g: -6 }]] },
      { r: 'Tem jogo, mãe. Ligo de vídeo', ef: [[100, 'Guardei um pedaço no congelador.', { f: 2, g: 3 }]] },
      { r: 'Esqueci completamente', ef: [[100, 'Tudo bem, filho. Fica com Deus.', { f: -11 }]] }] },
    { id: 'festa', de: 'parca', msg: 'Pagode lá em casa hoje. Só os de sempre. Prometo que acaba cedo.', ops: [
      { r: 'Tô dentro', ef: [[55, 'Que noite! O time todo colou.', { g: 11 }], [45, 'Vazou vídeo seu sambando às 4 da manhã.', { t: -10, g: 5 }]] },
      { r: 'Passo só pra dar um abraço', ef: [[100, 'Ficou uma horinha e foi embora. Respeito.', { g: 5 }]] },
      { r: 'Hoje eu durmo cedo', ef: [[100, 'Tá virando tiozão, hein?', { g: -4, t: 3 }]] }] },
    { id: 'chuteira', de: 'emp', msg: 'Duas marcas de chuteira te querem. Uma paga mais. A outra quer uma linha com o seu nome.', se: c => c.ovr >= 70, peso: 2, ops: [
      { r: 'Fico com a que paga mais', ef: [[100, 'Dinheiro na conta. Assina aqui.', { d: .5 }]] },
      { r: 'Quero a chuteira com meu nome', ef: [[65, 'Esgotou no primeiro fim de semana!', { d: .4, t: 9 }], [35, 'Encalhou um pouco, mas a molecada adora.', { d: .1, t: 4 }]] }] },
    { id: 'aposta', de: 'emp', msg: 'Uma casa de apostas ofereceu uma fortuna pra você ser o rosto da campanha.', se: c => c.ovr >= 68, ops: [
      { r: 'Fechado', ef: [[50, 'Caiu na conta. A internet reclamou um pouco.', { d: .9, t: -5 }], [50, 'A campanha pegou muito mal. Sua mãe não gostou.', { d: .9, t: -13, f: -6 }]] },
      { r: 'Isso eu não faço', ef: [[100, 'Perdi a comissão, mas ganhei orgulho de você.', { t: 7, f: 5 }]] }] },
    { id: 'duda', de: 'duda', msg: 'Oi! A gente conversou na festa do seu primo. Você sumiu sem pedir meu número :)', se: c => c.idade >= 19 && !c.m.duda, peso: 3, ops: [
      { r: 'Jantar na sexta?', m: 'duda', ef: [[100, 'Sexta, 20h. E nada de falar só de futebol!', { f: 9 }]] },
      { r: 'Tô focado na carreira', ef: [[100, 'Entendi. Boa sorte, craque.', { g: 3 }]] }] },
    { id: 'casamento', de: 'duda', msg: 'Três anos juntos... Você já pensou no próximo passo?', se: c => c.m.duda && !c.m.casado && c.desde('duda') >= 3, peso: 6, ops: [
      { r: 'Festa grande, chama todo mundo', c: .6, m: 'casado', ef: [[100, 'O elenco inteiro na pista. Que dia!', { f: 15, g: 9 }]] },
      { r: 'Só a família, na praia', c: .12, m: 'casado', ef: [[100, 'Foi do nosso jeito. Perfeito.', { f: 18 }]] },
      { r: 'Ainda não é a hora', ef: [[60, 'Eu espero. Mas não para sempre.', { f: -8 }], [40, 'Então é melhor a gente dar um tempo.', { f: -14, x: 'duda' }]] }] },
    { id: 'filho', de: 'duda', msg: 'Senta. Respira. Vamos ser três.', se: c => c.m.casado && c.desde('casado') >= 1, peso: 6, ops: [
      { r: 'Vou fazer o gesto do bebê no próximo gol!', m: 'filho', ef: [[100, 'O estádio inteiro embalou junto. Nasceu com saúde!', { f: 15, t: 9 }]] },
      { r: 'Peço folga pra ver nascer', m: 'filho', ef: [[75, 'Você chegou a tempo. Nunca vou esquecer.', { f: 20 }], [25, 'Você viu nascer. O clube reclamou, e tudo bem.', { f: 20, g: -6 }]] }] },
    { id: 'apresentacao', de: 'duda', msg: 'Hoje tem apresentação na escolinha. Seu filho perguntou três vezes se você vai.', se: c => c.m.filho && c.desde('filho') >= 3, peso: 3, ops: [
      { r: 'Já tô na primeira fila', ef: [[100, 'Ele errou a música toda e só olhava pra você.', { f: 14 }]] },
      { r: 'Tenho gravação de comercial', ef: [[100, 'Ele disse que tudo bem. Não tava tudo bem.', { f: -12, d: .3 }]] }] },
    { id: 'campinho', de: 'prof', msg: 'Lembra do nosso campinho? Tá sem trave e sem luz. Os meninos perguntam de você.', se: c => c.i >= 4, peso: 2, ops: [
      { r: 'Reformo tudo', c: .4, m: 'campinho', ef: [[100, 'Pintaram seu rosto no muro. Ficou parecido!', { t: 13, f: 5 }]] },
      { r: 'Mando bolas e uniformes', c: .05, ef: [[100, 'Eles dormiram de uniforme.', { t: 6 }]] },
      { r: 'Tô sem tempo, professor', ef: [[100, 'Eu entendo. Vou falar pra eles.', { t: -6 }]] }] },
    { id: 'instituto', de: 'emp', msg: 'Você tem nome e dinheiro. Que tal um projeto social com escola e futebol?', se: c => c.idade >= 26 && c.ovr >= 74, peso: 2, ops: [
      { r: 'Vamos fazer direito', c: .7, m: 'instituto', ef: [[100, 'Duzentas crianças no primeiro dia.', { t: 14, f: 8 }]] },
      { r: 'Faço um jogo beneficente', c: .05, ef: [[100, 'Casa cheia e muita cesta básica.', { t: 7, g: 5 }]] },
      { r: 'Deixa pra depois', ef: [[100, 'Beleza. A porta fica aberta.', { t: -2 }]] }] },
    { id: 'primo', de: 'irma', msg: 'O primo Valdir quer abrir um negócio. Diz que só falta o seu dinheiro.', se: c => c.i >= 3, ops: [
      { r: 'Pode confiar, eu invisto', c: .35, ef: [[40, 'A loja de açaí bombou! Ele devolveu com lucro.', { d: .8, f: 7 }], [60, 'O Valdir fechou a loja e não atende ninguém.', { f: -3 }]] },
      { r: 'Ajudo com um emprego', ef: [[100, 'Ele virou motorista da família. E é bom nisso.', { f: 6, d: -.05 }]] },
      { r: 'Negócio com parente, não', ef: [[100, 'Vai ter bico no Natal, mas você tá certo.', { f: -5 }]] }] },
    { id: 'restaurante', de: 'emp', msg: 'Surgiu um restaurante à venda. Ponto bom, e a cozinheira é famosa pelo feijão.', se: c => c.idade >= 25, ops: [
      { r: 'Comprado', c: .6, m: 'restaurante', ef: [[60, 'Fila na porta todo domingo!', { d: 1.1, t: 3 }], [40, 'Muito fã pedindo foto, pouca gente pagando.', { d: .2 }]] },
      { r: 'Prefiro só comer lá', ef: [[100, 'O feijão é bom mesmo.', { f: 2 }]] }] },
    { id: 'caramelo', de: 'mkt', msg: 'Um cachorro caramelo invadiu o CT e só segue você. O que a gente faz?', ops: [
      { r: 'Já é meu', m: 'caramelo', ef: [[100, 'A foto dele de cachecol passou a do time campeão.', { t: 9, f: 6 }]] },
      { r: 'Vira mascote do clube', ef: [[100, 'Ganhou crachá e dorme na rouparia.', { t: 6, g: 7 }]] }] },
    { id: 'entrevista', de: 'rep', msg: 'Bom dia! Posso perguntar o que você acha do gramado, do calendário e do seu técnico?', ops: [
      { r: 'Falo tudo o que penso', ef: [[50, 'Sua entrevista virou manchete. A torcida adorou.', { t: 11, g: -4 }], [50, 'Cortaram a sua fala e ficou horrível.', { t: -6, g: -9 }]] },
      { r: 'O importante são os três pontos', ef: [[100, 'Obrigado... era o que eu imaginava.', { g: 5 }]] },
      { r: 'Só falo se for com o roupeiro junto', ef: [[100, 'O roupeiro roubou a cena. Todo mundo amou!', { g: 9, t: 5 }]] }] },
    { id: 'novato', de: 'cap', msg: 'Subiu um garoto da base e ele tá perdido na cidade. Você já passou por isso.', se: c => c.idade >= 23, ops: [
      { r: 'Ele mora comigo um tempo', ef: [[100, 'O moleque te chama de tio. O grupo viu.', { g: 13, f: -3 }]] },
      { r: 'Levo ele pra almoçar', ef: [[100, 'Já ajudou. Ele tá mais solto.', { g: 7 }]] },
      { r: 'Cada um com seus problemas', ef: [[100, 'Esperava mais de você.', { g: -10 }]] }] },
    { id: 'atraso', de: 'cap', msg: 'Os funcionários do clube estão com salário atrasado. O elenco vai se mexer. E você?', se: c => c.i >= 2, ops: [
      { r: 'Pago do meu bolso este mês', c: .15, ef: [[100, 'A tia da cozinha te abraçou por cinco minutos.', { g: 14, t: 7 }]] },
      { r: 'Falo com a diretoria', ef: [[60, 'Funcionou. Pagaram na sexta.', { g: 9, t: 4 }], [40, 'A diretoria não gostou da cobrança.', { g: 7, t: -3 }]] },
      { r: 'Não é comigo', ef: [[100, 'Todo mundo ouviu isso, tá?', { g: -11 }]] }] },
    { id: 'longe', de: 'mae', msg: 'Aí faz frio? Você tá comendo direito? Sinto falta do barulho da bola no quintal.', se: c => c.longe, peso: 3, ops: [
      { r: 'Vem morar comigo, mãe', c: .2, ef: [[70, 'Já fiz amizade com a rua toda. Só não entendo o que falam.', { f: 15 }], [30, 'Gostei, filho, mas meu lugar é na minha rua. Volto no Natal.', { f: 8 }]] },
      { r: 'Mandei passagem pro Natal', c: .05, ef: [[100, 'Já tô com a mala pronta!', { f: 9 }]] },
      { r: 'Tô bem, mãe. Depois ligo', ef: [[100, 'Tá. Fico esperando.', { f: -7 }]] }] },
    { id: 'titulo', de: 'parca', msg: 'CAMPEÃO, PÔ! O trio elétrico já tá ligado. Cadê você?', se: c => c.tit > 0, peso: 2, ops: [
      { r: 'Deixa o microfone comigo', ef: [[60, 'Você cantou tudo errado e virou lenda.', { t: 13, g: 5 }], [40, 'A piada com o rival não pegou bem.', { t: 4, g: -5 }]] },
      { r: 'Levo a taça pra casa da minha mãe', ef: [[100, 'Ela colocou a taça do lado do filtro de barro.', { f: 13, t: 5 }]] },
      { r: 'A festa é de quem trabalha no clube', ef: [[100, 'Os funcionários ergueram a taça primeiro. Que cena.', { g: 14 }]] }] },
    { id: 'queda', de: 'org', msg: 'Caímos. Tem gente no portão do CT querendo ouvir alguém. Você vem?', se: c => c.cai, peso: 8, ops: [
      { r: 'Vou lá e assumo', ef: [[65, 'Teve vaia, mas terminou em aplauso.', { t: 14 }], [35, 'Não deixaram você falar. Mas viram que você foi.', { t: 3, g: 5 }]] },
      { r: 'Gravo um vídeo pedindo desculpa', ef: [[100, 'Pareceu texto de assessoria.', { t: -4 }]] },
      { r: 'Saio pelos fundos', ef: [[100, 'A gente viu o carro.', { t: -14 }]] }] },
    { id: 'chegada', de: 'mkt', msg: 'Clube novo, cara nova! A torcida quer conhecer você. O que a gente grava?', se: c => c.mudou, peso: 2, ops: [
      { r: 'Aprendo o hino do clube', ef: [[80, 'Cantou inteiro! Tem gente tatuando seu nome.', { t: 13 }], [20, 'Trocou um verso pelo do rival. Riram muito.', { t: 5 }]] },
      { r: 'Embaixadinha com a camisa 10 do ídolo', ef: [[55, 'Cem toques sem deixar cair!', { t: 10 }], [45, 'A bola caiu no terceiro toque...', { t: -4, g: 4 }]] },
      { r: 'Só um aceno', ef: [[100, 'Tudo certo. Foi rapidinho.', { g: 2 }]] }] },
    { id: 'protesto', de: 'org', msg: 'Papo reto: a arquibancada não tá contigo. O que você tem pra dizer?', se: c => c.v.t < 32, peso: 6, volta: 1, ops: [
      { r: 'Churrasco no sábado, eu pago', c: .08, ef: [[100, 'Você serviu a carne. Mudou o clima.', { t: 15 }]] },
      { r: 'Respondo jogando', ef: [[50, 'Falou e fez.', { t: 12 }], [50, 'Ainda estamos esperando.', { t: 1 }]] }] },
    { id: 'saudade', de: 'mae', msg: 'Seu quarto tá do mesmo jeito. Faz tempo que você não aparece.', se: c => c.v.f < 32, peso: 6, volta: 1, ops: [
      { r: 'Passo as férias inteiras aí', ef: [[100, 'Já comprei o feijão. Você descasca a mandioca.', { f: 18 }]] },
      { r: 'Mando um presente', c: .08, ef: [[100, 'É lindo. Mas eu queria você.', { f: 4 }]] }] },
    { id: 'conversa', de: 'cap', msg: 'Preciso ser sincero: tem gente no grupo achando que você joga sozinho.', se: c => c.v.g < 32, peso: 6, volta: 1, ops: [
      { r: 'Peço desculpa na frente de todos', ef: [[100, 'Precisa coragem. Tamo junto.', { g: 17 }]] },
      { r: 'Pago a resenha do mês', c: .05, ef: [[100, 'A picanha ajudou bastante.', { g: 10 }]] }] },
    { id: 'gols', de: 'org', msg: 'Fizemos uma música pra você! Só falta rimar com o seu sobrenome.', se: c => c.g >= 15, peso: 3, ops: [
      { r: 'Canto junto no alambrado', ef: [[100, 'Você subiu e o estádio veio abaixo!', { t: 14 }]] },
      { r: 'Coloca o nome do time inteiro', ef: [[100, 'Ficou comprida, mas o vestiário adorou.', { g: 11, t: 4 }]] }] },
    { id: 'musica', de: 'parca', msg: 'Conheço um produtor. Você canta, eu faço o beat. Bora gravar um pagode?', se: c => c.i >= 5, ops: [
      { r: 'Bora!', c: .1, m: 'musica', ef: [[45, 'Tá tocando em todo churrasco do país!', { t: 12, d: .3 }], [55, 'O vestiário coloca pra tocar só pra rir de você.', { g: 9, t: -3 }]] },
      { r: 'Melhor eu só jogar bola', ef: [[100, 'O mundo perdeu um artista.', { g: 1 }]] }] },
    { id: 'estudo', de: 'irma', msg: 'Passei na faculdade! Tem curso à distância. Por que você não faz também?', se: c => c.idade >= 24, ops: [
      { r: 'Faço a matrícula hoje', m: 'estudo', ef: [[100, 'Você se formou! A mãe emoldurou o diploma.', { f: 13, t: 4 }]] },
      { r: 'Pago a sua faculdade', c: .08, ef: [[100, 'Vou ser a melhor da turma, você vai ver.', { f: 11 }]] },
      { r: 'Parabéns! Mas não é pra mim', ef: [[100, 'Pensa com carinho. A bola para um dia.', { f: 1 }]] }] },
    { id: 'reality', de: 'emp', msg: 'Querem fazer um documentário na sua casa. Câmera até no café da manhã.', se: c => c.ovr >= 78, ops: [
      { r: 'Pode gravar', ef: [[50, 'O país descobriu que você é gente boa.', { d: .5, t: 11, f: -5 }], [50, 'Só passou você brigando por causa da louça.', { d: .5, t: -4, f: -10 }]] },
      { r: 'Minha casa, não', ef: [[100, 'A família agradeceu.', { f: 8 }]] }] },
    { id: 'hater', de: 'parca', msg: 'Um perfil anônimo te xinga todo dia. Descobri quem é: tem 12 anos.', se: c => c.i >= 1, ops: [
      { r: 'Convido ele pra ver um treino', ef: [[100, 'Agora ele tem um fã-clube seu.', { t: 11 }]] },
      { r: 'Respondo na mesma moeda', ef: [[100, '"Craque discute com criança." Manchete pronta.', { t: -10 }]] },
      { r: 'Nem leio mais isso', ef: [[100, 'Tá certo. Paz.', { f: 3 }]] }] },
    { id: 'livro', de: 'rep', msg: 'Quero escrever a sua biografia. Conto tudo ou só a parte bonita?', se: c => c.idade >= 32, peso: 3, ops: [
      { r: 'Conta tudo', m: 'livro', ef: [[60, 'Emocionou o país. Primeiro lugar nas livrarias.', { t: 12, d: .4 }], [40, 'O capítulo do vestiário deu confusão.', { t: 5, g: -11, d: .4 }]] },
      { r: 'Só se minha mãe puder revisar', m: 'livro', ef: [[100, 'Ela cortou dois palavrões e botou a receita do bolo.', { f: 12, d: .2 }]] }] },
    { id: 'despedida', de: 'mae', msg: 'Acabou, filho. Lembra do primeiro tênis? O que você vai fazer amanhã?', se: c => c.fim, peso: 999, ops: [
      { r: 'Almoçar aí com a senhora', ef: [[100, 'A mesa já tá posta.', { f: 15 }]] },
      { r: 'Ensinar a molecada', ef: [[100, 'O apito do seu pai ainda tá na gaveta.', { t: 10, f: 6 }]] },
      { r: 'Reunir o time antigo pra uma pelada', ef: [[100, 'Leva água, que ninguém mais corre.', { g: 14 }]] }] },
  ];

  /* Coletivas. Mesmos campos das mensagens, com q no lugar de msg.
     p: 1 na resposta = você prometeu ficar no clube. Prometer e sair custa caro.
     {clube}, {pos}, {Gols}, {vezes}, {antigo} e {proposta} são trocados pelos dados da sua temporada. */
  const COLETIVAS = [
    { id: 'c-traiu', q: 'Você prometeu ficar no {antigo} e saiu. O que mudou?', se: c => c.antigo, peso: 99, volta: 1, ops: [
      { r: 'Errei em prometer. Peço desculpa', ef: [[100, 'Pegou bem admitir. A poeira baixou.', { t: 9 }]] },
      { r: 'Futebol também é profissão', ef: [[50, 'Muita gente concordou com você.', { t: 3, g: 4 }], [50, '"Mercenário" ficou o dia todo entre os assuntos do momento.', { t: -8 }]] },
      { r: 'Próxima pergunta', ef: [[100, 'O silêncio respondeu por você.', { t: -7 }]] }] },
    { id: 'c-titulo', q: '{clube} campeão! De quem é este título?', se: c => c.tit > 0, peso: 7, volta: 1, ops: [
      { r: 'Do grupo todo, até do roupeiro', ef: [[100, 'O roupeiro chorou ao vivo.', { g: 12, t: 3 }]] },
      { r: 'Da torcida, que nunca parou de cantar', ef: [[100, 'Sua fala virou faixa na arquibancada.', { t: 12 }]] },
      { r: 'Meu. É só olhar os números', ef: [[45, 'A frase virou camiseta.', { t: 10, g: -7 }], [55, 'O vestiário leu. E não gostou.', { g: -14, t: -2 }]] }] },
    { id: 'c-queda', q: 'O {clube} caiu. Você se sente culpado?', se: c => c.cai, peso: 9, volta: 1, ops: [
      { r: 'Sim. E eu fico para subir de novo', p: 1, ef: [[100, 'Na pior noite do clube, ganharam um líder.', { t: 14, g: 5 }]] },
      { r: 'Faltou time', ef: [[100, 'Seus colegas ouviram do vestiário.', { g: -15, t: -3 }]] },
      { r: 'Hoje eu não consigo falar', ef: [[100, 'Você saiu chorando. Uns entenderam, outros não.', { t: -3, f: 3 }]] }] },
    { id: 'c-acesso', q: 'O {clube} subiu! Dá para sonhar alto?', se: c => c.sobe, peso: 7, volta: 1, ops: [
      { r: 'Vamos brigar pelo título', ef: [[50, 'A venda de camisas disparou.', { t: 11 }], [50, 'O técnico pediu menos, bem menos.', { t: 5, g: -6 }]] },
      { r: 'Primeiro, 45 pontos', ef: [[100, 'Resposta de veterano. O grupo gostou.', { g: 8 }]] }] },
    { id: 'c-futuro', q: 'O {proposta} quer contratar você. Vai sair do {clube}?', se: c => c.proposta, peso: 5, volta: 1, ops: [
      { r: 'Meu lugar é aqui', p: 1, ef: [[100, 'A torcida gravou. E não vai esquecer.', { t: 12 }]] },
      { r: 'Vou ouvir a proposta', ef: [[100, 'Sincero. A arquibancada torceu o nariz.', { t: -6 }]] },
      { r: 'Quem cuida disso é o meu empresário', ef: [[100, 'Resposta padrão, manchete padrão.', { t: -2 }]] }] },
    { id: 'c-bola', q: 'A Bola de Ouro é sua! Para quem vai?', se: c => c.bola, peso: 12, volta: 1, ops: [
      { r: 'Para a minha mãe', ef: [[100, 'Ela gritou tão alto que a rua inteira saiu para ver.', { f: 16, t: 4 }]] },
      { r: 'Para os meus companheiros', ef: [[100, 'Cada um recebeu uma miniatura.', { g: 15 }]] },
      { r: 'Para quem duvidou de mim', ef: [[100, 'Discurso repetido mil vezes na TV.', { t: 9, g: -3 }]] }] },
    { id: 'c-seca', q: '{Gols} na temporada. O que está acontecendo?', se: c => c.ataque && c.g < 6 && c.j >= 15, peso: 4, volta: 1, ops: [
      { r: 'Atacante vive de fase. Vai passar', ef: [[100, 'O capitão te defendeu depois.', { g: 5, t: -2 }]] },
      { r: 'A bola não chega em mim', ef: [[100, 'Os meias adoraram. Só que não.', { g: -11 }]] },
      { r: 'A culpa é minha. Vou treinar o dobro', ef: [[100, 'Você foi o último a sair do CT.', { t: 8 }]] }] },
    { id: 'c-artilheiro', q: '{Gols}! Você já é o melhor do país?', se: c => c.g >= 20, peso: 4, volta: 1, ops: [
      { r: 'Sou. E ainda vou melhorar', ef: [[60, 'Marra de craque. A torcida ama.', { t: 11, g: -3 }], [40, 'Virou piada no programa da noite.', { t: -5 }]] },
      { r: 'Sem o time eu não faço nem cinco', ef: [[100, 'O elenco pagou o seu almoço.', { g: 11 }]] }] },
    { id: 'c-banco', q: 'Você jogou só {vezes}. Está satisfeito no banco?', se: c => c.j < 16, peso: 5, volta: 1, ops: [
      { r: 'Ninguém gosta de banco. Quero jogar', ef: [[50, 'O técnico respeitou a sinceridade.', { t: 5, g: 3 }], [50, 'O técnico soube pela TV. Péssimo jeito.', { g: -10 }]] },
      { r: 'Respeito quem está jogando', ef: [[100, 'O titular te agradeceu em particular.', { g: 9 }]] },
      { r: 'Se não me querem, tem quem queira', ef: [[100, 'A torcida entendeu como despedida.', { t: -10, g: -4 }]] }] },
    { id: 'c-idolo', q: 'Já comparam você com os maiores ídolos do {clube}. É justo?', se: c => c.nota >= 7.6, peso: 3, ops: [
      { r: 'Ainda não ganhei o que eles ganharam', ef: [[100, 'Um ídolo antigo te ligou para agradecer.', { t: 10, g: 4 }]] },
      { r: 'Já passei de alguns', ef: [[40, 'A nova geração concorda.', { t: 7, g: -4 }], [60, 'O ídolo respondeu. E doeu.', { t: -10 }]] }] },
    { id: 'c-trave', q: '{pos}º lugar. O que faltou para o {clube} ser campeão?', se: c => c.pos > 1 && c.pos < 5 && !c.tit, peso: 3, volta: 1, ops: [
      { r: 'Faltei eu em jogos grandes', ef: [[100, 'Assumiu a bronca. O grupo te abraçou.', { g: 9, t: 3 }]] },
      { r: 'Faltou reforço. A diretoria sabe', ef: [[55, 'A torcida fez coro com você.', { t: 9 }], [45, 'A diretoria chamou para uma conversa.', { t: 3, g: -7 }]] },
      { r: 'Faltou sorte', ef: [[100, 'Ninguém comprou, mas ninguém brigou.', { t: -2 }]] }] },
    { id: 'c-ruim', q: 'O {clube} terminou em {pos}º. A torcida tem direito de cobrar?', se: c => c.pos >= 11 && !c.cai, peso: 3, volta: 1, ops: [
      { r: 'Tem, e eu cobraria também', ef: [[100, 'A faixa de protesto saiu do portão.', { t: 11 }]] },
      { r: 'Quem está de fora não sabe de nada', ef: [[100, 'Agora tem uma faixa só para você.', { t: -13, g: 3 }]] },
      { r: 'Estamos trabalhando', ef: [[100, 'Mais uma para a coleção de frases prontas.', { g: 3, t: -2 }]] }] },
    { id: 'c-crise', q: 'Seu nome foi vaiado ontem. Você ouviu?', se: c => c.v.t < 32, peso: 8, volta: 1, ops: [
      { r: 'Ouvi. Vou transformar em aplauso', ef: [[70, 'Na volta, metade do estádio já aplaudiu.', { t: 15 }], [30, 'Bonito. Agora falta o campo.', { t: 4 }]] },
      { r: 'Podem vaiar, eu não ligo', ef: [[100, 'Eles ligaram. E vaiaram mais.', { t: -9 }]] },
      { r: 'Dói mais na minha família', ef: [[100, 'Muita gente parou para pensar.', { t: 9, f: 6 }]] }] },
    { id: 'c-novo', q: 'Por que o {clube}?', se: c => c.mudou && !c.antigo, peso: 4, volta: 1, ops: [
      { r: 'Vim para ganhar títulos', ef: [[100, 'Gostaram da ambição. Agora vão cobrar.', { t: 9 }]] },
      { r: 'Torço por este clube desde pequeno', ef: [[50, 'Acharam até sua foto de criança com a camisa!', { t: 14 }], [50, 'Acharam sua foto de criança. Com a camisa do rival.', { t: -9 }]] },
      { r: 'O projeto me convenceu', ef: [[100, 'Todo reforço fala isso. Tudo bem.', { g: 3 }]] }] },
    { id: 'c-parar', q: 'Você já pensa em parar?', se: c => c.idade >= 33, peso: 3, volta: 1, ops: [
      { r: 'Só paro quando a perna mandar', ef: [[100, 'Aplausos até dos repórteres.', { t: 8 }]] },
      { r: 'Todo dia. E todo dia eu desisto da ideia', ef: [[100, 'Os mais novos ouviram com atenção.', { g: 8 }]] },
      { r: 'Às vezes, quando ligo para casa', ef: [[100, 'Em casa, comemoraram baixinho.', { f: 9, t: -2 }]] }] },
    { id: 'c-garoto', q: 'Você tem {idade} anos. Como é jogar com quem via na TV?', se: c => c.idade <= 19, peso: 3, ops: [
      { r: 'Peço conselho todo dia', ef: [[100, 'Os veteranos te adotaram.', { g: 11 }]] },
      { r: 'Agora são eles que me veem na TV', ef: [[50, 'Ousado! A torcida adorou.', { t: 11, g: -5 }], [50, 'Te botaram para carregar as bolas o mês todo.', { g: -8, t: 3 }]] }] },
    { id: 'c-tecnico', q: 'Você foi substituído e não cumprimentou o técnico. Por quê?', ops: [
      { r: 'Erro meu. Já pedi desculpa', ef: [[100, 'O técnico confirmou e fez piada.', { g: 8 }]] },
      { r: 'Eu estava bem no jogo', ef: [[50, 'A torcida concorda: não era para sair.', { t: 9, g: -6 }], [50, 'O técnico esfriou com você.', { g: -11 }]] },
      { r: 'Nem percebi', ef: [[100, 'O vídeo mostra que percebeu.', { t: -5 }]] }] },
    { id: 'c-selecao', q: 'Clube ou seleção: onde você é mais feliz?', se: c => c.conv, peso: 2, ops: [
      { r: 'A seleção é o sonho de criança', ef: [[100, 'Sua mãe guardou o recorte do jornal.', { f: 8, t: -3 }]] },
      { r: 'O {clube} é a minha casa', ef: [[100, 'A arquibancada cantou seu nome.', { t: 10 }]] }] },
    { id: 'c-classico', q: 'Vem clássico aí. Algum recado para o rival?', ops: [
      { r: 'Podem preparar o lenço', ef: [[50, 'Ganharam, e você regeu a torcida.', { t: 15 }], [50, 'Perderam. O rival fez a festa com a sua frase.', { t: -11 }]] },
      { r: 'Respeito, mas vamos ganhar', ef: [[100, 'Firme e sem polêmica.', { t: 4, g: 4 }]] }] },
    { id: 'c-juiz', q: 'O que achou da arbitragem?', ops: [
      { r: 'Um assalto', ef: [[50, 'A torcida assinou embaixo.', { t: 9 }], [50, 'Veio multa, e das grandes.', { t: 6, d: -.12 }]] },
      { r: 'Não falo de arbitragem', ef: [[100, 'Capitão aprovou a calma.', { g: 5 }]] }] },
    { id: 'c-salario', q: 'Dizem que você é o mais bem pago do elenco. Vale tudo isso?', se: c => c.ovr >= 74, ops: [
      { r: 'Quem paga acha que vale', ef: [[100, 'Resposta afiada. O grupo achou desnecessária.', { t: 4, g: -7 }]] },
      { r: 'Dou o bicho deste mês aos funcionários', ef: [[100, 'Teve fila para te abraçar no refeitório.', { g: 12, t: 5, d: -.08 }]] },
      { r: 'Salário não se comenta', ef: [[100, 'Assunto encerrado.', { g: 1 }]] }] },
    { id: 'c-noite', q: 'Fotos suas numa festa saíram antes do jogo. Quer comentar?', se: c => c.idade >= 19, ops: [
      { r: 'Era minha folga', ef: [[60, 'Era mesmo. Assunto morreu.', { t: 2 }], [40, 'Era folga, mas às 5 da manhã...', { t: -8 }]] },
      { r: 'Errei, e já conversei em casa', ef: [[100, 'Sua mãe confirmou que conversou. Bastante.', { t: 5, f: 3 }]] },
      { r: 'Quem nunca?', ef: [[50, 'O país inteiro riu junto.', { t: 9 }], [50, 'O técnico não riu.', { g: -9 }]] }] },
  ];
  const TODAS = [...SITUACOES, ...COLETIVAS];

  // Quando cada medidor pesa em campo. ovr: soma no OVR; vaga: multiplica seus minutos; vende: chance extra de o clube vender você
  const BAIXO = 32, ALTO = 75;
  const PESO = {
    t: { baixo: [{ ovr: -1, vende: .35 }, 'Pede sua saída: -1 OVR'], alto: [{ ovr: 1, vende: -.1 }, 'Joga junto: +1 OVR'] },
    g: { baixo: [{ vaga: .75 }, 'Isolou você: menos minutos'], alto: [{ vaga: 1.12 }, 'Joga por você: mais minutos'] },
    f: { baixo: [{ ovr: -2 }, 'Cabeça longe: -2 OVR'], alto: [{ ovr: 1 }, 'Cabeça em paz: +1 OVR'] },
  };
  const estado = (V, k) => V.v[k] < BAIXO ? 'baixo' : V.v[k] >= ALTO ? 'alto' : '';
  const aviso = (V, k) => estado(V, k) ? PESO[k][estado(V, k)][1] : '';

  const nova = () => ({ v: { t: 50, g: 50, f: 60 }, saldo: 0, marcas: {}, usados: {}, log: [], fila: [], total: 0, atual: null, eco: null, promessa: null, antigo: null, crise: false, grito: '' });
  const vida = S => S.vida ??= nova();
  const salario = S => Math.round(M.valor(S) * .15);
  const lim = n => Math.max(0, Math.min(100, Math.round(n)));
  const mexe = (V, k, n) => { const antes = V.v[k]; V.v[k] = lim(antes + n); return V.v[k] - antes; };
  const plural = (n, a, b) => n === 0 ? `Nenhum ${a}` : `${n} ${n === 1 ? a : b}`;

  // Tudo o que as perguntas podem consultar sobre a última temporada
  function contexto(S) {
    const V = vida(S), h = S.hist.at(-1), ant = S.hist.at(-2), x = h.temps.at(-1), p = S.pend, alvo = p.tipo === 'ofertas' && p.modo === 'janela' && p.ops.find(o => o.tipo === 'assinar');
    return { ano: x.ano, idade: x.idade, clube: M.C(h.clube).nome, ovr: S.ovr, j: Math.round(h.j / h.temps.length), g: Math.round(h.g / h.temps.length), pos: x.pos, nota: x.nota, tit: h.tit.length, sobe: h.temps.some(y => y.sobe), cai: h.temps.some(y => y.cai), bola: h.prem.includes('Bola de Ouro'), conv: x.conv === 'principal', mudou: !!ant && ant.clube !== h.clube, longe: M.C(h.clube).pais !== S.pais, ataque: ['CA', 'PE', 'PD'].includes(S.pos), gol: S.pos === 'GOL',
      proposta: alvo ? M.C(alvo.id).nome : '', antigo: V.antigo, fim: p.tipo === 'fim', v: V.v, m: V.marcas, i: x.idade - 16, desde: k => V.marcas[k] == null ? -1 : x.idade - V.marcas[k] };
  }
  const troca = (t, c) => t.replace(/\{(\w+)\}/g, (_, k) => ({ Gols: plural(c.g, 'gol', 'gols'), vezes: `${c.j} ${c.j === 1 ? 'vez' : 'vezes'}` })[k] ?? c[k]);

  function gritos(c, V) {
    if (c.fim) return 'Obrigado por tudo!';
    const l = c.antigo ? ['Promessa não vale nada mesmo.'] : c.tit ? ['Eu tava lá! É campeão!', 'Pode pedir a estátua.'] : c.cai ? ['Que vergonha.', 'Série de baixo, salário de cima.'] : c.sobe ? ['Subimos! Chora, rival!'] : V.v.t < BAIXO ? ['Não veste mais essa camisa!', 'Pede pra sair!'] : c.j < 16 ? ['Cadê ele? Nem joga!', 'Bota o moleque pra jogar, professor.'] : c.nota >= 7.5 ? ['Joga demais!', 'Não vendam ele nunca.', 'Vale cada centavo.'] : c.ataque && c.g < 6 ? ['Até eu fazia aquele gol.', 'Saudade do camisa 9 antigo.'] : V.v.t >= ALTO ? ['Esse é nosso!', 'Raça e respeito.'] : ['Dá pra cobrar mais.', 'Tá devendo, mas eu confio.', 'Ano que vem vai.'];
    return l[Math.floor(Math.random() * l.length)];
  }

  // Antes de jogar a temporada: transforma os medidores em efeito para o motor
  function antes(S) {
    const V = vida(S), e = { ovr: 0, vaga: 1, vende: 0 };
    for (const k in PESO) { const q = estado(V, k); if (q) { const x = PESO[k][q][0]; e.ovr += x.ovr || 0; e.vaga *= x.vaga || 1; e.vende += x.vende || 0; } }
    S.extra = e; V.crise = V.v.t < BAIXO; V.podiaFicar = S.pend.tipo === 'evento' || !!S.pend.ops?.some(o => o.tipo === 'ficar' && !o.luta); V.jogados = S.hist.length;
  }
  // Depois da temporada: reações automáticas e a fila de perguntas
  function depois(S) {
    const V = vida(S); V.eco = V.atual = null; V.antigo = null;
    if (S.hist.length > V.jogados) {
      const h = S.hist.at(-1), ant = S.hist.at(-2), x = h.temps.at(-1), c0 = contexto(S);
      if (c0.mudou) { V.v.t = lim(50 + (V.v.t - 50) * .4); V.v.g = lim(50 + (V.v.g - 50) * .5); }
      if (V.promessa != null) { if (V.promessa !== h.clube && V.podiaFicar) { V.antigo = M.C(V.promessa).nome; mexe(V, 't', -16); } else if (V.promessa === h.clube) mexe(V, 't', 4); }
      V.promessa = null;
      mexe(V, 't', c0.tit * 5 + (c0.sobe ? 6 : 0) - (c0.cai ? 14 : 0) + (x.nota >= 7.5 ? 4 : x.nota < 5.6 ? -9 : x.nota < 6.3 ? -5 : 0) - (c0.tit ? 0 : 6) + (x.pos - x.esp >= 5 ? -5 : 0)); mexe(V, 'g', c0.tit ? 3 : 0); mexe(V, 'f', -3);
      for (const k of ['t', 'g', 'f']) mexe(V, k, (50 - V.v[k]) * (V.v[k] > 50 ? .14 : .04)); // o tempo acalma os extremos
      V.saldo += Math.round(salario(S) * .35 * h.temps.length);
    }
    const c = contexto(S); V.grito = gritos(c, V);
    V.fila = c.fim ? ['msg'] : [...(c.i === 0 || Math.random() < .85 ? ['col'] : []), ...((c.tit || c.cai || c.antigo || c.bola || V.v.t < BAIXO) && Math.random() < .6 ? ['col'] : []), ...(c.i === 0 || Math.random() < .85 ? ['msg'] : [])];
    V.total = V.fila.length; proxima(S);
  }
  // Sorteia a próxima pergunta da fila
  function proxima(S) {
    const V = vida(S), c = contexto(S); V.atual = null;
    while (V.fila.length && !V.atual) {
      const tipo = V.fila.shift(), l = (tipo === 'col' ? COLETIVAS : SITUACOES).filter(s => (!s.se || s.se(c)) && (V.usados[s.id] == null || s.volta && c.idade - V.usados[s.id] >= (s.peso >= 7 ? 1 : 4)));
      let r = Math.random() * l.reduce((n, s) => n + (s.peso || 1), 0); const s = l.find(x => x.peso >= 99) || l.find(x => (r -= x.peso || 1) < 0);
      if (s) { V.usados[s.id] = c.idade; V.atual = { id: s.id, sal: salario(S), txt: troca(s.q || s.msg, c), rs: s.ops.map(o => troca(o.r, c)) }; }
    }
    if (!V.atual) V.antigo = null;
  }
  const situacao = id => TODAS.find(s => s.id === id);
  const custo = (V, o) => Math.round((o.c || 0) * V.atual.sal), pode = (V, o) => custo(V, o) <= V.saldo;

  function responde(S, op) {
    const V = vida(S); if (!V.atual) return null; const { id, sal, txt, rs } = V.atual, s = situacao(id), o = s.ops[op]; if (!o || !pode(V, o)) return null;
    const pago = custo(V, o), idade = contexto(S).idade; let r = Math.random() * 100; const ef = o.ef[Math.max(0, o.ef.findIndex(e => (r -= e[0]) < 0))], x = ef[2], muda = {};
    for (const k of ['t', 'g', 'f']) if (x[k]) { const n = mexe(V, k, x[k]); if (n) muda[k] = n; }
    const tinha = V.saldo; V.saldo = Math.max(0, V.saldo - pago + Math.round((x.d || 0) * sal)); if (V.saldo !== tinha) muda.d = V.saldo - tinha;
    if (o.m) V.marcas[o.m] = idade; if (x.x) delete V.marcas[x.x]; if (o.p) V.promessa = S.clube;
    V.eco = { id, idade, clube: S.clube, txt, r: rs[op], volta: ef[1], muda, p: o.p }; V.log.push(V.eco); if (V.log.length > 60) V.log.shift();
    proxima(S); return V.eco;
  }
  const historia = V => Object.keys(V.marcas).filter(k => MARCAS[k] && !(TROCA[k] && V.marcas[TROCA[k]] != null)).sort((a, b) => V.marcas[a] - V.marcas[b]).map(k => MARCAS[k]);
  function perfil(V) {
    const { t, g, f } = V.v, m = Math.max(t, g, f);
    if (Math.min(t, g, f) >= 62) return ['Exemplo dentro e fora', 'Torcida, elenco e família falam de você do mesmo jeito: com carinho.'];
    if (m < 45) return ['Talento solitário', 'A bola sempre foi mais fácil do que as pessoas.'];
    if (m === f) return ['Família em primeiro lugar', 'O troféu mais importante sempre foi a mesa cheia no domingo.'];
    if (m === t) return ['Ídolo do povo', 'Seu nome continua sendo cantado mesmo depois do último jogo.'];
    return ['Dono do vestiário', 'Quem jogou com você jogaria de novo amanhã.'];
  }
  return { GENTE, MARCAS, SITUACOES, COLETIVAS, vida, antes, depois, contexto, estado, aviso, situacao, custo, pode, responde, historia, perfil };
})();
if (typeof module !== 'undefined') module.exports = Fora;
