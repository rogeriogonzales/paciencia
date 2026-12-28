// Gera partidas.js: embaralhadas com solução comprovada, separadas por dificuldade medida.
// Uso: node gerar-partidas.js   (cerca de 1 minuto; usa todos os núcleos menos um)
//
// 1. O resolvedor prova que a embaralhada tem solução NAS REGRAS daquele nível.
// 2. Um "jogador casual" simulado joga cada uma 40 vezes; a taxa de vitória dele mede a dificuldade.
const { Worker, isMainThread, parentPort } = require('worker_threads');
const fs = require('fs'), os = require('os'), path = require('path');
const M = require('./motor.js');

const REGRAS = { a: { compra: 1, voltas: 0 }, b: { compra: 1, voltas: 3 }, c: { compra: 3, voltas: 0 }, d: { compra: 3, voltas: 3 } };
const FAIXAS = { a: [1, 5000], b: [10001, 12400], c: [20001, 23000], d: [30001, 35000] };
const LOTE = 50;

function casual(semente, regra, r) {
  const p = M.partidaCasual(M.distribuir(semente), regra, r);
  return p ? M.custo(p) : 0;
}

function avaliar(regraId, de, ate) {
  const regra = REGRAS[regraId], saida = [];
  for (let x = de; x <= ate; x++) {
    const r = M.sorteio(x * 7919), v = [];
    for (let i = 0; i < 40; i++) { const n = casual(x, regra, r); if (n) v.push(n); }
    // Se o jogador casual venceu, a solução está provada. Nas regras a e c essas já bastam.
    if (!v.length) {
      if (regraId === 'a' || regraId === 'c') continue;
      const f = M.resolvedor(M.distribuir(x), regra).passo(2000);
      if (!f || !f.ok) continue;
    }
    saida.push({ s: x, taxa: v.length / 40, melhor: Math.min(...v) });
  }
  return saida;
}

// Confere se dá para cumprir uma meta especial da Jornada; devolve quantas jogadas a solução usa (0 = não dá)
function metaPossivel(x, regra, meta) {
  if (meta.t === 'voltas') regra = { ...regra, voltas: meta.n };
  const f = M.resolvedor(M.distribuir(x), regra, meta.t === 'naipe' ? meta.n : -1).passo(12000);
  return f && f.ok ? M.custo(f.plano) : 0;
}

if (!isMainThread) {
  parentPort.on('message', t => parentPort.postMessage(avaliar(...t)));
} else {
  const tarefas = [], res = { a: [], b: [], c: [], d: [] };
  for (const k in FAIXAS) for (let x = FAIXAS[k][0]; x <= FAIXAS[k][1]; x += LOTE) tarefas.push([k, x, Math.min(x + LOTE - 1, FAIXAS[k][1])]);
  let ativos = Math.max(1, os.cpus().length - 1);
  for (let i = ativos; i > 0; i--) {
    const w = new Worker(__filename);
    let atual;
    const proxima = () => { atual = tarefas.shift(); if (atual) w.postMessage(atual); else { w.terminate(); if (!--ativos) montar(res); } };
    w.on('message', l => { res[atual[0]].push(...l); proxima(); });
    proxima();
  }
}

function montar(res) {
  for (const k in res) res[k].sort((p, q) => q.taxa - p.taxa || p.s - q.s);
  const media = l => l.reduce((a, p) => a + p.taxa, 0) / l.length * 100;
  const Q = 220, a = res.a;
  // 1 Tranquilo e 2 Fácil têm a mesma regra: as mais fáceis de todas e as logo depois.
  // Virar de 3 em 3 já é bem mais duro, então o nível 4 usa as mais amigáveis dessa regra.
  const grupos = [a.slice(0, Q + 30), a.slice(Q + 30, 2 * Q + 60), res.b.slice(170, Q + 200), res.c.slice(0, Q + 30), res.d.slice(0, Q + 30)];
  const T = t => n => ({ t, n });
  const [tempo, desfazer, voltas, naipeP] = ['tempo', 'desfazer', 'voltas', 'naipe'].map(T), dica = { t: 'dica' };
  // [nível, meta da terceira estrela]
  const etapas = [
    [0, dica], [0, naipeP(1)], [0, desfazer(5)], [0, voltas(3)], [1, dica], [0, tempo(15)], [1, naipeP(0)], [1, desfazer(5)],
    [0, voltas(2)], [1, naipeP(3)], [1, tempo(15)], [1, dica], [2, desfazer(5)], [1, voltas(3)], [2, dica], [1, tempo(12)],
    [1, desfazer(3)], [2, naipeP(2)], [3, dica], [1, voltas(2)], [2, tempo(12)], [3, naipeP(1)], [2, desfazer(3)], [3, tempo(15)],
    [2, naipeP(0)], [3, desfazer(5)], [1, desfazer(0)], [3, voltas(4)], [2, tempo(10)], [3, dica], [4, dica], [3, naipeP(3)],
    [2, desfazer(0)], [3, tempo(12)], [4, desfazer(5)], [3, voltas(4)], [3, desfazer(3)], [4, naipeP(1)], [4, tempo(12)], [4, desfazer(3)]
  ];
  const regraDe = [REGRAS.a, REGRAS.a, REGRAS.b, REGRAS.c, REGRAS.d], usados = new Set(), jornada = [];
  for (const [n, meta] of etapas) {
    let custo = 0;
    const p = grupos[n].find(p => !usados.has(p.s) && (custo = metaPossivel(p.s, regraDe[n], meta)));
    if (!p) throw new Error('sem partida para ' + n + JSON.stringify(meta));
    usados.add(p.s);
    jornada.push({ s: p.s, n, meta, par: Math.max(140, Math.ceil(Math.min(custo, p.melhor) * 1.35 / 5) * 5) });
  }
  const niveis = grupos.map((g, i) => {
    const l = g.filter(p => !usados.has(p.s)).slice(0, Q);
    console.log('nível', i + 1, l.length, 'partidas; jogador casual vence', media(l).toFixed(1) + '%');
    return l.map(p => p.s).sort((p, q) => M.sorteio(p)() - M.sorteio(q)());
  });
  if (new Set(niveis.flat()).size !== niveis.flat().length) throw new Error('partida repetida entre níveis');
  fs.writeFileSync(path.join(__dirname, 'partidas.js'),
    '// Gerado por gerar-partidas.js. Todas têm solução comprovada nas regras do nível.\nconst PARTIDAS = {\n  niveis: [\n' +
    niveis.map(l => '    [' + l.join(',') + ']').join(',\n') + '\n  ],\n  jornada: [\n' + jornada.map(j => '    ' + JSON.stringify(j)).join(',\n') + '\n  ]\n};\nif (typeof module !== \'undefined\') module.exports = PARTIDAS;\n');
  for (const k in res) console.log(k, 'resolvidas', res[k].length);
}
