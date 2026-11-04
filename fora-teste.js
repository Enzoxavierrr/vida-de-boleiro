// node fora-teste.js [quantas]: confere a vida fora de campo
const F = require('./fora.js'), D = require('./dados.js'), N = +process.argv[2] || 300, t0 = Date.now();
const viu = {}, perfis = {}, m = { t: [], g: [], f: [] }, caladas = []; let anos = 0;
for (const s of F.SITUACOES) { if (!F.GENTE[s.de]) throw Error('remetente ' + s.id); if (!s.ops.some(o => !o.c)) throw Error('sem resposta grátis ' + s.id);
  for (const o of s.ops) { if (o.ef.reduce((n, e) => n + e[0], 0) !== 100) throw Error('soma ' + s.id); if (o.m && !F.MARCAS[o.m]) throw Error('marca ' + o.m); } }
let n = 0; for (; n < N && Date.now() - t0 < 25000; n++) {
  const E = F.exemplo(), antes = JSON.stringify(E), V = F.nova('x'); let q = 0;
  while (F.abre(V, E.anos, E)) { const s = F.situacao(V.atual.id); if (!s) q++; else viu[s.id] = (viu[s.id] || 0) + 1;
    const l = s ? s.ops.map((o, i) => i).filter(i => F.pode(V, s.ops[i])) : [0]; if (!l.length) throw Error('sem saída ' + s.id);
    if (!F.responde(V, l[Math.floor(Math.random() * l.length)])) throw Error('não respondeu'); if (!(V.saldo >= 0)) throw Error('saldo'); }
  if (V.log.length !== E.anos.length) throw Error('faltou temporada'); if (JSON.stringify(E) !== antes) throw Error('mexeu na carreira');
  if (V.log.at(-1).id !== 'despedida') throw Error('sem despedida');
  anos += V.log.length; caladas.push(q); for (const k in m) m[k].push(V.v[k]); const p = F.perfil(V)[0]; perfis[p] = (perfis[p] || 0) + 1;
}
const q = (a, p) => a.sort((x, y) => x - y)[Math.floor((a.length - 1) * p)], nunca = F.SITUACOES.filter(s => !viu[s.id]).map(s => s.id);
console.log(n, 'vidas,', (anos / n).toFixed(1), 'temporadas |', Object.entries(m).map(([k, a]) => k + ' ' + [.1, .5, .9].map(p => q(a, p)).join('/')).join(' | '), '| anos sem mensagem', q(caladas, .5), q(caladas, .9));
console.log(perfis, nunca.length ? 'NUNCA APARECEU: ' + nunca : 'todas as mensagens apareceram');
console.log(Object.entries(viu).sort((a, b) => a[1] - b[1]).slice(0, 8).map(([k, v]) => k + ' ' + (100 * v / n).toFixed(0) + '%').join(', '));
