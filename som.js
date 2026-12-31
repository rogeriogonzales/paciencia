// Trilha de piano e efeitos sonoros. Os efeitos são gerados na hora; a música vem de musica/*.mp3.
const Som = (() => {
  const FAIXAS = [
    { id: 'clair', nome: 'Clair de Lune', autor: 'Claude Debussy' },
    { id: 'gym1', nome: 'Gymnopédie nº 1', autor: 'Erik Satie' },
    { id: 'gym2', nome: 'Gymnopédie nº 2', autor: 'Erik Satie' },
    { id: 'gym3', nome: 'Gymnopédie nº 3', autor: 'Erik Satie' },
    { id: 'arabesque', nome: 'Arabesque nº 1', autor: 'Claude Debussy' },
    { id: 'bach', nome: 'Prelúdio em Dó maior', autor: 'J. S. Bach' },
    { id: 'noturno', nome: 'Noturno op. 9 nº 2', autor: 'Frédéric Chopin' },
    { id: 'traumerei', nome: 'Träumerei (Devaneio)', autor: 'Robert Schumann' },
    { id: 'elise', nome: 'Für Elise', autor: 'Ludwig van Beethoven' },
    { id: 'manha', nome: 'Manhã, de Peer Gynt', autor: 'Edvard Grieg' },
    { id: 'gota', nome: 'Prelúdio da Gota d’Água', autor: 'Frédéric Chopin' },
    { id: 'berceuse', nome: 'Berceuse (Canção de ninar)', autor: 'Frédéric Chopin' },
    { id: 'noturno20', nome: 'Noturno em Dó sustenido menor', autor: 'Frédéric Chopin' }
  ];
  let ctx, saida, ruido;
  function preparar() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      saida = ctx.createGain(); saida.gain.value = .5; saida.connect(ctx.destination);
      ruido = ctx.createBuffer(1, ctx.sampleRate * .5, ctx.sampleRate);
      const d = ruido.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx.currentTime + .005;
  }
  // Papel: chiado curto e filtrado, que é o som de uma carta deslizando
  function papel(t, f1, f2, dur, vol) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; f.type = 'bandpass'; f.Q.value = .9;
    f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .2); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f).connect(g).connect(saida); s.start(t, Math.random() * .3, dur + .02);
  }
  function tom(t, freq, dur, vol, tipo = 'sine', freq2 = freq) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq2, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(saida); o.start(t); o.stop(t + dur + .02);
  }
  const sino = (t, f, vol, dur = .9) => { tom(t, f, dur, vol); tom(t, f * 2.01, dur * .5, vol * .3); tom(t, f * 3, dur * .25, vol * .12); };
  const pousa = (t, vol = .5) => { papel(t, 1500, 700, .07, vol * .8); tom(t + .03, 130, .07, vol * .6, 'sine', 75); };
  const escala = i => 392 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + Math.floor(i / 5));
  const EFEITOS = {
    vira: t => papel(t, 3200, 1500, .09, .5),
    move: t => pousa(t),
    guarda: t => { pousa(t, .4); tom(t + .03, 300, .1, .12); },
    sobe: (t, v = 0) => { pousa(t, .35); sino(t + .04, escala(v), .2); }, // cada valor soa uma nota acima
    naipe: t => { for (let i = 0; i < 9; i++) sino(t + .1 + i * .06, escala(i + 3), .16, 1.1); },
    desfaz: t => papel(t, 1200, 3000, .1, .4),
    quica: (t, forca = 1) => tom(t, 190 + Math.random() * 60, .07, .03 + .07 * forca, 'sine', 90), // carta batendo na base
    nao: t => { tom(t, 170, .08, .35, 'sine', 120); tom(t + .11, 150, .09, .3, 'sine', 105); },
    dica: t => { sino(t, 784, .2); sino(t + .13, 1047, .18); },
    embaralha: t => { for (let i = 0; i < 18; i++) papel(t + i * .045 + Math.random() * .012, 2600 + Math.random() * 1400, 1300, .06, .22 + Math.random() * .15); },
    vence: t => { [523, 659, 784, 1047, 1319].forEach((f, i) => sino(t + i * .13, f, .26, 1.4)); [523, 784, 1047].forEach(f => sino(t + .85, f, .2, 2.4)); }
  };
  function efeito(tipo, valor) { try { EFEITOS[tipo](preparar(), valor); return true; } catch (e) { return false; } } // false: aparelho sem áudio

  // ---------- Música ----------
  const el = new Audio();
  el.preload = 'none';
  let cfg = null, indice = -1, gesto = false;
  const atual = () => FAIXAS[indice];
  function tocar() {
    if (!cfg || !cfg.musica || !gesto || document.hidden) return;
    const fixa = FAIXAS.findIndex(f => f.id === cfg.faixa);
    const quer = fixa >= 0 ? fixa : indice >= 0 ? indice : Math.floor(Math.random() * FAIXAS.length);
    if (quer !== indice || !el.src) { indice = quer; el.src = 'musica/' + atual().id + '.mp3'; }
    el.volume = cfg.volume; // no iPhone o volume é só o do aparelho
    if (el.paused) { const p = el.play(); if (p) p.catch(() => { /* o navegador pede outro toque */ }); }
    if (navigator.mediaSession && window.MediaMetadata) try { navigator.mediaSession.metadata = new MediaMetadata({ title: atual().nome, artist: atual().autor }); } catch (e) { /* opcional */ }
  }
  // passa para a peça seguinte; se havia uma peça fixa escolhida, a escolha anda junto
  function proxima() {
    const fixa = FAIXAS.findIndex(f => f.id === cfg.faixa);
    indice = ((fixa >= 0 ? fixa : indice) + 1) % FAIXAS.length;
    if (fixa >= 0) cfg.faixa = FAIXAS[indice].id;
    el.src = 'musica/' + atual().id + '.mp3';
    tocar();
  }
  el.addEventListener('ended', () => {
    if (FAIXAS.some(f => f.id === cfg.faixa)) el.currentTime = 0;
    else { indice = (indice + 1) % FAIXAS.length; el.src = 'musica/' + atual().id + '.mp3'; }
    tocar();
  });
  function configurar(c) {
    cfg = c;
    if (!c.musica) el.pause(); else tocar();
  }
  // navegadores só liberam som depois de um toque da pessoa
  for (const ev of ['pointerup', 'keydown']) addEventListener(ev, () => { gesto = true; if (el.paused) tocar(); }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) el.pause(); else tocar(); });
  return { FAIXAS, EFEITOS, efeito, configurar, proxima, atual, el };
})();
