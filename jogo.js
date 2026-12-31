// Paciência: telas, mesa de jogo e progresso. As regras ficam em motor.js.
{
const $ = id => document.getElementById(id);
const M = Motor;
const CHAVE = 'paciencia-v1';

const NIVEIS = [
  { nome: 'Tranquilo', regra: { compra: 1, voltas: 0 }, txt: 'Vira 1 carta. As partidas mais generosas.' },
  { nome: 'Fácil', regra: { compra: 1, voltas: 0 }, txt: 'Vira 1 carta. Pede um pouco mais de atenção.' },
  { nome: 'Médio', regra: { compra: 1, voltas: 3 }, txt: 'Vira 1 carta, e o monte só passa 3 vezes.' },
  { nome: 'Difícil', regra: { compra: 3, voltas: 0 }, txt: 'Vira 3 cartas de cada vez.' },
  { nome: 'Mestre', regra: { compra: 3, voltas: 3 }, txt: 'Vira 3 cartas, e o monte só passa 3 vezes.' }
];
const NIVEIS_FC = [
  { nome: 'Tranquilo', regra: { casas: 4 }, txt: '4 casas livres. As partidas mais fáceis de abrir.' },
  { nome: 'Fácil', regra: { casas: 4 }, txt: '4 casas livres. Pede um pouco mais de plano.' },
  { nome: 'Médio', regra: { casas: 4 }, txt: '4 casas livres. As partidas mais enroscadas.' },
  { nome: 'Difícil', regra: { casas: 3 }, txt: 'Só 3 casas livres.' },
  { nome: 'Mestre', regra: { casas: 2 }, txt: 'Só 2 casas livres.' }
];
const NAIPES = ['Espadas', 'Copas', 'Paus', 'Ouros'];
const VALORES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const POR_EXTENSO = ['Ás', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez', 'Valete', 'Dama', 'Rei'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const NIVEL_DO_DIA = [2, 0, 1, 2, 1, 3, 4]; // domingo a sábado
const nomeCarta = c => POR_EXTENSO[M.valor(c)] + ' de ' + NAIPES[M.naipe(c)];
const ico = (id, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);
const relogio = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Progresso (fica guardado neste aparelho) ----------
let D = {
  cfg: { quatro: false, canhota: false, som: true, tempo: true, musica: true, faixa: 'todas', volume: .5 }, tema: 'paraty',
  niveis: NIVEIS.map(() => ({ v: 0, tempo: 0, jog: 0, prox: -1 })),
  niveisFC: NIVEIS_FC.map(() => ({ v: 0, tempo: 0, jog: 0, prox: -1 })), nivelFC: 0, tipo: 'classica',
  jornada: {}, dias: {}, conq: {}, semDica: 0, jogos: {}, ultimo: 'livre', nivel: 0
};
const juntar = d => { D = { ...D, ...d, cfg: { ...D.cfg, ...d.cfg } }; };
function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(D)); } catch (e) { /* sem armazenamento: segue o jogo */ } }

const soma = l => l.reduce((a, n) => a + n.v, 0), vitorias = () => soma(D.niveis) + soma(D.niveisFC);
const etapasVencidas = () => Object.keys(D.jornada).length;
const estrelas = i => { const e = D.jornada[i]; return e === undefined ? 0 : 1 + (e & 1) + (e >> 1 & 1); };
const totalEstrelas = () => PARTIDAS.jornada.reduce((a, _, i) => a + estrelas(i), 0);
const aberta = i => D.jornada[i] !== undefined || i < etapasVencidas() + 3;
const lugarCompleto = r => [...Array(8).keys()].every(i => D.jornada[r * 8 + i] !== undefined);
const temaLiberado = i => i === 0 || i === 6 || lugarCompleto(i - 1);
const tema = () => Lugares.find(l => l.id === D.tema) || Lugares[0];

const chaveDia = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const lerDia = k => { const [a, m, d] = k.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const somaDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
function sequencia() {
  let d = new Date(), n = 0;
  if (!D.dias[chaveDia(d)]) d = somaDias(d, -1);
  while (D.dias[chaveDia(d)]) { n++; d = somaDias(d, -1); }
  return n;
}
function partidaDoDia(k) {
  const d = lerDia(k), nivel = NIVEL_DO_DIA[d.getDay()];
  const n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), l = PARTIDAS.niveis[nivel];
  return { nivel, semente: l[(n * 11 + 5) % l.length] };
}

const CONQUISTAS = [
  ['v1', 'Primeira vitória', 'Vença uma partida', () => [vitorias(), 1]],
  ['v10', 'Mão boa', 'Vença 10 partidas', () => [vitorias(), 10]],
  ['v50', 'Baralho gasto', 'Vença 50 partidas', () => [vitorias(), 50]],
  ['v200', 'Lenda da paciência', 'Vença 200 partidas', () => [vitorias(), 200]],
  ['n3', 'Monte contado', 'Vença no nível Médio', () => [D.niveis[2].v, 1]],
  ['n4', 'De três em três', 'Vença no nível Difícil', () => [D.niveis[3].v, 1]],
  ['n5', 'Mestre das cartas', 'Vença no nível Mestre', () => [D.niveis[4].v, 1]],
  ['fc1', 'Tudo às claras', 'Vença uma partida de FreeCell', () => [soma(D.niveisFC), 1]],
  ['fc10', 'Casa arrumada', 'Vença 10 partidas de FreeCell', () => [soma(D.niveisFC), 10]],
  ['firme', 'Sem olhar para trás', 'Vença sem desfazer nenhuma jogada', g => [g && !g.desf ? 1 : 0, 1]],
  ['sozinha', 'Por conta própria', 'Vença 10 partidas sem usar a dica', () => [D.semDica, 10]],
  ['ligeira', 'Ligeira', 'Vença em menos de 5 minutos', g => [g && g.t < 300 ? 1 : 0, 1]],
  ['enxuta', 'Mão econômica', 'Vença em até 120 jogadas', g => [g && g.n <= 120 ? 1 : 0, 1]],
  ['d3', 'Três dias seguidos', 'Faça o desafio 3 dias seguidos', () => [sequencia(), 3]],
  ['d7', 'Uma semana inteira', 'Faça o desafio 7 dias seguidos', () => [sequencia(), 7]],
  ['d30', 'Um mês de paciência', 'Faça o desafio 30 dias seguidos', () => [sequencia(), 30]],
  ['paraty', 'Pé na estrada', 'Complete as 8 etapas de Paraty', () => [[...Array(8).keys()].filter(i => D.jornada[i] !== undefined).length, 8]],
  ['viagem', 'Volta ao Brasil', 'Complete as 40 etapas da jornada', () => [etapasVencidas(), 40]],
  ['brilho', 'Céu estrelado', 'Junte 100 estrelas na jornada', () => [totalEstrelas(), 100]]
];

// ---------- Sons ----------
function som(tipo, valor) { if (D.cfg.som) Som.efeito(tipo, valor); }

// ---------- Cartas ----------
// Valete, Dama e Rei em busto, com as cores do naipe
function figura(v, verm) {
  const a = verm ? '#c8102e' : '#1f3f86', b = '#f2b632', pele = '#f3cfa8', cab = verm ? '#8a4b1f' : '#33261f';
  const manto = `<path d="M4 58Q6 42 22 40H38Q54 42 56 58Z" fill="${a}"/><path d="M22 40L30 52L38 40V58H22Z" fill="#fff"/><path d="M20 40L30 58H25L15 42ZM40 40L30 58H35L45 42Z" fill="${b}"/>`;
  const rosto = `<path d="M20 22H40V33Q38 43 30 43Q22 43 20 33Z" fill="${pele}"/><path d="M35 22H40V33Q38 43 30 43Q36 38 35 22Z" fill="#000" opacity=".1"/><circle cx="25.500" cy="29" r="1.600" fill="#222"/><circle cx="34.500" cy="29" r="1.600" fill="#222"/>`;
  const boca = `<path d="M26.500 36Q30 38.500 33.500 36" stroke="#a33" stroke-width="1.600" fill="none" stroke-linecap="round"/>`;
  let s;
  if (v === 12) s = `${manto}<path d="M17 20H43V34H17Z" fill="${cab}"/>${rosto}<path d="M20 31Q25 35 30 33Q35 35 40 31Q42 48 30 50Q18 48 20 31Z" fill="${cab}"/><path d="M27 37.500Q30 39.500 33 37.500" stroke="#f3cfa8" stroke-width="1.800" fill="none"/><path d="M15 22L12 5L22 12L30 2L38 12L48 5L45 22Z" fill="${b}"/><path d="M15 22L14.500 17H45.500L45 22Z" fill="${a}"/><circle cx="30" cy="11" r="2.500" fill="${a}"/>`;
  else if (v === 11) s = `<path d="M14 24Q14 10 30 10Q46 10 46 24Q48 40 45 47H15Q12 40 14 24Z" fill="${cab}"/>${manto}${rosto}${boca}<path d="M19 26Q22 17 30 16Q38 17 41 26Q34 23 30 18Q26 23 19 26Z" fill="${cab}"/><path d="M18 14L16 3L24 8L30 1L36 8L44 3L42 14Q30 10 18 14Z" fill="${b}"/><path d="M24 44Q30 49 36 44" stroke="${b}" stroke-width="2.500" fill="none"/><circle cx="30" cy="48" r="2.600" fill="${a}"/>`;
  else s = `${manto}<path d="M17 20H43V32Q43 36 39 36L40 24H20L21 36Q17 36 17 32Z" fill="${cab}"/>${rosto}${boca}<path d="M13 21Q12 9 30 9Q48 9 47 21Q30 15 13 21Z" fill="${a}"/><path d="M13 21Q30 15 47 21L46 25Q30 19 14 25Z" fill="${b}"/><path d="M41 13Q46 0 57 3Q56 12 43 16Z" fill="${b}"/><path d="M43 14Q49 7 55 5" stroke="${a}" stroke-width="1.300" fill="none"/>`;
  return `<svg class="fig" viewBox="0 0 60 58" aria-hidden="true">${s}</svg>`;
}
const corNaipe = n => ['var(--preto)', 'var(--verm)', 'var(--paus)', 'var(--ouros)'][n];

