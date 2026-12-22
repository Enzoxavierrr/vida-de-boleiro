// Vida fora de campo (em teste): mensagens e regras. A tela fica em fora-tela.js.
// Só lê a carreira. Nada aqui altera OVR, clube, gols ou títulos.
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
    { id: 'chegada', de: 'mkt', msg: 'Bem-vindo! Na apresentação, a torcida quer ver você fazer alguma coisa. Ideias?', se: c => c.mudou, peso: 2, ops: [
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

  // A carreira vira uma lista simples, um item por temporada
  const anos = S => S.hist.flatMap(h => h.temps.map((x, i) => ({ ano: x.ano, idade: x.idade, clube: h.clube, ovr: h.ovr, j: x.j, g: x.g, a: x.a, pos: x.pos, liga: x.liga, nota: x.nota, tit: x.tit.length, sobe: !!h.sobe && i === h.temps.length - 1, cai: !!h.cai && i === h.temps.length - 1 })));
  const chave = S => [S.nome, S.num, S.pos, S.pais, S.hist[0]?.clube, S.hist[0]?.temps[0].j, S.hist[0]?.temps[0].g].join('|');
  const acabou = S => S.pend?.tipo === 'fim';
  const nova = k => ({ k, v: { t: 50, g: 50, f: 60 }, saldo: 0, marcas: {}, usados: {}, log: [], atual: null });
  const salario = a => Math.round(M.valor({ ovr: a.ovr, idade: a.idade }) * .15);
  const lim = n => Math.max(0, Math.min(100, Math.round(n)));
  const mexe = (V, k, n) => { const antes = V.v[k]; V.v[k] = lim(antes + n); return V.v[k] - antes; };

  // Abre a mensagem da próxima temporada. Devolve null se você já respondeu a todas.
  function abre(V, lista, info) {
    const i = V.log.length; if (V.atual) return V.atual; if (i >= lista.length) return null;
    const a = lista[i], ant = lista[i - 1], mudou = !!ant && ant.clube !== a.clube, sal = salario(a);
    if (mudou) { V.v.t = lim(50 + (V.v.t - 50) * .5); V.v.g = lim(50 + (V.v.g - 50) * .6); } // clube novo, recomeço
    mexe(V, 't', a.tit * 4 + (a.sobe ? 5 : 0) - (a.cai ? 9 : 0) + (a.nota >= 7.5 ? 3 : a.nota < 5.5 ? -3 : 0)); mexe(V, 'f', -2);
    V.saldo += Math.round(sal * .35);
    const c = { ...a, i, mudou, v: V.v, m: V.marcas, longe: M.C(a.clube).pais !== info.pais, desde: k => V.marcas[k] == null ? -1 : i - V.marcas[k], fim: info.fim && i === lista.length - 1 };
    const livres = SITUACOES.filter(s => (!s.se || s.se(c)) && (V.usados[s.id] == null || s.volta && i - V.usados[s.id] >= 4));
    let r = Math.random() * livres.reduce((n, s) => n + (s.peso || 1), 0), s = livres.find(x => x.peso >= 99) || livres.find(x => (r -= x.peso || 1) < 0) || livres[0];
    if (s) V.usados[s.id] = i;
    return V.atual = { id: s?.id || null, sal, mudou };
  }
  const situacao = id => SITUACOES.find(s => s.id === id);
  const custo = (V, o) => Math.round((o.c || 0) * V.atual.sal);
  const pode = (V, o) => custo(V, o) <= V.saldo;

  function responde(V, op) {
    const { id, sal, mudou } = V.atual, i = V.log.length;
    if (!id) { V.log.push({ id, mudou }); V.atual = null; return V.log[i]; } // ano tranquilo
    const o = situacao(id).ops[op]; if (!o || !pode(V, o)) return null;
    const pago = custo(V, o); let r = Math.random() * 100; const ef = Math.max(0, o.ef.findIndex(e => (r -= e[0]) < 0)), [, , x] = o.ef[ef], muda = {};
    for (const k of ['t', 'g', 'f']) if (x[k]) { const n = mexe(V, k, x[k]); if (n) muda[k] = n; }
    const antes = V.saldo; V.saldo = Math.max(0, V.saldo - pago + Math.round((x.d || 0) * sal)); if (V.saldo !== antes) muda.d = V.saldo - antes;
    if (o.m) V.marcas[o.m] = i; if (x.x) delete V.marcas[x.x];
    V.log.push({ id, op, ef, muda, mudou }); V.atual = null; return V.log[i];
  }
  const historia = V => Object.keys(V.marcas).filter(k => MARCAS[k] && !(TROCA[k] && V.marcas[TROCA[k]] != null)).sort((a, b) => V.marcas[a] - V.marcas[b]).map(k => MARCAS[k]);
  function perfil(V) {
    const { t, g, f } = V.v, m = Math.max(t, g, f);
    if (Math.min(t, g, f) >= 65) return ['Exemplo dentro e fora', 'Torcida, elenco e família falam de você do mesmo jeito: com carinho.'];
    if (m < 45) return ['Talento solitário', 'A bola sempre foi mais fácil do que as pessoas.'];
    if (m === f) return ['Família em primeiro lugar', 'O troféu mais importante sempre foi a mesa cheia no domingo.'];
    if (m === t) return ['Ídolo do povo', 'Seu nome continua sendo cantado mesmo depois do último jogo.'];
    return ['Dono do vestiário', 'Quem jogou com você jogaria de novo amanhã.'];
  }
  // Carreira de exemplo, para testar sem mexer na sua
  function exemplo() {
    const S = M.nova({ nome: 'Exemplo', num: 10, pe: 'Direita', pos: 'CA', pais: 'BRA', ritmo: 'intensa' }); let n = 0;
    while (S.pend.tipo !== 'fim' && n++ < 200) S.pend.tipo === 'evento' ? M.escolheEvento(S, Math.random() < .5 ? 0 : 1) : M.escolheOferta(S, Math.floor(Math.random() * S.pend.ops.length));
    return { anos: anos(S), pais: S.pais, fim: true };
  }
  return { GENTE, MARCAS, SITUACOES, anos, chave, acabou, nova, abre, situacao, custo, pode, responde, historia, perfil, exemplo };
})();
if (typeof module !== 'undefined') module.exports = Fora;
