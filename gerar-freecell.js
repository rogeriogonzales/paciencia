// Gera partidas-freecell.js. Uso: node gerar-freecell.js  (cerca de 1 minuto)
// Dificuldade = esforço médio de três buscas diferentes até achar a solução. Todas têm solução comprovada.
const { Worker, isMainThread, parentPort } = require('worker_threads');
const fs = require('fs'), os = require('os'), path = require('path');
const F = require('./motor-freecell.js');
const FAIXAS = { 4: [50001, 50750], 3: [60001, 60450], 2: [70001, 70500] }, LOTE = 25, LIMITE = 2500;

if (!isMainThread) {
  parentPort.on('message', ([casas, de, ate]) => {
    const l = [];
    for (let s = de; s <= ate; s++) {
      let esforco = 0, ok = false;
      for (let b = 0; b < 3; b++) {
        const r = F.resolvedor(F.distribuir(s, { casas }), null, -1, false, b), x = r.passo(LIMITE);
        if (x && x.ok) ok = true;
        esforco += x && x.ok ? r.nos() : LIMITE;
      }
      if (ok) l.push({ s, e: Math.round(esforco / 3) });
    }
    parentPort.postMessage(l);
  });
} else {
  const tarefas = [], res = { 4: [], 3: [], 2: [] };
  for (const k in FAIXAS) for (let x = FAIXAS[k][0]; x <= FAIXAS[k][1]; x += LOTE) tarefas.push([+k, x, Math.min(x + LOTE - 1, FAIXAS[k][1])]);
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
  for (const k in res) res[k].sort((a, b) => a.e - b.e || a.s - b.s);
  const q = res[4], n = Math.floor(q.length / 3), t = Math.floor(res[3].length * .35);
  const niveis = [q.slice(0, n), q.slice(n, 2 * n), q.slice(2 * n), res[3].slice(t), res[2].slice(Math.floor(res[2].length * .3))].map((l, i) => {
    l = l.slice(0, 220);
    console.log('nível', i + 1, l.length, 'partidas; esforço médio', Math.round(l.reduce((a, p) => a + p.e, 0) / l.length));
    return l.map(p => p.s).sort((a, b) => F.sorteio(a)() - F.sorteio(b)());
  });
  fs.writeFileSync(path.join(__dirname, 'partidas-freecell.js'), '// Gerado por gerar-freecell.js. Todas têm solução comprovada.\nconst PARTIDAS_FC = [\n' + niveis.map(l => '  [' + l.join(',') + ']').join(',\n') + '\n];\nif (typeof module !== \'undefined\') module.exports = PARTIDAS_FC;\n');
}