const mesa = $('mesa');
const cartas = [], vagas = [];
function criarMesa() {
  const vaga = (cls, html) => { const v = document.createElement('div'); v.className = 'vaga ' + cls; v.innerHTML = html; mesa.append(v); return v; };
  for (let i = 0; i < 4; i++) vagas.push(vaga('fund', ico('n' + i)));
  vagas.push(vaga('monte', ''));
  for (let i = 0; i < 8; i++) vagas.push(vaga('col', ''));
  for (let i = 0; i < 4; i++) vagas.push(vaga('casa', ''));
  Object.assign(vagas[4], { tabIndex: 0 });
  vagas[4].setAttribute('role', 'button');
  for (let c = 0; c < 52; c++) {
    const e = document.createElement('div'), v = M.valor(c), n = M.naipe(c);
    e.className = 'carta'; e.dataset.c = c; e.setAttribute('role', 'button');
    e.innerHTML = `<div class="frente" style="--cor:${corNaipe(n)}"><b>${VALORES[v]}</b>${ico('n' + n, 'peq')}${v > 9 ? figura(v, n & 1) : ico('n' + n, 'gra')}</div><div class="verso"></div>`;
    mesa.append(e); cartas.push(e);
  }
}

// ---------- Partida ----------
// G: {s estado, n jogadas, t segundos, desf, dicas, prim naipe completo primeiro, hist, modo, id, nivel, semente}
let G = null, busca = 0, plano = null, sugestao = null, completa = null, vigia = 0, festa = null;
const ehFC = () => G.modo === 'freecell';
const mot = () => ehFC() ? FreeCell : M; // os dois motores têm a mesma interface
const niveisDe = g => g.modo === 'freecell' ? NIVEIS_FC : NIVEIS;
const numerosDe = g => g.modo === 'freecell' ? D.niveisFC : D.niveis;
const colunas = () => ehFC() ? 8 : 7;
const regra = () => niveisDe(G)[G.nivel].regra;
const etapa = () => G.modo === 'jornada' ? PARTIDAS.jornada[G.id] : null;
const metaNaipe = () => { const e = etapa(); return e && e.meta.t === 'naipe' ? e.meta.n : -1; };
const foto = () => JSON.stringify([G.s, G.n, G.prim]);

function iniciar(modo, id, nivel, semente) {
  G = { s: (modo === 'freecell' ? FreeCell : M).distribuir(semente, niveisDe({ modo })[nivel].regra), n: 0, t: 0, desf: 0, dicas: 0, prim: -1, hist: [], modo, id, nivel, semente };
  abrirJogo(true);
}
function abrirJogo(novo) {
  D.jogos[G.modo] = G; D.ultimo = G.modo;
  if (G.modo === 'livre') { D.nivel = G.nivel; D.tipo = 'classica'; }
  if (ehFC()) { D.nivelFC = G.nivel; D.tipo = 'freecell'; }
  plano = null; limparSugestao(); esconderRecado(); pararFesta(); $('dlg').close();
  mostrar('jogo');
  if (location.hash !== '#jogo') location.hash = 'jogo';
  if (novo) som('embaralha');
  if (novo && !calmo()) distribuirAnimado();
  salvar();
}
function novaLivre(nivel, modo = 'livre') {
  const fc = modo === 'freecell', l = (fc ? PARTIDAS_FC : PARTIDAS.niveis)[nivel], q = (fc ? D.niveisFC : D.niveis)[nivel];
  q.prox = q.prox < 0 ? Math.floor(Math.random() * l.length) : (q.prox + 1) % l.length;
  q.jog++;
  iniciar(modo, 0, nivel, l[q.prox]);
}
// Só uma partida fica guardada por modo: antes de trocar, pergunta
function perguntarTroca(g, nome, acao, v) {
  if (!g || !g.n) return false;
  dialogo(`<h2>Começar outra?</h2><p>${nome} está em andamento, com ${plural(g.n, 'jogada', 'jogadas')}. Se começar outra, ela volta ao início.</p><div class="pilha"><button class="botao forte" data-a="continuar" data-v="${g.modo}">Continuar a que está aberta</button><button class="botao claro" data-a="${acao}" data-ok="1" data-v="${v}">Começar a outra</button></div>`);
  return true;
}
function jogarDia(k, ok) {
  const g = D.jogos.desafio;
  if (g && g.id === k) { G = g; return abrirJogo(); }
  if (!ok && g && perguntarTroca(g, 'O desafio de ' + lerDia(g.id).getDate() + '/' + (lerDia(g.id).getMonth() + 1), 'jogardia', k)) return;
  const p = partidaDoDia(k);
  iniciar('desafio', k, p.nivel, p.semente);
}
function jogarEtapa(i, ok) {
  const g = D.jogos.jornada;
  if (g && g.id === i) { G = g; return abrirJogo(); }
  if (!ok && g && perguntarTroca(g, 'A etapa ' + (g.id + 1), 'etapa', i)) return;
  const e = PARTIDAS.jornada[i];
  iniciar('jornada', i, e.n, e.s);
}
const recomecar = () => iniciar(G.modo, G.id, G.nivel, G.semente);

const textoMeta = m => ({
  dica: 'Vencer sem usar a dica',
  naipe: 'Completar ' + NAIPES[m.n] + ' antes dos outros naipes',
  desfazer: m.n ? 'Desfazer no máximo ' + m.n + ' vezes' : 'Vencer sem desfazer',
  voltas: 'Passar pelo monte no máximo ' + m.n + ' vezes',
  tempo: 'Vencer em até ' + m.n + ' minutos'
}[m.t]);
function metaOk(m) {
  return { dica: () => !G.dicas, naipe: () => G.prim < 0 || G.prim === m.n, desfazer: () => G.desf <= m.n, voltas: () => G.s.v <= m.n, tempo: () => G.t <= m.n * 60 }[m.t]();
}

// ---------- Desenho da mesa ----------
let med = {};
function medir() {
  const W = mesa.clientWidth, H = mesa.clientHeight;
  if (!W || !H) return false;
  const N = colunas(), margem = Math.max(N > 7 ? 3 : 5, W * .012);
  let w = (W - margem * 2) / (N + (N - 1) * .07);
  w = Math.min(w, 128, H / 3.35 / 1.42);
  const g = Math.min((W - margem * 2 - N * w) / (N - 1), w * .28), x0 = (W - N * w - (N - 1) * g) / 2;
  med = { w, h: w * 1.42, g, x0, W, H, topo: 4, col: 4 + w * 1.42 + Math.max(10, w * .2) };
  mesa.style.setProperty('--w', w + 'px');
  return true;
}
const colFund = () => ehFC() ? (D.cfg.canhota ? 0 : 4) : D.cfg.canhota ? 3 : 0;
const colCasa = n => D.cfg.canhota ? 8 - G.s.l.length + n : n;
const colX = i => med.x0 + i * (med.w + med.g);
const por = (e, x, y, z) => { e.style.transform = `translate(${x}px,${y}px)`; if (z !== undefined) e.style.zIndex = z; };

