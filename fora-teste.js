// node fora-teste.js [quantas]: confere a carreira completa e o peso das respostas em campo
const F = require('./fora.js'), M = require('./motor.js'), N = +process.argv[2] || 250, t0 = Date.now(), viu = {};
for (const s of [...F.SITUACOES, ...F.COLETIVAS]) { if (s.de && !F.GENTE[s.de]) throw Error('remetente ' + s.id); if (!s.ops.some(o => !o.c)) throw Error('sem resposta grátis ' + s.id);
  for (const o of s.ops) { if (o.ef.reduce((n, e) => n + e[0], 0) !== 100) throw Error('soma ' + s.id); if (o.m && !F.MARCAS[o.m]) throw Error('marca ' + o.m); } }
const media = o => o.ef.reduce((n, e) => n + e[0] / 100 * ((e[2].t || 0) + (e[2].g || 0) + (e[2].f || 0)), 0);
const JEITO = { sem: null, sorteio: l => l[Math.floor(Math.random() * l.length)], boas: l => l.sort((a, b) => media(b[1]) - media(a[1]))[0], ruins: l => l.sort((a, b) => media(a[1]) - media(b[1]))[0] };
for (const [nome, escolhe] of Object.entries(JEITO)) {
  const r = { j: 0, g: 0, tit: 0, pico: 0, per: 0, perg: 0, venda: 0, traiu: 0, crise: 0, alto: 0, tam: 0 }; let n = 0;
  for (; n < N && Date.now() - t0 < 40000; n++) {
    const S = M.nova({ nome: 'T', num: 9, pe: 'D', pos: 'CA', pais: 'BRA', ritmo: n % 5 ? 'intensa' : 'expressa' }); let q = 0;
    while (true) {
      const fim = S.pend.tipo === 'fim';
      if (escolhe && S.vida) { while (S.vida.atual) { const V = S.vida, s = F.situacao(V.atual.id); viu[s.id] = 1; if (/[{}]|undefined/.test(V.atual.txt + V.atual.rs)) throw Error('texto ' + V.atual.txt);
        const l = s.ops.map((o, i) => [i, o]).filter(x => F.pode(V, x[1])); if (!F.responde(S, escolhe(l)[0])) throw Error('não respondeu'); r.perg++; } if (S.vida.fila.length) throw Error('fila'); }
      if (fim) break; if (++q > 90) throw Error('loop');
      if (escolhe) F.antes(S); if (S.pend.modo === 'venda') r.venda++;
      S.pend.tipo === 'evento' ? M.escolheEvento(S, 0) : M.escolheOferta(S, Math.floor(Math.random() * S.pend.ops.length));
      if (escolhe) { F.depois(S); if (S.vida.antigo) r.traiu++; r.crise += F.estado(S.vida, 't') === 'baixo'; r.alto += F.estado(S.vida, 't') === 'alto'; } r.per++;
    }
    const t = M.totais(S); r.j += t.j; r.g += t.g; r.tit += t.n; r.pico += S.pico; r.tam = Math.max(r.tam, JSON.stringify(S.vida || '').length);
    if (escolhe && !S.vida.usados.despedida) throw Error('sem despedida');
  }
  console.log(nome.padEnd(8), n, 'carreiras | jogos', (r.j / n).toFixed(0), '| gols', (r.g / n).toFixed(0), '| títulos', (r.tit / n).toFixed(1), '| pico', (r.pico / n).toFixed(1), '| vendido', (100 * r.venda / r.per).toFixed(0) + '%', '| perguntas por temporada', (r.perg / r.per).toFixed(1), '| crise', (100 * r.crise / r.per).toFixed(0) + '%', 'em alta', (100 * r.alto / r.per).toFixed(0) + '%', '| traições', (r.traiu / n).toFixed(1), '| vida', r.tam);
}
const nunca = [...F.SITUACOES, ...F.COLETIVAS].filter(s => !viu[s.id]).map(s => s.id); console.log(nunca.length ? 'NUNCA APARECEU: ' + nunca : 'todas as perguntas apareceram');
