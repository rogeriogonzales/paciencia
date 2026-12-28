// Motor do FreeCell, com a mesma interface do motor.js.
//
// Todas as cartas ficam à vista em 8 colunas; `l` são as casas livres (-1 = vazia, uma carta em cada).
// Regra: {casas: quantas casas livres a partida tem}
// Um grupo em sequência anda de uma vez se couber: (casas vazias + 1) x 2 por coluna vazia.
if (typeof require !== "undefined" && typeof Motor === "undefined") globalThis.Motor = require("./motor.js");
const FreeCell = (() => {
  const { valor, naipe, sorteio } = Motor;
  function distribuir(semente, regra) {
    const r = sorteio(semente), b = [...Array(52).keys()], t = Array.from({ length: 8 }, () => ({ d: 0, c: [] }));
    for (let i = 51; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    b.forEach((c, i) => t[i % 8].c.push(c));
    return { f: [0, 0, 0, 0], t, l: Array(regra.casas).fill(-1), m: [], w: 0, v: 1 };
  }
  const copiar = s => ({ f: s.f.slice(), t: s.t.map(p => ({ d: 0, c: p.c.slice() })), l: s.l.slice(), m: [], w: 0, v: 1 });
  const venceu = s => s.f[0] + s.f[1] + s.f[2] + s.f[3] === 52;
  const sobe = (s, c) => s.f[naipe(c)] === valor(c);
  const segue = (a, b) => ((a ^ b) & 1) === 1 && valor(a) === valor(b) + 1; // b pode ficar em cima de a
  function encaixa(s, c, j) { const p = s.t[j].c; return !p.length || segue(p[p.length - 1], c); }
  // posição mais funda da coluna de onde ainda sai um grupo em sequência
  function inicioGrupo(p) { let k = p.length - 1; while (k > 0 && segue(p[k - 1], p[k])) k--; return k; }
  function cabem(s, paraVazia) {
    let vagas = 1, colunas = 0;
    for (const x of s.l) if (x < 0) vagas++;
    for (const p of s.t) if (!p.c.length) colunas++;
    return vagas << Math.max(0, colunas - (paraVazia ? 1 : 0));
  }
  // Origem: {de:'t',i,k} | {de:'l',n}. Destino: {para:'f'} | {para:'t',j} | {para:'l',j}
  function valido(s, o) {
    let c, n = 1;
    if (o.de === 'l') { c = s.l[o.n]; if (c === undefined || c < 0) return false; }
    else if (o.de === 't') { const p = s.t[o.i].c; if (!p.length || o.k >= p.length || o.k < inicioGrupo(p)) return false; c = p[o.k]; n = p.length - o.k; }
    else return false;
    if (o.para === 'f') return n === 1 && sobe(s, c);
    if (o.para === 'l') return n === 1 && o.de === 't' && s.l[o.j] < 0;
    if (o.de === 't' && o.i === o.j) return false;
    return encaixa(s, c, o.j) && n <= cabem(s, !s.t[o.j].c.length);
  }
  function aplicar(s, o) {
    let cs;
    if (o.de === 'l') { cs = [s.l[o.n]]; s.l[o.n] = -1; } else cs = s.t[o.i].c.splice(o.k);
    if (o.para === 'f') s.f[naipe(cs[0])]++; else if (o.para === 'l') s.l[o.j] = cs[0]; else s.t[o.j].c.push(...cs);
  }
  function jogadas(s) {
    const r = [], f = s.f;
    const topos = [];
    s.t.forEach((p, i) => { if (p.c.length) topos.push([p.c[p.c.length - 1], { de: 't', i, k: p.c.length - 1 }]); });
    s.l.forEach((c, n) => { if (c >= 0) topos.push([c, { de: 'l', n }]); });
    for (const [c, o] of topos) {
      if (!sobe(s, c)) continue;
      const m = { ...o, para: 'f', g: 0 }, x = (naipe(c) & 1) ? 0 : 1;
      if (valor(c) < 2 || (f[x] >= valor(c) && f[x + 2] >= valor(c))) return [m]; // subir já não atrapalha nada
      r.push(m);
    }
    const vazia = s.t.findIndex(p => !p.c.length), cabe = cabem(s, false), cabeV = cabem(s, true);
    const destinos = (c, n, o, i) => {
      for (let j = 0; j < 8; j++) if (j !== i && s.t[j].c.length && n <= cabe && encaixa(s, c, j)) r.push({ ...o, para: 't', j, g: 0 });
    };
    for (let i = 0; i < 8; i++) {
      const p = s.t[i].c;
      if (!p.length) continue;
      const a = inicioGrupo(p);
      for (let k = a; k < p.length; k++) {
        const n = p.length - k, o = { de: 't', i, k };
        destinos(p[k], n, o, i);
        if (vazia >= 0 && k > 0 && n <= cabeV) r.push({ ...o, para: 't', j: vazia, g: 0 });
      }
    }
    s.l.forEach((c, n) => {
      if (c < 0) return;
      const o = { de: 'l', n };
      destinos(c, 1, o, -1);
      if (vazia >= 0) r.push({ ...o, para: 't', j: vazia, g: 0 });
    });
    const casa = s.l.indexOf(-1);
    if (casa >= 0) for (let i = 0; i < 8; i++) { const L = s.t[i].c.length; if (L) r.push({ de: 't', i, k: L - 1, para: 'l', j: casa, g: 0 }); }
    return r;
  }
  const chave = s => s.f.join('.') + '/' + String.fromCharCode(...s.l.map(c => c + 60).sort((a, b) => a - b)) + '/' + s.t.map(p => String.fromCharCode(...p.c.map(c => c + 60))).sort().join('|');

  function nota(s, prof, pesos) {
    let n = 0;
    for (const x of s.f) n += x * pesos[0];
    for (const x of s.l) if (x >= 0) n -= pesos[1];
    for (const p of s.t) {
      const c = p.c, L = c.length;
      if (!L) { n += pesos[2]; continue; }
      let menor = 99; // cartas em cima de outra que precisa sair antes
      for (let a = 0; a < L; a++) {
        const v = valor(c[a]);
        if (menor < v) n -= (a && segue(c[a - 1], c[a])) ? 1 : pesos[3];
        if (v < menor) menor = v;
        if (valor(c[a]) === s.f[naipe(c[a])]) n -= (L - 1 - a) * pesos[4];
        if (a && segue(c[a - 1], c[a])) n += 1;
      }
    }
    return Math.max(0, Math.min(1199, Math.round(500 + n - prof * pesos[5])));
  }
  const PESOS = [[8, 6, 9, 4, 3, .4], [5, 3, 12, 5, 5, .2], [12, 9, 6, 3, 2, .6]];

  // Mesma ideia do motor.js, alternando três jeitos de avaliar a mesa
  function resolvedor(inicio, regra, alvo, casuais, soUm) {
    const buscas = (soUm === undefined ? PESOS : [PESOS[soUm]]).map(p => ({ p, filas: Array.from({ length: 1200 }, () => []), vistos: new Set([chave(inicio)]), topo: 0, abertos: 1 }));
    for (const b of buscas) { b.topo = nota(inicio, 0, b.p); b.filas[b.topo].push({ s: copiar(inicio), pai: null, o: null, p: 0 }); }
    let nos = 0;
    if (venceu(inicio)) return { passo: () => ({ ok: true, plano: [] }), nos: () => 0 };
    return {
      nos: () => nos,
      passo(limite) {
        for (let q = 0; q < limite; q++) {
          const b = buscas[nos++ % buscas.length];
          if (!b.abertos) return { ok: false };
          while (!b.filas[b.topo].length) b.topo--;
          const no = b.filas[b.topo].pop();
          b.abertos--;
          for (const o of jogadas(no.s)) {
            const s = copiar(no.s);
            aplicar(s, o);
            const k = chave(s);
            if (b.vistos.has(k)) continue;
            b.vistos.add(k);
            const filho = { s, pai: no, o, p: no.p + 1 };
            if (venceu(s)) { const l = []; for (let x = filho; x.o; x = x.pai) l.push(x.o); return { ok: true, plano: l.reverse() }; }
            const n = nota(s, filho.p, b.p);
            b.filas[n].push(filho); b.abertos++;
            if (n > b.topo) b.topo = n;
          }
          no.s = null;
        }
        return null;
      }
    };
  }
  const podeVirar = () => false, custo = plano => plano.length;
  return { valor, naipe, sorteio, distribuir, copiar, venceu, sobe, encaixa, inicioGrupo, cabem, podeVirar, valido, aplicar, jogadas, jogar: aplicar, resolvedor, custo };
})();
if (typeof module !== 'undefined') module.exports = FreeCell;
