// Telas do jogo. As regras ficam em motor.js e o conteúdo em dados.js.
{
const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#janela'), M = Motor;
// Carreira completa, em teste: só existe quando a página carrega fora-tela.js. No jogo normal X é null e nada muda.
const X = window.FORA || null, CH = X ? X.chave : 'simulador-carreira';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pega = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let S = pega(CH), feitas = pega(CH + '-conquistas') || [], tela = 'inicio', F = { pais: null, nome: '', num: 10, pe: 'Direita', pos: null, ritmo: 'intensa' }, busca = '', travado = false, vendo = { h: -1, t: 9 }, corridaVista = 'art', secao = 'tab';

// Desenhos
const claro = h => parseInt(h.slice(1, 3), 16) * .3 + parseInt(h.slice(3, 5), 16) * .59 + parseInt(h.slice(5), 16) * .11 > 150;
const TACA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 15v4M8 20h8"/></svg>';
const MEDALHA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M8 10L4 3h5l3 5 3-5h5l-4 7"/><circle cx="12" cy="15" r="6"/><path d="M12 12.5v5"/></svg>';
const img = f => window.IMAGENS?.[f] || f;
const escudo = (c, cls = '') => `<img class="escudo ${cls}" src="${img(`escudos/${c.id}.png`)}" alt="" width="96" height="96">`;
const bandeira = p => `<img class="band" src="${img(`bandeiras/${p.band}.svg`)}" alt="">`;
// O nome na camisa diminui conforme fica mais comprido, para caber no arco
const letra = () => Math.min(25, (138 / [...(F.nome || 'SOBRENOME').toUpperCase()].reduce((s, l) => s + ('MW'.includes(l) ? 1.4 : 1), 0) - 1) / .74).toFixed(1);
const camisa = p => `<svg class="camisa" viewBox="0 0 280 290" role="img" aria-label="Camisa"><path d="M100 14Q140 30 180 14L226 34Q250 60 276 134L226 152 212 118 216 282Q140 296 64 282L68 118 54 152 4 134Q30 60 54 34Z" fill="${p.c1}"/><path d="M68 118L62 70 80 128ZM212 118L218 70 200 128ZM66 210Q110 250 84 284L64 282ZM214 210Q170 250 196 284L216 282ZM90 26Q140 46 190 26 140 38 90 26Z" opacity=".13"/><path d="M100 14Q98 4 104 2 140 12 176 2 182 4 180 14 140 32 100 14ZM4 134L54 152 58 141 8 123ZM276 134L226 152 222 141 272 123Z" fill="${p.c2}"/><path id="arco" d="M69 88Q140 58 211 88" fill="none"/><text font-family="Bricolage Grotesque, Arial" font-weight="800" id="ctam" font-size="${letra()}" fill="${p.c2}" letter-spacing="1"><textPath href="#arco" startOffset="50%" text-anchor="middle" id="cnome">${esc((F.nome || 'SOBRENOME').toUpperCase())}</textPath></text><text id="cnum" x="140" y="172" text-anchor="middle" font-family="Bricolage Grotesque, Arial" font-weight="900" font-size="98" fill="${p.c2}">${F.num}</text></svg>`;
// Aparência de cada título: [desenho, cor]. O que não estiver aqui usa a taça comum.
const TIT = { 'Libertadores': ['Cont', '#e8e8ef'], 'Copa Sul-Americana': ['Cont', '#8fb7ff'], 'Champions League': ['Champions', '#dfe8f5'], 'Europa League': ['Cont', '#ffb066'], 'Conference League': ['Cont', '#7fe0a8'], 'Champions League da Ásia': ['Champions', '#ffe08a'], 'Copa do Mundo': ['Mundo', '#ffd34d'], 'Bola de Ouro': ['Bola', '#ffcf33'], 'Artilheiro da temporada': ['Chuteira', '#ffb14a'], 'Luva de Ouro': ['Luva', '#ffe08a'] };
for (const x of Object.values(TORNEIOS)) x.ligas.forEach((n, i) => TIT[n] = ['Liga', ['#f2c230', '#cbd5e1', '#d3925a'][i]]);
function trofeu(k) {
  const f = M.foto(k); if (f) return `<img class="tr foto" src="${img('tacas/' + f)}" alt="${k}" title="${k}">`;
  const n = k, [tipo, c] = TIT[k] || ['Copa', '#d9c08a'], d = { Bola: '<circle cx="12" cy="9" r="7"/><path d="M8 18h8l1 5H7z"/>', Mundo: '<circle cx="12" cy="6" r="5"/><path d="M8 10Q12 13 16 10L14 19H10ZM7 20h10v3H7z"/>', Chuteira: '<path d="M3 8l5 1 4 5 8 1q2 1 2 4H3z"/><path d="M5 20h2v2H5zM10 20h2v2h-2zM17 20h2v2h-2z"/>', Luva: '<path d="M6 11V4h2.500v5h.6V2h2.500v7h.6V2h2.500v7h.6V4H18v11l-2 4H8l-3-5-2-3 2-1zM8 20h8v3H8z"/>', Cont: '<path d="M9 1h6l-1 3h-4zM7 5h10q1 7-3 9h-4Q6 12 7 5zM10.500 14h3v4h-3zM6 18h12v5H6z"/>', Champions: '<path d="M6 3h12l-1 8q-1 5-5 5t-5-5z"/><path d="M6 4Q1 5 3 10q1 3 4 3M18 4q5 1 3 6-1 3-4 3" fill="none" stroke-width="1.800"/><path d="M10.500 15h3l1 5h-5zM7 20h10v3H7z"/>' }[tipo] || '<path d="M6 2h12v6q0 6-6 7-6-1-6-7z"/><path d="M6 4H3q0 6 4 7M18 4h3q0 6-4 7" fill="none" stroke-width="1.600"/><path d="M11 14h2v4h-2zM7 18h10v4H7z"/>';
  return `<svg class="tr" viewBox="0 0 24 24" fill="${c}" stroke="${c}" stroke-width=".3" role="img" aria-label="${n}"><title>${n}</title>${d}</svg>`;
}
const nivel = o => o >= 88 ? 'n3' : o >= 80 ? 'n2' : o >= 70 ? 'n1' : 'n0';
const euro = v => v >= 1e6 ? '€' + (v / 1e6).toFixed(v < 1e7 ? 1 : 0) + 'M' : '€' + Math.max(10, Math.round(v / 1e4) * 10) + 'K';
const gol = () => S.pos === 'GOL';

// Início e criação
function arte() { return `<svg class="arte" viewBox="0 0 360 260" role="img" aria-label="Prancheta com posições de jogadores"><defs><linearGradient id="ga" x2="1" y2="1"><stop stop-color="#1f7450"/><stop offset="1" stop-color="#12492f"/></linearGradient></defs><rect width="360" height="260" fill="url(#ga)"/><g transform="rotate(-7 180 130)"><g fill="#fff" opacity=".05"><path d="M-40 0H400V44H-40ZM-40 88H400V132H-40ZM-40 176H400V220H-40Z"/></g><g fill="none" stroke="#fff" stroke-width="2.500" opacity=".85"><path d="M30-40V300M330-40V300M30 176H330M110-40V52H250V-40"/><circle cx="180" cy="176" r="44"/><path d="M148 52Q180 82 212 52"/></g>${[['CA', 180, 24], ['PE', 78, 62], ['PD', 284, 62], ['MEI', 180, 104], ['ME', 78, 146], ['MD', 284, 146], ['VOL', 180, 204]].map(([t, x, y]) => `<rect x="${x - 32}" y="${y - 17}" width="64" height="34" rx="6" fill="${t === 'CA' ? '#ffce3a' : '#0c2c20'}"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Bricolage Grotesque, Arial" font-weight="800" font-size="17" fill="${t === 'CA' ? '#09090b' : '#fff'}">${t}</text>`).join('')}</g><g transform="translate(270 168) rotate(9)"><rect width="78" height="78" rx="8" fill="#ffce3a"/><text x="39" y="25" text-anchor="middle" font-family="Bricolage Grotesque, Arial" font-weight="700" font-size="13" fill="#221700">OVR</text><text x="39" y="63" text-anchor="middle" font-family="Bricolage Grotesque, Arial" font-weight="900" font-size="38" fill="#221700">87</text></g></svg>`; }
function inicio() {
  const R = JOGO.ritmos, em = S && S.pend.tipo !== 'fim';
  app.innerHTML = `<section class="casa"><div><h1>${JOGO.titulo}</h1><p>${JOGO.texto}</p><div class="ritmos" role="radiogroup" aria-label="Ritmo">${Object.entries(R).map(([k, r]) => `<button role="radio" aria-checked="${F.ritmo === k}" data-ritmo="${k}">${r.nome}</button>`).join('')}</div><small>${R[F.ritmo].txt}</small><div class="com">${em ? `<button class="bt a" data-a="continuar">Continuar com ${esc(S.nome)}, ${S.idade} anos</button>` : ''}<button class="bt ${em ? 'b' : 'a'}" data-a="pais">Começar carreira</button></div></div>${arte()}${chamada()}</section>`;
}
const pe = (volta, vai, txt, ok) => `<div class="par"><button class="bt b" data-a="${volta}">Voltar</button><button class="bt a" id="vai" data-a="${vai}"${ok ? '' : ' disabled'}>${txt}</button></div>`;
const ETAPAS = ['Nacionalidade', 'Identidade', 'Posição'];
// Cada etapa mostra a camisa se formando ao lado
const passo = (n, corpo) => `<section class="passo p${n}"><div class="previa"><ol class="etapas">${ETAPAS.map((t, i) => `<li${i === n ? ' aria-current="step"' : ''} class="${i < n ? 'ok' : ''}"><b>${i + 1}</b>${t}</li>`).join('')}</ol><div id="veste">${camisa(M.pais(F.pais || 'BRA'))}</div></div><div class="ficha-nova"><h2>${ETAPAS[n]}</h2>${corpo}</div></section>`;
const limpa = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const listaPaises = () => PAISES.filter(p => limpa(p.nome).includes(limpa(busca))).map(p => `<button data-pais="${p.id}" aria-pressed="${F.pais === p.id}">${bandeira(p)}${p.nome}</button>`).join('') || '<p style="padding:14px">Nenhum país com esse nome.</p>';
function tPais() { app.innerHTML = passo(0, `<input id="busca" placeholder="Buscar país" aria-label="Buscar país" value="${esc(busca)}" autocomplete="off"><div class="paises">${listaPaises()}</div>${pe('inicio', 'identidade', 'Continuar', F.pais)}`); }
function tIdent() { app.innerHTML = passo(1, `<div class="campos"><div><label for="nome">Sobrenome</label><input id="nome" maxlength="12" placeholder="Sobrenome" value="${esc(F.nome)}" autocomplete="off"></div><div><label for="num">Número</label><input id="num" inputmode="numeric" maxlength="2" value="${F.num}"></div></div><div><span class="rot">Perna dominante</span><div class="pernas">${['Esquerda', 'Direita'].map(x => `<button data-pe="${x}" aria-pressed="${F.pe === x}">${x}</button>`).join('')}</div></div>${pe('pais', 'posicao', 'Continuar', 1)}`); }
function tPos() { app.innerHTML = passo(2, `<div class="campo"><svg viewBox="0 0 140 100" preserveAspectRatio="none" aria-hidden="true"><g transform="matrix(0 1 -1 0 140 0)" fill="none" stroke="#fff" stroke-width=".7"><path d="M0 70H100M25 0V21H75V0M36 0V9H64V0M25 140V119H75V140M36 140V131H64V140M38 21Q50 30 62 21M38 119Q50 110 62 119"/><circle cx="50" cy="70" r="12"/></g></svg>${Object.entries(POSICOES).map(([k, p]) => `<button data-pos="${k}" aria-pressed="${F.pos === k}" style="left:${100 - p.y}%;top:${p.x}%">${k}</button>`).join('')}</div>${pe('identidade', 'nova', 'Começar', F.pos)}`); }

// Carreira
const cor = c => { const h = c.cor; return `--c:${h};--t:${claro(h) ? '#09090b' : '#fff'}`; };
const curta = n => n.replace('Brasileirão ', '').replace('Campeonato ', '');
function campanha(h) {
  const g = []; for (const x of h.temps) { const u = g.at(-1); if (u && u[0] === x.liga) u[1].push(x.pos + 'º'); else g.push([x.liga, [x.pos + 'º']]); }
  return g.map(([l, p]) => curta(l) + ' ' + (p.length > 1 ? p.slice(0, -1).join(', ') + ' e ' : '') + p.at(-1)).join(' · ');
}
const faixa = (n, ano) => `<span class="tit">${trofeu(n)}${n}${ano ? ` <em>${ano}</em>` : ''}</span>`;
function linha(h, nova, i) {
  const c = M.C(h.clube), T = h.temps.flatMap(x => [...x.tit, ...x.prem].map(n => faixa(n, x.ano)));
  return `<button class="lin on${nova ? ' nova' : ''}" data-h="${i}" aria-pressed="${vendo.h === i}" style="${cor(c)}"><span class="id" title="Idade">${h.idade}</span><span class="cl">${h.emp ? '<span title="Empréstimo">↳</span>' : ''}${escudo(c)}<span class="nm">${c.nome}<small>${campanha(h)}<u class="nt ${notaDe(h) >= 7 ? 'boa' : notaDe(h) < 6 ? 'ma' : ''}">${notaDe(h).toFixed(1).replace('.', ',')}</u></small></span>${h.cai ? '<i class="seta" title="Rebaixado">↓</i>' : ''}${h.sobe ? '<i class="seta up" title="Acesso">↑</i>' : ''}</span><span class="s"><b>${h.j}</b></span><span class="s${recorde(h) ? ' rec' : ''}"${recorde(h) ? ' title="Sua melhor temporada"' : ''}><b>${gol() ? h.sg : h.g}</b><small>${media(gol() ? h.sg : h.g, h.j)}</small></span><span class="s"><b>${h.a}</b></span><span class="ovr ${nivel(h.ovr)}" style="text-align:center">${h.ovr}</span>${T.length ? `<span class="tits">${T.join('')}</span>` : ''}</button>`;
}
// Vitrine: todas as taças da carreira. "menos" são as que ainda vão chegar na comemoração.
const campeao = x => x.sels.filter(s => s[1] === 'Campeão').map(s => s[0]);
const premios = h => h.temps.flatMap(x => [...x.tit, ...campeao(x), ...x.prem].map(n => ({ n, ano: x.ano, clube: h.clube, selecao: x.sels.some(s => n.endsWith(s[0])), premio: x.prem.includes(n) })));
// Convocações que merecem aviso: a primeira de cada seleção e as grandes competições
function convocacoes(h) {
  const i = S.hist.indexOf(h), antes = new Set(S.hist.slice(0, i).flatMap(y => y.temps.map(x => x.conv)));
  return h.temps.flatMap(x => { const g = x.sels.map(s => s[0]).filter(n => ['Copa do Mundo', 'Olimpíadas', ...Object.values(TORNEIOS_SELECAO.continental)].includes(n)), nova = x.conv && !antes.has(x.conv); antes.add(x.conv); return g.length ? g.map(n => ({ conv: x.conv, n, ano: x.ano })) : nova ? [{ conv: x.conv, ano: x.ano }] : []; });
}
const nomeSel = (conv, p = M.pais(S.pais)) => `Seleção ${conv === 'principal' ? '' : conv + ' '}· ${p.nome}`;
// Artilharias e prêmios de craque dividem o mesmo troféu; o balão lista cada um.
const grupo = n => (/^(Artilheiro|Craque) /.test(n) ? n.split(' ')[0] : n);
function vitrine(menos = []) {
  const t = {}, nomes = {}; for (const p of S.hist.flatMap(premios)) { const k = grupo(p.n); t[k] = (t[k] || 0) + 1; (nomes[k] ??= {})[p.n] = (nomes[k][p.n] || 0) + 1; } for (const p of menos) t[grupo(p.n)]--;
  const balao = k => Object.entries(nomes[k]).map(([n, q]) => n + (q > 1 && n !== k ? ` ${q}x` : '')).join('<br>');
  const l = Object.entries(t), n = l.reduce((s, x) => s + x[1], 0);
  return `<section class="vitrine" aria-label="Vitrine de títulos"><h2>Títulos</h2>${n ? '' : `<p>${TACA}Vitrine vazia</p>`}${l.map(([k, q]) => `<span class="vt${q ? '' : ' falta'}" data-v="${esc(k)}" tabindex="0">${trofeu(k).replace(/ title="[^"]*"|<title>.*?<\/title>/g, '')}<em>${balao(k)}</em><b>${q > 1 ? q + 'x' : ''}</b></span>`).join('')}</section>`;
}
// Comemoração: cada taça cresce no meio da tela, espera e voa para a vitrine. Um toque pula para a próxima.
const espera = (ms, pulo) => new Promise(r => { const t = setTimeout(r, ms); pulo.agora = () => { clearTimeout(t); r(); }; });
async function comemora(l) {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, el = document.createElement('div'), pulo = {}; el.className = 'comemora'; el.setAttribute('role', 'status');
  el.tabIndex = -1; el.onclick = () => pulo.agora?.(); el.onkeydown = e => { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); pulo.agora?.(); } }; document.body.append(el); el.focus();
  for (let i = 0; i < l.length && tela === 'jogo'; i++) {
    const p = l[i];
    if (p.conv) {
      const q = M.pais(S.pais);
      el.innerHTML = `<div class="palco"><div class="luz"></div><div class="grande conv">${bandeira(q)}</div><h2>Você foi convocado!</h2><b>${p.n || (p.conv === 'principal' ? 'Primeira vez na seleção principal' : 'Seleção ' + p.conv)}</b><p>${p.n ? nomeSel(p.conv) : q.nome} · ${p.ano}</p></div><small>Toque para pular</small>`;
      await espera(2100, pulo); continue;
    }
    const alvo = [...app.querySelectorAll('[data-v]')].find(x => x.dataset.v === grupo(p.n));
    el.innerHTML = `<div class="palco"><div class="luz"></div><div class="grande">${trofeu(p.n)}</div><h2>${p.premio ? 'Prêmio individual' : 'É campeão!'}</h2><b>${p.n}</b><p>${p.selecao ? bandeira(M.pais(S.pais)) + M.pais(S.pais).nome : escudo(M.C(p.clube)) + M.C(p.clube).nome} · ${p.ano}</p></div><div class="passos">${l.length > 1 ? l.map((_, k) => `<i class="${k <= i ? 'ok' : ''}"></i>`).join('') : ''}</div><small>Toque para pular</small>`;
    await espera(2600, pulo);
    const g = el.querySelector('.grande');
    if (alvo) {
      const v = $('.vitrine').getBoundingClientRect(); if (v.top < 110 || v.bottom > innerHeight) $('.vitrine').scrollIntoView({ block: 'center' });
      alvo.classList.remove('falta'); $('.vitrine p')?.remove();
      const a = g.getBoundingClientRect(), b = alvo.querySelector('.tr').getBoundingClientRect();
      if (!calmo) { el.classList.add('voa'); g.style.transition = 'transform .7s cubic-bezier(.5,0,.3,1)'; g.style.transform = `translate(${b.x + b.width / 2 - a.x - a.width / 2}px, ${b.y + b.height / 2 - a.y - a.height / 2}px) scale(${b.height / a.height})`; alvo.style.opacity = 0; await espera(720, pulo); alvo.style.opacity = ''; }
      const q = premiosAte(l, i, p.n); alvo.querySelector('b').textContent = q > 1 ? q + 'x' : ''; alvo.classList.add('chegou'); el.classList.remove('voa');
    }
  }
  el.remove();
}
const premiosAte = (l, i, n) => S.hist.flatMap(premios).filter(x => grupo(x.n) === grupo(n)).length - l.slice(i + 1).filter(x => x.n && !x.conv && grupo(x.n) === grupo(n)).length;
// Painel com a classificação e as copas da temporada escolhida
function painel() {
  const h = S.hist[vendo.h]; if (!h) return '<section class="painel vazio"><h2>Sua temporada</h2><p>Escolha um clube. A classificação e as copas aparecem aqui.</p></section>';
  const x = h.temps[Math.min(vendo.t, h.temps.length - 1)], T = TORNEIOS[M.C(h.clube).pais], n = x.tab.length, d = x.esp - x.pos;
  const J = x.pos === 1 ? ['bom', 'Campeão'] : d >= 3 ? ['bom', 'Acima do esperado'] : d <= -3 ? ['ruim', 'Abaixo do esperado'] : ['neutro', 'Dentro do esperado'];
  const zona = i => x.div > 1 && i < T.sobem ? 'z1' : x.div === 1 && i < T.vagas[0] ? 'z1' : x.div === 1 && T.vagas.length > 1 && i < T.vagas.at(-1) ? 'z2' : T.sobem && x.div < T.ligas.length && i >= n - T.sobem ? 'z3' : '';
  const cf = CONTINENTAIS[M.pais(M.C(h.clube).pais).conf], leg = [['z1', x.div > 1 ? 'Acesso' : cf[0]], ['z2', x.div === 1 && T.vagas.length > 1 && cf.slice(1).join(' e ')], ['z3', T.sobem && x.div < T.ligas.length && 'Rebaixamento']].filter(l => l[1]);
  const fase = ([nome, f], ok = f === 'Campeão') => `<li class="${ok === true ? 'ok' : ''}">${ok === true ? trofeu(nome) : '<i></i>'}<span>${nome}</span><b>${f}</b></li>`;
  const pr = rankings(x), sec = secao === 'pre' && !pr ? 'tab' : secao;
  return `<section class="painel" id="painel"><header><h2>Temporada ${x.ano}</h2>${h.temps.length > 1 ? `<div class="abas">${h.temps.map((y, i) => `<button data-t="${i}" aria-pressed="${y === x}">${y.ano}</button>`).join('')}</div>` : ''}</header>
  <div class="res">${escudo(M.C(h.clube))}<div><b>${x.pos}º de ${n}</b><small>${x.liga}</small></div><span class="ch ${J[0]}">${J[1]}</span></div>
  <p>${x.sobe ? 'Conquistou o acesso. ' : x.cai ? 'Foi rebaixado. ' : ''}${x.com ? `Sem você, o time era o ${x.esp}º em força. Com você, o esperado era ${x.com}º.` : `Pela força do elenco, o esperado era terminar em ${x.esp}º.`}${x.vaga ? ` Garantiu vaga: ${x.vaga}.` : ''}</p>
  <div class="tot">${[['Sua nota', x.nota.toFixed(1).replace('.', ',')], ['Jogos', x.j], gol() ? ['SG', x.sg] : ['Gols', x.g], ['Ast', x.a]].map(([t, v]) => `<div><small>${t}</small><span class="num">${v}</span></div>`).join('')}</div>
  <div class="abas sec">${[['tab', 'Classificação'], ['cop', 'Copas'], ...(pr ? [['pre', 'Prêmios']] : [])].map(([k, n]) => `<button data-s="${k}" aria-pressed="${k === sec}">${n}</button>`).join('')}</div>
  ${sec === 'pre' ? pr : ''}${sec === 'cop' ? `${x.conv ? `<h3>Seleção</h3><ul class="copas"><li class="cv">${bandeira(M.pais(S.pais))}<span>Convocado para a seleção ${x.conv}</span><b></b></li>${x.sels.map(s => fase([s[0], s[1] + (gol() ? '' : ` · ${s[2]} ${s[2] === 1 ? 'gol' : 'gols'}`)], s[1] === 'Campeão')).join('')}</ul>` : ''}
  <h3>Copas e torneios</h3><ul class="copas">${x.copas.map(c => fase(c)).join('')}${x.prem.map(k => `<li class="ok">${trofeu(k)}<span>${k}</span><b>Prêmio</b></li>`).join('')}</ul>` : ''}${sec === 'tab' ? `<table class="clas"><thead><tr><th>#</th><th>Clube</th><th>P</th><th>V</th><th>E</th><th>D</th><th>SG</th></tr></thead><tbody>${x.tab.map((l, i) => `<tr class="${zona(i)}${l[0] === h.clube ? ' eu' : ''}"><td>${i + 1}</td><td><span>${escudo(M.C(l[0]))}${M.C(l[0]).nome}</span></td><td><b>${l[1]}</b></td><td>${l[2]}</td><td>${l[3]}</td><td>${l[4]}</td><td>${l[5] > 0 ? '+' : ''}${l[5]}</td></tr>`).join('')}</tbody></table>
  <div class="leg">${leg.map(l => `<span class="${l[0]}">${l[1]}</span>`).join('')}</div>` : ''}</section>`;
}
// Corridas dos prêmios: artilharia, Chuteira de Ouro e Bola de Ouro
const CORRIDAS = { art: ['Artilharia', 'gols', .8], chu: ['Chuteira de Ouro', 'pontos', 1], bola: ['Bola de Ouro', 'pontos', 1.2] };
const qtd = (n, u) => n + ' ' + (n === 1 ? { gols: 'gol', pontos: 'ponto' }[u] : u);
function corridasDe(x) {
  const c = [], poe = (k, eu, l) => { const p = M.lugar(eu, l, CORRIDAS[k][2]); c.push({ k, nome: CORRIDAS[k][0], un: CORRIDAS[k][1], eu, l, p, falta: Math.max(0, Math.ceil(l[0][1] - eu)), venceu: x.prem.some(n => k === 'art' ? n.startsWith('Artilheiro') && n.endsWith(x.liga) : n === CORRIDAS[k][0]) }); };
  if (x.art && POSICOES[S.pos].g >= .1) { poe('art', x.gl, x.art); poe('chu', x.chu.eu, x.chu.l); }
  if (x.bola) poe('bola', x.bola.eu, x.bola.l);
  return c;
}
const posto = c => c.venceu ? 'Venceu!' : c.p > 30 ? 'Fora dos 30' : c.p + 'º lugar';
// Adversários com nome inventado, sempre o mesmo para cada clube
const SOBRENOMES = {
  BRA: 'Nogueira Teles Vilela Sampaio Brandão Peçanha Lacerda Quintela Furtado Meireles', ARG: 'Benedetti Ferreyra Lucero Ojeda Basualdo Quiroga Villalba Arrieta Peralta Zárraga', URU: 'Olivera Techera Bentos Larrosa Etcheverry Píriz Sosa Machín', COL: 'Mosquera Rentería Cárdenas Ospino Palacio Hinestroza Arboleda Lozada', CHI: 'Sepúlveda Riquelme Fuenzalida Cáceres Poblete Carrasco Henríquez Ulloa', MEX: 'Orozco Villaseñor Cisneros Barragán Treviño Zepeda Montaño Arriaga', EUA: 'Whitaker Sullivan Brooks Hensley Ramsey Caldwell Porter Mercer',
  ING: 'Ashworth Hartley Pemberton Whitmore Bradshaw Holloway Fairclough Thorne Barlow Kendrick', ESP: 'Olmedo Arrizabal Cifuentes Belmonte Urrutia Salvatierra Montero Escudero Lizarazu Varela', ITA: 'Moretti Bellandi Ferrante Castaldi Rinaldi Santoro Galliano Marchesi Fontana Bruni', ALE: 'Brenner Hoffstedt Lindemann Kessler Vogt Reinhardt Baumgart Dietrich Falk Seidel', FRA: 'Delacroix Marchand Beaumont Lefort Chevalier Rousselle Garnier Montclair Diakhaté Perrin',
  POR: 'Vasconcelos Magalhães Teixeira Figueira Seabra Abrantes Cordeiro Valadares', HOL: 'Van Dalen Verhoeven Brouwer Hoekstra Kuiper Van Houten De Graaf Zeeman'.replace(/(Van|De) /g, '$1_'), ARA: 'Al-Harthi Al-Zahran Al-Mutlaq Al-Rashid Al-Qasim Al-Nasser Al-Dosri Al-Amri'
};
function rival(id) {
  const c = M.C(id), l = (SOBRENOMES[c.pais] || SOBRENOMES.ING).split(' '), i = CLUBES.filter(q => q.pais === c.pais).indexOf(c);
  return `${'ABCDEFGJLMNPRST'[(Math.floor(i / l.length) + i % l.length * 4) % 15]}. ${l[i % l.length].replace('_', ' ')}`;
}
// Tabela do prêmio escolhido: posição, jogador, clube e o que conta para ganhar
const EXPLICA = { art: x => ['Quem fez mais gols no campeonato', 'Gols em copas não entram na conta.'], chu: x => ['O maior goleador do mundo', `Cada gol na sua liga vale ${qtd(x.chu.peso, 'ponto' + (x.chu.peso === 1 ? '' : 's')).replace('.', ',')}. Ligas mais fortes valem mais.`], bola: x => ['O melhor jogador do mundo', x.j < 18 ? 'Você precisa de 18 jogos na temporada para concorrer.' : ''] };
function rankings(x) {
  const c = corridasDe(x); if (!c.length) return ''; const v = c.find(q => q.k === corridaVista) || c.at(-1), clube = S.hist[vendo.h].clube, chu = v.k === 'chu', [titulo, regra] = EXPLICA[v.k](x);
  const golsDe = id => Math.round(v.l.find(q => q[0] === id)[1] / (M.C(id).pais === M.C(clube).pais ? x.chu.peso : 2)), br = n => String(n).replace('.', ',');
  const l = [...v.l.map(([id, n]) => ({ id, n })), { eu: 1, id: clube, n: v.eu }].sort((a, b) => b.n - a.n || (b.eu || 0) - (a.eu || 0)), longe = l.at(-1).eu && v.p > 5;
  return `<div class="abas cor">${c.map(q => `<button data-r="${q.k}" aria-pressed="${q === v}">${q.nome}</button>`).join('')}</div>
  <p class="oq">${titulo}</p>
  <table class="rk"><thead><tr><th>#</th><th>Jogador</th>${v.k === 'bola' ? '' : '<th>Gols</th>'}${v.k === 'art' ? '' : '<th>Pontos</th>'}</tr></thead><tbody>${l.map((q, i) => `${q.eu && longe ? '<tr class="pula"><td colspan="4">···</td></tr>' : ''}<tr class="${q.eu ? 'eu' : ''}"><td>${q.eu && longe ? (v.p > 30 ? '30+' : v.p) : i + 1}</td><td><div>${escudo(M.C(q.id))}<span><b>${q.eu ? 'Você' : rival(q.id)}</b><small>${M.C(q.id).nome}</small></span></div></td>${v.k === 'bola' ? '' : `<td>${chu ? (q.eu ? x.gl : golsDe(q.id)) : q.n}</td>`}${v.k === 'art' ? '' : `<td>${br(q.n)}</td>`}</tr>`).join('')}</tbody></table>
  <p class="dica">${v.venceu ? '<b>O prêmio é seu!</b> ' : v.falta ? `<b>Faltaram ${qtd(v.falta, v.un)} para ganhar.</b> ` : ''}${regra}</p>${v.k === 'bola' ? `<p class="oq">De onde vieram seus ${v.eu} pontos</p><dl class="partes">${x.bola.partes.map(([n, q]) => `<div><dt>${n}</dt><dd>${q}</dd></div>`).join('')}</dl>` : ''}`;
}
// Resumo da última temporada: números que correm, comparação com a anterior e as corridas
const media = (g, j) => (j ? g / j : 0).toFixed(2).replace('.', ',');
const notaDe = h => h.temps.reduce((s, x) => s + x.nota * x.j, 0) / Math.max(1, h.j);
const recorde = h => { const k = gol() ? 'sg' : 'g', l = S.hist.map(q => q[k]), m = Math.max(...l); return S.hist.length > 2 && m > 2 && h[k] === m && l.indexOf(m) === S.hist.indexOf(h); };
function manchete(h) {
  const x = h.temps.at(-1), ant = S.hist[S.hist.indexOf(h) - 1], c = h.temps.flatMap(corridasDe), v = k => c.find(q => q.k === k && q.venceu), n = h.g, dif = ant ? n - ant.g : 0, perto = c.filter(q => !q.venceu && q.p <= 3).sort((a, b) => a.falta / (a.l[0][1] || 1) - b.falta / (b.l[0][1] || 1))[0];
  const time = M.C(h.clube).nome, subiu = x.esp - x.pos;
  if (v('bola')) return 'O melhor do mundo é você!';
  if (x.pos === 1 && x.esp >= 4) return `Você levou o ${time} ao título!`;
  if (v('chu')) return `Ninguém no mundo fez gol como você: Chuteira de Ouro`;
  if (v('art')) return `Artilheiro do campeonato com ${qtd(v('art').eu, 'gols')}`;
  if (subiu >= 5 && x.j >= 18) return `Com você, o ${time} mudou de prateleira: do ${x.esp}º para o ${x.pos}º lugar`;
  if (perto) return `Quase! Faltaram ${qtd(perto.falta, perto.un)} para ${perto.k === 'art' ? 'a artilharia' : 'a ' + perto.nome}`;
  if (recorde(h)) return gol() ? `Recorde pessoal: ${h.sg} jogos sem sofrer gol` : `Recorde pessoal: ${n} gols, sua melhor temporada`;
  if (h.j < 12 * h.temps.length) return `Pouco tempo em campo: só ${h.j} ${h.j === 1 ? 'jogo' : 'jogos'}`;
  if (!gol() && dif >= 6) return `Embalou: ${dif} gols a mais que na anterior`;
  if (!gol() && dif <= -8) return `A bola não entrou: ${-dif} gols a menos que na anterior`;
  if (x.tit.length) return x.tit.length > 1 ? `${x.tit.length} títulos numa temporada só` : `Campeão: ${x.tit[0]}`;
  return x.nota >= 7.5 ? 'Um dos melhores do time' : x.nota >= 6.3 ? 'Temporada regular, dá para mais' : 'Temporada abaixo, hora de reagir';
}
function resumoTemp() {
  const h = S.hist.at(-1); if (!h) return ''; const ant = S.hist.at(-2), k = gol() ? 'sg' : 'g', x = h.temps.at(-1), c = corridasDe(x);
  const var_ = (a, b, casas = 0) => { if (b == null) return '<em></em>'; const d = +(a - b).toFixed(casas); return `<em class="${d > 0 ? 'sobe' : d < 0 ? 'desce' : ''}">${d ? (d > 0 ? '▲ ' : '▼ ') + String(Math.abs(d)).replace('.', ',') : 'igual'}</em>`; };
  const l = [['Jogos', h.j, var_(h.j, ant?.j)], [gol() ? 'Sem sofrer gol' : 'Gols', h[k], var_(h[k], ant?.[k])], ['Assistências', h.a, var_(h.a, ant?.a)], ['Nota', notaDe(h).toFixed(1).replace('.', ','), var_(+notaDe(h).toFixed(1), ant && +notaDe(ant).toFixed(1), 1)]];
  return `<section class="temp${c.some(q => q.venceu) ? ' ouro' : ''}"><header><small>Temporada ${h.temps.length > 1 ? h.temps[0].ano + ' a ' : ''}${x.ano}</small>${gol() ? '' : `<small>${media(h.g, h.j)} gol por jogo</small>`}</header><h2>${manchete(h)}</h2>
  <div class="placar">${l.map(([t, v, d], i) => `<div class="${i === 1 && recorde(h) ? 'rec' : ''}"><b class="corre">${v}</b><small>${t}</small>${d}</div>`).join('')}</div>
  ${x.com ? `<div class="efeito"><span><small>${M.C(h.clube).nome} sem você</small><b>${x.esp}º</b></span><i>→</i><span><small>Esperado com você</small><b>${x.com}º</b></span><i>→</i><span class="${x.pos < x.esp ? 'bom' : ''}"><small>Terminou em</small><b>${x.pos}º</b></span></div>` : ''}
  ${c.length ? `<div class="chips">${c.map(q => `<button data-r="${q.k}" data-ver="1" class="${q.venceu ? 'v' : q.p <= 5 ? 'p' : ''}"><span>${q.nome}</span><b>${posto(q)}</b></button>`).join('')}</div>` : ''}</section>`;
}
// Os números do resumo e da linha nova sobem do zero
function sobe() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const els = [...app.querySelectorAll('.temp .corre, .lin.nova .s > b')], ate = els.map(x => +x.textContent.replace(',', '.')), casas = els.map(x => x.textContent.includes(',') ? 1 : 0), dura = els.map((_, i) => 700 + (i % 4) * 250); let t0;
  const quadro = t => { t0 ??= t; if (!els[0]?.isConnected) return; let anda = false; els.forEach((x, i) => { const p = Math.min(1, (t - t0) / dura[i]); x.textContent = (ate[i] * (1 - (1 - p) ** 3)).toFixed(casas[i]).replace('.', ','); if (p < 1) anda = true; else if (!x.dataset.ok) { x.dataset.ok = 1; if (ate[i]) x.classList.add('bate'); } }); if (anda) requestAnimationFrame(quadro); };
  $('.temp')?.classList.add('anima'); requestAnimationFrame(quadro);
}
// Números do painel correm do valor da temporada anterior até o da nova
const lidos = () => [...app.querySelectorAll('.painel .num')].map(x => +x.textContent.replace(',', '.'));
let corrida = 0;
function corre(de) {
  const eu = ++corrida, els = [...app.querySelectorAll('.painel .num')], ate = lidos();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const casas = els.map(x => (x.textContent.includes(',') ? 1 : 0)), dura = 900; let t0 = performance.now();
  const poe = p => els.forEach((x, i) => x.textContent = ((de[i] || 0) + (ate[i] - (de[i] || 0)) * p).toFixed(casas[i]).replace('.', ','));
  const quadro = t => {
    if (eu !== corrida || !els[0]?.isConnected) return;
    const y = els[0].getBoundingClientRect().top; if (y < 0 || y > innerHeight - 40) t0 = t; // no celular, espera a página rolar até aqui
    const p = Math.min(1, Math.max(0, (t - t0) / dura)); poe(1 - (1 - p) ** 3);
    if (p < 1) requestAnimationFrame(quadro); else els.forEach((x, i) => { if (ate[i] !== (de[i] || 0)) x.classList.add('bate'); });
  };
  poe(0); requestAnimationFrame(quadro);
}
// Aviso grande quando o último período teve título, acesso ou queda
function festa() {
  const h = S.hist.at(-1); if (!h) return ''; const c = M.C(h.clube), T = [];
  for (const x of h.temps) { for (const n of x.tit) T.push([n, x.ano]); for (const n of campeao(x)) T.push([n, x.ano]); }
  const mov = h.temps.filter(x => x.sobe || x.cai).map(x => `${x.ano}: ${x.sobe ? 'subiu para' : 'caiu para'} ${curta(TORNEIOS[c.pais].ligas[x.div - 1 + (x.sobe ? -1 : 1)])}`);
  if (!T.length && !mov.length) return '';
  return `<section class="festa${T.length ? '' : ' so'}${T.length || h.temps.some(x => x.sobe) ? '' : ' ruim'}" role="status">${escudo(c)}<div><h2>${T.length ? 'É campeão!' : h.temps.some(x => x.sobe) ? 'Acesso garantido' : 'Rebaixado'}</h2>${T.length ? `<ul>${T.map(([n, a]) => `<li>${trofeu(n)}<span>${n}</span><em>${a}</em></li>`).join('')}</ul>` : ''}${mov.length ? `<p>${mov.join('. ')}</p>` : ''}</div></section>`;
}
function tabela(nova) {
  if (!S.hist.length) return '';
  return `<section class="tempo"><h2>Sua trajetória</h2><div class="lin cab"><span>Idade</span><span>Clube</span><span>Jogos</span><span>${gol() ? 'SG' : 'Gols'}</span><span>Ast</span><span>OVR</span></div>${S.hist.map((h, i) => linha(h, nova && i === S.hist.length - 1, i)).reverse().join('')}</section>`;
}
// Números da carreira inteira, no clube e na seleção
function somas() {
  const t = M.totais(S), p = M.pais(S.pais), l = (r, j, g, a) => `<tr><th>${r}</th><td>${j}</td><td>${g}</td><td>${a}</td></tr>`;
  return `<table class="somas"><thead><tr><th></th><th>Jogos</th><th>${gol() ? 'SG' : 'Gols'}</th><th>Ast</th></tr></thead><tbody>${l('Clubes', t.j - S.sel.j, gol() ? t.sg : t.g - S.sel.g, t.a - S.sel.a)}${l(bandeira(p) + 'Seleção', S.sel.j, gol() ? '–' : S.sel.g, S.sel.a)}</tbody></table>`;
}
function cartao() {
  const o = Math.round(S.ovr), mud = S.hist.length ? o - S.hist.at(-1).ovr : 0, c = S.clube != null ? M.C(S.clube) : null, p = M.pais(S.pais);
  return `<section class="cartao"><div class="ovr ${nivel(o)}"><small>OVR</small>${o}${mud ? `<i class="mud${mud < 0 ? ' cai' : ''}" aria-label="${mud > 0 ? 'Subiu' : 'Caiu'} ${Math.abs(mud)}">${mud > 0 ? '▲' : '▼'} ${Math.abs(mud)}</i>` : ''}</div><div class="quem" style="${c ? cor(c) : `--c:${p.c1}`}">${c ? escudo(c, 'fundo') : bandeira(p).replace('class="band"', 'class="band fundo"')}<div><span class="tag">${bandeira(p)}${p.id}</span><span class="tag p">#${S.num} ${S.pos}</span><h1>${c ? escudo(c) + c.nome : 'Sem clube'}</h1></div><div class="nums"><div><small>Idade</small> ${S.idade}</div><div><small>Valor</small> ${euro(M.valor(S))}</div></div></div></section>`;
}
// Resumo do jogador que gruda embaixo do header quando o cartão sai da tela
function mini() {
  const o = Math.round(S.ovr), c = S.clube != null ? M.C(S.clube) : null;
  return `<div class="mini" aria-hidden="true"><div><b class="ovr ${nivel(o)}">${o}</b>${c ? escudo(c) : ''}<strong>${c ? c.nome : 'Sem clube'}</strong><span><small>Idade</small> ${S.idade}</span><span><small>Valor</small> ${euro(M.valor(S))}</span></div></div>`;
}
const encolhe = () => { const m = $('.mini'), c = $('.mesa .cartao'); if (m && c) m.classList.toggle('vis', c.getBoundingClientRect().bottom < $('.topo').offsetHeight + 8); };
addEventListener('scroll', encolhe, { passive: true }); addEventListener('resize', encolhe);
const PAPEL = { idolo: ['Ídolo da casa', 'joga quase sempre'], estrela: ['Estrela do time', 'joga quase sempre'], titular: ['Titular', 'começa a maioria dos jogos'], rotacao: ['Rotação', 'entra aos poucos'], promessa: ['Promessa', 'joga menos, mas evolui mais rápido'], fora: ['Fora dos planos', 'perde parte dos jogos'] };
const legenda = ops => { const l = [...new Set(ops.map(o => o.papel).filter(k => PAPEL[k]))]; return l.length ? `<p class="legenda">${l.map(k => `<span><b class="papel ${k}">${PAPEL[k][0]}</b> ${PAPEL[k][1]}</span>`).join('')}</p>` : ''; };
function cClube(o, i) {
  if (o.tipo === 'parar') return `<button class="carta clube" data-i="${i}"><span><b>Aposentar-se</b></span>${MEDALHA}<span class="onde"><small>Encerrar a carreira</small></span></button>`;
  const c = M.C(o.id), p = M.pais(c.pais);
  return `<button class="carta clube${o.tipo === 'casa' ? ' casa-volta' : ''}" data-i="${i}" style="${cor(c)}"><span><small>${{ assinar: 'Assinar com', ficar: 'Ficar no', voltar: 'Voltar para o', renovar: 'Seguir emprestado no', emprestimo: 'Empréstimo para', sair: 'Sair para', casa: 'Voltar para casa', luta: 'Ficar e brigar no' }[o.luta ? 'luta' : o.tipo]}</small><b>${c.nome}</b>${PAPEL[o.papel] ? `<small class="papel ${o.papel}">${PAPEL[o.papel][0]}</small>` : ''}</span>${escudo(c)}<span class="onde"><small>${M.liga(S, o.id)}</small><small class="pa">${bandeira(p)}${p.nome}</small></span></button>`;
}
const FOCO = { evoluir: ['Evoluir', 'Cresce mais rápido', 'Joga um pouco menos'], titulo: ['Buscar o título', 'O time fica mais forte', 'Você evolui menos'], torcida: ['Virar ídolo', 'O clube não vende você', 'Sem ganho em campo'] };
function telaFoco(i) {
  const c = M.C(S.clube), n = M.fas(S), falta = M.IDOLO - n, l = M.focos(S);
  $('.dec').outerHTML = `<section class="dec"><h2>Qual é o foco agora?</h2><p>Você fica no ${c.nome}. ${l.includes('torcida') ? `Com ${falta === 1 ? 'mais 1 temporada' : `${n ? 'mais ' : ''}${falta} temporadas`} de foco na torcida, você vira ídolo: joga quase sempre e o clube nunca mais vende nem dispensa você.` : 'Aqui você já é ídolo.'}</p><div class="cartas">${l.map(k => `<button class="carta" data-i="${i}" data-f="${k}"><b>${FOCO[k][0]}${k === 'torcida' ? `<small>${n} de ${M.IDOLO} temporadas</small>` : ''}</b><span class="chs"><span class="ch bom">${FOCO[k][1]}</span><span class="ch">${FOCO[k][2]}</span></span></button>`).join('')}</div><button class="bt b volta" data-a="ofertas">Voltar às propostas</button></section>`;
  const f = $('.dec'), r = f.getBoundingClientRect(); f.querySelector('.carta').focus({ preventScroll: true }); if (r.top < 120 || r.bottom > innerHeight) f.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function decisao() {
  const p = S.pend;
  if (p.tipo === 'fim') { const t = M.totais(S); return `<section class="dec fim"><h2>Sua carreira chegou ao fim</h2><div class="tot"><div><small>Jogos</small>${t.j}</div><div><small>${gol() ? 'Sem sofrer gol' : 'Gols'}</small>${gol() ? t.sg : t.g}</div><div><small>Ast</small>${t.a}</div><div><small>Títulos</small>${t.n}</div></div><div class="trs">${trofeus(t)}</div><div class="par"><button class="bt a" data-a="resumo">Ver resumo</button><button class="bt b" data-a="pais">Jogar novamente</button></div></section>`; }
  if (p.tipo === 'evento') { const e = EVENTOS.find(x => x.id === p.id); return `<section class="dec"><h2>${e.tit}</h2><p>${e.txt}</p><div class="cartas">${e.ops.map((o, i) => o.sair ? cClube({ id: p.sair, tipo: 'sair', papel: p.papel }, i) : `<button class="carta" data-i="${i}"><b>${o.ficar ? 'Ficar no ' + M.C(S.clube).nome : o.t}</b><span class="chs">${o.ef.map((x, k) => `<span class="ch ${x.tipo}" data-k="${k}">${x.txt}${x.p < 100 ? `<em>${x.p}%</em>` : ''}</span>`).join('')}</span></button>`).join('')}</div></section>`; }
  const T = p.volta ? ['O bom filho à casa torna', `O ${M.C(p.volta).nome}, clube onde tudo começou, quer você de volta para fechar a história. Aceite agora ou siga em frente: a porta continua aberta.`] : p.modo === 'veterano' ? ['Dá para jogar mais?', `${S.idade} anos e ${Math.round(S.ovr)} de OVR. ${S.ovr >= 80 ? 'Você ainda manda em campo.' : S.ovr >= 70 ? 'As pernas pesam, mas a bola ainda obedece.' : 'O corpo pede descanso.'} ${p.gigante ? `E o ${M.C(p.gigante).nome} quer você. ` : ''}Continue enquanto quiser ou pare agora.`] : p.gigante ? ['Um gigante quer você!', `O ${M.C(p.gigante).nome} fez uma proposta. ${p.modo === 'venda' ? 'Seu clube aceitou vender você. Se quiser ficar, vai ter que brigar por espaço.' : 'Aceite ou continue no seu clube.'}`] : p.modo === 'janela' && p.ops.length === 2 ? ['Proposta na mesa', 'Um clube quer contratar você. Aceite ou continue onde está.'] : { base: ['Convite da base', 'Quatro clubes querem você nas categorias de base. Escolha onde tudo começa.'], venda: ['Hora de mudar de ares', `O ${S.clube != null ? M.C(S.clube).nome : 'clube'} aceitou vender você. Escolha o próximo clube ou fique e brigue por espaço, jogando menos no começo.`], janela: ['Janela de transferências', 'Chegaram propostas. Aceite uma delas ou continue no seu clube.'], emprestimo: ['Proposta de empréstimo', 'Você pode sair para jogar mais ou recusar e brigar por espaço no seu clube.'], retorno: ['Fim do empréstimo', 'O período emprestado acabou. Decida onde jogar a próxima temporada.'], fim: ['Fim de contrato', 'O clube não conta mais com você. Dá para insistir e jogar menos, mudar de ares ou parar.'] }[p.modo];
  return `<section class="dec"><h2>${T[0]}</h2><p>${T[1]}</p><div class="cartas">${p.ops.map(cClube).join('')}</div>${legenda(p.ops)}</section>`;
}
const trofeus = t => [...Object.entries(t.tit), ...Object.entries(t.prem)].map(([k, n], i) => `<figure style="--i:${i}">${trofeu(k)}${n}x ${k}</figure>`).join('') || '<span>Nenhum título desta vez</span>';
function jogo(nova, menos) {
  if (S.pend.tipo === 'fim') { feitas = [...new Set([...feitas, ...S.pend.got])]; guarda(CH + '-conquistas', feitas); }
  if (nova || !S.hist[vendo.h]) vendo = { h: S.hist.length - 1, t: 9 };
  app.innerHTML = `${mini()}<div class="mesa"><div class="ficha">${cartao()}${X ? X.painel(S) : ''}<div class="estante">${vitrine(menos)}${S.hist.length ? somas() : ''}</div></div><div class="lance">${festa()}${resumoTemp()}${X ? X.zona(S, decisao) : decisao()}</div>${tabela(nova)}<aside>${painel()}</aside></div>` + `<p class="aviso">Nomes e escudos pertencem aos clubes e servem só para identificar os times. Este jogo não tem vínculo com eles.</p>`;
  encolhe();
}

// Janelas
const abre = (t, h) => { dlg.innerHTML = `<header><h2>${t}</h2><button class="x" data-a="fecha" aria-label="Fechar">×</button></header>${h}`; dlg.showModal(); };
const conquistas = () => abre(`Conquistas (${feitas.length}/${Object.keys(CONQUISTAS).length})`, `<div class="cq">${Object.entries(CONQUISTAS).map(([k, [a, b]]) => `<div class="${feitas.includes(k) ? 'ok' : ''}">${TACA}<span><b>${a}</b><small>${b}</small></span></div>`).join('')}</div>`);
function resumo() {
  const t = M.totais(S), p = M.pais(S.pais);
  abre('Compartilhe sua carreira', `<div class="resumo"><div class="cartao"><div class="ovr ${nivel(S.pico)}"><small>OVR</small>${S.pico}</div><div class="quem" style="--c:${p.c1}"><b>${esc(S.nome)}</b><span><span class="tag">${bandeira(p)}${p.id}</span><span class="tag p">#${S.num} ${S.pos}</span></span></div></div><div class="tot" style="margin:0"><div><small>Jogos</small>${t.j}</div><div><small>${gol() ? 'SG' : 'Gols'}</small>${gol() ? t.sg : t.g}</div><div><small>Ast</small>${t.a}</div><div><small>Valor</small>${euro(S.picoV)}</div></div><div><h3>Trajetória</h3><div class="esc">${t.clubes.map(i => escudo(M.C(i))).join('')}</div></div><div><h3>Títulos</h3><div class="trs">${trofeus(t)}</div></div><small>${esc(JOGO.nome)}</small></div><button class="bt a" data-a="copiar">Copiar resumo em texto</button>`);
}
const texto = () => { const t = M.totais(S); return `${S.nome} #${S.num} ${S.pos} (${S.pais})\nOVR máximo ${S.pico}, valor máximo ${euro(S.picoV)}\n${t.j} jogos, ${gol() ? t.sg + ' sem sofrer gol' : t.g + ' gols'}, ${t.a} assistências, ${t.n} títulos\n${t.clubes.map(i => M.C(i).nome).join(' > ')}`; };

// Escudo do dia. DI é a partida na tela: a do dia, que fica salva, ou um treino.
const CD = 'vida-de-boleiro-escudo', BORRA = [20, 16, 13, 10, 7, 4];
let DI = null;
const salvoDia = () => { const g = pega(CD) || {}, dia = Escudo.hoje(); return { st: g.st || Escudo.vazio(), dia, chutes: g.dia === dia && Array.isArray(g.chutes) ? g.chutes : [] }; };
function partida(treino) {
  if (treino) return DI = { treino: true, alvo: Escudo.sorteia(DI?.alvo), chutes: [] };
  const g = salvoDia(); return DI = { dia: g.dia, alvo: Escudo.doDia(g.dia), chutes: g.chutes };
}
const relogio = () => { const m = Math.ceil(Escudo.falta() / 6e4); return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}min`; };
const acha = t => { const q = limpa(t.trim()); if (!q) return []; return CLUBES.filter(c => !DI.chutes.includes(c.id) && limpa(c.nome).includes(q)).sort((a, b) => limpa(b.nome).startsWith(q) - limpa(a.nome).startsWith(q) || b.forca - a.forca).slice(0, 6); };
const sugestoes = t => { const l = acha(t); return l.map(c => `<button data-chute="${c.id}">${bandeira(M.pais(c.pais))}<b>${c.nome}</b><small>${M.pais(c.pais).nome}</small></button>`).join('') || (t.trim() ? '<p>Nenhum clube com esse nome.</p>' : ''); };
function diario(antes) {
  if (!DI || !DI.treino && DI.dia !== Escudo.hoje()) partida();
  const n = DI.chutes.length, fim = Escudo.estado(DI.alvo, DI.chutes), acabou = fim !== 'jogando', c = M.C(DI.alvo), st = salvoDia().st, dicas = Escudo.dicas(DI.alvo, acabou ? 0 : n);
  const filtro = k => `blur(${k >= BORRA.length ? 0 : BORRA[k]}px) grayscale(${k >= 3 ? 0 : 1})`, agora = acabou ? 'none' : filtro(n);
  const chute = id => { if (id === Escudo.PASSA) return '<li class="passou"><i>?</i><b>Não sei</b><span>Passou</span></li>'; if (id === DI.alvo) return `<li class="certo">${escudo(M.C(id))}<b>${M.C(id).nome}</b><span>Acertou!</span></li>`; const [p, l] = Escudo.compara(id, DI.alvo); return `<li class="${p ? 'perto' : ''}">${escudo(M.C(id))}<b>${M.C(id).nome}</b><span>${l ? 'Mesma liga' : p ? 'Mesmo país, outra liga' : 'Outro país'}</span></li>`; };
  const placar = [['Jogos', st.j], ['Acertos', st.j ? Math.round(100 * st.v / st.j) + '%' : '0%'], ['Sequência', st.seq], ['Recorde', st.max]], topo = Math.max(...st.em, 1);
  app.innerHTML = `<section class="dia-esc"><div class="alvo"><div class="moldura${acabou ? ' aberta' : ''}"><img src="${img(`escudos/${DI.alvo}.png`)}" alt="${acabou ? 'Escudo: ' + c.nome : 'Escudo borrado'}" draggable="false" style="filter:${antes == null ? agora : filtro(antes)}"></div><div class="vidas" aria-label="${n} de ${Escudo.CHANCES} chances usadas">${Array.from({ length: Escudo.CHANCES }, (_, i) => `<i class="${i >= n ? '' : DI.chutes[i] === DI.alvo ? 'certo' : DI.chutes[i] === Escudo.PASSA ? 'passou' : 'erro'}"></i>`).join('')}</div></div>
  <div class="jogo-esc"><header><h1>${DI.treino ? 'Treino' : 'Escudo do dia'}</h1><small>${DI.treino ? 'Não conta para a sequência' : '#' + DI.dia}</small></header>
  ${acabou ? `<div class="fim-esc ${fim}" role="status"><h2>${fim === 'ganhou' ? ['De primeira!', 'Que olho!', 'Mandou bem!', 'Boa!', 'Na raça!', 'No último lance!'][n - 1] : 'Não foi dessa vez'}</h2><p>Resposta: <b>${c.nome}</b>, ${Escudo.dicas(DI.alvo, 2)[1][1]}.</p></div>
    ${DI.treino ? '' : `<div class="tot">${placar.map(([t, v]) => `<div><small>${t}</small>${v}</div>`).join('')}</div><div class="barras" aria-label="Acertos por número de chances">${st.em.map((q, i) => `<div${fim === 'ganhou' && i === n - 1 ? ' class="eu"' : ''}><span>${i + 1}</span><i style="--w:${100 * q / topo}%">${q}</i></div>`).join('')}</div>`}
    <div class="par">${DI.treino ? '<button class="bt b" data-a="hoje">Escudo do dia</button><button class="bt a" data-a="treino">Outro escudo</button>' : '<button class="bt b" data-a="treino">Treinar</button><button class="bt a" data-a="contar">Copiar resultado</button>'}</div>${DI.treino ? '' : `<p class="prox">Próximo escudo em <b id="falta">${relogio()}</b></p>`}`
  : `<p class="regra">${n ? '' : 'De que clube é este escudo? Você tem 6 chances. A cada erro ele fica mais nítido e sai uma dica.'}</p>${dicas.length ? `<dl class="dicas">${dicas.map(([t, v], i) => `<div class="${i === n - 1 ? 'nova' : ''}"><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}<div class="busca-esc"><input id="chute" placeholder="Digite o nome do clube" aria-label="Nome do clube" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="sug" id="sug"></div></div><button class="passar" data-a="passar"><b>${n === Escudo.CHANCES - 1 ? 'Não sei, mostrar a resposta' : 'Não sei, passar'}</b><small>${n === Escudo.CHANCES - 1 ? 'Era a sua última chance' : 'Gasta uma chance e libera uma dica'}</small></button>`}
  ${n ? `<ol class="chutes">${DI.chutes.map(chute).reverse().join('')}</ol>` : ''}</div></section>`;
  if (antes != null) requestAnimationFrame(() => requestAnimationFrame(() => { const x = $('.moldura img'); if (x) x.style.filter = acabou ? 'blur(0px) grayscale(0)' : agora; }));
}
function chuta(id) {
  if (!DI || !DI.treino && DI.dia !== Escudo.hoje()) { partida(); return diario(); } // virou o dia com a página aberta
  if (Escudo.estado(DI.alvo, DI.chutes) !== 'jogando' || id !== Escudo.PASSA && DI.chutes.includes(id)) return;
  const antes = DI.chutes.length; DI.chutes = [...DI.chutes, id];
  const e = Escudo.estado(DI.alvo, DI.chutes);
  if (!DI.treino) { const st = salvoDia().st; guarda(CD, { dia: DI.dia, chutes: DI.chutes, st: e === 'jogando' ? st : Escudo.anota(st, DI.dia, e === 'ganhou', DI.chutes.length) }); }
  diario(antes);
  if (e === 'jogando') { if (id !== Escudo.PASSA && matchMedia('(hover: hover)').matches) $('#chute').focus({ preventScroll: true }); } else $('.fim-esc').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
setInterval(() => { const x = $('#falta'); if (!x) return; if (DI && !DI.treino && DI.dia !== Escudo.hoje()) { partida(); diario(); } else x.textContent = relogio(); }, 2e4);
// Chamada na página inicial
function chamada() {
  const g = salvoDia(), alvo = Escudo.doDia(g.dia), e = Escudo.estado(alvo, g.chutes), n = g.chutes.length;
  return `<button class="chamada" data-a="diario"><span class="mini-esc"><img src="${img(`escudos/${alvo}.png`)}" alt="" style="filter:${e === 'jogando' ? 'blur(6px) grayscale(1)' : 'none'}"></span><span><b>Escudo do dia</b><small>${e === 'jogando' ? (n ? `Você ainda tem ${Escudo.CHANCES - n} ${Escudo.CHANCES - n === 1 ? 'chance' : 'chances'}` : 'Descubra o clube em 6 chances') : `${e === 'ganhou' ? `Você acertou em ${n}` : 'Hoje não deu'}. Próximo em ${relogio()}`}</small></span><em>${e === 'jogando' ? (n ? 'Continuar' : 'Jogar') : 'Ver'}</em></button>`;
}

const TELAS = { diario: () => diario(), inicio, pais: tPais, identidade: tIdent, posicao: tPos, jogo };
const desenha = x => TELAS[tela](x);
// Imagem que falhou: some com o ícone quebrado e tenta de novo, esperando um pouco mais a cada vez
document.addEventListener('error', e => {
  const x = e.target; if (x.tagName !== 'IMG' || x.src.startsWith('data:')) return;
  const n = +(x.dataset.vez || 0); x.style.visibility = 'hidden'; if (n >= 5) return;
  x.dataset.vez = n + 1; setTimeout(() => { x.src = x.src.split('?')[0] + '?v=' + (n + 1); }, 200 * 2 ** n);
}, true);
document.addEventListener('load', e => { if (e.target.dataset?.vez) e.target.style.visibility = ''; }, true);
// Troca de tela: espera as imagens que aparecem primeiro (no máximo 0,8 s) e então mostra tudo junto
let troca = 0;
async function aparece() {
  const eu = ++troca; app.classList.add('some'); app.classList.remove('surge');
  const l = [...app.querySelectorAll('img')].filter(x => !(x.complete && x.naturalWidth) && x.getBoundingClientRect().top < innerHeight);
  await Promise.race([Promise.all(l.map(x => new Promise(r => x.addEventListener('load', r, { once: true })))), new Promise(r => setTimeout(r, 800))]);
  if (eu === troca) { app.classList.remove('some'); app.classList.add('surge'); }
}
// Menu do header. "Carreira" só aparece quando há uma carreira salva.
function menu() {
  const l = [['inicio', 'Início', tela === 'inicio'], ...(S ? [['continuar', 'Carreira', tela === 'jogo']] : []), ['pais', 'Nova<span> carreira</span>', ['pais', 'identidade', 'posicao'].includes(tela)], ['diario', 'Escudo<span> do dia</span>', tela === 'diario'], ['conquistas', 'Conquistas', false]];
  $('#menu').innerHTML = l.map(([a, n, on]) => `<button data-a="${a}"${on ? ' aria-current="page"' : ''}>${n}</button>`).join('');
}
const vai = t => { tela = t; app.className = t; menu(); vendo = { h: S ? S.hist.length - 1 : -1, t: 9 }; desenha(); scrollTo(0, 0); aparece(); };
// Roleta dos eventos: a luz sobe e desce entre as opções, vai freando e para no resultado
const pausa = ms => new Promise(r => setTimeout(r, ms));
async function roleta(ops, k) {
  if (ops.length < 2) return pausa(350);
  const n = ops.length, ciclo = [...ops.keys(), ...[...ops.keys()].slice(1, -1).reverse()], fim = ops.findIndex(x => +x.dataset.k === k);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let passos = 15 + Math.floor(Math.random() * 3); while (ciclo[passos % ciclo.length] !== fim) passos++;
    for (let i = 0; i <= passos; i++) { ops.forEach((x, j) => x.classList.toggle('gira', j === ciclo[i % ciclo.length])); await pausa(60 + 300 * (i / passos) ** 3); }
  }
  ops.forEach((x, j) => { x.classList.remove('gira'); x.classList.add(j === fim ? 'caiu' : 'nao'); });
  return pausa(1000);
}
function decide(b) {
  if (travado) return;
  const i = +b.dataset.i, ev = S.pend.tipo === 'evento', y = scrollY; let k = -1;
  if (!ev && !b.dataset.f) { const o = S.pend.ops[i]; if (o.tipo === 'ficar' && !o.luta) return telaFoco(i); }
  X?.antes(S);
  if (ev) k = M.escolheEvento(S, i); else M.escolheOferta(S, i, b.dataset.f);
  X?.depois(S);
  guarda(CH, S); travado = true;
  app.querySelectorAll('.carta').forEach(x => x.disabled = true); b.classList.add('foi');
  (async () => {
    await roleta(ev ? [...b.querySelectorAll('.ch')] : [], k);
    if (tela === 'jogo') {
      const h = S.hist.at(-1), t = premios(h), l = [...convocacoes(h), ...t], antes = lidos(); jogo(true, t); if (!l.length && innerWidth >= 1100) corre(antes); scrollTo(0, y); app.inert = true;
      try { if (l.length) await comemora(l); } finally { app.inert = false; }
      if (tela === 'jogo') sobe();
      if (tela === 'jogo') { const a = $('.lance').firstElementChild, f = $('.dec'); if (f.getBoundingClientRect().bottom - a.getBoundingClientRect().top > innerHeight - 130) f.scrollIntoView({ block: 'end', behavior: 'smooth' }); else a.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    }
    travado = false;
  })();
}
document.addEventListener('click', e => {
  if (e.target === dlg) return dlg.close();
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (b.id === 'inicio') return vai('inicio');
  if (b.getAttribute('aria-current')) return scrollTo({ top: 0, behavior: 'smooth' }); // já está nessa tela
  if (d.i) return decide(b);
  if (d.chute) return chuta(+d.chute);
  if (d.h || d.t) {
    const antes = lidos();
    if (d.h) { vendo = { h: +d.h, t: 9 }; app.querySelectorAll('[data-h]').forEach(x => x.setAttribute('aria-pressed', x === b)); } else vendo.t = +d.t;
    $('aside').innerHTML = painel(); corre(antes); if (d.h) { if (innerWidth < 1100) $('#painel').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } else $(`[data-t="${d.t}"]`).focus(); return;
  }
  if (d.s) { secao = d.s; $('aside').innerHTML = painel(); return $(`[data-s="${d.s}"]`).focus({ preventScroll: true }); }
  if (d.r) {
    corridaVista = d.r; if (d.ver) { secao = 'pre'; vendo = { h: S.hist.length - 1, t: 9 }; app.querySelectorAll('[data-h]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.h === vendo.h)); }
    $('aside').innerHTML = painel(); if (d.ver) $('.abas.sec').scrollIntoView({ block: innerWidth < 1100 ? 'start' : 'nearest', behavior: 'smooth' }); else $(`.cor [data-r="${d.r}"]`).focus(); return;
  }
  if (d.ritmo) { F.ritmo = d.ritmo; return inicio(); }
  if (d.pais) { F.pais = d.pais; app.querySelectorAll('[data-pais]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#veste').innerHTML = camisa(M.pais(F.pais)); $('#vai').disabled = false; return; }
  if (d.pe) { F.pe = d.pe; app.querySelectorAll('[data-pe]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
  if (d.pos) { F.pos = d.pos; app.querySelectorAll('[data-pos]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#vai').disabled = false; return; }
  if (d.a === 'fecha') dlg.close(); else if (d.a === 'conquistas') conquistas(); else if (d.a === 'resumo') resumo();
  else if (d.a === 'copiar') navigator.clipboard.writeText(texto()).then(() => b.textContent = 'Copiado', () => b.textContent = 'O navegador não deixou copiar');
  else if (d.a === 'contar') navigator.clipboard.writeText(Escudo.texto(DI.dia, DI.alvo, DI.chutes, location.origin)).then(() => b.textContent = 'Copiado', () => b.textContent = 'O navegador não deixou copiar');
  else if (d.a === 'passar') chuta(Escudo.PASSA);
  else if (d.a === 'diario' || d.a === 'hoje') { partida(); vai('diario'); } else if (d.a === 'treino') { partida(true); vai('diario'); }
  else if (d.a === 'ofertas') { if (!travado) { $('.dec').outerHTML = decisao(); $('.dec .carta').focus({ preventScroll: true }); } }
  else if (d.a === 'continuar') vai('jogo');
  else if (d.a === 'nova') { S = M.nova({ ...F, nome: F.nome.trim() || 'Sobrenome', num: +F.num || 10 }); guarda(CH, S); vai('jogo'); }
  else if (d.a) vai(d.a);
});
// No Escudo do dia, Enter chuta a primeira sugestão
document.addEventListener('keydown', e => { if (e.target.id !== 'chute' || e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); const c = acha(e.target.value)[0]; if (c) chuta(c.id); });
// Nome da taça na vitrine: empurra o balão para dentro da tela quando ela está na beirada
for (const ev of ['pointerover', 'focusin']) document.addEventListener(ev, e => {
  const b = e.target.closest?.('.vt')?.querySelector('em'); if (!b) return;
  b.style.setProperty('--dx', '0px'); const r = b.getBoundingClientRect(), max = document.documentElement.clientWidth - 8;
  b.style.setProperty('--dx', (r.left < 8 ? 8 - r.left : r.right > max ? max - r.right : 0) + 'px');
});
document.addEventListener('input', e => {
  if (e.target.id === 'chute') $('#sug').innerHTML = sugestoes(e.target.value);
  if (e.target.id === 'busca') { busca = e.target.value; app.querySelector('.paises').innerHTML = listaPaises(); }
  if (e.target.id === 'nome') { F.nome = e.target.value; $('#cnome').textContent = (F.nome || 'SOBRENOME').toUpperCase(); $('#ctam').setAttribute('font-size', letra()); }
  if (e.target.id === 'num') { F.num = e.target.value = e.target.value.replace(/\D/g, ''); $('#cnum').textContent = F.num; }
});
$('#inicio').innerHTML = `<img src="${img('logo.svg')}" alt="" width="30" height="30"><span>${esc(JOGO.nome)}</span>`;
if (S && (S.v !== 2 || !S.pend)) S = null;
// Carreiras salvas antes: passa a seleção para o formato novo e tira torneios sem foto
if (S) for (const h of S.hist) {
  for (const x of h.temps) { x.sels ??= x.sel ? [[...x.sel, 0]] : []; delete x.sel; if (x.sels.length) x.conv ??= 'principal'; x.sels = x.sels.filter(s => M.foto(s[0])); x.copas = x.copas.filter(c => M.foto(c[0])); x.tit = x.tit.filter(M.foto); x.prem = x.prem.filter(M.foto); }
  h.tit = h.temps.flatMap(x => x.tit); h.prem = h.temps.flatMap(x => x.prem);
}
if (S) S.sel.tit = S.sel.tit.filter(M.foto);
X?.liga({ S: () => S, guarda: () => guarda(CH, S), decisao, abre });
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S, F, tela }));
const liga = d => { if (d?.F) { F = d.F; S = d.S || S; tela = d.tela || tela; } app.className = tela; menu(); desenha(); aparece(); };
hot?.ready ? hot.ready(liga) : liga(hot?.data);
}