function desenhar() {
  if (!G || $('jogo').hidden || !medir()) return;
  const s = G.s, C = D.cfg.canhota, F8 = ehFC(), fund = colFund(), monte = C ? 0 : 6, desc = C ? 2 : 5;
  const visto = (c, x, y, z, abertaC, rot, funda) => {
    const e = cartas[c], novo = x.toFixed(1) + ',' + y.toFixed(1), mudou = e.dataset.p !== novo;
    e.classList.toggle('aberta', abertaC);
    e.classList.toggle('funda', !!funda);
    e.dataset.p = novo;
    por(e, x, y, mudou ? 200 + z : z);
    if (mudou) { clearTimeout(e.zt); e.zt = setTimeout(() => { if (!e.classList.contains('arrasta')) e.style.zIndex = z; }, 230); }
    e.tabIndex = abertaC && rot ? 0 : -1;
    e.setAttribute('aria-label', abertaC ? nomeCarta(c) : 'Carta virada para baixo');
    e.setAttribute('aria-hidden', String(!rot));
  };
  for (let n = 0; n < 4; n++) {
    por(vagas[n], colX(fund + n), med.topo);
    for (let v = 0; v < s.f[n]; v++) visto(v * 4 + n, colX(fund + n), med.topo, v + 1, true, v === s.f[n] - 1, v < s.f[n] - 2);
  }
  vagas[12].hidden = !F8; vagas[4].hidden = F8;
  for (let n = 0; n < 4; n++) {
    const v = vagas[13 + n]; v.hidden = !F8 || n >= s.l.length;
    if (v.hidden) continue;
    por(v, colX(colCasa(n)), med.topo);
    if (s.l[n] >= 0) visto(s.l[n], colX(colCasa(n)), med.topo, 1, true, true);
  }
  const vm = vagas[4], pode = mot().podeVirar(s, regra()), resta = regra().voltas ? regra().voltas - s.v : -1;
  por(vm, colX(monte), med.topo);
  const htmlVaga = !s.m.length ? '' : pode ? ico('i-girar') + (resta >= 0 ? `<em>mais ${resta}</em>` : '') : ico('i-x');
  if (vm.dataset.h !== htmlVaga) { vm.innerHTML = htmlVaga; vm.dataset.h = htmlVaga; }
  vm.setAttribute('aria-label', !s.m.length ? 'Monte vazio' : s.w < s.m.length ? 'Virar carta do monte' : pode ? 'Recomeçar o monte' : 'O monte acabou');
  for (let i = s.w; i < s.m.length; i++) visto(s.m[i], colX(monte), med.topo, s.m.length - i, false, false, i > s.w + 1);
  const leque = regra().compra === 3 ? Math.min(3, s.w) : Math.min(1, s.w);
  for (let i = 0; i < s.w; i++) {
    const atras = Math.min(s.w - 1 - i, Math.max(0, leque - 1));
    visto(s.m[i], colX(desc) - atras * med.w * .46, med.topo, i + 1, true, i === s.w - 1, i < s.w - leque - 1);
  }
  s.t.forEach((p, i) => {
    por(vagas[5 + i], colX(i), med.col);
    const F = med.w * .2, A = med.w * .52, L = p.c.length, abertas = L - p.d;
    const quer = p.d * F + Math.max(0, abertas - 1) * A, cabe = med.H - med.col - med.h - 6;
    const e = quer > cabe ? cabe / quer : 1;
    let y = med.col;
    p.c.forEach((c, k) => { visto(c, colX(i), y, k + 1, k >= p.d, k >= (F8 ? FreeCell.inicioGrupo(p.c) : p.d)); y += (k < p.d ? F : A) * e; });
  });
  placar();
}
function placar() {
  const e = etapa(), k = G.modo === 'desafio' && lerDia(G.id);
  $('j-titulo').textContent = e ? 'Etapa ' + (G.id + 1) : k ? 'Desafio de ' + k.getDate() + '/' + (k.getMonth() + 1) : (ehFC() ? 'FreeCell ' : '') + niveisDe(G)[G.nivel].nome;
  const tempoVale = D.cfg.tempo || (e && e.meta.t === 'tempo');
  $('j-n').textContent = plural(G.n, 'jogada', 'jogadas');
  $('j-tempo').hidden = !tempoVale; $('j-tempo').textContent = relogio(G.t);
  $('j-metas').hidden = !e;
  if (e) $('j-metas').innerHTML = [['Até ' + e.par + ' jogadas', G.n <= e.par], [textoMeta(e.meta), metaOk(e.meta)]].map(([t, ok]) => `<li class="${ok ? '' : 'perdeu'}">${ico('estrela')}${t}</li>`).join('');
  $('b-desfazer').disabled = !G.hist.length;
  completa = acharFinal();
  $('b-completar').hidden = !completa;
  $('b-dica').hidden = !!completa;
}
function distribuirAnimado() {
  if (!med.w) return;
  const m = D.cfg.canhota ? 0 : colunas() - 1;
  for (const e of cartas) { e.style.transition = 'none'; por(e, colX(m), med.topo); }
  mesa.offsetWidth;
  let q = 0;
  for (let k = 0; k < 7; k++) G.s.t.forEach(p => { if (p.c[k] !== undefined) cartas[p.c[k]].atraso = q++ * (ehFC() ? 14 : 22); });
  for (const e of cartas) {
    e.style.transition = ''; e.style.transitionDelay = (e.atraso || 0) + 'ms'; e.atraso = 0;
    const [x, y] = e.dataset.p.split(','); por(e, x, y);
  }
  setTimeout(() => { for (const e of cartas) e.style.transitionDelay = ''; }, 900);
}

// ---------- Jogadas ----------
function registrar() { G.hist.push(foto()); if (G.hist.length > 500) G.hist.shift(); }
function depois() {
  limparSugestao(); esconderRecado(); desenhar(); salvar();
  clearTimeout(vigia); busca++;
  if (mot().venceu(G.s)) return vencer();
  vigia = setTimeout(vigiar, 700);
}
function mover(o) {
  if (!mot().valido(G.s, o)) return false;
  registrar();
  const cheios = G.s.f.filter(x => x === 13).length;
  mot().aplicar(G.s, o); G.n++;
  if (o.para === 'f' && G.prim < 0) G.prim = G.s.f.indexOf(13);
  if (o.para === 'f') som('sobe', Math.floor(G.s.f.reduce((a, b) => a + b) / 4)); else som(o.para === 'l' ? 'guarda' : 'move');
  if (G.s.f.filter(x => x === 13).length > cheios && !mot().venceu(G.s)) som('naipe');
  seguirPlano(o); depois();
  return true;
}
function virarMonte() {
  if (ehFC()) return;
  if (!M.podeVirar(G.s, regra())) {
    som('nao');
    if (G.s.m.length) recado('O monte já passou ' + regra().voltas + ' vezes. Agora só valem as cartas da mesa.', [], 4000);
    return;
  }
  registrar(); M.virar(G.s, regra()); G.n++; som('vira');
  if (plano && plano[0] && plano[0].de === 'm' && plano[0].g > 0) plano[0].g--; else plano = null;
  depois();
}
function desfazer(quieto) {
  if (!G.hist.length) return;
  [G.s, G.n, G.prim] = JSON.parse(G.hist.pop());
  plano = null;
  if (!quieto) { G.desf++; som('desfaz'); depois(); }
}
// A dica guarda o caminho até a vitória; se a jogada feita é a do caminho, ele continua valendo
function seguirPlano(o) {
  const p = plano && plano[0];
  if (p && !(p.de === 'm' && p.g) && p.de === o.de && p.para === o.para && p.i === o.i && p.k === o.k && p.j === o.j && p.n === o.n) plano.shift(); else plano = null;
}
function origemDe(c) {
  const s = G.s, i = s.m.indexOf(c);
  if (ehFC()) {
    const n = s.l.indexOf(c);
    if (n >= 0) return { de: 'l', n };
    for (let j = 0; j < 8; j++) { const k = s.t[j].c.indexOf(c); if (k >= 0) return k >= FreeCell.inicioGrupo(s.t[j].c) ? { de: 't', i: j, k } : null; }
    return null;
  }
  if (i >= 0) return i === s.w - 1 ? { de: 'm' } : i >= s.w ? { de: 'monte' } : null;
  for (let j = 0; j < 7; j++) { const k = s.t[j].c.indexOf(c); if (k >= 0) return k >= s.t[j].d ? { de: 't', i: j, k } : null; }
  return M.valor(c) === s.f[M.naipe(c)] - 1 ? { de: 'f', n: M.naipe(c) } : null;
}
function tocar(c) {
  const o = origemDe(c);
  if (!o) { if (cartas[c].classList.contains('aberta') && M.valor(c) >= G.s.f[M.naipe(c)]) recusar(c); return; }
  if (o.de === 'monte') return virarMonte();
  if (o.de === 'f') return;
  if (mover({ ...o, para: 'f' })) return;
  const cols = G.s.t.map((_, j) => j).filter(j => mot().valido(G.s, { ...o, para: 't', j }));
  const cheia = cols.find(j => G.s.t[j].c.length), vazia = o.k === 0 ? undefined : cols.find(j => !G.s.t[j].c.length);
  if (cheia !== undefined) return mover({ ...o, para: 't', j: cheia });
  const casa = ehFC() ? G.s.l.indexOf(-1) : -1;
  // no FreeCell, Rei ou grupo vai para a coluna vazia; carta solta espera numa casa livre
  const preferVazia = !ehFC() || o.de === 'l' || M.valor(c) === 12 || o.k < G.s.t[o.i].c.length - 1;
  if (vazia !== undefined && (preferVazia || casa < 0)) return mover({ ...o, para: 't', j: vazia });
  if (casa >= 0 && mover({ ...o, para: 'l', j: casa })) return;
  recusar(c); avisarGrupo(o);
}
function recusar(c) {
  som('nao');
  const e = cartas[c]; e.classList.remove('nao'); e.offsetWidth; e.classList.add('nao'); setTimeout(() => e.classList.remove('nao'), 320);
}
// explica por que um grupo grande não andou
function avisarGrupo(o, j) {
  if (!ehFC() || o.de !== 't') return;
  const n = G.s.t[o.i].c.length - o.k, c = G.s.t[o.i].c[o.k];
  const serve = x => x !== o.i && FreeCell.encaixa(G.s, c, x), cols = G.s.t.map((_, x) => x).filter(serve);
  let alvo = j === undefined ? cols.find(x => G.s.t[x].c.length) ?? cols[0] : serve(j) ? j : -1;
  if (alvo === undefined || (j === undefined && o.k === 0 && !G.s.t[alvo].c.length)) alvo = -1;
  if (n > 1 && alvo >= 0) recado(`São ${n} cartas, e agora só ${plural(FreeCell.cabem(G.s, !G.s.t[alvo].c.length), 'cabe', 'cabem').replace(/(\d+) (\w+)/, '$2 $1')} de uma vez. Libere uma casa ou uma coluna.`, [], 4500);
}

