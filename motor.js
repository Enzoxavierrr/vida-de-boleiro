// Regras da simulação, sem nada de tela. S é o estado da carreira, um JSON simples.
const Motor = (() => {
  const D = typeof module !== 'undefined' ? require('./dados.js') : { JOGO, PAISES, TORNEIOS, CONTINENTAIS, TIRA_TEIMA, INTERCONTINENTAL, TORNEIOS_SELECAO, TACAS, PREMIOS, ESTADUAIS, NORDESTE, CLUBES, POSICOES, EVENTOS, CONQUISTAS };
  const r = (a = 0, b = 1) => a + Math.random() * (b - a), int = (a, b) => Math.floor(r(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), nor = s => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.73 * s;
  const mapa = new Map(D.CLUBES.map(c => [c.id, c])), C = id => mapa.get(id), pais = id => D.PAISES.find(p => p.id === id);
  const div = (S, id) => S.div[id] || C(id).div;
  const liga = (S, id) => D.TORNEIOS[C(id).pais].ligas[div(S, id) - 1];
  const CHAMPIONS_DURA = 4;   // quanto o seu clube perde de força na Champions; mais alto, mais difícil
  const IDADE_PARAR = 36, IDADE_FIM = 45;   // a partir de quando você pode parar, e o limite do jogo
  // Gigantes da Europa: força 86 ou mais. Passam a procurar você a partir de 76 de OVR.
  // Volta para casa: quem já foi craque recebe, no fim da carreira, o convite do clube onde começou
  const VOLTA_IDADE = 33, VOLTA_OVR = 91;
  const LUTA = .35; // parte dos jogos que você perde ao ficar num clube que não conta com você
  const OVR_GIGANTE = 76, gigante = c => c.forca >= 86 && pais(c.pais).conf === 'EURO';

  // Quanto você joga, de 0 a 1. A partir de 84 de OVR, craque é titular em qualquer clube.
  const vaga = (S, id) => Math.max(S.ovr >= 84 ? Math.min(.95, .66 + (S.ovr - 84) * .035) : 0, vagaBase(S, id));
  const vagaBase = (S, id) => clamp(S.idade <= 18 ? .62 + (S.ovr - C(id).forca) * .024 : .6 + (S.ovr - C(id).forca) * .055, S.ovr >= OVR_GIGANTE - 1 && gigante(C(id)) ? .4 : S.idade <= 19 && S.clube === id ? .25 : .1, .95);
  const valor = S => 1e5 * Math.exp((S.ovr - 50) * .165) * (S.idade < 24 ? 1.2 : S.idade < 30 ? 1 : S.idade < 33 ? .55 : S.idade < 36 ? .3 : .15);
  // Perto do topo, evoluir fica cada vez mais difícil: a partir de ALTO, cada ponto ganho vale menos. Passar de 93 é coisa rara.
  const ALTO = 85, sobeOvr = (S, d) => { for (let v = S.ovr; ; ) { if (d <= 0 || v >= 99) return clamp(d < 0 ? v + d : v, 40, 99); const p = Math.min(d, .25); v += p * clamp((97 - v) / (97 - ALTO), .05, 1); d -= p; } };
  const anos = S => D.JOGO.ritmos[S.ritmo].anos;

  function nova(f) {
    const S = { v: 2, ...f, idade: 16, ano: D.JOGO.anoInicial, ovr: 50, pot: Math.round(77 + 17 * Math.random() ** 1.4), clube: null, emp: null, div: {}, hist: [], sel: { j: 0, g: 0, a: 0, tit: [] }, usados: [], idolo: Math.random() < D.JOGO.idolo ? 1 : 0, tmp: 0, min: 0, titular: 0, cont: null, super: null, pico: 50, picoV: 0, pend: null };
    let l = D.CLUBES.filter(c => c.pais === S.pais && c.forca <= 78 && c.div <= 2 && !c.filial);
    if (l.length < 3) l = D.CLUBES.filter(c => c.pais === S.pais);
    // Um dos quatro convites da base é sempre de um dos seis maiores do país; os outros são sorteados
    const g = pick(D.CLUBES.filter(c => c.pais === S.pais && c.div === 1).sort((a, b) => b.forca - a.forca).slice(0, 6)); l = l.filter(c => c !== g);
    const ops = [{ id: g.id, tipo: 'assinar' }]; while (ops.length < 4 && l.length) { const c = pick(l); l = l.filter(x => x !== c); ops.push({ id: c.id, tipo: 'assinar' }); }
    // Na base, os dois clubes menores já dão jogos; os dois maiores apostam na sua formação
    [...ops].sort((a, b) => C(a.id).forca - C(b.id).forca).forEach((o, i) => o.papel = i < 2 ? 'rotacao' : 'promessa');
    S.pend = { tipo: 'ofertas', modo: 'base', ops };
    return S;
  }

  function ofertas(S, n, extra = () => true) {
    const casa = S.emp ?? S.clube, aqui = C(casa)?.pais;
    return D.CLUBES.filter(c => c.id !== S.clube && c.id !== casa && !c.filial && extra(c)).map(c => ({ c, s: -Math.abs(c.forca - S.ovr - 1.5) + nor(3) + (c.pais === aqui ? 1.5 : 0) + (c.pais === S.pais ? (S.idade >= 30 ? 3 : 1) : 0) - (c.pais !== S.pais && S.idade < 18 ? 20 : 0) })).sort((a, b) => b.s - a.s).slice(0, n).map(x => ({ id: x.c.id, tipo: 'assinar' }));
  }

  // Foco (S.foco): o jogador muda quando quiser no painel, e vale até mudar de novo. Sem foco, a temporada é equilibrada.
  const IDOLO = 3; // temporadas com foco na torcida até virar ídolo
  const fas = S => S.fas?.id === S.clube ? S.fas.n : 0;
  const eIdolo = S => S.clube != null && S.emCasa === S.clube;
  function escolheOferta(S, i) {
    const o = S.pend.ops[i];
    if (o.tipo === 'parar') return encerra(S);
    if (o.tipo === 'emprestimo') S.emp = S.emp ?? S.clube; else if (o.tipo !== 'renovar') S.emp = null;
    if (o.tipo === 'casa') S.emCasa = o.id; // em casa, o clube não vende nem dispensa você
    if (o.luta) S.min = LUTA; // o clube queria vender ou dispensar: ficar custa parte dos jogos
    S.papel = o.papel; S.clube = o.id; periodo(S);
  }
  // Devolve qual resultado saiu, para a tela destacar.
  function escolheEvento(S, i) {
    const e = D.EVENTOS.find(x => x.id === S.pend.id), op = e.ops[i]; let k = -1;
    if (op.sair) { S.clube = S.pend.sair; S.papel = S.pend.papel; S.emp = null; }
    else {
      let n = Math.random() * 100; k = op.ef.length - 1;
      for (let j = 0; j < op.ef.length; j++) { if (n < op.ef[j].p) { k = j; break; } n -= op.ef[j].p; }
      const x = op.ef[k]; S.ovr = sobeOvr(S, x.ovr || 0); if (x.ovr > 0) S.pot = Math.min(97, S.pot + x.ovr * .7); S.tmp = x.tmp || 0; S.min = x.min || 0; S.titular = x.titular || 0;
    }
    periodo(S); return k;
  }

  function periodo(S) {
    const h = { idade: S.idade, clube: S.clube, emp: S.emp != null, ovr: Math.round(S.ovr + S.tmp), j: 0, g: 0, a: 0, sg: 0, tit: [], prem: [], temps: [], sobe: 0, cai: 0 };
    for (let y = 0; y < anos(S) && S.idade < IDADE_FIM + 1; y++) temporada(S, h);
    S.tmp = S.min = S.titular = 0; S.hist.push(h);
    if (S.foco === 'torcida' && S.emp == null) { S.fas = { id: S.clube, n: fas(S) + anos(S) }; if (S.fas.n >= IDOLO) S.emCasa = S.clube; }
    proximo(S); if (S.foco === 'torcida' && eIdolo(S)) S.foco = null; // chegou lá: volta ao equilíbrio
  }

  // Mata-mata: devolve a fase em que o seu clube parou, ou 'Campeão'. l = [[id, força do dia]]
  const FASE = { 2: 'Vice', 4: 'Semifinal', 8: 'Quartas de final', 16: 'Oitavas de final', 32: 'Fase de 32', 64: 'Fase de 64' };
  const vence = (a, b) => Math.random() < 1 / (1 + Math.exp((b[1] - a[1]) / 5));
  function mata(l, meu) {
    l = [...l].sort((a, b) => b[1] - a[1]);
    while (l.length > 1) {
      let k = 2; while (k < l.length) k *= 2;
      const passa = l.slice(0, k - l.length), resto = l.slice(k - l.length).map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      for (let i = 0; i < resto.length; i += 2) passa.push(vence(resto[i], resto[i + 1]) ? resto[i] : resto[i + 1]);
      if (!passa.some(x => x[0] === meu)) return FASE[k];
      l = passa;
    }
    return 'Campeão';
  }
  const gols = m => { let n = 0, p = Math.random(), L = Math.exp(-m); while (p > L && n < 9) { n++; p *= Math.random(); } return n; };
  // Pontos corridos, jogo a jogo. Devolve [id, pontos, vitórias, empates, derrotas, saldo] do primeiro ao último.
  function campeonato(l, turnos) {
    const t = l.map(([id]) => [id, 0, 0, 0, 0, 0, 0]);
    for (let a = 0; a < l.length; a++) for (let b = 0; b < l.length; b++) {
      if (a === b || (turnos === 1 && (a + b) % 2 === (a < b ? 1 : 0))) continue;
      const d = l[a][1] - l[b][1] + 2.5, x = gols(1.25 * Math.exp(d * .04)), y = gols(1.25 * Math.exp(-d * .04)), A = t[a], B = t[b];
      A[5] += x - y; B[5] += y - x; A[6] += x; B[6] += y;
      if (x > y) { A[1] += 3; A[2]++; B[4]++; } else if (x < y) { B[1] += 3; B[2]++; A[4]++; } else { A[1]++; B[1]++; A[3]++; B[3]++; }
    }
    return t.sort((a, b) => b[1] - a[1] || b[2] - a[2] || b[5] - a[5] || b[6] - a[6]).map(x => x.slice(0, 6));
  }
  const daDiv = (S, p, d) => D.CLUBES.filter(x => x.pais === p && div(S, x.id) === d);
  const nivelVaga = (p, pos) => { const i = D.TORNEIOS[p].vagas.findIndex(v => pos <= v); return i < 0 ? null : i; };

  // Só entram no jogo torneios e prêmios com foto em TACAS ou PREMIOS (dados.js)
  const foto = n => D.TACAS[n] || D.PREMIOS[n] || D.PREMIOS[n.split(' ')[0]];

  // "da Copa do Mundo", "do Brasileirão Série A"
  const de = n => (/^(Olimpíadas)/.test(n) ? 'das ' : /^(Brasileirão|Campeonato|Mundial|Sul-Americano|Europeu)/.test(n) ? 'do ' : 'da ') + n;

  // Seleção: base, Olimpíadas e principal. x.sels guarda [torneio, fase, gols] de cada convocação para torneio.
  function selecao(S, x, j, ovr, P) {
    const p = pais(S.pais), T = D.TORNEIOS_SELECAO, ano = S.ano, s = S.sel, conf = p.conf, dentro = folga => ovr + nor(1.5) > p.forca - folga;
    // Chance de passar de cada fase: pesa a força do país e, mais ainda, a sua
    const chance = clamp(.54 + (p.forca - 80) * .016 + (ovr - 80) * .01, .34, .84);
    const disputa = (nome, fases, meta, ajuste = 0) => {
      if (!foto(nome)) return;
      let k = 0; while (k < fases.length && Math.random() < (k === 0 && fases.length > 2 ? .84 : chance + ajuste)) k++;
      const fase = k === fases.length ? 'Campeão' : fases[k], n = fases.length > 2 ? 3 + Math.min(k, fases.length - 1) : 1;
      let g = 0; for (let i = 0; i < n; i++) g += gols(P.g * 1.15 * clamp(1 + (ovr - p.forca + 4) * .03, .6, 1.5) * clamp(faseDe(ovr) * .65, .8, 1.7));
      s.j += n; s.g += g; s.a += gols(n * P.a); x.sels.push([nome, fase, g]);
      if (fase === 'Campeão') { s.tit.push(nome); if (nome === T.continental[conf]) s.cont = ano; }
      if (g >= meta && Math.random() < .75) x.prem.push('Artilheiro ' + de(nome));
      if (['Campeão', 'Vice'].includes(fase) && n > 1 && ovr >= p.forca - 2 && Math.random() < .3) x.prem.push('Craque ' + de(nome));
    };
    const MATA = ['Quartas de final', 'Semifinal', 'Vice'];
    if (S.idade <= 20 && j >= 5 && dentro(27)) {
      x.conv = 'sub-20'; if (ano % 2) { if (T.sub20[conf]) disputa(T.sub20[conf], ['Fase de grupos', 'Semifinal', 'Vice'], 4); if (Math.random() < .7) disputa('Mundial Sub-20', ['Fase de grupos', 'Oitavas de final', ...MATA], 4); }
    }
    if (S.idade <= 23 && ano % 4 === 0 && j >= 10 && dentro(17) && Math.random() < .6) { x.conv = 'olímpica'; disputa('Olimpíadas', ['Fase de grupos', ...MATA], 4); }
    if (j < 12 || !dentro(8)) return;
    x.conv = 'principal'; const q = int(4, 8); s.j += q; s.g += gols(q * P.g * faseDe(ovr) * r(.45, .85)); s.a += gols(q * P.a);
    if (ano % 4 === 2) disputa('Copa do Mundo', ['Fase de grupos', 'Fase de 32', 'Oitavas de final', ...MATA], 4);
    if (T.anoContinental[conf](ano)) disputa(T.continental[conf], ['Fase de grupos', ...MATA], 3);
    if (conf === 'EURO' && ano % 2) disputa('Liga das Nações', ['Quartas de final', 'Semifinal', 'Vice'], 3, -.08);
    if (T.finalissima.includes(conf) && s.cont === ano - 1) disputa('Finalíssima', ['Vice'], 3);
  }

  // EFEITO VOCÊ. O clube fica mais forte de dois jeitos:
  // 1) na hora: efeito() soma força conforme o seu OVR passa o do elenco e o quanto você joga (t, de 0 a 1);
  // 2) com o tempo: S.imp[clube] cresce a cada temporada boa e some aos poucos depois que você sai.
  const forte = (S, id) => C(id).forca + (S.imp?.[id] || 0);
  // Nas divisões de baixo, o time em volta não acompanha: o seu efeito tem um limite menor.
  const baixo = (S, id) => div(S, id) > 1;
  const efeito = (S, id, ovr, t) => t * clamp(3.2 + (ovr - C(id).forca) * .42, 0, baixo(S, id) ? 4.5 : 7.5);
  function evolui(S, id, ovr, t, nota) {
    S.imp ??= {}; for (const k in S.imp) if (+k !== +id) { S.imp[k] = Math.round(S.imp[k] * 7) / 10; if (S.imp[k] < .5) delete S.imp[k]; }
    const alvo = Math.max(0, (ovr - C(id).forca) * .55) + Math.max(0, nota - 6.5) * 1.5, n = S.imp[id] || 0;
    S.imp[id] = Math.round(clamp(n + (alvo - n) * .4 * (alvo > n ? t : .5), 0, baixo(S, id) ? 5 : 9) * 10) / 10;
  }
  // Colocação esperada sem você e com você, e a chance de título. Serve só para o teste.js medir: o jogo não mostra, para não estragar a surpresa.
  function previsao(S, id) {
    const c = C(id), d = div(S, id), l = daDiv(S, c.pais, d), t = vaga(S, id), F = forte(S, id) + efeito(S, id, S.ovr, t), n = 80; let tit = 0;
    for (let i = 0; i < n; i++) if (campeonato(l.map(q => [q.id, (q.id === id ? F : forte(S, q.id)) + nor(1.8)]), l.length >= 30 || d === 3 ? 1 : 2)[0][0] === id) tit++;
    return { sem: l.filter(q => q.forca > c.forca).length + 1, com: l.filter(q => q.id !== id && forte(S, q.id) > F).length + 1, tit: Math.round(100 * tit / n) };
  }
  // CORRIDAS DOS PRÊMIOS. Cada lista guarda os adversários como [clube, valor], do maior para o menor; "eu" é o seu valor.
  // x.art: gols no campeonato. x.chu: Chuteira de Ouro, gols no campeonato vezes o peso da liga. x.bola: pontos da Bola de Ouro.
  const GRANDES = ['ING', 'ESP', 'ITA', 'ALE', 'FRA'], pesoLiga = p => GRANDES.includes(p) ? 2 : 1.5;
  const BOLA = { 'Copa do Mundo': 30, 'Champions League': 25, Libertadores: 18, 'Mundial de Clubes': 12, 'Copa América': 15, Eurocopa: 15 };
  // Sua colocação. Abaixo do último da lista, estima pela distância (passo = quanto separa um do outro)
  const lugar = (eu, l, passo) => { const n = l.filter(q => q[1] > eu).length; return n < l.length ? n + 1 : n + Math.max(1, Math.ceil((l[l.length - 1][1] - eu) / passo)); };
  function corridas(S, x, l, ovr, P, conf) {
    const c = C(S.clube), v = {}, cai = (a, b) => b[1] - a[1], linha = S.pos !== 'GOL', media = l.reduce((s, q) => s + q.forca, 0) / l.length, rod = x.tab[0][2] + x.tab[0][3] + x.tab[0][4];
    const fora = D.CLUBES.filter(q => q.id !== c.id && q.pais !== c.pais && GRANDES.includes(q.pais) && q.forca >= 83), sorteia = n => fora.map(q => [Math.random(), q.id]).sort((a, b) => a[0] - b[0]).slice(0, n).map(q => q[1]);
    x.gl = Math.round(x.g * .8);
    if (linha) {
      x.art = l.filter(q => q.id !== c.id).map(q => [q.id, Math.max(3, Math.round((12 + (q.forca - media) * .22 + nor(3)) * (.6 + .4 * rod / 38)))]).sort(cai).slice(0, 4);
      v.art = x.gl >= x.art[0][1];
      // Bola e Chuteira de Ouro são só para quem joga a primeira divisão
      if (x.div === 1) { const peso = pesoLiga(c.pais); x.chu = { eu: x.gl * peso, peso, l: [...sorteia(4).map(id => [id, 2 * Math.round(clamp(28 + nor(10), 16, 50))]), [x.art[0][0], x.art[0][1] * peso]].sort(cai).slice(0, 4) };
      v.chu = x.chu.eu >= x.chu.l[0][1]; }
    }
    if (x.div > 1) return v;
    // Bola de Ouro: nota, gols e assistências, títulos, peso da liga e OVR. Na defesa, cada gol vale mais; no gol, contam os jogos sem sofrer.
    const seus = [...x.tit, ...x.sels.filter(q => q[1] === 'Campeão').map(q => q[0])].filter(foto), prod = linha ? (x.g + .7 * x.a) * .8 * clamp(.48 / (P.g + .7 * P.a), 1, 2.6) : x.sg * 1.6;
    const partes = [['Nota', clamp((x.nota - 6) * 12, 0, 36)], [linha ? 'Gols e assistências' : 'Sem sofrer gol', Math.min(40, prod)], ['Títulos', Math.min(60, seus.reduce((s, n) => s + (BOLA[n] || (n === x.liga ? (GRANDES.includes(c.pais) ? 12 : 9) : 4)), 0))], ['Liga', GRANDES.includes(c.pais) ? 14 : conf === 'SULA' ? 8 : 4], ['OVR', clamp((ovr - 75) * 1.2, 0, 28)]].map(q => [q[0], Math.round(q[1])]);
    x.bola = { eu: partes.reduce((s, q) => s + q[1], 0), partes, l: sorteia(4).map((id, i) => [id, Math.round(clamp(112 - i * 4 + nor(24), 50, 170))]).sort(cai) };
    v.bola = x.j >= 18 && x.bola.eu >= x.bola.l[0][1];
    return v;
  }
  // Quanto o OVR multiplica os gols: 72 é o normal, 90 faz mais que o dobro
  // Papel que o clube oferece. Vale até a próxima janela: garante um mínimo de jogos, e a promessa evolui mais rápido.
  const PISO = { idolo: .82, estrela: .82, titular: .62, rotacao: .35 }, TREINO_PROMESSA = .85;
  const papel = (S, o) => { if (o.luta) return 'fora'; if (o.tipo === 'casa' || o.id === S.emCasa) return 'idolo'; const v = vaga(S, o.id) + nor(.06); return v >= .8 ? 'estrela' : v >= .55 ? 'titular' : S.idade <= 21 ? 'promessa' : 'rotacao'; };
  const faseDe = ovr => clamp(Math.exp((ovr - 72) * .036 + Math.max(0, ovr - 82) * .022), .5, 2.9);
  function temporada(S, h) {
    const c = C(S.clube), P = D.POSICOES[S.pos], T = D.TORNEIOS[c.pais], conf = pais(c.pais).conf, ovr = S.ovr + S.tmp + (S.extra?.ovr || 0), dif = ovr - c.forca; // S.extra só existe na carreira completa (fora.js)
    let t = Math.min(.95, (S.titular ? .92 : Math.max(vaga(S, S.clube), PISO[S.papel] || 0) * (1 - S.min)) * (S.extra?.vaga ?? 1));
    if (S.foco === 'evoluir') t *= .82; // mais treino, menos jogo
    if (Math.random() < .1 + Math.max(0, S.idade - 30) * .02) t *= r(.6, .88);
    const j = Math.max(1, Math.round(48 * t * r(.85, 1))), nivel = clamp(1 + Math.max(dif, -7) * .028 + nor(.15), .35, 1.9), fase = faseDe(ovr), conta = m => Math.max(0, Math.round(j * m * nivel * fase + nor(Math.sqrt(j * m + .01) * .6)));
    const g = conta(P.g), a = conta(P.a), sg = S.pos === 'GOL' ? Math.round(j * clamp(.3 * nivel, .08, .55)) : 0;
    // Nota: o que você produziu por jogo, o seu nível e como você se saiu perto do elenco. Quanto mais defensivo, mais pesa o nível.
    const base = P.g + .7 * P.a, ataque = clamp(base / .4, 0, 1), nota = 6.45 + 1.5 * ataque * Math.log(clamp((g + .7 * a) / j / base, .45, 3)) + (ovr - 72) * (.02 + .045 * (1 - ataque)) + (nivel - 1) * (1.2 + 1.2 * (1 - ataque));
    h.j += j; h.g += g; h.a += a; h.sg += sg;

    let embalo = [null, 0]; // o rival que vem embalado na temporada
    // Clubes: quem está forte e com você em campo ganha mais
    const F = forte(S, c.id) + efeito(S, c.id, ovr, t) + (S.foco === 'titulo' ? 2.2 : 0), d = div(S, c.id), dia = (x, s = 2) => [x.id, (x.id === c.id ? F : forte(S, x.id) + (x.id === embalo[0] ? embalo[1] : 0)) + nor(s)];
    const x = { ano: S.ano, idade: S.idade, j, g, a, sg, nota: Math.round(clamp(nota, 4, 9.9) * 10) / 10, liga: T.ligas[d - 1], div: d, copas: [], tit: [], prem: [], sels: [] };
    const joga = (nome, l) => { if (!foto(nome)) return false; const f = mata(l, c.id); x.copas.push([nome, f]); if (f === 'Campeão') x.tit.push(nome); return f === 'Campeão'; };
    const doPais = D.CLUBES.filter(q => q.pais === c.pais && !q.filial), l = daDiv(S, c.pais, d);
    x.esp = l.filter(q => q.forca > c.forca).length + 1; x.com = l.filter(q => q.id !== c.id && forte(S, q.id) > F).length + 1; // esperado sem você e com você
    // Todo ano um dos quatro rivais mais fortes monta um time para brigar pelo título com o seu, em qualquer divisão
    if (x.com === 1) { const q = pick(l.filter(q => q.id !== c.id).sort((p, q) => forte(S, q.id) - forte(S, p.id)).slice(0, 4)); embalo = [q.id, Math.max(0, F - forte(S, q.id) + r(-4, 2))]; }

    const eraSuper = S.super === c.id, cont = S.cont && S.cont.id === c.id ? S.cont.n : d === 1 ? nivelVaga(c.pais, x.esp) : null; S.super = null; S.cont = null;
    if (eraSuper && T.supercopa) joga(T.supercopa, [dia(c), dia(doPais.filter(q => q !== c).sort((p, q) => q.forca - p.forca)[int(0, 2)])]);
    if (c.uf) {
      const uf = doPais.filter(q => q.uf === c.uf).map(q => dia(q)); while (uf.length < 8) uf.push([-uf.length, 52 + nor(3)]);
      joga(D.ESTADUAIS[c.uf], uf);
      if (D.NORDESTE.includes(c.uf)) joga('Copa do Nordeste', doPais.filter(q => D.NORDESTE.includes(q.uf)).map(q => dia(q)));
    }

    x.tab = campeonato(l.map(q => dia(q, 1.8)), l.length >= 30 || d === 3 ? 1 : 2);
    x.pos = x.tab.findIndex(q => q[0] === c.id) + 1; if (x.pos === 1) x.tit.push(x.liga);

    let ganhouCopa = false;
    for (const nome of T.copas) if (joga(nome, (nome === 'Leagues Cup' ? D.CLUBES.filter(q => pais(q.pais).conf === 'NORTE') : doPais).map(q => dia(q, 3)))) ganhouCopa = true;

    let vagaCont = d === 1 ? nivelVaga(c.pais, x.pos) : null; const nomes = D.CONTINENTAIS[conf], melhor = n => vagaCont = vagaCont == null ? n : Math.min(vagaCont, n);
    if (ganhouCopa) melhor(Math.min(conf === 'EURO' ? 1 : 0, nomes.length - 1));
    if (cont != null && nomes[cont]) {
      const n = conf === 'SULA' || conf === 'EURO' ? 32 : 16, rk = D.CLUBES.filter(q => q !== c && pais(q.pais).conf === conf && div(S, q.id) === 1).map(q => [q.forca + nor(3), q]).sort((p, q) => q[0] - p[0]).map(q => q[1]);
      const duro = nomes[cont] === 'Champions League' ? CHAMPIONS_DURA : 0;
      if (joga(nomes[cont], [c, ...rk.slice(cont * n, cont * n + n - 1)].map(q => { const [id, f] = dia(q); return [id, id === c.id ? f - duro : f]; }))) {
        melhor(0); if (cont === 0) S.mundial = { id: c.id, ano: S.ano }; const rival = (cf, pula) => dia(D.CLUBES.filter(q => q !== c && pais(q.pais).conf === cf).sort((p, q) => q.forca - p.forca)[int(pula, pula + 7)]);
        if (cont < 2 && D.TIRA_TEIMA[conf]) joga(D.TIRA_TEIMA[conf], [dia(c), rival(conf, 0)]);
        if (cont === 0) joga(D.INTERCONTINENTAL, [dia(c), rival(conf === 'EURO' ? 'SULA' : 'EURO', 0)]);
      }
    }
    // Mundial de Clubes, de quatro em quatro anos: campeões continentais recentes e alguns dos mais fortes
    if (S.ano % 4 === 1) {
      const V = { EURO: 14, SULA: 7, NORTE: 6, ASIA: 5 }, fortes = cf => D.CLUBES.filter(q => pais(q.pais).conf === cf && div(S, q.id) === 1).sort((p, q) => q.forca - p.forca).slice(0, V[cf]);
      const dentro = (S.mundial && S.mundial.id === c.id && S.ano - S.mundial.ano <= 4) || (fortes(conf).includes(c) && Math.random() < .6);
      if (dentro) joga('Mundial de Clubes', [c, ...Object.keys(V).flatMap(fortes).filter(q => q !== c).slice(0, 31)].map(q => dia(q)));
    }
    if (vagaCont != null) { S.cont = { id: c.id, n: vagaCont }; x.vaga = nomes[vagaCont]; }
    if (ganhouCopa || (d === 1 && x.pos === 1)) S.super = c.id;

    // Acesso e queda em todos os países com mais de uma divisão
    const sobe = [];
    for (const [p, TT] of Object.entries(D.TORNEIOS)) if (TT.sobem) {
      const o = {}; TT.ligas.forEach((_, i) => o[i + 1] = p === c.pais && i + 1 === d ? x.tab.map(q => q[0]) : daDiv(S, p, i + 1).map(q => dia(q, 3.6)).sort((u, v) => v[1] - u[1]).map(q => q[0]));
      for (let i = 1; i < TT.ligas.length; i++) { o[i].slice(-TT.sobem).forEach(id => sobe.push([id, i + 1])); o[i + 1].filter(id => !C(id).filial).slice(0, TT.sobem).forEach(id => sobe.push([id, i])); }
    }
    for (const [id, n] of sobe) { if (id === c.id) { if (n < d) x.sobe = h.sobe = 1; else x.cai = h.cai = 1; } S.div[id] = n; }

    evolui(S, c.id, ovr, t, x.nota);
    selecao(S, x, j, ovr, P);

    // Prêmios individuais: quem lidera cada corrida leva
    const venceu = corridas(S, x, l, ovr, P, conf), foiLonge = x.copas.some(q => nomes.includes(q[0]) && ['Campeão', 'Vice', 'Semifinal'].includes(q[1]));
    if (venceu.art) x.prem.push('Artilheiro ' + de(x.liga));
    if (venceu.chu) x.prem.push('Chuteira de Ouro');
    if (S.pos !== 'GOL' && cont != null && foiLonge && g >= 20 && Math.random() < .45) x.prem.push('Artilheiro ' + de(nomes[cont]));
    if (j >= 25 && x.nota >= 7.6 && x.pos <= 5 && Math.random() < .6) x.prem.push('Craque ' + de(x.liga));
    if (venceu.bola) x.prem.push('Bola de Ouro');
    x.tit = x.tit.filter(foto); h.tit.push(...x.tit); h.prem.push(...x.prem); h.temps.push(x);

    // Evolução
    const i = S.idade; if (x.nota >= 6.8 && i <= 31) S.pot += r(.4, 1.2) * (x.nota >= 7.6 ? 1.4 : 1) * clamp((93 - S.pot) / 12, 0, 1); // temporada boa aumenta o potencial
    const falta = Math.max(-2, S.pot - S.ovr), treino = { evoluir: .15, titulo: -.12 }[S.foco] || 0, uso = (1 + treino) * Math.max(S.papel === 'promessa' ? TREINO_PROMESSA : 0, .5 + .7 * (gigante(c) ? Math.max(t, .7) : t)); // treinar num gigante faz crescer mesmo no banco
    S.ovr = sobeOvr(S, (i <= 19 ? falta * r(.14, .26) * uso : i <= 24 ? falta * r(.12, .26) * uso : i <= 29 ? falta * .16 * uso + r(-.4, .8) : (i <= 33 ? r(-1.4, .4) : i <= 36 ? r(-2.2, -.2) : i <= 39 ? r(-3, -.8) : r(-4.2, -1.6)) + (x.nota >= 7 ? .4 : 0) + (i > 24 ? treino : 0)));
    S.pico = Math.max(S.pico, Math.round(S.ovr)); S.picoV = Math.max(S.picoV, valor(S));
    S.idade++; S.ano++;
  }

  // Monta a próxima decisão. Quase tudo aqui é sorteio, para uma carreira não repetir a outra.
  function proximo(S) {
    sorteiaDecisao(S); volta(S); const p = S.pend;
    if (p.tipo === 'ofertas') for (const o of p.ops) { if (o.id != null) o.papel = papel(S, o); } else if (p.tipo === 'evento') p.papel = papel(S, { id: p.sair });
  }
  function volta(S) {
    const p = S.pend, id = S.hist[0].clube; if (p.tipo !== 'ofertas' || p.modo === 'retorno' || S.idade < VOLTA_IDADE || S.pico < VOLTA_OVR || S.clube === id) return;
    const ops = p.ops.filter(o => o.id !== id), sobra = ops.findLastIndex(o => o.tipo === 'assinar' && o.id !== p.gigante); if (ops.length > 3 && sobra >= 0) ops.splice(sobra, 1); // continuam quatro cartas
    const k = ops.findIndex(o => o.tipo === 'parar'); ops.splice(k < 0 ? ops.length : k, 0, { id, tipo: 'casa' });
    p.ops = ops; if (p.gigante === id) delete p.gigante; if (!S.chamou) p.volta = S.chamou = id; // na primeira vez, o convite é a manchete
  }
  function sorteiaDecisao(S) {
    if (S.idade > IDADE_FIM) return encerra(S);
    const casa = S.emp ?? S.clube, sorte = p => Math.random() < p, mistura = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const emprestimos = n => ofertas(S, n, c => c.pais === C(casa).pais && c.forca < C(casa).forca).map(o => ({ ...o, tipo: 'emprestimo' }));
    // Junta propostas sem repetir clube e sem passar do limite de cartas
    const junta = (l, max) => l.filter((o, k) => l.findIndex(x => x.id === o.id) === k).slice(0, max);
    // Toda janela tem quatro cartas. As propostas que faltam vêm de três caminhos: um clube mais forte, um onde você joga e um de outro país
    const aqui = C(casa); let todas; const caminho = f => mistura(todas.filter(o => f(o.c) && Math.abs(o.c.forca - S.ovr + 1) <= 13).slice(0, 6)).slice(0, 1).map(o => ({ id: o.id, tipo: 'assinar' }));
    const completa = (l, n) => (todas = ofertas(S, 999).map(o => ({ ...o, c: C(o.id) })), junta([...l, ...mistura([caminho(c => c.forca > aqui.forca && c.forca >= S.ovr + 1), caminho(c => c.forca <= S.ovr - 2), S.idade >= 18 ? caminho(c => c.pais !== aqui.pais) : []]).flat(), ...todas.slice(0, 8).map(o => ({ id: o.id, tipo: 'assinar' }))], n));
    S.fora = C(S.clube).pais !== S.pais; S.menor = C(S.clube).forca < 74 && S.idade <= 29; // em clube menor aparecem as escolhas de evolução

    if (S.emp != null) {
      const l = [...ofertas(S, 1), ...(sorte(.6) ? [{ id: S.clube, tipo: 'renovar' }] : []), ...(sorte(.35) ? emprestimos(1) : [])];
      return void (S.pend = { tipo: 'ofertas', modo: 'retorno', ops: [...completa(mistura(l), 3), { id: casa, tipo: 'voltar' }] });
    }
    // Ídolo: enquanto não sair do clube da base, ele nunca vende nem dispensa você
    const idolo = S.emCasa === casa || S.idolo && S.hist.every(h => h.clube === casa);
    if (!idolo && S.idade >= 33 && (S.ovr < C(casa).forca - 7 || S.ovr < 60)) return void (S.pend = { tipo: 'ofertas', modo: 'fim', ops: [...completa([], 2), { id: casa, tipo: 'ficar', luta: 1 }, { tipo: 'parar' }] });

    const ev = D.EVENTOS.filter(e => !S.usados.some(u => u === e.id || (u[0] === e.id && S.idade - u[1] < 7)) && (!e.quando || e.quando(S)));
    // Quanto mais temporadas no clube, maior a chance de ele vender você. Os gigantes seguram dois anos a mais.
    let tempo = 0; for (let k = S.hist.length - 1; k >= 0 && (S.hist[k].clube === casa || S.hist[k].emp); k--) tempo += S.hist[k].temps.length;
    const VENDA = [0, 0, .1, .2, .35, .55], vende = !idolo && S.foco !== 'torcida' && sorte(VENDA[clamp(tempo - (gigante(C(casa)) ? 2 : 0), 0, 5)] + (S.extra?.vende || 0));
    // Clube de uma das cinco grandes ligas no seu nível. A Inglaterra aparece mais.
    const grandeLiga = () => { const l = D.CLUBES.filter(c => c.id !== casa && c.id !== S.clube && !c.filial && div(S, c.id) === 1 && ['ING', 'ESP', 'ITA', 'ALE', 'FRA'].includes(c.pais) && c.forca >= S.ovr - 2 && c.forca <= S.ovr + 9), ing = l.filter(c => c.pais === 'ING'), c = S.idade >= 18 && S.idade <= 36 && l.length ? pick(ing.length && sorte(.5) ? ing : l) : null; return c ? [{ id: c.id, tipo: 'assinar' }] : []; };
    // A primeira janela depois de chegar a 76 sempre traz um gigante; depois, é frequente
    const elite = S.ovr >= OVR_GIGANTE && S.idade <= 36 ? D.CLUBES.filter(c => gigante(c) && c.id !== casa && c.id !== S.clube) : [], estreia = elite.length && !S.elite && !gigante(C(casa));
    if (!estreia && !vende && S.idade >= 17 && ev.length && sorte(S.menor ? .5 : .4)) { const evolui = ev.filter(e => e.evolui), e = pick(evolui.length && sorte(.65) ? evolui : ev); S.usados.push([e.id, S.idade]); return void (S.pend = { tipo: 'evento', id: e.id, sair: ofertas(S, 1)[0].id }); }

    const fica = { id: casa, tipo: 'ficar' }, reserva = S.idade <= 22 && vaga(S, S.clube) < .4;
    if (!estreia && !vende && reserva && sorte(.35)) {
      const l = emprestimos(2);
      if (l.length) return void (S.pend = { tipo: 'ofertas', modo: 'emprestimo', ops: [...completa(l, 3), fica] });
    }
    const l = [...(sorte(vende ? .85 : .5) ? grandeLiga() : []), ...completa([], 3)]; if (!vende && reserva && sorte(.3)) l[l.length - 1] = emprestimos(1)[0] || l[l.length - 1];
    let g; if (elite.length && (estreia || sorte(gigante(C(casa)) ? .45 : .7))) { const a = pick(elite), b = pick(elite); g = (a.forca >= b.forca ? a : b).id; S.elite = 1; l.unshift({ id: g, tipo: 'assinar' }); }
    // Veterano: joga enquanto quiser, e pode parar em qualquer janela
    if (S.idade >= IDADE_PARAR && !(estreia && S.idade < 38)) return void (S.pend = { tipo: 'ofertas', modo: 'veterano', gigante: g, ops: [...completa(l, 2), vende ? { ...fica, luta: 1 } : fica, { tipo: 'parar' }] });
    if (vende) return void (S.pend = { tipo: 'ofertas', modo: 'venda', gigante: g, ops: [...completa(l, 3), { ...fica, luta: 1 }] });
    S.pend = { tipo: 'ofertas', modo: 'janela', gigante: g, ops: [...completa(l, 3), fica] };
  }

  function totais(S) {
    const t = { j: 0, g: 0, a: 0, sg: 0, tit: {}, prem: {}, n: 0 };
    for (const h of [...S.hist, S.sel]) { t.j += h.j; t.g += h.g; t.a += h.a; t.sg += h.sg || 0; for (const x of h.tit) { t.tit[x] = (t.tit[x] || 0) + 1; t.n++; } for (const x of h.prem || []) t.prem[x] = (t.prem[x] || 0) + 1; }
    t.clubes = [...new Set(S.hist.map(h => h.clube))]; return t;
  }
  function encerra(S) {
    const t = totais(S), k = t.tit, ps = new Set(t.clubes.map(i => C(i).pais)).size;
    const ok = { fim: 1, liga: Object.values(D.TORNEIOS).some(x => k[x.ligas[0]]), liberta: k.Libertadores, champions: k['Champions League'], mundo: k['Copa do Mundo'], bola: t.prem['Bola de Ouro'], chuteira: t.prem['Chuteira de Ouro'], planeta: k['Mundial de Clubes'], artcopa: t.prem['Artilheiro da Copa do Mundo'], ouro: k['Olimpíadas'], amarelinha: S.sel.tit.length >= 3, selecao: S.sel.j, ovr90: S.pico >= 90, g300: t.g >= 300, j700: t.j >= 700, t10: t.n >= 10, idolo: t.clubes.length === 1, fiel: S.hist.some((h, i) => { let n = 0; while (S.hist[i]?.clube === h.clube) n += S.hist[i++].temps.length; return n >= 6; }), mala: t.clubes.length >= 8, mundo4: ps >= 5, acesso: S.hist.some(h => h.sobe), queda: S.hist.some(h => h.cai) };
    S.pend = { tipo: 'fim', got: Object.keys(ok).filter(x => ok[x]) };
  }
  return { foto, nova, eIdolo, fas, IDOLO, escolheOferta, escolheEvento, valor, liga, lugar, previsao, anos, totais, C, pais, IDADE_FIM };
})();
if (typeof module !== 'undefined') module.exports = Motor;
