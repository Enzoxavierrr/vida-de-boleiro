// Escudo do dia: as regras. A tela fica em app.js.
const Escudo = (() => {
  const D = typeof module !== 'undefined' ? require('./dados.js') : { CLUBES, PAISES, TORNEIOS };
  const CHANCES = 6, PRIMEIRO = 20809, DIA = 864e5; // dia 1 do jogo: 22/12/2026
  // Clubes que podem ser o escudo do dia: os brasileiros mais conhecidos e os grandes de fora
  const minimo = { BRA: 66, ARG: 72, URU: 72 };
  const POOL = D.CLUBES.filter(c => !c.filial && c.forca >= (minimo[c.pais] || 78) && (c.div === 1 || c.pais === 'BRA') || c.pais === 'BRA' && c.div === 2).map(c => c.id).sort((a, b) => a - b);
  // Embaralha sempre do mesmo jeito para a mesma semente. Cada volta na lista usa uma ordem nova.
  function ordem(semente) {
    const l = [...POOL]; let s = semente * 7919 + 12345;
    const sorte = () => (s = (s * 48271) % 2147483647) / 2147483647;
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }
  const mod = (a, b) => ((a % b) + b) % b;
  // O dia vira à meia-noite de Brasília, igual para todo mundo
  const hoje = (agora = Date.now()) => Math.floor((agora - 3 * 36e5) / DIA) - PRIMEIRO + 1;
  const falta = (agora = Date.now()) => DIA - mod(agora - 3 * 36e5, DIA);
  const doDia = n => ordem(Math.floor((n - 1) / POOL.length))[mod(n - 1, POOL.length)];
  const sorteia = menos => { let id; do id = POOL[Math.floor(Math.random() * POOL.length)]; while (id === menos); return id; };
  const clube = id => D.CLUBES.find(c => c.id === id);
  const liga = c => D.TORNEIOS[c.pais].ligas[c.div - 1];
  const estado = (alvo, chutes) => chutes.includes(alvo) ? 'ganhou' : chutes.length >= CHANCES ? 'perdeu' : 'jogando';
  // Uma dica nova a cada erro
  function dicas(alvo, erros) {
    const c = clube(alvo), n = c.nome;
    return [['País', D.PAISES.find(p => p.id === c.pais).nome], ['Liga', liga(c)], ['Cores', 'Veja no escudo'], ['Começa com', n[0]], ['Nome', [...n].map((l, i) => i === 0 || /[^\p{L}\d]/u.test(l) || i === n.length - 1 ? l : '_').join('')]].slice(0, erros);
  }
  // Chute 0 é "não sei": gasta a chance e libera a dica
  const PASSA = 0;
  // [mesmo país, mesma liga]
  const compara = (id, alvo) => { if (id === PASSA) return [false, false]; const a = clube(id), b = clube(alvo); return [a.pais === b.pais, a.pais === b.pais && a.div === b.div]; };
  // Guarda o resultado do dia nas estatísticas, uma vez só
  function anota(st, dia, ganhou, n) {
    if (st.ultimo === dia) return st;
    const seq = ganhou ? (st.ultimo === dia - 1 ? st.seq : 0) + 1 : 0, em = [...st.em]; if (ganhou) em[n - 1]++;
    return { j: st.j + 1, v: st.v + (ganhou ? 1 : 0), seq, max: Math.max(st.max, seq), em, ultimo: dia };
  }
  const vazio = () => ({ j: 0, v: 0, seq: 0, max: 0, em: Array(CHANCES).fill(0), ultimo: 0 });
  const texto = (dia, alvo, chutes, link) => { const g = chutes.includes(alvo); return `Escudo do dia #${dia}: ${g ? chutes.length : 'X'}/${CHANCES}\n${Array.from({ length: CHANCES }, (_, i) => i >= chutes.length ? '⬛' : chutes[i] === PASSA ? '⬜' : chutes[i] === alvo ? '🟩' : compara(chutes[i], alvo)[0] ? '🟨' : '🟥').join('')}\n${link}`; };
  return { CHANCES, PASSA, POOL, hoje, falta, doDia, sorteia, estado, dicas, compara, anota, vazio, texto };
})();
if (typeof module !== 'undefined') module.exports = Escudo;
