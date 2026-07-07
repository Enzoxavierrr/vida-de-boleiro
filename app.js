// Telas do jogo. As regras ficam em motor.js e o conteúdo em dados.js.
{
const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#janela'), M = Motor, CH = 'simulador-carreira';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pega = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let S = pega(CH), feitas = pega(CH + '-conquistas') || [], tela = 'inicio', F = { pais: null, nome: '', num: 10, pe: 'Direita', pos: null, ritmo: 'normal' }, busca = '', travado = false, uid = 0;

// Desenhos
const claro = h => parseInt(h.slice(1, 3), 16) * .3 + parseInt(h.slice(3, 5), 16) * .59 + parseInt(h.slice(5), 16) * .11 > 150;
const TACA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 15v4M8 20h8"/></svg>';
const MEDALHA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M8 10L4 3h5l3 5 3-5h5l-4 7"/><circle cx="12" cy="15" r="6"/><path d="M12 12.5v5"/></svg>';
function padrao(c) { return { v: [10, 34, 58, 82].map(x => `<rect x="${x}" width="12" height="120"/>`).join(''), h: [14, 44, 74].map(y => `<rect y="${y}" width="100" height="15"/>`).join(''), f: '<path d="M0 10V38L100 112V84Z"/>', m: '<rect x="50" width="50" height="120"/>', b: '<rect y="42" width="100" height="24"/>', l: '' }[c.pad]; }
function escudo(c) {
  const id = 'e' + ++uid, f = ['M50 3L95 15V58Q92 96 50 117Q8 96 5 58V15Z', 'M50 4Q74 16 94 10V62Q90 98 50 116Q10 98 6 62V10Q26 16 50 4Z', 'M50 8A50 52 0 1 1 49.9 8Z'][c.id % 3], s = c.nome.replace(/[^\p{L} ]/gu, '').split(' ').filter(x => x.length > 2 || x === x.toUpperCase()), t = (s.length > 1 ? s[0][0] + s[1][0] : s[0].slice(0, 2)).toUpperCase(), liso = c.pad === 'l';
  return `<svg viewBox="-4 0 108 122" aria-hidden="true"><clipPath id="${id}"><path d="${f}"/></clipPath><g clip-path="url(#${id})"><rect width="100" height="120" fill="${c.c1}"/><g fill="${c.c2}">${padrao(c)}</g>${liso ? '' : `<rect y="38" width="100" height="42" fill="${c.c1}"/>`}</g><path d="${f}" fill="none" stroke="${c.c2}" stroke-width="7"/><text x="50" y="${liso ? 75 : 74}" text-anchor="middle" font-family="Hanken Grotesk, Arial" font-weight="900" font-size="42" fill="${claro(c.c1) === claro(c.c2) ? (claro(c.c1) ? '#141414' : '#fff') : c.c2}">${t}</text></svg>`;
}
function bandeira(p) {
  const n = p.cores.length, l = p.cores.map((c, i) => p.dir === 'v' ? `<rect x="${i * 30 / n}" width="${30 / n + .1}" height="20" fill="${c}"/>` : `<rect y="${i * 20 / n}" width="30" height="${20 / n + .1}" fill="${c}"/>`).join('');
  const [e, cor] = (p.extra || '').split(' '), x = { brasil: '<path d="M15 2.5L27 10 15 17.5 3 10Z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.4" fill="#002776"/><path d="M10.8 9.2Q15 8 19.2 11.4" stroke="#fff" fill="none"/>', sol: '<circle cx="15" cy="10" r="2.4" fill="#f6b40e"/>', ponto: `<circle cx="${p.id === 'POR' ? 12 : 15}" cy="10" r="3.4" fill="${cor}"/>`, canto: `<rect width="12" height="10" fill="${cor}"/>`, cruz: `<path d="M13 0h4v8h13v4H17v8h-4v-8H0V8h13z" fill="${cor}"/>` }[e] || '';
  return `<svg class="band" viewBox="0 0 30 20" preserveAspectRatio="none" aria-hidden="true">${l}${x}</svg>`;
}
const camisa = p => `<svg class="camisa" viewBox="0 0 280 290" role="img" aria-label="Camisa"><path d="M100 14Q140 30 180 14L226 34Q250 60 276 134L226 152 212 118 216 282Q140 296 64 282L68 118 54 152 4 134Q30 60 54 34Z" fill="${p.c1}"/><path d="M68 118L62 70 80 128ZM212 118L218 70 200 128ZM66 210Q110 250 84 284L64 282ZM214 210Q170 250 196 284L216 282ZM90 26Q140 46 190 26 140 38 90 26Z" opacity=".13"/><path d="M100 14Q98 4 104 2 140 12 176 2 182 4 180 14 140 32 100 14ZM4 134L54 152 58 141 8 123ZM276 134L226 152 222 141 272 123Z" fill="${p.c2}"/><path id="arco" d="M78 84Q140 58 202 84" fill="none"/><text font-family="Hanken Grotesk, Arial" font-weight="800" font-size="25" fill="${p.c2}" letter-spacing="1"><textPath href="#arco" startOffset="50%" text-anchor="middle" id="cnome">${esc((F.nome || 'SOBRENOME').toUpperCase())}</textPath></text><text id="cnum" x="140" y="172" text-anchor="middle" font-family="Hanken Grotesk, Arial" font-weight="900" font-size="98" fill="${p.c2}">${F.num}</text></svg>`;
const TIT = { Liga: ['Campeonato nacional', '#f2c230'], Copa: ['Copa nacional', '#cbd5e1'], Segunda: ['Título de acesso', '#c98a4b'], Libertadores: ['Libertadores', '#e8e8ef'], Champions: ['Champions League', '#9fc3ff'], Mundo: ['Copa do Mundo', '#ffd34d'], Continente: ['Copa continental', '#7fe0c3'], Bola: ['Bola de Ouro', '#ffcf33'], Chuteira: ['Artilheiro', '#ffb14a'], Luva: ['Luva de Ouro', '#ffe08a'] };
function trofeu(k) {
  const [n, c] = TIT[k], d = { Bola: '<circle cx="12" cy="9" r="7"/><path d="M8 18h8l1 5H7z"/>', Mundo: '<circle cx="12" cy="6" r="5"/><path d="M8 10Q12 13 16 10L14 19H10ZM7 20h10v3H7z"/>', Chuteira: '<path d="M3 8l5 1 4 5 8 1q2 1 2 4H3z"/><path d="M5 20h2v2H5zM10 20h2v2h-2zM17 20h2v2h-2z"/>', Luva: '<path d="M6 11V4h2.500v5h.6V2h2.500v7h.6V2h2.500v7h.6V4H18v11l-2 4H8l-3-5-2-3 2-1zM8 20h8v3H8z"/>', Champions: '<path d="M6 3h12l-1 8q-1 5-5 5t-5-5z"/><path d="M6 4Q1 5 3 10q1 3 4 3M18 4q5 1 3 6-1 3-4 3" fill="none" stroke-width="1.800"/><path d="M10.500 15h3l1 5h-5zM7 20h10v3H7z"/>' }[k] || '<path d="M6 2h12v6q0 6-6 7-6-1-6-7z"/><path d="M6 4H3q0 6 4 7M18 4h3q0 6-4 7" fill="none" stroke-width="1.600"/><path d="M11 14h2v4h-2zM7 18h10v4H7z"/>';
  return `<svg class="tr" viewBox="0 0 24 24" fill="${c}" stroke="${c}" stroke-width=".3" role="img" aria-label="${n}"><title>${n}</title>${d}</svg>`;
}
const nivel = o => o >= 88 ? 'n3' : o >= 80 ? 'n2' : o >= 70 ? 'n1' : 'n0';
const euro = v => v >= 1e6 ? '€' + (v / 1e6).toFixed(v < 1e7 ? 1 : 0) + 'M' : '€' + Math.max(10, Math.round(v / 1e4) * 10) + 'K';
const gol = () => S.pos === 'GOL';

// Início e criação
function arte() { return `<svg class="arte" viewBox="0 0 360 260" role="img" aria-label="Prancheta com posições de jogadores"><defs><linearGradient id="ga" x2="1" y2="1"><stop stop-color="#0d5c43"/><stop offset="1" stop-color="#04231a"/></linearGradient></defs><rect width="360" height="260" fill="url(#ga)"/><g transform="rotate(-7 180 130)"><g fill="#fff" opacity=".05"><path d="M-40 0H400V44H-40ZM-40 88H400V132H-40ZM-40 176H400V220H-40Z"/></g><g fill="none" stroke="#fff" stroke-width="2.500" opacity=".85"><path d="M30-40V300M330-40V300M30 176H330M110-40V52H250V-40"/><circle cx="180" cy="176" r="44"/><path d="M148 52Q180 82 212 52"/></g>${[['CA', 180, 24], ['PE', 78, 62], ['PD', 284, 62], ['MEI', 180, 104], ['ME', 78, 146], ['MD', 284, 146], ['VOL', 180, 204]].map(([t, x, y]) => `<rect x="${x - 32}" y="${y - 17}" width="64" height="34" rx="17" fill="${t === 'CA' ? '#fff' : '#06291f'}"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Hanken Grotesk, Arial" font-weight="800" font-size="17" fill="${t === 'CA' ? '#09090b' : '#fff'}">${t}</text>`).join('')}</g><g transform="translate(270 168) rotate(9)"><rect width="78" height="78" rx="14" fill="#d99a14"/><text x="39" y="25" text-anchor="middle" font-family="Hanken Grotesk, Arial" font-weight="700" font-size="13" fill="#221700">OVR</text><text x="39" y="63" text-anchor="middle" font-family="Hanken Grotesk, Arial" font-weight="900" font-size="38" fill="#221700">87</text></g></svg>`; }
function inicio() {
  const R = JOGO.ritmos, em = S && S.pend.tipo !== 'fim';
  app.innerHTML = `<section class="casa"><h1>${JOGO.titulo}</h1>${arte()}<p>${JOGO.texto}</p><div class="ritmos" role="radiogroup" aria-label="Ritmo">${Object.entries(R).map(([k, r]) => `<button role="radio" aria-checked="${F.ritmo === k}" data-ritmo="${k}">${r.nome}</button>`).join('')}</div><small>${R[F.ritmo].txt}</small>${em ? `<button class="bt a" data-a="continuar">Continuar com ${esc(S.nome)}, ${S.idade} anos</button>` : ''}<div class="com"><button class="bt ${em ? 'b' : 'a'}" data-a="pais">Começar carreira</button><button class="bt b" data-a="conquistas" aria-label="Ver conquistas">${MEDALHA}</button></div></section>`;
}
const pe = (volta, vai, txt, ok) => `<div class="par"><button class="bt b" data-a="${volta}">Voltar</button><button class="bt a" id="vai" data-a="${vai}"${ok ? '' : ' disabled'}>${txt}</button></div>`;
const cabeca = (t, v) => `<div><h2>${t}</h2><div class="prog"><i style="--v:${v}%"></i></div></div>`;
const limpa = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const listaPaises = () => PAISES.filter(p => limpa(p.nome).includes(limpa(busca))).map(p => `<button data-pais="${p.id}" aria-pressed="${F.pais === p.id}">${bandeira(p)}${p.nome}</button>`).join('') || '<p style="padding:14px">Nenhum país com esse nome.</p>';
function tPais() { app.innerHTML = `<section class="passo">${cabeca('Nacionalidade', 33)}<input id="busca" placeholder="Buscar país" aria-label="Buscar país" value="${esc(busca)}" autocomplete="off"><div class="paises">${listaPaises()}</div>${pe('inicio', 'identidade', 'Continuar', F.pais)}</section>`; }
function tIdent() { app.innerHTML = `<section class="passo">${cabeca('Identidade', 66)}${camisa(M.pais(F.pais))}<div class="campos"><div><label for="nome">Sobrenome</label><input id="nome" maxlength="12" placeholder="Sobrenome" value="${esc(F.nome)}" autocomplete="off"></div><div><label for="num">Número</label><input id="num" inputmode="numeric" maxlength="2" value="${F.num}"></div></div><div><span class="rot">Perna dominante</span><div class="pernas">${['Esquerda', 'Direita'].map(x => `<button data-pe="${x}" aria-pressed="${F.pe === x}">${x}</button>`).join('')}</div></div>${pe('pais', 'posicao', 'Continuar', 1)}</section>`; }
function tPos() { app.innerHTML = `<section class="passo">${cabeca('Posição', 100)}<div class="campo"><svg viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width=".7"><path d="M0 70H100M25 0V21H75V0M36 0V9H64V0M25 140V119H75V140M36 140V131H64V140M38 21Q50 30 62 21M38 119Q50 110 62 119"/><circle cx="50" cy="70" r="12"/></g></svg>${Object.entries(POSICOES).map(([k, p]) => `<button data-pos="${k}" aria-pressed="${F.pos === k}" style="left:${p.x}%;top:${p.y}%">${k}</button>`).join('')}</div>${pe('identidade', 'nova', 'Confirmar identidade', F.pos)}</section>`; }

// Carreira
const cor = c => { const h = c.c1 === '#ffffff' && c.pad !== 'l' ? c.c2 : c.c1; return `--c:${h};--t:${claro(h) ? '#09090b' : '#fff'}`; };
function linha(h, nova) {
  const c = CLUBES[h.clube];
  return `<div class="lin on${nova ? ' nova' : ''}" style="${cor(c)}"><span class="id">${h.idade}</span><span class="cl">${h.emp ? '<span title="Empréstimo">↳</span>' : ''}${escudo(c)}<span>${c.nome}</span>${h.cai ? '<i class="seta" title="Rebaixado">↓</i>' : ''}${h.sobe ? '<i class="seta up" title="Acesso">↑</i>' : ''}${h.tit.map(trofeu).join('')}</span><span class="ovr ${nivel(h.ovr)}" style="text-align:center">${h.ovr}</span><span class="s">${h.j}</span><span class="s">${gol() ? h.sg : h.g}</span><span class="s">${h.a}</span></div>`;
}
function tabela(nova) {
  const n = M.anos(S), fim = S.pend.tipo === 'fim', p = M.pais(S.pais), L = S.hist.map((h, i) => linha(h, nova && i === S.hist.length - 1));
  if (!fim) L.push(`<div class="lin agora"><span class="id">${S.idade}</span><span class="cl"><span>${S.pend.tipo === 'evento' ? 'Decisão de carreira…' : 'Escolhendo clube…'}</span></span><span class="ovr ${nivel(Math.round(S.ovr))}" style="text-align:center">${Math.round(S.ovr)}</span></div>`);
  if (n > 1 && !fim) for (let i = S.idade + n; i <= M.IDADE_FIM; i += n) L.push(`<div class="lin vazia"><span class="id">${i}</span></div>`);
  return `<div class="lin cab"><span>Id.</span><span>Clube</span><span>OVR</span><span>Jogos</span><span>${gol() ? 'SG' : 'Gols'}</span><span>Ast</span></div>${L.join('')}<div class="lin ${S.sel.j ? 'on' : 'vazia'}" style="--c:${p.c1};--t:#09090b"><span class="id" style="background:none">${bandeira(p)}</span><span class="cl"><span>${p.nome}</span>${S.sel.tit.map(trofeu).join('')}</span><span></span><span class="s">${S.sel.j}</span><span class="s">${gol() ? '' : S.sel.g}</span><span class="s">${S.sel.a}</span></div>`;
}
function cartao() {
  const o = Math.round(S.ovr), c = S.clube != null ? CLUBES[S.clube] : null, p = M.pais(S.pais);
  return `<section class="cartao"><div class="ovr ${nivel(o)}"><small>OVR</small>${o}</div><div class="quem" style="${c ? cor(c) : '--c:#333'}">${c ? escudo(c).replace('<svg', '<svg class="fundo"') : ''}<div><span class="tag">${bandeira(p)}${p.id}</span><span class="tag p">#${S.num} ${S.pos}</span><h1>${c ? escudo(c) + c.nome : 'Sem clube'}</h1></div><div class="nums"><div><small>Idade</small> ${S.idade}</div><div><small>Valor</small> ${euro(M.valor(S))}</div></div></div></section>`;
}
const PAIS_EXTRA = { UCR: 'Ucrânia', ARA: 'Arábia Saudita', JAP: 'Japão', SUE: 'Suécia', ROM: 'Romênia' };
function cClube(o, i) {
  if (o.tipo === 'parar') return `<button class="carta" data-i="${i}"><b>Aposentar-se</b>${MEDALHA}<small>Encerrar a carreira profissional</small></button>`;
  const c = CLUBES[o.id], p = PAISES.find(x => x.id === c.pais);
  return `<button class="carta" data-i="${i}" style="${cor(c)}"><span><small>${{ assinar: 'Assinar com', ficar: 'Ficar no', emprestimo: 'Empréstimo para', sair: 'Sair para' }[o.tipo]}</small><b>${c.nome}</b></span>${escudo(c)}<span><small>${M.liga(S, o.id)}</small><small class="pa">${p ? bandeira(p) + p.id : PAIS_EXTRA[c.pais]}</small></span></button>`;
}
function decisao() {
  const p = S.pend;
  if (p.tipo === 'fim') { const t = M.totais(S); return `<section class="dec fim"><h2>Sua carreira chegou ao fim</h2><div class="tot"><div><small>Jogos</small>${t.j}</div><div><small>${gol() ? 'Sem sofrer gol' : 'Gols'}</small>${gol() ? t.sg : t.g}</div><div><small>Ast</small>${t.a}</div><div><small>Títulos</small>${t.n}</div></div><div class="trs">${trofeus(t)}</div><div class="par"><button class="bt a" data-a="resumo">Ver resumo</button><button class="bt b" data-a="pais">Jogar novamente</button></div></section>`; }
  if (p.tipo === 'evento') { const e = EVENTOS.find(x => x.id === p.id); return `<section class="dec"><h2>${e.tit}</h2><p>${e.txt}</p><div class="cartas">${e.ops.map((o, i) => o.sair ? cClube({ id: p.sair, tipo: 'sair' }, i) : `<button class="carta" data-i="${i}"><b>${o.ficar ? 'Ficar no ' + CLUBES[S.clube].nome : o.t}</b><span class="chs">${o.ef.map((x, k) => `<span class="ch ${x.tipo}" data-k="${k}">${x.txt}${x.p < 100 ? `<em>${x.p}%</em>` : ''}</span>`).join('')}</span></button>`).join('')}</div></section>`; }
  const T = { base: ['Convite da base', 'Três clubes querem você nas categorias de base. Escolha onde tudo começa.'], janela: ['Janela de transferências', 'Chegaram propostas. Aceite uma delas ou continue no seu clube.'], emprestimo: ['Proposta de empréstimo', 'Seu clube quer que você jogue mais. Escolha onde ganhar experiência.'], retorno: ['Fim do empréstimo', 'Você pode voltar ao seu clube ou aceitar uma das propostas.'], fim: ['Fim de contrato', 'O clube não vai renovar. Escolha seu próximo passo.'] }[p.modo];
  return `<section class="dec"><h2>${T[0]}</h2><p>${T[1]}</p><div class="cartas">${p.ops.map(cClube).join('')}</div></section>`;
}
const trofeus = t => Object.entries(t.tit).map(([k, n]) => `<figure>${trofeu(k)}${n}x ${TIT[k][0]}</figure>`).join('') || '<span>Nenhum título desta vez</span>';
function jogo(nova) {
  if (S.pend.tipo === 'fim') { feitas = [...new Set([...feitas, ...S.pend.got])]; guarda(CH + '-conquistas', feitas); }
  app.innerHTML = cartao() + tabela(nova) + decisao() + `<div class="meio"><button class="bt b" data-a="conquistas">${MEDALHA}Ver conquistas</button></div><p class="aviso">Os nomes de clubes servem só para identificar os times na simulação. Este jogo não tem vínculo com eles.</p>`;
}

// Janelas
const abre = (t, h) => { dlg.innerHTML = `<header><h2>${t}</h2><button class="x" data-a="fecha" aria-label="Fechar">×</button></header>${h}`; dlg.showModal(); };
const conquistas = () => abre(`Conquistas (${feitas.length}/${Object.keys(CONQUISTAS).length})`, `<div class="cq">${Object.entries(CONQUISTAS).map(([k, [a, b]]) => `<div class="${feitas.includes(k) ? 'ok' : ''}">${TACA}<span><b>${a}</b><small>${b}</small></span></div>`).join('')}</div>`);
function resumo() {
  const t = M.totais(S), p = M.pais(S.pais);
  abre('Compartilhe sua carreira', `<div class="resumo"><div class="cartao"><div class="ovr ${nivel(S.pico)}"><small>OVR</small>${S.pico}</div><div class="quem" style="--c:${p.c1}"><b>${esc(S.nome)}</b><span><span class="tag">${bandeira(p)}${p.id}</span><span class="tag p">#${S.num} ${S.pos}</span></span></div></div><div class="tot" style="margin:0"><div><small>Jogos</small>${t.j}</div><div><small>${gol() ? 'SG' : 'Gols'}</small>${gol() ? t.sg : t.g}</div><div><small>Ast</small>${t.a}</div><div><small>Valor</small>${euro(S.picoV)}</div></div><div><h3>Trajetória</h3><div class="esc">${t.clubes.map(i => escudo(CLUBES[i])).join('')}</div></div><div><h3>Títulos</h3><div class="trs">${trofeus(t)}</div></div><small>${esc(JOGO.nome)}</small></div><button class="bt a" data-a="copiar">Copiar resumo em texto</button>`);
}
const texto = () => { const t = M.totais(S); return `${S.nome} #${S.num} ${S.pos} (${S.pais})\nOVR máximo ${S.pico}, valor máximo ${euro(S.picoV)}\n${t.j} jogos, ${gol() ? t.sg + ' sem sofrer gol' : t.g + ' gols'}, ${t.a} assistências, ${t.n} títulos\n${t.clubes.map(i => CLUBES[i].nome).join(' > ')}`; };

const TELAS = { inicio, pais: tPais, identidade: tIdent, posicao: tPos, jogo };
const desenha = x => TELAS[tela](x);
const vai = t => { tela = t; desenha(); scrollTo(0, 0); };
function decide(b) {
  if (travado) return;
  const i = +b.dataset.i, ev = S.pend.tipo === 'evento', y = scrollY; let k = -1;
  if (ev) k = M.escolheEvento(S, i); else M.escolheOferta(S, i);
  guarda(CH, S); travado = true;
  app.querySelectorAll('.carta').forEach(x => x.disabled = true); b.classList.add('foi');
  b.querySelectorAll('.ch').forEach(x => x.classList.toggle('nao', +x.dataset.k !== k));
  const sorteio = b.querySelectorAll('.ch').length > 1;
  setTimeout(() => { travado = false; if (tela === 'jogo') { jogo(true); scrollTo(0, y); } }, sorteio ? 1400 : 350);
}
document.addEventListener('click', e => {
  if (e.target === dlg) return dlg.close();
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (b.id === 'inicio') return vai('inicio');
  if (d.i) return decide(b);
  if (d.ritmo) { F.ritmo = d.ritmo; return inicio(); }
  if (d.pais) { F.pais = d.pais; app.querySelectorAll('[data-pais]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#vai').disabled = false; return; }
  if (d.pe) { F.pe = d.pe; app.querySelectorAll('[data-pe]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
  if (d.pos) { F.pos = d.pos; app.querySelectorAll('[data-pos]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#vai').disabled = false; return; }
  if (d.a === 'fecha') dlg.close(); else if (d.a === 'conquistas') conquistas(); else if (d.a === 'resumo') resumo();
  else if (d.a === 'copiar') navigator.clipboard.writeText(texto()).then(() => b.textContent = 'Copiado', () => b.textContent = 'O navegador não deixou copiar');
  else if (d.a === 'continuar') vai('jogo');
  else if (d.a === 'nova') { S = M.nova({ ...F, nome: F.nome.trim() || 'Sobrenome', num: +F.num || 10 }); guarda(CH, S); vai('jogo'); }
  else if (d.a) vai(d.a);
});
document.addEventListener('input', e => {
  if (e.target.id === 'busca') { busca = e.target.value; app.querySelector('.paises').innerHTML = listaPaises(); }
  if (e.target.id === 'nome') { F.nome = e.target.value; $('#cnome').textContent = (F.nome || 'SOBRENOME').toUpperCase(); }
  if (e.target.id === 'num') { F.num = e.target.value = e.target.value.replace(/\D/g, ''); $('#cnum').textContent = F.num; }
});
$('#inicio').innerHTML = TACA + `<span>${esc(JOGO.nome)}</span>`;
if (S && (S.v !== 1 || !S.pend)) S = null;
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S, F, tela }));
const liga = d => { if (d?.F) { F = d.F; S = d.S || S; tela = d.tela || tela; } desenha(); };
hot?.ready ? hot.ready(liga) : liga(hot?.data);
}
