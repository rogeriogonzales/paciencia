// Motor da Paciência (Klondike): regras, embaralhamento e resolvedor.
// Usado pela página (index.html) e pelo gerador de partidas (gerar-partidas.js).
//
// Carta = valor*4 + naipe. Valor 0..12 (Ás..Rei). Naipe 0 espadas, 1 copas, 2 paus, 3 ouros.
// Naipe ímpar é vermelho.
//
// Estado: f = cartas em cada fundação [4]; t = 7 colunas {d: viradas para baixo, c: cartas};
// m = monte + descarte numa lista só; w = quantas de m já estão no descarte; v = voltas feitas.
// Regra: {compra: 1|3, voltas: máximo de voltas no monte (0 = sem limite)}
const Motor = (() => {
  const valor = c => c >> 2, naipe = c => c & 3;

  function sorteio(semente) {
    let a = semente >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function distribuir(semente) {
    const r = sorteio(semente), b = [...Array(52).keys()];
    for (let i = 51; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    const t = [];
    let k = 0;
    for (let i = 0; i < 7; i++) { t.push({ d: i, c: b.slice(k, k + i + 1) }); k += i + 1; }
    return { f: [0, 0, 0, 0], t, m: b.slice(k), w: 0, v: 1 };
  }

  const copiar = s => ({ f: s.f.slice(), t: s.t.map(p => ({ d: p.d, c: p.c.slice() })), m: s.m.slice(), w: s.w, v: s.v });
  const venceu = s => s.f[0] + s.f[1] + s.f[2] + s.f[3] === 52;
  const sobe = (s, c) => s.f[naipe(c)] === valor(c);
  const encaixa = (s, c, j) => {
    const p = s.t[j].c;
    if (!p.length) return valor(c) === 12;
    const x = p[p.length - 1];
    return s.t[j].d < p.length && ((x ^ c) & 1) === 1 && valor(x) === valor(c) + 1;
  };
  const podeVirar = (s, regra) => s.w < s.m.length || (s.m.length > 0 && (!regra.voltas || s.v < regra.voltas));

  function virar(s, regra) {
    if (s.w >= s.m.length) { s.w = 0; s.v++; } else s.w = Math.min(s.w + regra.compra, s.m.length);
  }

  // Origem: {de:'m'} descarte | {de:'t',i,k} coluna i a partir da carta k | {de:'f',n} fundação
  // Destino: {para:'f'} | {para:'t',j}
  function valido(s, o) {
    let c, n = 1;
    if (o.de === 'm') { if (!s.w) return false; c = s.m[s.w - 1]; }
    else if (o.de === 'f') { if (!s.f[o.n]) return false; c = (s.f[o.n] - 1) * 4 + o.n; }
    else { const p = s.t[o.i]; if (o.k < p.d || o.k >= p.c.length) return false; c = p.c[o.k]; n = p.c.length - o.k; }
    if (o.para === 'f') return o.de !== 'f' && n === 1 && sobe(s, c);
    if (o.de === 't' && o.i === o.j) return false;
    return encaixa(s, c, o.j);
  }
  function aplicar(s, o) {
    let cs;
    if (o.de === 'm') { cs = s.m.splice(s.w - 1, 1); s.w--; }
    else if (o.de === 'f') { s.f[o.n]--; cs = [s.f[o.n] * 4 + o.n]; }
    else { const p = s.t[o.i]; cs = p.c.splice(o.k); if (p.d && p.d === p.c.length) p.d--; }
    if (o.para === 'f') s.f[naipe(cs[0])]++; else s.t[o.j].c.push(...cs);
  }

  // Todas as posições do monte que dá para alcançar só virando cartas: [{w, v, g: viradas}]
  function alcancaveis(s, regra) {
    const saida = [], vistos = new Set();
    let { w, v } = s, g = 0;
    const L = s.m.length;
    if (!L) return saida;
    for (;;) {
      if (w > 0 && !vistos.has(w)) { vistos.add(w); saida.push({ w, v, g }); }
      if (w >= L) {
        if (regra.voltas && v >= regra.voltas) break;
        if (v > s.v) break;
        w = 0; v++; g++;
      } else { w = Math.min(w + regra.compra, L); g++; }
      if (v > s.v + 1 || g > 2 * L + 4) break;
    }
    return saida;
  }

  // Lista de jogadas para o resolvedor. `alvo`: naipe que precisa terminar primeiro (ou -1).
  function jogadas(s, regra, alvo) {
    const r = [], f = s.f;
    const pode = c => sobe(s, c) && !(alvo >= 0 && valor(c) === 12 && naipe(c) !== alvo && f[alvo] < 13);
    for (let i = 0; i < 7; i++) {
      const p = s.t[i].c;
      if (!p.length) continue;
      const c = p[p.length - 1];
      if (!pode(c)) continue;
      const o = { de: 't', i, k: p.length - 1, para: 'f', g: 0 };
      const x = (naipe(c) & 1) ? 0 : 1, y = (naipe(c) + 2) & 3;
      if (valor(c) < 2 || (valor(c) < 12 && f[x] >= valor(c) && f[x + 2] >= valor(c) && f[y] >= valor(c) - 1)) return [o];
      r.push(o);
    }
    for (let i = 0; i < 7; i++) {
      const p = s.t[i];
      for (let k = p.d; k < p.c.length; k++) {
        let vazia = false;
        for (let j = 0; j < 7; j++) {
          if (j === i || !encaixa(s, p.c[k], j)) continue;
          if (!s.t[j].c.length) { if (vazia || k === 0) continue; vazia = true; }
          r.push({ de: 't', i, k, para: 't', j, g: 0 });
        }
      }
    }
    for (const a of alcancaveis(s, regra)) {
      const c = s.m[a.w - 1];
      if (pode(c)) r.push({ de: 'm', w: a.w, v: a.v, g: a.g, para: 'f' });
      let vazia = false;
      for (let j = 0; j < 7; j++) {
        if (!encaixa(s, c, j)) continue;
        if (!s.t[j].c.length) { if (vazia) continue; vazia = true; }
        r.push({ de: 'm', w: a.w, v: a.v, g: a.g, para: 't', j });
      }
    }
    for (let n = 0; n < 4; n++) {
      if (f[n] < 2) continue;
      const c = (f[n] - 1) * 4 + n;
      let vazia = false;
      for (let j = 0; j < 7; j++) {
        if (!encaixa(s, c, j)) continue;
        if (!s.t[j].c.length) { if (vazia) continue; vazia = true; }
        r.push({ de: 'f', n, para: 't', j, g: 0 });
      }
    }
    return r;
  }
  function jogar(s, o) { if (o.de === 'm') { s.w = o.w; s.v = o.v; } aplicar(s, o); }

  function chave(s, regra) {
    const ps = s.t.map(p => String.fromCharCode(40 + p.d, ...p.c.map(c => c + 60))).sort().join('|');
    const pos = regra.compra === 1 && !regra.voltas ? '' : s.w + ',' + (regra.voltas ? s.v : 0);
    return s.f.join('.') + pos + '/' + String.fromCharCode(...s.m.map(c => c + 60)) + '/' + ps;
  }

  function nota(s, prof) {
    let n = 0;
    for (const x of s.f) n += x * 5;
    let vazias = 0;
    for (const p of s.t) {
      n -= p.d * 9 + (p.d ? p.d : 0);
      if (!p.c.length) vazias++;
      // cartas baixas presas embaixo de outras mais altas do mesmo naipe
      for (let a = 0; a < p.c.length; a++) for (let b = a + 1; b < p.c.length; b++)
        if (naipe(p.c[a]) === naipe(p.c[b]) && p.c[a] < p.c[b]) n -= 2;
    }
    n += Math.min(vazias, 2) * 3 - s.m.length * 2;
    return Math.max(0, Math.min(799, Math.round(400 + n - prof * 0.25)));
  }

  // Joga uma partida inteira como um jogador casual: jogadas óbvias, com um pouco de sorte.
  // Devolve as jogadas feitas, se venceu, ou null.
  function partidaCasual(inicio, regra, r, alvo = -1) {
    const s = copiar(inicio), plano = [];
    let n = 0, paradas = 0, giros = 0; // giros: viradas desde a última carta tirada do descarte
    const um = l => l[Math.floor(r() * l.length)];
    const pode = c => sobe(s, c) && !(alvo >= 0 && valor(c) === 12 && naipe(c) !== alvo && s.f[alvo] < 13);
    while (n < 400) {
      if (venceu(s)) return plano;
      const topos = [], abre = [], desc = [];
      for (let i = 0; i < 7; i++) {
        const p = s.t[i], L = p.c.length;
        if (!L) continue;
        if (pode(p.c[L - 1])) topos.push({ de: 't', i, k: L - 1, para: 'f' });
        if (p.d || valor(p.c[p.d]) !== 12) for (let j = 0; j < 7; j++) if (j !== i && encaixa(s, p.c[p.d], j)) abre.push({ de: 't', i, k: p.d, para: 't', j });
      }
      if (s.w) {
        const c = s.m[s.w - 1];
        if (pode(c)) desc.push({ de: 'm', para: 'f' });
        for (let j = 0; j < 7; j++) if (encaixa(s, c, j)) desc.push({ de: 'm', para: 't', j });
      }
      let o = null;
      if (topos.length && r() < 0.9) o = um(topos);
      else if (abre.length && r() < 0.9) o = um(abre);
      else if (desc.length && r() < 0.9) o = um(desc);
      if (o) {
        o.g = o.de === 'm' ? giros : 0;
        if (o.de === 'm') { o.w = s.w; o.v = s.v; giros = 0; }
        plano.push(o); aplicar(s, o); n++; paradas = 0;
        continue;
      }
      if (!podeVirar(s, regra) || paradas > 2 * (s.m.length / regra.compra + 2)) return null;
      virar(s, regra); n++; paradas++; giros++;
    }
    return null;
  }

  // Busca "melhor primeiro". passo(n) examina até n posições e devolve:
  // null = ainda procurando | {ok:true, plano} | {ok:false} = não existe solução (busca esgotada)
  function resolvedor(inicio, regra, alvo = -1, casuais = false) {
    const filas = Array.from({ length: 800 }, () => []), vistos = new Set([chave(inicio, regra)]);
    let topo = nota(inicio, 0), abertos = 1;
    filas[topo].push({ s: copiar(inicio), pai: null, o: null, p: 0 });
    const plano = no => { const l = []; for (; no.o; no = no.pai) l.push(no.o); return l.reverse(); };
    if (venceu(inicio)) return { passo: () => ({ ok: true, plano: [] }), nos: () => 0 };
    let nos = 0;
    const r = sorteio(inicio.m.length * 131 + inicio.w * 17 + inicio.v);
    return {
      nos: () => nos,
      passo(limite) {
        for (let q = 0; q < limite; q++) {
          // com o monte contado a busca se perde fácil; partidas simuladas acham o caminho mais depressa
          if (casuais && q % (regra.voltas ? 6 : 40) === 0) {
            const p = partidaCasual(inicio, regra, r, alvo);
            if (p) return { ok: true, plano: p };
          }
          if (!abertos) return { ok: false };
          while (!filas[topo].length) topo--;
          const no = filas[topo].pop();
          abertos--; nos++;
          for (const o of jogadas(no.s, regra, alvo)) {
            const s = copiar(no.s);
            jogar(s, o);
            const k = chave(s, regra);
            if (vistos.has(k)) continue;
            vistos.add(k);
            const filho = { s, pai: no, o, p: no.p + 1 + o.g };
            if (venceu(s)) return { ok: true, plano: plano(filho) };
            const n = nota(s, filho.p);
            filas[n].push(filho); abertos++;
            if (n > topo) topo = n;
          }
          no.s = null;
        }
        return null;
      }
    };
  }
  const custo = plano => plano.reduce((a, o) => a + 1 + o.g, 0);

  return { valor, naipe, sorteio, distribuir, copiar, venceu, encaixa, sobe, podeVirar, virar, valido, aplicar, alcancaveis, jogadas, jogar, partidaCasual, resolvedor, custo };
})();
if (typeof module !== 'undefined') module.exports = Motor;
