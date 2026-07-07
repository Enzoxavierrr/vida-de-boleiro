// node teste.js: joga 3000 carreiras e mostra o equilíbrio (para sozinho em 30 s)
const M = require('./motor.js'), D = require('./dados.js'), pick = a => a[Math.floor(Math.random() * a.length)], t0 = Date.now();
const got = {}, ev = {}, tit = {}, pico = [], jg = [], gl = [], mais = (o, k) => o[k] = (o[k] || 0) + 1; let N = 0, sel = 0, dec = 0;
for (const c of D.CLUBES) if (!D.LIGAS[c.pais + c.div]) throw Error('liga ' + c.nome);
for (const p of D.PAISES) if (D.CLUBES.filter(c => c.pais === p.id).length < 3) throw Error('poucos clubes ' + p.nome);
for (const e of D.EVENTOS) for (const o of e.ops) if (o.ef && o.ef.reduce((s, x) => s + x.p, 0) !== 100) throw Error('soma ' + e.id);
for (; N < 3000 && Date.now() - t0 < 30000; N++) {
  const S = M.nova({ nome: 'T', num: 9, pe: 'D', pos: pick(Object.keys(D.POSICOES)), pais: N % 2 ? 'BRA' : pick(D.PAISES).id, ritmo: pick(['intensa', 'normal', 'expressa']) });
  let g = 0; while (S.pend.tipo !== 'fim') { if (++g > 60) throw Error('loop'); dec++; const p = S.pend;
    if (p.tipo === 'evento') { mais(ev, p.id); M.escolheEvento(S, int2()); } else { if (p.ops.length < 1) throw Error('sem oferta'); if (new Set(p.ops.map(o => o.id)).size !== p.ops.length) throw Error('oferta repetida ' + JSON.stringify(p)); M.escolheOferta(S, Math.floor(Math.random() * p.ops.length)); }
    if (!Number.isFinite(S.ovr) || !Number.isFinite(M.valor(S))) throw Error('NaN'); for (const d of [1, 2, 3]) if (Object.values(S.div).filter(x => x === d).length !== 20) throw Error('divisão'); }
  const t = M.totais(S); pico.push(S.pico); jg.push(t.j); if (S.pos === 'CA') gl.push(t.g); sel += S.sel.j > 0; S.pend.got.forEach(x => mais(got, x)); Object.keys(t.tit).forEach(x => mais(tit, x));
}
function int2() { return Math.random() < .5 ? 0 : 1; }
const q = (a, p) => a.sort((x, y) => x - y)[Math.floor((a.length - 1) * p)], pc = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (100 * v / N).toFixed(0) + '%').join(', ');
console.log(N, 'carreiras,', (dec / N).toFixed(1), 'decisões | pico', q(pico, .1), q(pico, .5), q(pico, .9), q(pico, 1), '| jogos', q(jg, .1), q(jg, .5), q(jg, .9), '| gols CA', q(gl, .5), q(gl, .9), '| seleção', (100 * sel / N).toFixed(0) + '%');
console.log('títulos:', pc(tit)); console.log('conquistas:', pc(got), '| nunca:', Object.keys(D.CONQUISTAS).filter(k => !got[k]).join()); console.log('eventos nunca:', D.EVENTOS.filter(e => !ev[e.id]).map(e => e.id).join());
