// Tela da vida fora de campo (em teste). Lê a carreira salva e guarda o próprio progresso em outra chave.
{
const $ = s => document.querySelector(s), app = $('#vida'), CH = 'vida-de-boleiro-fora';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pega = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const guarda = () => { try { localStorage.setItem(CH, JSON.stringify({ V, exemplo: E.exemplo ? E : null })); } catch {} };
const euro = v => v >= 1e6 ? '€' + (v / 1e6).toFixed(v < 1e7 ? 1 : 0) + 'M' : v >= 1e3 ? '€' + Math.round(v / 1e3) + 'K' : '€' + Math.round(v);
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, NOMES = { t: 'Torcida', g: 'Vestiário', f: 'Família' };
const S = pega('simulador-carreira'), minha = S?.v === 2 && S.hist?.length ? { anos: Fora.anos(S), pais: S.pais, fim: Fora.acabou(S), k: Fora.chave(S), nome: S.nome || 'Jogador', idade: S.idade } : null;
let E = null, V = null, ocupado = false;

// Continua de onde parou, se ainda for a mesma carreira
const salvo = pega(CH);
if (salvo?.V) { const e = salvo.exemplo || (minha && salvo.V.k === minha.k ? minha : null); if (e && salvo.V.log.length <= e.anos.length) { E = e; V = salvo.V; } }

function entrada() {
  app.className = 'entrada';
  app.innerHTML = `<div><span class="selo">Em teste</span><h1>Vida fora de campo</h1><p>A cada temporada chega uma mensagem no seu celular. Você escolhe a resposta, e ela mexe com a torcida, o vestiário, a família e o seu bolso.</p>
  <div class="com">${minha ? `<button class="bt a" data-a="minha">Usar minha carreira: ${esc(minha.nome)}, ${minha.idade} anos</button>` : ''}<button class="bt ${minha ? 'b' : 'a'}" data-a="exemplo">Usar uma carreira de exemplo</button></div>
  <small>${minha ? 'Nada aqui muda a sua carreira.' : 'Você ainda não tem temporadas jogadas. O exemplo traz uma carreira completa.'}</small></div>`;
}

const deltas = m => { const l = [...['t', 'g', 'f'].filter(k => m[k]).map(k => [m[k], `${NOMES[k]} ${m[k] > 0 ? '+' : '−'}${Math.abs(m[k])}`]), ...(m.d ? [[m.d, (m.d > 0 ? '+' : '−') + euro(Math.abs(m.d))]] : [])]; return l.length ? `<div class="muda">${l.map(([n, t]) => `<span class="${n > 0 ? 'mais' : 'menos'}">${t}</span>`).join('')}</div>` : ''; };
const balao = (de, txt) => { const [nome, cor] = Fora.GENTE[de]; return `<div class="linha"><i style="--c:${cor}" aria-hidden="true">${nome[0]}</i><div class="balao"><b style="color:${cor}">${nome}</b>${esc(txt)}</div></div>`; };
function ano(i, x, mudou) {
  const a = E.anos[i], c = Motor.C(a.clube), s = x.id && Fora.situacao(x.id), o = s?.ops[x.op];
  const fatos = [`${a.idade} anos`, `${a.j} jogos`, a.g ? `${a.g} ${a.g === 1 ? 'gol' : 'gols'}` : '', `${a.pos}º lugar`, a.tit ? `${a.tit} ${a.tit === 1 ? 'título' : 'títulos'}` : ''].filter(Boolean).join(', ');
  return `<section class="ano"><header><img src="escudos/${c.id}.png" alt=""><div><b>${a.ano}, ${esc(c.nome)}</b><small>${mudou ? 'Clube novo. ' : ''}${fatos}</small></div></header>
  ${s ? balao(s.de, s.msg) : '<p class="calma">Ano tranquilo. Ninguém mandou mensagem.</p>'}${o ? `<div class="linha eu"><div class="balao">${esc(o.r)}</div></div><div class="volta-msg">${balao(s.de, o.ef[x.ef][1])}${deltas(x.muda)}</div>` : ''}</section>`;
}
function medidor(k) { const n = V.v[k]; return `<div class="med${n < 32 ? ' baixo' : ''}"><span>${NOMES[k]}</span><b>${n}</b><i><u style="width:${n}%"></u></i></div>`; }

function desenha(novo) {
  app.className = 'mesa-vida';
  const n = V.log.length, at = V.atual, s = at?.id && Fora.situacao(at.id), falta = n < E.anos.length, h = Fora.historia(V), acabou = !at && !falta && E.fim, p = acabou && Fora.perfil(V);
  const opcoes = s ? s.ops.map((o, i) => { const c = Fora.custo(V, o), ok = Fora.pode(V, o); return `<button class="resp" data-op="${i}"${ok ? '' : ' disabled'}><span>${esc(o.r)}</span>${c ? `<small>${ok ? euro(c) : `Faltam ${euro(c - V.saldo)}`}</small>` : ''}</button>`; }).join('')
    : at || falta ? `<button class="bt a" data-a="segue">Próxima temporada</button>`
    : acabou ? '<button class="bt a" data-a="outra">Testar de novo</button>'
    : '<p>Você respondeu tudo. Jogue mais uma temporada na carreira e volte aqui.</p><a class="bt a" href="index.html">Ir para a carreira</a>';
  app.innerHTML = `<div class="meds">${['t', 'g', 'f'].map(medidor).join('')}<div class="med din"><span>Guardado</span><b>${euro(V.saldo)}</b></div></div>
  <div class="celular"><div class="conversa" id="conversa" tabindex="0" aria-label="Mensagens" aria-live="polite">${V.log.map((x, i) => ano(i, x, x.mudou)).join('')}${at ? ano(n, { id: at.id }, at.mudou) : ''}${p ? `<div class="perfil"><small>Quem você foi fora de campo</small><h2>${p[0]}</h2><p>${p[1]}</p></div>` : ''}</div><div class="teclado">${opcoes}</div></div>
  <div class="lado"><span class="selo">Em teste</span><h1>Vida fora de campo</h1><p>${E.exemplo ? 'Carreira de exemplo.' : `Carreira de ${esc(E.nome)}.`} Temporada ${Math.min(n + (at ? 1 : 0), E.anos.length)} de ${E.anos.length}.</p>
  <h2>Sua história</h2>${h.length ? `<ul>${h.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p>O que você conquistar fora de campo aparece aqui.</p>'}<button class="bt b" data-a="outra">Recomeçar o teste</button></div>`;
  const c = $('#conversa'), u = c.querySelector('.ano:last-of-type'); u?.classList.toggle('novo', novo === 'ano'); u?.classList.toggle('resposta', novo === 'resposta');
  c.scrollTop = c.scrollHeight;
}
const segue = () => { Fora.abre(V, E.anos, E); if (V.atual && !V.atual.id) Fora.responde(V); guarda(); desenha('ano'); };
function comeca(e) { E = e; V = Fora.nova(e.k || 'exemplo'); segue(); scrollTo(0, 0); }

addEventListener('click', async ev => {
  const b = ev.target.closest('button'); if (!b || b.disabled || ocupado) return; const { a, op } = b.dataset;
  if (op != null) {
    if (!Fora.responde(V, +op)) return; guarda();
    // Mostra a sua resposta, espera um instante e só então chega o retorno
    if (!calmo) { ocupado = true; const c = $('#conversa'), de = c.querySelector('.ano:last-of-type'); de.insertAdjacentHTML('beforeend', `<div class="linha eu entra"><div class="balao">${b.querySelector('span').innerHTML}</div></div><div class="digita" aria-hidden="true"><i></i><i></i><i></i></div>`); document.querySelectorAll('.resp').forEach(x => x.disabled = true); c.scrollTop = c.scrollHeight; await new Promise(r => setTimeout(r, 850)); ocupado = false; }
    desenha('resposta'); $('.teclado button, .teclado a')?.focus({ preventScroll: true });
  } else if (a === 'segue') segue();
  else if (a === 'minha') comeca(minha);
  else if (a === 'exemplo') comeca({ ...Fora.exemplo(), exemplo: true });
  else if (a === 'outra') { E = V = null; try { localStorage.removeItem(CH); } catch {} entrada(); scrollTo(0, 0); }
});
V ? desenha() : entrada();
}