let arr = null;
mesa.addEventListener('pointerdown', ev => {
  if (ev.button || arr || festa || !G) return;
  const e = ev.target.closest('.carta,.vaga.monte');
  if (!e) return;
  if (e.classList.contains('vaga')) { arr = { id: ev.pointerId, monte: true, x: ev.clientX, y: ev.clientY, grupo: [] }; return; }
  const c = +e.dataset.c, o = origemDe(c);
  let grupo = [];
  if (o && o.de !== 'monte') grupo = (o.de === 't' ? G.s.t[o.i].c.slice(o.k) : [c]).map(x => ({ e: cartas[x], p: cartas[x].dataset.p.split(',').map(Number) }));
  arr = { id: ev.pointerId, c, o, grupo, x: ev.clientX, y: ev.clientY, indo: false };
  try { mesa.setPointerCapture(ev.pointerId); } catch (e) { /* ponteiro já solto */ }
});
mesa.addEventListener('pointermove', ev => {
  if (!arr || ev.pointerId !== arr.id || !arr.grupo.length) return;
  const dx = ev.clientX - arr.x, dy = ev.clientY - arr.y;
  if (!arr.indo && Math.hypot(dx, dy) < 9) return;
  if (!arr.indo) { arr.indo = true; limparSugestao(); arr.grupo.forEach(q => q.e.classList.add('arrasta')); }
  arr.grupo.forEach((q, i) => por(q.e, q.p[0] + dx, q.p[1] + dy, 1000 + i));
});
function soltar(ev, cancelou) {
  if (!arr || ev.pointerId !== arr.id) return;
  const a = arr; arr = null;
  if (!a.indo) { if (!cancelou) a.monte ? virarMonte() : tocar(a.c); return; }
  a.grupo.forEach(q => q.e.classList.remove('arrasta'));
  const x = a.grupo[0].p[0] + ev.clientX - a.x, y = a.grupo[0].p[1] + ev.clientY - a.y;
  let melhor = null, perto, area = med.w * .15;
  const testar = (o, vx, vy, alto) => {
    const lx = Math.min(x + med.w, vx + med.w) - Math.max(x, vx), ly = Math.min(y + med.h, vy + alto) - Math.max(y, vy);
    if (lx <= area || ly <= 0) return;
    if (mot().valido(G.s, o)) { area = lx; melhor = o; } else if (o.para === 't') perto = o.j;
  };
  if (!cancelou) {
    const f = colFund();
    if (ehFC()) G.s.l.forEach((_, n) => testar({ ...a.o, para: 'l', j: n }, colX(colCasa(n)), med.topo, med.h * .8));
    // qualquer fundação serve: a carta vai sozinha para o naipe certo
    for (let n = 0; n < 4; n++) testar({ ...a.o, para: 'f' }, colX(f + n), med.topo, med.h * .8);
    if (!melhor) for (let j = 0; j < colunas(); j++) testar({ ...a.o, para: 't', j }, colX(j), med.col, med.H);
  }
  for (const q of a.grupo) q.e.dataset.p = '';
  if (!melhor || !mover(melhor)) { desenhar(); if (perto !== undefined) avisarGrupo(a.o, perto); }
}
mesa.addEventListener('pointerup', ev => soltar(ev));
mesa.addEventListener('pointercancel', ev => soltar(ev, true));
mesa.addEventListener('keydown', ev => {
  if (ev.key !== 'Enter' && ev.key !== ' ') return;
  const e = ev.target.closest('.carta,.vaga.monte');
  if (!e || festa) return;
  ev.preventDefault();
  e.dataset.c === undefined ? virarMonte() : tocar(+e.dataset.c);
});
addEventListener('keydown', ev => {
  if ($('jogo').hidden || $('dlg').open || festa || arr || ev.altKey) return;
  const k = ev.key.toLowerCase();
  if (k === 'z' && (ev.ctrlKey || ev.metaKey) || k === 'u' && !ev.ctrlKey) { ev.preventDefault(); desfazer(); }
  else if (ev.ctrlKey || ev.metaKey) return;
  else if (k === 'd') completa ? completar() : pedirDica();
  else if (k === 'm') virarMonte();
});

// ---------- Completar sozinho ----------
function acharFinal() {
  const E = mot();
  if (G.s.t.some(p => p.d) || E.venceu(G.s)) return null;
  const s = E.copiar(G.s), r = regra(), alvo = metaNaipe(), l = [];
  while (!E.venceu(s)) {
    const o = E.jogadas(s, r, alvo).filter(o => o.para === 'f').sort((a, b) => a.g - b.g)[0];
    if (!o) return null;
    l.push(o); E.jogar(s, o);
  }
  return l;
}
let completando = false;
async function completar() {
  if (completando || !completa) return;
  completando = true;
  const g = G, l = completa;
  $('jogo').inert = true;
  for (const o of l) {
    for (let k = 0; k < o.g && G === g; k++) { virarMonte(); await esperar(35); }
    if (G !== g || $('jogo').hidden) break;
    mover(o); await esperar(calmo() ? 0 : 75);
  }
  $('jogo').inert = false;
  completando = false;
}
const esperar = ms => new Promise(r => setTimeout(r, ms));

// ---------- Dica: o resolvedor procura um caminho até a vitória ----------
async function resolver(s, alvo, limite) {
  const eu = ++busca, r = mot().resolvedor(s, regra(), alvo, true), fim = performance.now() + 6000;
  while (r.nos() < limite && performance.now() < fim) {
    const antes = performance.now();
    let x = null;
    while (!x && performance.now() - antes < 24) x = r.passo(60);
    if (x) return x;
    await esperar(0);
    if (eu !== busca) return { cancelado: true };
  }
  return null;
}
const clonarPlano = p => p.map(o => ({ ...o }));
async function vigiar() {
  if (!G || mot().venceu(G.s) || $('jogo').hidden || plano) return;
  const x = await resolver(G.s, -1, 2500);
  if (!x || x.cancelado) return;
  if (!x.ok) avisarSemSaida(); else if (metaNaipe() < 0) plano = clonarPlano(x.plano);
}
function avisarSemSaida() {
  recado('Daqui não dá mais para vencer. Esta partida tem solução, só que por outro caminho.', [['Voltar até onde dá', voltarAteDar, true], ['Recomeçar', recomecar]]);
}
async function voltarAteDar() {
  recado('Procurando onde o caminho ainda estava aberto…');
  const g = G;
  while (G.hist.length) {
    desfazer(true);
    if (!G.hist.length) break;
    const x = await resolver(G.s, -1, 1500);
    if (G !== g || (x && x.cancelado)) return;
    if (x && x.ok) { plano = metaNaipe() < 0 ? clonarPlano(x.plano) : null; break; }
  }
  const p = plano;
  G.desf++; depois(); plano = p;
  recado('Pronto. Daqui ainda dá para vencer.', [], 3500);
}
async function pedirDica() {
  if (sugestao) { const o = sugestao; limparSugestao(); esconderRecado(); return o === 'monte' ? virarMonte() : void mover(o); }
  if (completa || mot().venceu(G.s)) return;
  clearTimeout(vigia);
  if (!plano || !plano.length) {
    const g = G, b = $('b-dica');
    b.disabled = true;
    const espera = setTimeout(() => recado('Pensando na melhor jogada…'), 350);
    let x = await resolver(G.s, metaNaipe(), 30000);
    if (!x || (!x.cancelado && !x.ok && metaNaipe() >= 0)) { if (metaNaipe() >= 0) x = await resolver(G.s, -1, 30000); }
    clearTimeout(espera); b.disabled = false;
    if (G !== g || (x && x.cancelado)) return;
    esconderRecado();
    if (x && !x.ok) return avisarSemSaida();
    plano = x ? clonarPlano(x.plano) : null;
  }
  let o = plano && plano[0], certeza = true;
  if (!o) { // não achou o caminho a tempo: sugere a jogada que mais ajuda à primeira vista
    certeza = false;
    const l = mot().jogadas(G.s, regra(), metaNaipe()).filter(o => o.de !== 'f');
    const peso = o => (o.para === 'f' ? 40 : 0) + (!ehFC() && o.de === 't' && o.k === G.s.t[o.i].d && o.k > 0 ? 50 : 0) - (o.para === 'l' ? 30 : 0) + (o.de === 'm' ? 20 : 0) - o.g;
    o = l.sort((a, b) => peso(b) - peso(a))[0];
    if (!o) return avisarSemSaida();
  }
  G.dicas++; som('dica');
  const s = G.s;
  let txt;
  if (o.de === 'm' && o.g > 0) {
    sugestao = 'monte'; vagas[4].classList.add('brilha');
    if (s.w < s.m.length) cartas[s.m[s.w]].classList.add('brilha');
    txt = s.w < s.m.length ? 'Vire uma carta do monte.' : 'Comece o monte de novo.';
  } else {
    sugestao = o.de === 'm' ? { de: 'm', para: o.para, j: o.j } : o;
    const c = o.de === 'l' ? s.l[o.n] : o.de === 'm' ? s.m[s.w - 1] : o.de === 'f' ? (s.f[o.n] - 1) * 4 + o.n : s.t[o.i].c[o.k];
    cartas[c].classList.add('brilha');
    if (o.para === 'f') { vagas[M.naipe(c)].classList.add('brilha'); txt = `Suba o ${nomeCarta(c)}.`; if (M.valor(c) === 11) txt = `Suba a ${nomeCarta(c)}.`; }
    else if (o.para === 'l') { vagas[13 + o.j].classList.add('brilha'); txt = `Guarde ${M.valor(c) === 11 ? 'a' : 'o'} ${nomeCarta(c)} numa casa livre.`; }
    else {
      const p = s.t[o.j].c, d = p[p.length - 1], a = M.valor(c) === 11 ? 'a ' : 'o ';
      (p.length ? cartas[d] : vagas[5 + o.j]).classList.add('brilha');
      txt = `Leve ${a}${nomeCarta(c)} para ` + (p.length ? `${M.valor(d) === 11 ? 'a ' : 'o '}${nomeCarta(d)}.` : 'a coluna vazia.');
    }
  }
  placar(); salvar();
  recado((certeza ? '' : 'Não achei o caminho todo, mas tente isto. ') + txt + ' Toque em Dica de novo e eu faço.');
}
function limparSugestao() { sugestao = null; document.querySelectorAll('.brilha').forEach(e => e.classList.remove('brilha')); }

