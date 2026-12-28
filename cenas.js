// Lugares da Jornada: cor da mesa, verso do baralho e ilustração de cada um.
const Lugares = (() => {
  const uri = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const ladrilho = (l, a, dentro) => uri(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${l} ${a}' width='${l}' height='${a}'>${dentro}</svg>`);
  let serie = 0;
  const cena = (ceu1, ceu2, dentro) => { const id = 'ceu' + ++serie; return `<svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ceu1}"/><stop offset="1" stop-color="${ceu2}"/></linearGradient></defs><rect width="800" height="420" fill="url(#${id})"/>${dentro}</svg>`; };

  // Sobrado colonial: parede, telhado, sombra lateral, portas e janelas em arco
  function casa(x, base, l, a, parede, porta, andares = 1, telha = '#b5522f') {
    const y = base - a, n = Math.max(2, Math.round(l / 44)), p = l / n, alt = a / andares;
    let s = `<path d="M${x - 7} ${y + 2}L${x + 8} ${y - 20}H${x + l - 8}L${x + l + 7} ${y + 2}Z" fill="${telha}"/><path d="M${x + 8} ${y - 20}H${x + l - 8}l3 5H${x + 5}Z" fill="#fff" opacity=".22"/>
      <rect x="${x}" y="${y}" width="${l}" height="${a}" fill="${parede}"/><rect x="${x}" y="${y}" width="${l}" height="7" fill="#000" opacity=".16"/><rect x="${x + l - 9}" y="${y}" width="9" height="${a}" fill="#000" opacity=".1"/>`;
    for (let k = 0; k < andares; k++) for (let i = 0; i < n; i++) {
      const terreo = k === andares - 1, ehPorta = terreo && i % 2 === 0;
      const w = p * .5, h = ehPorta ? alt * .68 : alt * .42, px = x + p * i + p * .25, py = ehPorta ? base - h : y + alt * k + alt * .28;
      s += `<path d="M${px - 3} ${py + h + (ehPorta ? 0 : 3)}V${py + 4}Q${px + w / 2} ${py - 10} ${px + w + 3} ${py + 4}V${py + h + (ehPorta ? 0 : 3)}Z" fill="#fff"/><path d="M${px} ${py + h}V${py + 6}Q${px + w / 2} ${py - 5} ${px + w} ${py + 6}V${py + h}Z" fill="${porta}"/><path d="M${px + w / 2} ${py + 2}V${py + h}" stroke="#000" opacity=".3" stroke-width="1.5"/>`;
    }
    return s;
  }
  const igreja = (x, base, e, cor, det) => `<g transform="translate(${x} ${base}) scale(${e})">
    <rect x="-62" y="-120" width="124" height="120" fill="${cor}"/><path d="M-62-120Q-34-126-24-150Q0-182 24-150Q34-126 62-120Z" fill="${cor}" stroke="${det}" stroke-width="5"/>
    ${[-86, 86].map(t => `<rect x="${t - 24}" y="-164" width="48" height="164" fill="${cor}"/><rect x="${t + 14}" y="-164" width="10" height="164" fill="#000" opacity=".12"/><rect x="${t - 27}" y="-112" width="54" height="7" fill="${det}"/><path d="M${t - 27}-164H${t + 27}Q${t + 22}-192 ${t}-204Q${t - 22}-192 ${t - 27}-164Z" fill="${det}"/><path d="M${t}-204v-20M${t - 6}-217h12" stroke="${det}" stroke-width="4"/><path d="M${t - 9}-122v-20q9-14 18 0v20Z" fill="#3a2a2a"/>`).join('')}
    <path d="M0-176v-22M-7-190h14" stroke="${det}" stroke-width="4"/><circle cy="-128" r="13" fill="#3a2a2a" stroke="${det}" stroke-width="5"/>
    <path d="M-19 0v-58q19-26 38 0V0Z" fill="${det}"/><path d="M-12 0v-52q12-18 24 0V0Z" fill="#3a2a2a"/>${[-42, 42].map(t => `<rect x="${t - 9}" y="-86" width="18" height="32" fill="#3a2a2a" stroke="${det}" stroke-width="4"/>`).join('')}</g>`;
  const barco = (x, y, e, cor) => `<g transform="translate(${x} ${y}) scale(${e})"><path d="M-70 0H76Q66 26 44 28H-46Q-64 22-70 0Z" fill="${cor}"/><path d="M-70 0H76l-3 8H-68Z" fill="#fff"/><path d="M-8 0v-86" stroke="#6b3d22" stroke-width="5"/><path d="M-3-84Q44-46 50-8H-3Z" fill="#fff"/><path d="M-13-76Q-44-40-48-8h35Z" fill="#ffd23f"/><path d="M-60 34H66" stroke="#fff" opacity=".5" stroke-width="4" stroke-linecap="round"/></g>`;
  const palmeira = (x, y, e, cor) => `<g transform="translate(${x} ${y}) scale(${e})" fill="none" stroke="${cor}" stroke-linecap="round"><path d="M0 0Q10-60 2-130" stroke-width="9" stroke="#7a4a2a"/>${[[-62, -118], [-52, -160], [-10, -182], [42, -168], [66, -122]].map(([a, b]) => `<path d="M2-130Q${a / 2} ${b - 22} ${a} ${b + 26}" stroke-width="12"/>`).join('')}</g>`;
  const nuvem = (x, y, e, o = .9) => `<path transform="translate(${x} ${y}) scale(${e})" d="M-60 14Q-64-8-38-8Q-30-34-2-28Q20-44 36-18Q66-20 62 14Z" fill="#fff" opacity="${o}"/>`;
  const bandeirinhas = (y, q, cores) => { let s = `<path d="M0 ${y}Q400 ${y + q * 2} 800 ${y}" fill="none" stroke="#fff" stroke-width="2.5" opacity=".7"/>`; for (let i = 0; i < 17; i++) { const t = (i + .5) / 17, x = 800 * t, yy = y + 4 * q * t * (1 - t); s += `<path d="M${x - 17} ${yy}h34v40l-17-13l-17 13Z" fill="${cores[i % cores.length]}"/>`; } return s; };

  const lista = [
    { id: 'paraty', nome: 'Paraty', mesa: '#1b5a9e', fundo: '#123f73', versoL: .45,
      verso: ladrilho(40, 40, `<rect width='40' height='40' fill='#fff'/><g fill='#1b5a9e'><path d='M20 2Q26 12 20 20Q14 12 20 2ZM20 38Q26 28 20 20Q14 28 20 38ZM2 20Q12 14 20 20Q12 26 2 20ZM38 20Q28 14 20 20Q28 26 38 20Z'/><path d='M0 0h9Q9 9 0 9ZM40 0v9Q31 9 31 0ZM0 40v-9Q9 31 9 40ZM40 40h-9Q31 31 40 31Z'/></g><circle cx='20' cy='20' r='4' fill='#ffd23f'/>`),
      cena: () => cena('#4fb0e8', '#d9f1fb', `${nuvem(150, 90, 1.1)}${nuvem(650, 70, .9)}<path d="M0 290Q90 150 210 230Q320 110 440 220Q580 130 690 220Q760 190 800 230V420H0Z" fill="#5fa37e"/><path d="M0 310Q160 210 300 280Q470 200 620 280Q720 240 800 280V420H0Z" fill="#3b8160"/>
        ${igreja(405, 330, .82, '#fff', '#e0a92e')}${casa(30, 330, 118, 78, '#fff', '#1b5a9e')}${casa(160, 330, 128, 104, '#fdf3d8', '#c43d2b', 2)}${casa(522, 330, 124, 104, '#fff', '#e0a92e', 2)}${casa(658, 330, 128, 78, '#fdf3d8', '#2f7f5b')}
        <path d="M0 330H800V346H0Z" fill="#cdbb9a"/><path d="M0 344H800V420H0Z" fill="#1f78b8"/><path d="M40 366h90M210 390h120M560 398h110M690 362h80M330 362h60" stroke="#8fd0f0" stroke-width="5" stroke-linecap="round"/>${barco(205, 368, .8, '#c43d2b')}${barco(610, 374, .95, '#2f7f5b')}`) },
    { id: 'ouropreto', nome: 'Ouro Preto', mesa: '#963c22', fundo: '#6b2815', versoL: .445,
      verso: ladrilho(40, 40, `<rect width='40' height='40' fill='#963c22'/><path d='M20 0L40 20L20 40L0 20Z' fill='none' stroke='#f2c14e' stroke-width='3'/><path d='M20 11Q29 11 29 20Q29 29 20 29Q11 29 11 20Q11 11 20 11Z' fill='#f2c14e'/><circle cx='20' cy='20' r='4' fill='#963c22'/>`),
      cena: () => cena('#f7b267', '#fdeccb', `<circle cx="640" cy="110" r="44" fill="#fff4d6"/><path d="M0 270L130 170L210 215L300 130L330 118L352 150L480 230L620 160L800 250V420H0Z" fill="#c98a63"/><path d="M0 300Q200 210 400 290Q600 220 800 300V420H0Z" fill="#8a9a56"/>
        ${igreja(585, 300, .72, '#fff7e6', '#b5522f')}${casa(70, 318, 120, 70, '#fff7e6', '#2c6e8f')}${casa(215, 306, 130, 92, '#f3d08a', '#7a2f1c', 2)}<path d="M0 420V330Q200 290 400 330Q600 370 800 312V420Z" fill="#a9784d"/>${casa(-20, 408, 140, 84, '#f3d08a', '#7a2f1c')}${casa(140, 412, 134, 96, '#fff7e6', '#3c7a50', 2)}${casa(300, 420, 128, 80, '#fff', '#c2552f')}${casa(560, 420, 136, 88, '#fff7e6', '#2c6e8f', 2)}${casa(712, 412, 130, 80, '#f3d08a', '#7a2f1c')}`) },
    { id: 'salvador', nome: 'Salvador', mesa: '#a8265a', fundo: '#7a173e', versoL: 1,
      verso: ladrilho(60, 84, ['#e23b2e', '#ffd23f', '#1fa07a', '#fff', '#2a6fc9', '#ff8a2b', '#a8265a', '#7fd0ee'].map((c, i) => `<rect x='${i * 7.5}' width='7.5' height='84' fill='${c}'/><path d='M${i * 7.5 + 3.75} ${6 + i % 2 * 6}V84' stroke='#000' stroke-opacity='.25' stroke-dasharray='3 5' stroke-width='1.6'/>`).join('')),
      cena: () => cena('#35a7e0', '#ffe9b8', `${nuvem(120, 80, 1)}${nuvem(560, 60, 1.2)}<path d="M0 260H800V420H0Z" fill="#1c86b8"/>${igreja(410, 300, .86, '#ffe08a', '#fff')}
        ${casa(-14, 350, 104, 170, '#ff8a5c', '#fff', 3)}${casa(98, 350, 96, 140, '#5cc0c7', '#a8265a', 2)}${casa(204, 350, 100, 182, '#ffd23f', '#1f5fa8', 3)}${casa(512, 350, 98, 178, '#f06f9b', '#fff', 3)}${casa(620, 350, 92, 138, '#8ccf7e', '#7a173e', 2)}${casa(722, 350, 100, 172, '#6aa8ec', '#ffd23f', 3)}
        <path d="M0 350H800V420H0Z" fill="#8c7466"/><path d="M0 368H800M0 390H800M60 350v18M170 350v18M300 350v18M420 350v18M560 350v18M700 350v18M110 368v22M240 368v22M360 368v22M500 368v22M640 368v22M760 368v22M50 390v30M180 390v30M310 390v30M440 390v30M590 390v30M720 390v30" stroke="#6d574b" stroke-width="4"/>`) },
    { id: 'lencois', nome: 'Lençóis Maranhenses', mesa: '#0d6d75', fundo: '#084d53', versoL: .5,
      verso: ladrilho(60, 30, `<rect width='60' height='30' fill='#fbeccb'/><path d='M0 8Q15-4 30 8T60 8V18Q45 6 30 18T0 18Z' fill='#17a3a8'/><path d='M0 24Q15 12 30 24T60 24' fill='none' stroke='#0d6d75' stroke-width='2.5'/>`),
      cena: () => cena('#3aa9e6', '#e8f8fb', `<circle cx="150" cy="86" r="36" fill="#fff3b0"/>${nuvem(520, 80, 1.2)}${nuvem(700, 130, .7)}<path d="M0 250Q130 190 260 240Q420 170 560 232Q690 190 800 236V420H0Z" fill="#f4dfb4"/><path d="M260 240Q420 170 560 232Q470 224 410 268Q330 240 260 240Z" fill="#e2c48c"/>
        <path d="M80 290Q240 250 420 284Q540 262 720 290Q600 330 400 318Q200 334 80 290Z" fill="#19a7b5"/><path d="M130 290Q250 268 410 296Q560 278 660 292" fill="none" stroke="#9be7e6" stroke-width="5" stroke-linecap="round"/>
        <path d="M0 330Q120 270 270 330Q400 380 520 326Q660 270 800 336V420H0Z" fill="#fff1d0"/><path d="M270 330Q400 380 520 326Q470 398 330 420H200Q300 380 270 330Z" fill="#e8cd98"/><path d="M430 420Q520 368 660 384Q760 392 800 420Z" fill="#19a7b5"/>${palmeira(120, 318, .9, '#2f8a55')}${palmeira(690, 312, 1.05, '#24784a')}`) },
    { id: 'rio', nome: 'Rio de Janeiro', mesa: '#553079', fundo: '#3a1d57', versoL: .5,
      verso: ladrilho(48, 48, `<rect width='48' height='48' fill='#f7f5f0'/><path d='M0 0Q18 12 12 24T24 48H0ZM24 0Q42 12 36 24T48 48H24Q30 36 24 24T24 0Z' fill='#1d1b22' fill-rule='evenodd'/>`),
      cena: () => cena('#e0567a', '#ffc36b', `<circle cx="330" cy="236" r="52" fill="#fff0b8"/><path d="M0 268L60 210L130 236L200 150L214 148L236 196L320 262H800V420H0Z" fill="#8d4a86"/><path d="M200 150l3-24M192 134h22" stroke="#fff" stroke-width="4"/>
        <path d="M420 300Q440 246 500 250Q540 236 560 262Q566 130 620 112Q684 116 700 300Z" fill="#553079"/><path d="M620 112Q684 116 700 300H650Q668 170 620 112Z" fill="#3a1d57"/><path d="M500 250L620 112" stroke="#2a1440" stroke-width="2"/><rect x="548" y="180" width="20" height="13" rx="4" fill="#ffd23f"/>
        <path d="M0 292H800V356H0Z" fill="#c65b8b"/><path d="M286 304h90M300 318h64M312 332h40M80 316h70M560 320h110M700 306h60" stroke="#ffe3a0" stroke-width="5" stroke-linecap="round"/>${barco(130, 306, .5, '#3a1d57')}<path d="M0 352Q400 328 800 352V382H0Z" fill="#f6d79c"/><path d="M0 376H800V420H0Z" fill="#f7f5f0"/>
        ${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 100 - 40} 420Q${i * 100 - 20} 400 ${i * 100 + 5} 398T${i * 100 + 50} 376H${i * 100 + 92}Q${i * 100 + 70} 398 ${i * 100 + 46} 400T${i * 100} 420Z" fill="#1d1b22"/>`).join('')}${palmeira(60, 380, 1.1, '#2c5b46')}${palmeira(745, 380, 1.25, '#2c5b46')}`) },
    { id: 'junina', nome: 'Festa Junina', mesa: '#28306b', fundo: '#1a2050', versoL: .33,
      verso: ladrilho(48, 60, `<rect width='48' height='60' fill='#28306b'/><path d='M3 4h18v20l-9-7l-9 7Z' fill='#ffd23f'/><path d='M27 4h18v20l-9-7l-9 7Z' fill='#e8483a'/><path d='M3 34h18v20l-9-7l-9 7Z' fill='#4cc3a5'/><path d='M27 34h18v20l-9-7l-9 7Z' fill='#fff'/>`),
      cena: () => cena('#1a2050', '#5b4a9c', `${[[90, 150], [210, 190], [330, 150], [470, 200], [600, 160], [720, 190], [400, 230], [150, 240]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join('')}${bandeirinhas(14, 46, ['#ffd23f', '#e8483a', '#4cc3a5', '#fff', '#ff8a2b'])}${bandeirinhas(92, 34, ['#4cc3a5', '#fff', '#ff8a2b', '#e8483a', '#ffd23f'])}
        <path d="M0 330Q200 290 400 320T800 310V420H0Z" fill="#2f6b4f"/>${igreja(610, 350, .7, '#fff7e6', '#4cc3a5')}${casa(50, 356, 130, 80, '#ffd98a', '#e8483a')}${casa(200, 360, 110, 72, '#fff', '#28306b')}<path d="M0 352Q400 340 800 352V420H0Z" fill="#b98352"/>
        <circle cx="430" cy="352" r="84" fill="#ffb03a" opacity=".25"/><path d="M394 392Q376 340 412 312Q412 338 426 340Q418 296 444 272Q446 316 470 336Q484 366 462 392Z" fill="#ff7a2b"/><path d="M412 392Q402 360 426 346Q434 330 440 318Q444 346 452 358Q460 380 448 392Z" fill="#ffd23f"/><path d="M380 398L484 380M380 380L484 398" stroke="#6b3d22" stroke-width="13" stroke-linecap="round"/>`) },
    { id: 'classica', nome: 'Clássica', mesa: '#146144', fundo: '#0d4530', versoL: .2,
      verso: ladrilho(24, 24, `<rect width='24' height='24' fill='#b3202c'/><path d='M12 1L23 12L12 23L1 12Z' fill='none' stroke='#fff' stroke-width='1.6'/><path d='M12 8L16 12L12 16L8 12Z' fill='#fff'/>`),
      cena: null }
  ];
  lista[6].cena = lista[0].cena;
  return lista;
})();
