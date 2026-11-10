// Carreira completa (em teste): coletivas, mensagens e medidores dentro da tela da carreira.
// app.js chama estas funções quando encontra window.FORA.
{
const chave = 'vida-de-boleiro-completa', $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const euro = v => v >= 1e6 ? '€' + (v / 1e6).toFixed(v < 1e7 ? 1 : 0) + 'M' : v >= 1e3 ? '€' + Math.round(v / 1e3) + 'K' : '€' + Math.round(v);
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, NOMES = { t: 'Torcida', g: 'Vestiário', f: 'Família' };
const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
let jogo = null, ocupado = false;

// Na primeira visita, começa com uma cópia da carreira normal. A original não é alterada.
try { const m = localStorage.getItem('simulador-carreira'); if (!localStorage.getItem(chave) && m) localStorage.setItem(chave, m); } catch {}

const deltas = m => { const l = [...['t', 'g', 'f'].filter(k => m[k]).map(k => [m[k], `${NOMES[k]} ${m[k] > 0 ? '+' : '−'}${Math.abs(m[k])}`]), ...(m.d ? [[m.d, (m.d > 0 ? '+' : '−') + euro(Math.abs(m.d))]] : [])]; return l.length ? `<div class="muda">${l.map(([n, t]) => `<span class="${n > 0 ? 'mais' : 'menos'}">${t}</span>`).join('')}</div>` : ''; };
const autor = s => s.de ? Fora.GENTE[s.de] : ['Coletiva de imprensa', '#d9dfe6'];

// Torcida, vestiário, família e dinheiro, logo abaixo da ficha
function painel(S) {
  const V = Fora.vida(S);
  return `<section class="medidores">${['t', 'g', 'f'].map(k => { const a = Fora.aviso(V, k); return `<div class="med ${Fora.estado(V, k)}"><span>${NOMES[k]}</span><b>${V.v[k]}</b><i><u style="width:${V.v[k]}%"></u></i>${a ? `<small>${a}</small>` : ''}</div>`; }).join('')}<div class="med din"><span>Guardado</span><b>${euro(V.saldo)}</b></div>
  ${V.grito ? `<p class="grito"><small>Na arquibancada</small>“${esc(V.grito)}”</p>` : ''}${V.log.length ? '<button class="conversas" data-f="conversas">Ver conversas</button>' : ''}</section>`;
}
// O que aconteceu com a sua última resposta
const eco = e => { const s = Fora.situacao(e.id); return `<div class="eco" role="status"><small>${s.de ? `${autor(s)[0]} respondeu` : 'Repercussão'}</small><p>${esc(e.volta)}</p>${deltas(e.muda)}${e.p ? '<em>Você prometeu ficar. Se sair agora, vão cobrar.</em>' : ''}</div>`; };
function pergunta(V) {
  const a = V.atual, s = Fora.situacao(a.id), [nome, cor] = autor(s), n = V.total - V.fila.length;
  return `<section class="dec fala ${s.de ? 'msg' : 'col'}"><header><i style="--c:${cor}">${s.de ? nome[0] : MIC}</i><b>${nome}</b>${V.total > 1 ? `<small>${n} de ${V.total}</small>` : ''}</header><h2>${esc(a.txt)}</h2>
  <div class="resps">${s.ops.map((o, i) => { const c = Fora.custo(V, o), ok = Fora.pode(V, o); return `<button class="resp" data-op="${i}"${ok ? '' : ' disabled'}><span>${esc(a.rs[i])}</span>${c ? `<small>${ok ? euro(c) : `Faltam ${euro(c - V.saldo)}`}</small>` : ''}</button>`; }).join('')}</div></section>`;
}
// Primeiro as perguntas; quando acabam, entram as propostas ou o fim da carreira
function miolo(S, decisao) {
  const V = Fora.vida(S), e = V.eco ? eco(V.eco) : ''; if (V.atual) return e + pergunta(V);
  const pressao = S.pend.modo === 'venda' && V.crise ? '<p class="pressao">A pressão da torcida pesou na decisão do clube.</p>' : '';
  if (S.pend.tipo !== 'fim') return e + pressao + decisao();
  const p = Fora.perfil(V), h = Fora.historia(V);
  return `${e}<section class="perfil"><small>Quem você foi fora de campo</small><h2>${p[0]}</h2><p>${p[1]}</p>${h.length ? `<ul>${h.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</section>${decisao()}`;
}
const zona = (S, decisao) => `<div class="zona" id="zona">${miolo(S, decisao)}</div>`;

function conversas(S) {
  const V = Fora.vida(S), h = Fora.historia(V);
  jogo.abre('Conversas e coletivas', `${h.length ? `<ul class="marcas">${h.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}<div class="historico">${[...V.log].reverse().map(e => { const [n, c] = autor(Fora.situacao(e.id)); return `<article><small>${e.idade} anos, ${Motor.C(e.clube).nome}</small><p><b style="color:${c}">${n}</b> ${esc(e.txt)}</p><p class="minha">${esc(e.r)}</p><p>${esc(e.volta)}</p>${deltas(e.muda)}</article>`; }).join('')}</div>`);
}

document.addEventListener('click', async ev => {
  const b = ev.target.closest('button'); if (!b || b.disabled || ocupado || !jogo) return; const S = jogo.S(), { op, f } = b.dataset;
  if (f === 'conversas') return conversas(S);
  if (op == null || !Fora.responde(S, +op)) return;
  jogo.guarda(); b.classList.add('foi'); document.querySelectorAll('.resp').forEach(x => x.disabled = true);
  if (!calmo) { ocupado = true; await new Promise(r => setTimeout(r, 420)); ocupado = false; }
  const z = $('#zona'), m = $('.medidores'); if (!z || !m) return; // trocou de tela enquanto esperava
  z.innerHTML = miolo(S, jogo.decisao); z.classList.remove('chega'); void z.offsetWidth; z.classList.add('chega');
  const antes = [...m.querySelectorAll('u')].map(x => x.style.width); m.outerHTML = painel(S);
  if (!calmo) { const l = [...document.querySelectorAll('.medidores u')], fim = l.map(x => x.style.width); l.forEach((x, i) => x.style.width = antes[i]); requestAnimationFrame(() => requestAnimationFrame(() => l.forEach((x, i) => x.style.width = fim[i]))); }
  z.scrollIntoView({ block: 'nearest', behavior: calmo ? 'auto' : 'smooth' });
});

window.FORA = { chave, painel, zona, antes: Fora.antes, depois: Fora.depois, liga: x => jogo = x };
}