let recadoT = 0;
function recado(txt, acoes = [], some = 0) {
  const r = $('recado'); clearTimeout(recadoT);
  r.textContent = txt;
  if (acoes.length) {
    const d = document.createElement('div'); d.className = 'acoes';
    for (const [t, f, forte] of acoes) { const b = document.createElement('button'); b.className = 'botao ' + (forte ? 'forte' : 'claro'); b.textContent = t; b.onclick = f; d.append(b); }
    r.append(d);
  }
  r.hidden = false;
  if (some) recadoT = setTimeout(esconderRecado, some);
}
function esconderRecado() { clearTimeout(recadoT); $('recado').hidden = true; }

// ---------- Vitória ----------
function vencer() {
  const g = G, q = numerosDe(g)[g.nivel], nv = niveisDe(g), acao = g.modo === 'freecell' ? 'novafc' : 'nova', novas = [], e = etapa();
  const antes = Lugares.map((_, i) => temaLiberado(i));
  const recorde = q.v > 0 && g.t < q.tempo;
  q.v++; q.tempo = q.tempo ? Math.min(q.tempo, g.t) : g.t;
  if (!g.dicas) D.semDica++;
  let est = null;
  if (e) {
    const bits = (g.n <= e.par ? 1 : 0) | (metaOk(e.meta) ? 2 : 0);
    est = [[true, 'Vencer a partida'], [!!(bits & 1), 'Até ' + e.par + ' jogadas'], [!!(bits & 2), textoMeta(e.meta)]];
    D.jornada[g.id] = (D.jornada[g.id] || 0) | bits;
  }
  if (g.modo === 'desafio') D.dias[g.id] = 1;
  for (const [id, nome, , f] of CONQUISTAS) { const [a, b] = f(g); if (!D.conq[id] && a >= b) { D.conq[id] = 1; novas.push('Nova conquista: <b>' + nome + '</b>'); } }
  Lugares.forEach((l, i) => { if (temaLiberado(i) && !antes[i]) novas.push('Nova mesa: <b>' + l.nome + '</b>. Está em Ajustes.'); });
  delete D.jogos[g.modo];
  salvar(); som('vence');

  const prox = e ? PARTIDAS.jornada.findIndex((_, i) => D.jornada[i] === undefined && aberta(i)) : -1;
  const painel = () => {
    if (G !== g || $('jogo').hidden) return;
    const ordem = est && [...est].sort((a, b) => b[0] - a[0]);
    dialogo(`<div class="vitoria"><h2>Você venceu!</h2>
      ${est ? `<div class="grandes">${ordem.map(x => ico('estrela', x[0] ? '' : 'nao')).join('')}</div><ul class="metas">${est.map(x => `<li class="${x[0] ? '' : 'nao'}">${ico('estrela')}<span>${x[1]}</span></li>`).join('')}</ul>` : ''}
      <div class="numeros"><div><b>${relogio(g.t)}</b><span>${recorde ? 'seu novo recorde' : 'de jogo'}</span></div><div><b>${g.n}</b><span>jogadas</span></div>${g.modo === 'desafio' ? `<div><b>${sequencia()}</b><span>${sequencia() === 1 ? 'dia seguido' : 'dias seguidos'}</span></div>` : ''}</div>
      ${novas.map(t => `<p class="novidade">${t}</p>`).join('')}
      <div class="pilha">${e ? (prox >= 0 ? `<button class="botao forte" data-a="etapa" data-v="${prox}">Ir para a etapa ${prox + 1}</button>` : '') + `<a class="botao claro" href="#jornada">Ver a jornada</a>`
        : g.modo === 'desafio' ? `<button class="botao forte" data-a="nova" data-v="${D.nivel}">Jogar mais uma, ${NIVEIS[D.nivel].nome}</button><a class="botao claro" href="#desafio">Ver o calendário</a>`
        : `<button class="botao forte" data-a="${acao}" data-v="${g.nivel}">Jogar outra</button>${g.nivel < 4 ? `<button class="botao claro" data-a="${acao}" data-v="${g.nivel + 1}">Tentar o nível ${nv[g.nivel + 1].nome}</button>` : ''}`}
        <a class="botao claro" href="#inicio">Início</a></div></div>`, true);
  };
  if (calmo()) return void setTimeout(painel, 300);
  const espera = setTimeout(() => { festa = null; soltarCartas(painel); }, 350);
  festa = { parar: () => { clearTimeout(espera); festa = null; } };
}
// Como na paciência do computador: as cartas pulam dos quatro montes do alto, do Rei ao Ás,
// quicam na base da tela e deixam rastro (o quadro nunca é apagado). Um toque encerra.
// Com o jogo à vista, saem dos naipes; fora dele (Ajustes), é só para ver.
function soltarCartas(fim) {
  const noJogo = !$('jogo').hidden && med.w;
  if (document.hidden) return fim && fim();
  const W = innerWidth, H = innerHeight, R = Math.min(2, devicePixelRatio || 1);
  const w = noJogo ? med.w : Math.min(110, W / 5.5), h = w * 1.42;
  const sobra = mesa.getBoundingClientRect(), f = noJogo ? colFund() : 0;
  const monteX = n => noJogo ? sobra.left + colX(f + n) : (W - w * 4.36) / 2 + n * w * 1.12;
  const monteY = noJogo ? sobra.top + med.topo : 20;
  const caixa = document.createElement('div');
  caixa.id = 'festa'; caixa.tabIndex = 0;
  caixa.setAttribute('role', 'button'); caixa.setAttribute('aria-label', 'Toque para continuar');
  caixa.innerHTML = '<canvas></canvas><p>Toque para continuar</p>';
  const cv = caixa.firstChild, x = cv.getContext('2d');
  cv.width = Math.round(W * R); cv.height = Math.round(H * R); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  x.scale(R, R);
  document.body.append(caixa); caixa.focus();

  const inicio = performance.now();
  let acabou = false, pedido = 0;
  const parar = () => {
    if (acabou) return;
    acabou = true;
    clearTimeout(limite); cancelAnimationFrame(pedido); caixa.remove();
    removeEventListener('resize', girou); document.removeEventListener('visibilitychange', escondeu);
    for (const e of cartas) e.style.visibility = '';
    festa = null;
    if (fim) fim();
  };
  const limite = setTimeout(parar, 14000);
  const girou = () => { if (innerWidth !== W) parar(); };
  const escondeu = () => { if (document.hidden) parar(); };
  addEventListener('resize', girou); document.addEventListener('visibilitychange', escondeu);
  // o toque que acabou de fazer a última jogada não pode pular a festa
  caixa.addEventListener('click', ev => { ev.stopPropagation(); if (performance.now() - inicio > 500) parar(); });
  caixa.addEventListener('keydown', ev => { ev.preventDefault(); ev.stopPropagation(); if (!ev.repeat && performance.now() - inicio > 500) parar(); });
  festa = { parar: () => { fim = null; parar(); } };

  desenhosDasCartas(w, h, R).then(desenhos => {
    if (acabou) return;
    const poe = (c, px, py) => x.drawImage(desenhos[c], px, py, w, h);
    if (!noJogo) { x.fillStyle = tema().mesa; x.fillRect(0, 0, W, H); for (let n = 0; n < 4; n++) poe(48 + n, monteX(n), monteY); }
    const chao = H - h, g = H * 2.2, passo = 1 / 60, sorte = (a, b) => a + Math.random() * (b - a);
    let c = 51, vivas = [], antes = performance.now(), sobraT = 0, falta = 0, somT = 0;
    const quadro = agora => {
      if (acabou) return;
      // passos fixos: aparelho lento anda um pouco mais devagar, mas o rastro continua contínuo
      sobraT = Math.min(sobraT + Math.max(0, agora - antes) / 1000, passo * 4); antes = agora;
      for (; sobraT >= passo; sobraT -= passo) {
        falta -= passo;
        if (falta <= 0 && c >= 0) {
          const n = M.naipe(c), lado = Math.random() < .5 ? -1 : 1;
          if (noJogo) cartas[c].style.visibility = 'hidden';
          else if (c > 3) poe(c - 4, monteX(n), monteY);
          vivas.push({ c, x: monteX(n), y: monteY, vx: lado * sorte(.3, .7) * Math.max(W, 340), vy: -sorte(0, .3) * H });
          c--; falta += .2;
        }
        for (const v of vivas) {
          v.vy += g * passo; v.x += v.vx * passo; v.y += v.vy * passo;
          if (v.y > chao) {
            v.y = chao;
            const batida = v.vy / H;
            v.vy *= -sorte(.68, .82);
            if (batida > .5 && agora - somT > 130) { somT = agora; som('quica', Math.min(1, batida / 2)); }
          }
          poe(v.c, v.x, v.y);
        }
        vivas = vivas.filter(v => v.x > -w && v.x < W);
      }
      if (c < 0 && !vivas.length) return parar();
      pedido = requestAnimationFrame(quadro);
    };
    pedido = requestAnimationFrame(quadro);
  });
}
// As 52 cartas desenhadas uma vez só, iguais às da mesa
async function desenhosDasCartas(w, h, R) {
  const css = getComputedStyle(document.body), cor = ['--preto', '--verm', '--paus', '--ouros'].map(v => css.getPropertyValue(v).trim());
  const forma = [0, 1, 2, 3].map(n => new Path2D(document.querySelector('#n' + n + ' path').getAttribute('d')));
  const figuras = await Promise.all([...Array(12).keys()].map(async i => {
    const img = new Image(), v = 10 + Math.floor(i / 4), n = i % 4;
    img.src = 'data:image/svg+xml,' + encodeURIComponent(figura(v, n & 1).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="232" '));
    try { await Promise.race([img.decode(), esperar(700).then(() => { throw 0; })]); return img; } catch (e) { return null; } // sem a figura, vai o naipe grande
  }));
  return [...Array(52).keys()].map(c => {
    const k = document.createElement('canvas'), v = M.valor(c), n = M.naipe(c);
    k.width = Math.ceil(w * R); k.height = Math.ceil(h * R);
    const p = k.getContext('2d');
    p.scale(k.width / w, k.height / h);
    p.fillStyle = '#fff'; p.strokeStyle = 'rgba(0,0,0,.4)'; p.lineWidth = 1;
    p.beginPath();
    if (p.roundRect) p.roundRect(.5, .5, w - 1, h - 1, w * .1); else p.rect(.5, .5, w - 1, h - 1);
    p.fill(); p.stroke();
    p.fillStyle = cor[n]; p.font = `700 ${w * .46}px Figtree,Verdana,sans-serif`; p.textBaseline = 'alphabetic';
    if ('letterSpacing' in p) p.letterSpacing = -w * .028 + 'px';
    p.fillText(VALORES[v], w * .06, h * .02 + w * .39);
    const naipe = (px, py, lado) => { p.save(); p.translate(px, py); p.scale(lado / 32, lado / 32); p.fill(forma[n]); p.restore(); };
    naipe(w * .58, h * .035, w * .35);
    const img = v > 9 && figuras[(v - 10) * 4 + n];
    if (img) p.drawImage(img, w * .08, h - w * .812, w * .84, w * .812); else naipe(w * .19, h * .94 - w * .62, w * .62);
    return k;
  });
}
function pararFesta() { if (festa) festa.parar(); }

// ---------- Janelas ----------
function dialogo(html, preso) {
  const d = $('dlg'); d.innerHTML = html; d.dataset.preso = preso ? 1 : '';
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
$('dlg').addEventListener('click', ev => { if (ev.target === $('dlg') && !$('dlg').dataset.preso) $('dlg').close(); });
$('dlg').addEventListener('cancel', ev => { if ($('dlg').dataset.preso) ev.preventDefault(); });

function menuPartida() {
  dialogo(`<h2>Partida</h2><p>${ehFC() ? 'FreeCell, nível ' : ''}${niveisDe(G)[G.nivel].nome}. ${niveisDe(G)[G.nivel].txt}</p><div class="pilha">
    <button class="botao forte" data-a="fechar">Continuar jogando</button>
    <button class="botao claro" data-a="recomecar">Recomeçar esta partida</button>
    ${G.modo === 'livre' || ehFC() ? `<button class="botao claro" data-a="${ehFC() ? 'novafc' : 'nova'}" data-ok="1" data-v="${G.nivel}">Outra partida ${niveisDe(G)[G.nivel].nome}</button>` : ''}
    <button class="botao claro" data-a="regras">Como se joga</button>
    <a class="botao claro" href="#${{ livre: 'inicio', freecell: 'inicio', desafio: 'desafio', jornada: 'jornada' }[G.modo]}">${G.modo === 'livre' || ehFC() ? 'Escolher outro nível' : G.modo === 'desafio' ? 'Voltar ao calendário' : 'Voltar à jornada'}</a></div>`);
}
function regras() {
  const fc = $('jogo').hidden ? D.tipo === 'freecell' : ehFC();
  const comuns = `<li><b>Toque</b> numa carta e ela vai sozinha para um lugar que sirva. Ou <b>arraste</b> para escolher o lugar.</li>
    <li>Travou? <b>Desfazer</b> volta quantas jogadas quiser, e <b>Dica</b> mostra o próximo passo.</li>
    <li>Todas as partidas deste jogo têm solução.</li></ul>`;
  dialogo((fc ? `<h2>Como se joga FreeCell</h2><ul class="regras">
    <li>O objetivo é subir os quatro naipes, cada um do Ás até o Rei. Todas as cartas já estão à vista.</li>
    <li>Nas colunas, junte as cartas em ordem decrescente, alternando preto e vermelho.</li>
    <li>As <b>casas livres</b>, no alto, guardam uma carta cada, para abrir caminho.</li>
    <li>Coluna vazia recebe qualquer carta.</li>
    <li>Um grupo em sequência anda junto. Quanto mais casas e colunas vazias, maior o grupo que cabe.</li>` : `<h2>Como se joga</h2><ul class="regras">
    <li>O objetivo é subir os quatro naipes, cada um do Ás até o Rei.</li>
    <li>Na mesa, junte as cartas em ordem decrescente, alternando preto e vermelho: o 6 vermelho vai no 7 preto.</li>
    <li>Coluna vazia só recebe Rei.</li>
    <li>Toque no <b>monte</b> para virar cartas novas. A de cima pode ir para a mesa ou subir. Quando o monte acaba, toque de novo para recomeçar.</li>
    <li>Nos níveis Médio e Mestre o monte só passa 3 vezes. O aviso "mais 1" diz quantas ainda restam.</li>`) + comuns + `<div class="pilha"><button class="botao forte" data-a="fechar">Entendi</button></div>`);
}
function verEtapa(i) {
  const e = PARTIDAS.jornada[i], b = D.jornada[i], meio = D.jogos.jornada && D.jogos.jornada.id === i;
  const l = [['Vencer a partida', b !== undefined], ['Até ' + e.par + ' jogadas', b & 1], [textoMeta(e.meta), b & 2]];
  dialogo(`<h2>Etapa ${i + 1}</h2><p>${Lugares[Math.floor(i / 8)].nome}, nível ${NIVEIS[e.n].nome}. ${NIVEIS[e.n].txt}</p>
    <ul class="metas">${l.map(([t, ok]) => `<li class="${ok ? '' : 'nao'}">${ico('estrela')}<span>${t}</span></li>`).join('')}</ul>
    <div class="pilha"><button class="botao forte" data-a="etapa" data-v="${i}">${meio ? 'Continuar' : b !== undefined ? 'Jogar de novo' : 'Jogar'}</button><button class="botao claro" data-a="fechar">Agora não</button></div>`);
}

// ---------- Telas ----------
const topo = t => `<div class="topo"><a class="redondo" href="#inicio" aria-label="Voltar ao início">${ico('i-voltar')}</a><h1>${t}</h1></div>`;
const forca = n => `<span class="forca" aria-label="Dificuldade ${n} de 5">${[1, 2, 3, 4, 5].map(i => ico('n0', i > n ? 'nao' : '')).join('')}</span>`;
const lugarAtual = () => { const i = PARTIDAS.jornada.findIndex((_, i) => D.jornada[i] === undefined); return i < 0 ? 39 : i; };

const TELAS = {
  inicio() {
    const g = D.jogos[D.ultimo] || Object.values(D.jogos)[0], hoje = new Date(), k = chaveDia(hoje), p = partidaDoDia(k), sq = sequencia(), at = lugarAtual(), lug = Lugares[Math.floor(at / 8)];
    const fc = D.tipo === 'freecell', lista = fc ? NIVEIS_FC : NIVEIS, acao = fc ? 'novafc' : 'nova', nivel = fc ? D.nivelFC : D.nivel;
    const nomeG = g && (g.modo === 'freecell' ? 'FreeCell ' + NIVEIS_FC[g.nivel].nome : g.modo === 'livre' ? NIVEIS[g.nivel].nome : g.modo === 'desafio' ? 'desafio de ' + lerDia(g.id).getDate() + '/' + (lerDia(g.id).getMonth() + 1) : 'etapa ' + (g.id + 1));
    return `<div class="capa">${tema().cena()}<h1>Paciência</h1></div><div class="corpo">
      ${g ? `<button class="botao forte" data-a="continuar" data-v="${g.modo}">Continuar a partida (${nomeG})</button>` : `<button class="botao forte" data-a="${acao}" data-v="${nivel}">Jogar</button>`}
      <div class="inicio-grade"><section class="niveis"><div class="tipos" role="group" aria-label="Escolha o jogo">${[['classica', 'Clássica'], ['freecell', 'FreeCell']].map(([t, nome]) => `<button data-a="tipo" data-v="${t}" aria-pressed="${t === D.tipo}">${nome}</button>`).join('')}</div>${lista.map((n, i) => `<button data-a="${acao}" data-v="${i}" class="nivel ${i === nivel ? 'ultimo' : ''}"><span><b>${n.nome}</b><small>${n.txt}</small></span>${forca(i + 1)}${ico('i-frente')}</button>`).join('')}</section>
      <div class="convites">
        <a class="convite" href="#desafio"><div class="folha"><div class="dia"><i>${MESES[hoje.getMonth()].slice(0, 3)}</i><b>${hoje.getDate()}</b></div><div><h2>Desafio do dia</h2><p>${D.dias[k] ? 'Feito! Amanhã tem outro.' : 'Hoje é ' + NIVEIS[p.nivel].nome + '.'}${sq ? ' ' + plural(sq, 'dia seguido.', 'dias seguidos.') : ''}</p></div></div></a>
        <a class="convite" href="#jornada"><div class="mini">${lug.cena()}</div><div class="texto"><h2>Jornada pelo Brasil</h2><p>${etapasVencidas() === 40 ? 'Viagem completa.' : `Você está em ${lug.nome}, etapa ${at + 1} de 40.`} ${totalEstrelas()} de 120 estrelas.</p></div></a>
      </div></div>
      <div class="trio"><a class="botao" href="#conquistas">Conquistas</a><button class="botao" data-a="regras">Como se joga</button><a class="botao" href="#ajustes">Ajustes</a></div></div>`;
  },
  desafio() {
    const hoje = new Date(), kh = chaveDia(hoje);
    const y = mesVisto.getFullYear(), m = mesVisto.getMonth(), n = new Date(y, m + 1, 0).getDate();
    const prefixo = y + '-' + String(m + 1).padStart(2, '0'), feitos = Object.keys(D.dias).filter(k => k.startsWith(prefixo)).length;
    const p = partidaDoDia(diaSel), ds = lerDia(diaSel), meio = D.jogos.desafio && D.jogos.desafio.id === diaSel;
    let g = SEMANA.map(s => `<span>${s.slice(0, 3)}</span>`).join('') + '<i></i>'.repeat(new Date(y, m, 1).getDay());
    for (let d = 1; d <= n; d++) { const k = prefixo + '-' + String(d).padStart(2, '0'); g += `<button data-a="dia" data-v="${k}" ${k > kh ? 'disabled' : ''} class="${D.dias[k] ? 'feito' : ''} ${k === diaSel ? 'sel' : ''}" aria-label="${d} de ${MESES[m]}${D.dias[k] ? ', feito' : ''}">${d}${D.dias[k] ? ico('n1') : ''}</button>`; }
    const alvo = feitos < 10 ? [10, 'bronze'] : feitos < 20 ? [20, 'prata'] : [n, 'ouro'], temos = feitos >= n ? 'ouro' : feitos >= 20 ? 'prata' : feitos >= 10 ? 'bronze' : '';
    return topo('Desafio do dia') + `<div class="corpo duas"><section class="painel"><div class="mes"><button class="redondo" data-a="mes" data-v="-1" aria-label="Mês anterior">${ico('i-voltar')}</button><h2>${MESES[m]} de ${y}</h2><button class="redondo" data-a="mes" data-v="1" aria-label="Próximo mês" ${y === hoje.getFullYear() && m === hoje.getMonth() ? 'disabled' : ''}>${ico('i-frente')}</button></div><div class="dias">${g}</div></section>
      <section class="corpo" style="padding:0;width:100%"><div><h2>${diaSel === kh ? 'Hoje' : SEMANA[ds.getDay()] + ', ' + ds.getDate() + '/' + (ds.getMonth() + 1)}</h2><p>Nível ${NIVEIS[p.nivel].nome}. ${NIVEIS[p.nivel].txt}</p></div>
      <button class="botao forte" data-a="jogardia">${meio ? 'Continuar' : D.dias[diaSel] ? 'Jogar de novo' : 'Jogar'}</button>
      <div class="numeros"><div><b>${sequencia()}</b><span>${sequencia() === 1 ? 'dia seguido' : 'dias seguidos'}</span></div><div><b>${feitos}</b><span>${feitos === 1 ? 'dia feito' : 'dias feitos'} em ${MESES[m]}</span></div></div>
      <p>${temos ? `Medalha de ${temos} garantida em ${MESES[m]}. ` : ''}${feitos < n ? `Faça ${alvo[0]} dias no mês e ganhe a medalha de ${alvo[1]}. ` : ''}Perdeu um dia? Toque nele no calendário e jogue quando quiser.</p></section></div>`;
  },
  jornada() {
    const at = lugarAtual();
    return topo('Jornada pelo Brasil') + `<div class="corpo"><p>${totalEstrelas()} de 120 estrelas. Cada lugar completo libera a mesa do lugar seguinte. Uma etapa difícil demais? Há sempre outras abertas.</p>${Lugares.slice(0, 5).map((l, r) => `<section class="lugar" style="background:${l.fundo}"><div class="mini">${l.cena()}</div><div class="texto"><h2>${l.nome}</h2><div class="etapas">${[...Array(8).keys()].map(x => r * 8 + x).map(i => aberta(i)
      ? `<button data-a="ver" data-v="${i}" class="${i === at && D.jornada[i] === undefined ? 'agora' : ''}" aria-label="Etapa ${i + 1}, ${estrelas(i)} estrelas">${i + 1}<span class="estrelas">${[1, 2, 3].map(k => ico('estrela', k > estrelas(i) ? 'nao' : '')).join('')}</span></button>`
      : `<button disabled aria-label="Etapa ${i + 1}, fechada">${ico('i-cadeado')}</button>`).join('')}</div></div></section>`).join('')}</div>`;
  },
  conquistas() {
    return topo('Conquistas') + `<div class="corpo"><section class="painel"><table><thead><tr><th>Nível</th><th>Vitórias</th><th>Melhor tempo</th></tr></thead><tbody>${NIVEIS.map((n, i) => `<tr><th>${n.nome}</th><td>${D.niveis[i].v}</td><td>${D.niveis[i].v ? relogio(D.niveis[i].tempo) : 'ainda não'}</td></tr>`).join('')}${NIVEIS_FC.map((n, i) => `<tr><th>FreeCell ${n.nome}</th><td>${D.niveisFC[i].v}</td><td>${D.niveisFC[i].v ? relogio(D.niveisFC[i].tempo) : 'ainda não'}</td></tr>`).join('')}</tbody></table></section>
      <ul class="conq">${CONQUISTAS.map(([id, nome, txt, f]) => { const [a, b] = f(null); return `<li class="${D.conq[id] ? 'tem' : ''}"><span class="medalha">${ico(D.conq[id] ? 'estrela' : 'i-cadeado')}</span><span><b>${nome}</b><small>${txt}${!D.conq[id] && b > 1 && a > 0 ? `. Já tem ${Math.min(a, b)}.` : ''}</small></span></li>`; }).join('')}</ul></div>`;
  },
  ajustes() {
    const o = [['quatro', 'Baralho de quatro cores', 'Paus verdes e Ouros azuis, para não confundir os naipes'], ['canhota', 'Monte do lado esquerdo', 'Melhor para quem joga com a mão esquerda'], ['som', 'Efeitos sonoros', 'Cartas deslizando, sinos ao subir um naipe'], ['tempo', 'Mostrar o relógio', 'Desligue para jogar sem pressa']];
    return topo('Ajustes') + `<div class="corpo duas"><section class="painel"><h2>Jogo</h2>${o.map(([k, t, s]) => `<button class="liga" role="switch" aria-checked="${D.cfg[k]}" data-a="liga" data-v="${k}"><span><b>${t}</b><small>${s}</small></span><i></i></button>`).join('')}
        <div class="campo"><button class="botao claro" data-a="festa">Ver as cartas pulando</button></div></section>
      <section class="painel"><h2>Música</h2><button class="liga" role="switch" aria-checked="${D.cfg.musica}" data-a="liga" data-v="musica"><span><b>Música de fundo</b><small>Peças calmas, uma depois da outra</small></span><i></i></button>
        <div class="campo"><label for="a-faixa">Peça</label><select id="a-faixa"><option value="todas">Todas, em sequência</option>${Som.FAIXAS.map(f => `<option value="${f.id}" ${f.id === D.cfg.faixa ? 'selected' : ''}>${f.nome}, ${f.autor}</option>`).join('')}</select></div>
        <div class="campo"><button class="botao claro" data-a="proxima">Próxima música</button><p class="credito" id="a-tocando" aria-live="polite">${D.cfg.musica && Som.atual() ? 'Tocando agora: ' + Som.atual().nome : ''}</p></div>
        <div class="campo"><label for="a-volume">Volume da música</label><input id="a-volume" type="range" min="0.05" max="1" step="0.05" value="${D.cfg.volume}"></div>
        <p class="credito">Seis primeiras peças: partituras em domínio público do Mutopia Project, por Keith OHara, Evin Robertson e Tobias Erbsland. Som de piano: Salamander Grand Piano, de Alexander Holm, licença <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.</p>
        <p class="credito">Outras peças, gravações em domínio público: Frank Levy (Noturnos), Olga Gurevich (Berceuse), Jeannette Fang (Gota d’Água), Donald Betts (Träumerei), Orquestra Sinfônica Nacional Tcheca (Manhã), da Musopen, e V Gao (Für Elise), da Wikimedia Commons.</p></section>
      <section class="painel"><h2>Mesa e baralho</h2><div class="temas">${Lugares.map((l, i) => `<button data-a="tema" data-v="${l.id}" class="${l.id === D.tema ? 'sel' : ''}" style="background:${l.mesa};--verso:${l.verso.replace(/"/g, '&quot;')};--verso-l:${l.versoL}" ${temaLiberado(i) ? '' : 'disabled'}><span class="amostra"><span class="verso"></span></span>${l.nome}${temaLiberado(i) ? '' : `<small>Complete ${Lugares[i - 1].nome}</small>`}</button>`).join('')}</div></section></div>`;
  }
};
let mesVisto = new Date(), diaSel = chaveDia(new Date()), tela = '';

