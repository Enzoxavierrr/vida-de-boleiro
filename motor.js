// Regras da simulação, sem nada de tela. S é o estado da carreira, um JSON simples.
const Motor = (() => {
  const D = typeof module !== 'undefined' ? require('./dados.js') : { JOGO, PAISES, LIGAS, CLUBES, POSICOES, EVENTOS, CONQUISTAS };
  const r = (a = 0, b = 1) => a + Math.random() * (b - a), int = (a, b) => Math.floor(r(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), nor = s => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.73 * s;
  const C = id => D.CLUBES[id], pais = id => D.PAISES.find(p => p.id === id);
  const div = (S, id) => S.div[id] || C(id).div;
  const liga = (S, id) => D.LIGAS[C(id).pais + div(S, id)];
  const SULA = ['BRA', 'ARG', 'URU', 'CHI', 'COL', 'EQU', 'PAR', 'PER', 'BOL', 'VEN'], EURO = ['ING', 'ESP', 'ITA', 'ALE', 'FRA', 'POR', 'TUR', 'HOL', 'BEL', 'CRO', 'UCR', 'SUE', 'ROM'];
  const IDADE_FIM = 38;

  const vaga = (S, id) => clamp(S.idade <= 18 ? .62 + (S.ovr - C(id).forca) * .024 : .6 + (S.ovr - C(id).forca) * .055, .1, .95);
  const valor = S => 1e5 * Math.exp((S.ovr - 50) * .165) * (S.idade < 24 ? 1.2 : S.idade < 30 ? 1 : S.idade < 33 ? .55 : S.idade < 36 ? .3 : .15);
  const anos = S => D.JOGO.ritmos[S.ritmo].anos;

  function nova(f) {
    const S = { v: 1, ...f, idade: 16, ano: D.JOGO.anoInicial, ovr: 50, pot: Math.round(70 + 26 * Math.random() ** 1.5), clube: null, emp: null, div: {}, hist: [], sel: { j: 0, g: 0, a: 0, tit: [] }, usados: [], tmp: 0, min: 0, titular: 0, copa: 0, pico: 50, picoV: 0, pend: null };
    for (const c of D.CLUBES) if (c.pais === 'BRA') S.div[c.id] = c.div;
    let l = D.CLUBES.filter(c => c.pais === S.pais && c.forca <= 78 && c.div <= 2);
    if (l.length < 3) l = D.CLUBES.filter(c => c.pais === S.pais);
    const ops = []; while (ops.length < 3 && l.length) { const c = pick(l); l = l.filter(x => x !== c); ops.push({ id: c.id, tipo: 'assinar' }); }
    S.pend = { tipo: 'ofertas', modo: 'base', ops };
    return S;
  }

  function ofertas(S, n, extra = () => true) {
    const casa = S.emp ?? S.clube;
    return D.CLUBES.filter(c => c.id !== S.clube && c.id !== casa && extra(c)).map(c => ({ c, s: -Math.abs(c.forca - S.ovr - .5) + nor(2.2) + (c.pais === C(casa).pais ? 1.5 : 0) + (c.pais === S.pais ? (S.idade >= 30 ? 3 : 1) : 0) - (c.pais !== S.pais && S.idade < 18 ? 20 : 0) })).sort((a, b) => b.s - a.s).slice(0, n).map(x => ({ id: x.c.id, tipo: 'assinar' }));
  }

  function escolheOferta(S, i) {
    const o = S.pend.ops[i];
    if (o.tipo === 'parar') return encerra(S);
    if (o.tipo === 'emprestimo') S.emp = S.clube; else S.emp = null;
    S.clube = o.id; periodo(S);
  }
  // Devolve qual resultado saiu, para a tela destacar.
  function escolheEvento(S, i) {
    const e = D.EVENTOS.find(x => x.id === S.pend.id), op = e.ops[i]; let k = -1;
    if (op.sair) { S.clube = S.pend.sair; S.emp = null; }
    else {
      let n = Math.random() * 100; k = op.ef.length - 1;
      for (let j = 0; j < op.ef.length; j++) { if (n < op.ef[j].p) { k = j; break; } n -= op.ef[j].p; }
      const x = op.ef[k]; S.ovr = clamp(S.ovr + (x.ovr || 0), 40, 99); S.tmp = x.tmp || 0; S.min = x.min || 0; S.titular = x.titular || 0;
    }
    periodo(S); return k;
  }

  function periodo(S) {
    const h = { idade: S.idade, clube: S.clube, emp: S.emp != null, ovr: Math.round(S.ovr + S.tmp), j: 0, g: 0, a: 0, sg: 0, tit: [], sobe: 0, cai: 0 };
    for (let y = 0; y < anos(S) && S.idade < IDADE_FIM + 1; y++) temporada(S, h);
    S.tmp = S.min = S.titular = 0; S.hist.push(h);
    proximo(S);
  }

  function temporada(S, h) {
    const c = C(S.clube), P = D.POSICOES[S.pos], ovr = S.ovr + S.tmp, dif = ovr - c.forca;
    let t = S.titular ? .92 : vaga(S, S.clube) * (1 - S.min);
    if (Math.random() < .1 + Math.max(0, S.idade - 30) * .02) t *= r(.5, .85);
    const j = Math.round(48 * t * r(.85, 1)), nivel = clamp(1 + dif * .035 + nor(.18), .35, 1.9), conta = m => Math.max(0, Math.round(j * m * nivel + nor(Math.sqrt(j * m + .01) * .6)));
    h.j += j; const g = conta(P.g); h.g += g; h.a += conta(P.a); if (S.pos === 'GOL') h.sg += Math.round(j * clamp(.3 * nivel, .08, .55));

    // Clubes: quem está forte e com você em campo ganha mais
    const F = c.forca + clamp(dif * .5, -2, 6) * t, copa = S.copa; S.copa = 0;
    const lugar = (ids, s) => ids.map(id => [id, (id === S.clube ? F : C(id).forca) + nor(s)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    const ganha = n => { if (j >= 8) h.tit.push(n); };
    const br = {}; for (const d of [1, 2, 3]) br[d] = lugar(D.CLUBES.filter(x => x.pais === 'BRA' && S.div[x.id] === d).map(x => x.id), 3.6);
    let pos;
    if (c.pais === 'BRA') {
      const d = S.div[c.id]; pos = br[d].indexOf(c.id) + 1;
      if (pos === 1) ganha(d === 1 ? 'Liga' : 'Segunda');
      if (d > 1 && pos <= 4) h.sobe = 1; if (d < 3 && pos > br[d].length - 4) h.cai = 1;
      if (d === 1 && pos <= 6) S.copa = 1;
      if (lugar([...br[1], ...br[2]], 5)[0] === c.id) ganha('Copa');
    } else {
      const ids = D.CLUBES.filter(x => x.pais === c.pais && x.div === c.div).map(x => x.id), topo = Math.max(...ids.map(i => C(i).forca)) - 3;
      const outros = Math.max(...Array.from({ length: 5 }, () => topo - 3 + nor(3)));
      const l = lugar(ids, 3.6); pos = l.indexOf(c.id) + 1;
      if (pos === 1 && F + nor(2) > outros) ganha(c.div === 1 ? 'Liga' : 'Segunda');
      if (Math.random() < .5 && F + 2 > outros && lugar(ids, 6)[0] === c.id) ganha('Copa');
      if (c.div === 1 && pos <= 4) S.copa = 1;
    }
    for (const d of [1, 2]) { br[d].slice(-4).forEach(id => S.div[id] = d + 1); br[d + 1].slice(0, 4).forEach(id => S.div[id] = d); }
    if (copa) {
      const z = SULA.includes(c.pais) ? [SULA, 74, 'Libertadores'] : EURO.includes(c.pais) ? [EURO, 83, 'Champions'] : null;
      if (z) { const ids = D.CLUBES.filter(x => z[0].includes(x.pais) && x.forca >= z[1] && x.id !== c.id).map(x => x.id); if (lugar([c.id, ...ids], 4)[0] === c.id) ganha(z[2]); }
    }

    // Seleção
    const p = pais(S.pais);
    if (j >= 15 && ovr + nor(1.5) > p.forca - 5) {
      const q = S.ano % 2 ? int(4, 8) : int(8, 13), S2 = S.sel; S2.j += q; S2.g += Math.round(q * P.g * r(.4, 1.3)); S2.a += Math.round(q * P.a * r(.4, 1.3));
      const f = clamp(.04 + (p.forca - 80) * .012 + (ovr - 85) * .012, .005, .3);
      if (S.ano % 4 === 2 && Math.random() < f) S2.tit.push('Mundo');
      if (S.ano % 4 === 0 && Math.random() < f * 1.7) S2.tit.push('Continente');
    }
    if (ovr >= 88 && Math.random() < (ovr - 86) * .07 + (h.tit.includes('Champions') ? .2 : 0)) h.tit.push('Bola');
    if (S.pos !== 'GOL' && g >= 25) h.tit.push('Chuteira');
    if (S.pos === 'GOL' && nivel > 1.3 && j > 30) h.tit.push('Luva');

    // Evolução
    const i = S.idade, falta = S.pot - S.ovr, uso = .5 + .7 * t;
    S.ovr = clamp(S.ovr + (i <= 19 ? falta * r(.14, .26) * uso : i <= 24 ? falta * r(.12, .26) * uso : i <= 29 ? falta * .1 * uso + r(-.7, .8) : i <= 32 ? r(-1.5, .5) : i <= 35 ? r(-3.2, -.7) : r(-5, -1.8)), 40, 99);
    S.pico = Math.max(S.pico, Math.round(S.ovr)); S.picoV = Math.max(S.picoV, valor(S));
    S.idade++; S.ano++;
  }

  function proximo(S) {
    if (S.idade > IDADE_FIM) return encerra(S);
    const casa = S.emp ?? S.clube; S.fora = C(S.clube).pais !== S.pais;
    if (S.emp != null) return void (S.pend = { tipo: 'ofertas', modo: 'retorno', ops: [...ofertas(S, 2), { id: casa, tipo: 'ficar' }] });
    if (S.idade <= 21 && vaga(S, S.clube) < .35) {
      const l = ofertas(S, 3, c => c.pais === C(casa).pais && c.forca < C(casa).forca).map(o => ({ ...o, tipo: 'emprestimo' }));
      if (l.length) return void (S.pend = { tipo: 'ofertas', modo: 'emprestimo', ops: l });
    }
    if (S.idade >= 33 && (S.ovr < C(casa).forca - 7 || S.ovr < 60)) return void (S.pend = { tipo: 'ofertas', modo: 'fim', ops: [...ofertas(S, 2), { tipo: 'parar' }] });
    const ev = D.EVENTOS.filter(e => !S.usados.includes(e.id) && (!e.quando || e.quando(S)));
    if (S.idade >= 18 && ev.length && Math.random() < .42) { const e = pick(ev); S.usados.push(e.id); return void (S.pend = { tipo: 'evento', id: e.id, sair: ofertas(S, 1)[0].id }); }
    S.pend = { tipo: 'ofertas', modo: 'janela', ops: [...ofertas(S, 2), { id: casa, tipo: 'ficar' }] };
  }

  function totais(S) {
    const t = { j: 0, g: 0, a: 0, sg: 0, tit: {}, n: 0 };
    for (const h of [...S.hist, S.sel]) { t.j += h.j; t.g += h.g; t.a += h.a; t.sg += h.sg || 0; for (const x of h.tit) { t.tit[x] = (t.tit[x] || 0) + 1; t.n++; } }
    t.clubes = [...new Set(S.hist.map(h => h.clube))]; return t;
  }
  function encerra(S) {
    const t = totais(S), k = t.tit, ps = new Set(t.clubes.map(i => C(i).pais)).size;
    const ok = { fim: 1, liga: k.Liga, liberta: k.Libertadores, champions: k.Champions, mundo: k.Mundo, bola: k.Bola, selecao: S.sel.j, ovr90: S.pico >= 90, g300: t.g >= 300, j700: t.j >= 700, t10: t.n >= 10, fiel: t.clubes.length === 1, mala: t.clubes.length >= 8, mundo4: ps >= 5, acesso: S.hist.some(h => h.sobe), queda: S.hist.some(h => h.cai) };
    S.pend = { tipo: 'fim', got: Object.keys(ok).filter(x => ok[x]) };
  }
  return { nova, escolheOferta, escolheEvento, valor, liga, anos, totais, C, pais, IDADE_FIM };
})();
if (typeof module !== 'undefined') module.exports = Motor;