function vestir() {
  const t = tema(), r = document.documentElement.style;
  r.setProperty('--mesa', t.mesa); r.setProperty('--fundo', t.fundo); r.setProperty('--verso', t.verso); r.setProperty('--verso-l', t.versoL);
  document.querySelector('meta[name=theme-color]').content = t.mesa;
  document.body.classList.toggle('quatro', D.cfg.quatro);
  $('b-musica').setAttribute('aria-pressed', D.cfg.musica);
}
function mostrar(v) {
  if (v === 'jogo' && !G) { G = D.jogos[D.ultimo] || Object.values(D.jogos)[0] || null; if (!G) v = 'inicio'; }
  if (v !== 'jogo' && !TELAS[v]) v = 'inicio';
  const mudou = tela !== v;
  tela = v;
  if ($('dlg').open) $('dlg').close();
  if (mudou || v !== 'jogo') pararFesta();
  if (v !== 'jogo') { busca++; clearTimeout(vigia); if (G && !D.jogos[G.modo]) G = null; }
  for (const e of document.querySelectorAll('main')) { e.hidden = e.id !== v; if (e.hidden && e.id !== 'jogo') e.innerHTML = ''; }
  vestir();
  if (v === 'jogo') { desenhar(); vigia = setTimeout(vigiar, 700); }
  else { $(v).innerHTML = TELAS[v](); if (mudou) scrollTo(0, 0); }
}
const redesenhar = () => { const y = scrollY; $(tela).innerHTML = TELAS[tela](); scrollTo(0, y); };

const ACOES = {
  tipo(v) { D.tipo = v; salvar(); redesenhar(); },
  novafc: (v, b) => ACOES.nova(v, b, 'freecell'),
  nova(v, b, modo = 'livre') {
    const g = D.jogos[modo], nv = niveisDe({ modo }), acao = modo === 'freecell' ? 'novafc' : 'nova';
    if (g && g.n > 0 && !b.dataset.ok) return dialogo(`<h2>Começar outra?</h2><p>Você tem uma partida ${modo === 'freecell' ? 'de FreeCell ' : ''}${nv[g.nivel].nome} em andamento, com ${plural(g.n, 'jogada', 'jogadas')}.</p><div class="pilha"><button class="botao forte" data-a="continuar" data-v="${modo}">Continuar a que está aberta</button><button class="botao claro" data-a="${acao}" data-ok="1" data-v="${v}">Começar nova, ${nv[v].nome}</button></div>`);
    novaLivre(+v, modo);
  },
  continuar(v) { G = D.jogos[v]; abrirJogo(); },
  recomecar, regras, fechar: () => $('dlg').close(),
  ver: v => verEtapa(+v), etapa: (v, b) => jogarEtapa(+v, b.dataset.ok),
  dia(v) { diaSel = v; redesenhar(); },
  mes(v) { mesVisto = new Date(mesVisto.getFullYear(), mesVisto.getMonth() + +v, 1);
    // marca o último dia ainda por fazer do mês escolhido (ou hoje, no mês atual)
    const hoje = new Date(), atual = mesVisto.getMonth() === hoje.getMonth() && mesVisto.getFullYear() === hoje.getFullYear();
    let d = atual ? hoje : new Date(mesVisto.getFullYear(), mesVisto.getMonth() + 1, 0, 12);
    if (!atual) { const fim = d; while (D.dias[chaveDia(d)] && d.getDate() > 1) d = somaDias(d, -1); if (D.dias[chaveDia(d)]) d = fim; }
    diaSel = chaveDia(d); redesenhar();
  },
  jogardia: (v, b) => jogarDia(diaSel, b.dataset.ok),
  liga(v) { D.cfg[v] = !D.cfg[v]; Som.configurar(D.cfg); salvar(); vestir(); redesenhar(); },
  tema(v) { D.tema = v; salvar(); vestir(); redesenhar(); },
  proxima() { D.cfg.musica = true; Som.configurar(D.cfg); Som.proxima(); salvar(); vestir(); redesenhar(); },
  festa() {
    if (calmo()) return dialogo('<h2>Animação desligada</h2><p>Este aparelho está com a opção de reduzir movimento ligada. Por isso as cartas ficam paradas.</p><div class="pilha"><button class="botao forte" data-a="fechar">Entendi</button></div>');
    som('vence'); soltarCartas();
  }
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]');
  if (b && !b.disabled) return ACOES[b.dataset.a](b.dataset.v, b);
  // link para a tela que já está aberta (ex.: vitória) não dispara hashchange
  const a = ev.target.closest('a[href^="#"]');
  if (a && a.getAttribute('href') === location.hash) mostrar(location.hash.slice(1));
});
document.addEventListener('input', ev => {
  if (ev.target.id === 'a-faixa') D.cfg.faixa = ev.target.value;
  else if (ev.target.id === 'a-volume') D.cfg.volume = +ev.target.value;
  else return;
  Som.configurar(D.cfg); salvar();
});
// o nome em Ajustes acompanha a troca de peça
Som.el.addEventListener('play', () => { const p = $('a-tocando'); if (p) p.textContent = 'Tocando agora: ' + Som.atual().nome; });
$('b-musica').onclick = () => { D.cfg.musica = !D.cfg.musica; Som.configurar(D.cfg); vestir(); salvar(); };
$('b-desfazer').onclick = () => { if (!festa) desfazer(); };
$('b-dica').onclick = () => { if (!festa) pedirDica(); };
$('b-completar').onclick = completar;
$('b-nova').onclick = () => { if (!festa) menuPartida(); };

// O relógio só anda com a mesa à vista e depois da primeira jogada
setInterval(() => {
  if (!G || $('jogo').hidden || document.hidden || $('dlg').open || festa || !G.n || mot().venceu(G.s)) return;
  G.t++;
  $('j-tempo').textContent = relogio(G.t);
  if (etapa() && G.t % 5 === 0) placar();
  if (G.t % 10 === 0) salvar();
}, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden) salvar(); else if (tela && tela !== 'jogo') { if (tela === 'desafio' || tela === 'inicio') redesenhar(); } });
const medidor = new ResizeObserver(() => { if (!arr && !festa) desenhar(); });
medidor.observe(mesa);
addEventListener('hashchange', () => mostrar(location.hash.slice(1) || 'inicio'));

function comecar(volta) {
  try { const s = localStorage.getItem(CHAVE); if (s) juntar(JSON.parse(s)); } catch (e) { /* começa do zero */ }
  if (volta && volta.D) juntar(volta.D);
  Som.configurar(D.cfg);
  mostrar((volta && volta.tela) || location.hash.slice(1) || 'inicio');
}
criarMesa();
const quente = window.claude && window.claude.hot;
if (quente) quente.snapshot(() => ({ D, tela }));
if (quente && quente.ready) quente.ready(comecar); else comecar((quente && quente.data) || {});
}
