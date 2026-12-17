// Programma 'rem-5ww-logaritmen' — automatisch samengevoegd uit bron/rem-5ww-logaritmen/ (niet rechtstreeks bewerken)
(() => {
// ===== Remediëring Logaritmen · Wiskunde 5WW — hoofdstuk 1 Reële getallen =====
// Volgens de cursus (Hoofdstuk1_Reele_getallen_cursus), PWP_Logaritmen, werkblad_logaritmen,
// werkblad grondtalwissel en de toets n-de machtswortels en logaritmen (deel B).
// Opbouw in kleine stapjes, van heel eenvoudig naar het niveau van de toets.
const { rnd, kies } = W;
const ggd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const red = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = ggd(p, q) || 1; return [p / g, q / g]; };
const brT = (p, q) => { [p, q] = red(p, q); return q === 1 ? `${p}` : p < 0 ? `-\\frac{${-p}}{${q}}` : `\\frac{${p}}{${q}}`; };
const brE = (p, q) => { [p, q] = red(p, q); return q === 1 ? `${p}` : `${p}/${q}`; };
const wT = (n, x) => n === 2 ? `\\sqrt{${x}}` : `\\sqrt[${n}]{${x}}`;
const logT = (g, x) => g === 10 ? `\\log ${x}` : `\\log_{${g}} ${x}`;
const A = (expr, vormen, tex, extra = {}) => ({ soort: 'expr', expr, vormen, tex, ...extra });
const VAK = (sjabloon, velden, tex) => ({ soort: 'vakjes', sjabloon, velden, tex });
const tg = (x) => W.texGetal(x);
const isMachtVan = (x, g) => { while (x > 1 && x % g === 0) x /= g; return x === 1; };
const delers = (x) => { const d = []; for (let i = 2; i < x; i++) if (x % i === 0) d.push(i); return d; };

// g^k als getal: TeX en invoertaal (k geheel, mag negatief)
function machtGetal(g, k) {
  if (k >= 0) return { T: `${g ** k}`, E: `${g ** k}` };
  if (g === 10) { const s = (10 ** k).toFixed(-k); return { T: s.replace('.', '{,}'), E: s.replace('.', ',') }; }
  return { T: `\\frac{1}{${g ** -k}}`, E: `1/${g ** -k}` };
}

const HULP = `
  <div class="kader"><div class="kader-titel">Zo typ je je antwoord</div>
    <p>Een breuk typ je met een schuine streep: <code>3/2</code>, <code>-1/9</code>. Een kommagetal mag ook: <code>0,5</code>.</p>
    <p>Bij sommige oefeningen vul je meerdere vakjes in, bijvoorbeeld het grondtal van een logaritme.</p>
  </div>`;
const DEF = `
  <div class="kader def"><div class="kader-titel">Definitie</div>
    <p class="midden">$\\log_a x = y \\;\\Leftrightarrow\\; a^y = x \\qquad (a > 0,\\; a \\neq 1,\\; x > 0)$</p>
    <p>$\\log_a x$ is het antwoord op de vraag: <b>tot welke macht moet ik $a$ verheffen om $x$ te bekomen?</b></p>
    <p class="midden">$\\log_2 8 = 3 \\quad\\text{want}\\quad 2^3 = 8$</p>
  </div>`;
const REGELS = `
  <div class="kader def"><div class="kader-titel">Rekenregels</div>
    <p class="midden">$\\log_a(x \\cdot y) = \\log_a x + \\log_a y \\qquad\\qquad \\log_a \\dfrac{x}{y} = \\log_a x - \\log_a y$</p>
    <p class="midden">$\\log_a x^r = r \\cdot \\log_a x \\qquad\\qquad \\log_a a = 1 \\qquad \\log_a 1 = 0$</p>
  </div>`;
const WISSEL = `
  <div class="kader def"><div class="kader-titel">Formule voor grondtalwissel</div>
    <p class="midden">$\\log_b x = \\dfrac{\\log_a x}{\\log_a b}$</p>
    <p>Je kiest zelf een nieuw grondtal $a$.</p>
  </div>`;

// ======================= opwarmer: een getal als macht van het grondtal =======================
function alsMacht() {
  const vorm = kies(['pos', 'pos', 'neg', 'kom', 'wortel']);
  if (vorm === 'wortel') {
    const g = kies([2, 3, 5, 7]), n = kies([2, 2, 3]);
    const x = wT(n, g);
    return { soort: 'alsmacht', opdracht: 'Schrijf als macht van het gegeven grondtal: vul de exponent in.', sleutel: `${x}=${g}^?${n}`,
      antw: VAK([{ tex: `${x} = ${g}` }, { veld: 0, sup: true }], [{ expr: `1/${n}`, vormen: [] }], `${x} = ${g}^{\\frac{1}{${n}}}`),
      uitleg: [`\\text{een ${n === 2 ? 'vierkantswortel' : 'derdemachtswortel'} is de macht } \\tfrac{1}{${n}}`, `${x} = ${g}^{\\frac{1}{${n}}}`] };
  }
  for (;;) {
    const g = vorm === 'kom' ? 10 : kies([2, 3, 4, 5, 6, 7, 10]);
    let k = vorm === 'pos' ? rnd(2, 6) : -rnd(1, 4);
    if (g ** Math.abs(k) > 1000) continue;
    const x = machtGetal(g, k);
    return { soort: 'alsmacht', opdracht: 'Schrijf als macht van het gegeven grondtal: vul de exponent in.', sleutel: `${x.T}=${g}^?`,
      antw: VAK([{ tex: `${x.T} = ${g}` }, { veld: 0, sup: true }], [{ expr: `${k}`, vormen: [] }], `${x.T} = ${g}^{${k}}`),
      uitleg: k > 0 ? [`${x.T} = ${Array(k).fill(g).join(' \\cdot ')} = ${g}^{${k}}`]
        : g === 10 ? [`${x.T} = \\frac{1}{${10 ** -k}} = \\frac{1}{10^{${-k}}} = 10^{${k}}`]
        : [`${x.T} = \\frac{1}{${g}^{${-k}}} = ${g}^{${k}}`] };
  }
}
const D1 = {
  nr: 1, titel: 'Opwarmer: een getal als macht schrijven', kort: 'Eerst goed kunnen schrijven: 32 = 2⁵, 1/9 = 3⁻², √5 = 5^(1/2).', rekenmachine: false,
  theorie: `
    <div class="kader werk"><div class="kader-titel">Waarom eerst dit?</div>
      <p>Een logaritme berekenen komt neer op één vraag: <b>tot welke macht moet ik het grondtal verheffen?</b>
      Daarvoor moet je een getal vlot als macht van het grondtal kunnen schrijven. Dat oefen je eerst.</p></div>
    <div class="twee">
      <div class="kader eig"><div class="kader-titel">Positieve exponent</div>
        <p>$32 = 2 \\cdot 2 \\cdot 2 \\cdot 2 \\cdot 2 = 2^5$</p>
        <p>$1000 = 10^3$</p></div>
      <div class="kader eig"><div class="kader-titel">Negatieve exponent</div>
        <p>$a^{-n} = \\dfrac{1}{a^n}$</p>
        <p>$\\dfrac{1}{9} = \\dfrac{1}{3^2} = 3^{-2} \\qquad 0{,}001 = \\dfrac{1}{1000} = 10^{-3}$</p></div>
    </div>
    <div class="kader eig"><div class="kader-titel">Wortels als macht</div>
      <p>$a^{\\frac{1}{n}} = \\sqrt[n]{a}$, dus $\\sqrt{5} = 5^{\\frac{1}{2}}$ en $\\sqrt[3]{2} = 2^{\\frac{1}{3}}$.</p></div>
    ${HULP}`,
  voorbeelden: [
    { tex: '32 = 2^{\\,?}', stappen: ['32 = 2 \\cdot 2 \\cdot 2 \\cdot 2 \\cdot 2', '32 = 2^5'] },
    { tex: '\\frac{1}{9} = 3^{\\,?}', stappen: ['\\frac{1}{9} = \\frac{1}{3^2}', '\\frac{1}{9} = 3^{-2}'] },
    { tex: '0{,}001 = 10^{\\,?}', stappen: ['0{,}001 = \\frac{1}{1000} = \\frac{1}{10^3}', '0{,}001 = 10^{-3}'] },
    { tex: '\\sqrt{5} = 5^{\\,?}', stappen: ['\\sqrt{5} = 5^{\\frac{1}{2}}'] },
  ],
  soorten: { alsmacht: { naam: 'Als macht schrijven', gen: alsMacht } },
  oefenMix: [['alsmacht', 1]],
  test: [['alsmacht', 10]],
  testSchudden: false,
};

// ======================= logaritmen berekenen =======================
function berekenEenvoudig() {
  const vorm = kies(['macht', 'macht', 'macht', 'macht', 'een', 'nul']);
  const g = kies([2, 3, 4, 5, 6, 7, 10]);
  if (vorm === 'een') return { soort: 'eenvoudig', opdracht: 'Bereken zonder rekentoestel.', tex: logT(g, g), antw: A('1', ['getal'], '1'),
    uitleg: [`${logT(g, g)} = 1 \\quad\\text{want}\\quad ${g}^1 = ${g}`] };
  if (vorm === 'nul') return { soort: 'eenvoudig', opdracht: 'Bereken zonder rekentoestel.', tex: logT(g, 1), antw: A('0', ['getal'], '0'),
    uitleg: [`${logT(g, 1)} = 0 \\quad\\text{want}\\quad ${g}^0 = 1`] };
  let k; do { k = rnd(2, 6); } while (g ** k > 1000);
  return { soort: 'eenvoudig', opdracht: 'Bereken zonder rekentoestel.', tex: logT(g, g ** k), antw: A(`${k}`, ['getal'], `${k}`),
    uitleg: [`${g ** k} = ${g}^{${k}}`, `${logT(g, g ** k)} = ${k} \\quad\\text{want}\\quad ${g}^{${k}} = ${g ** k}`] };
}
function berekenMoeilijker() {
  const vorm = kies(['neg', 'neg', 'kom', 'wortel', 'grondtalmacht']);
  let g, argT, p, q, eerst;
  if (vorm === 'neg' || vorm === 'kom') {
    for (;;) { g = vorm === 'kom' ? 10 : kies([2, 3, 4, 5, 6, 7]); p = -rnd(1, 4); if (g ** -p <= 1000) break; }
    q = 1; argT = machtGetal(g, p).T; eerst = `${argT} = ${g}^{${p}}`;
  } else if (vorm === 'wortel') {
    g = kies([2, 3, 5, 7]); const n = kies([2, 3]); argT = wT(n, g); p = 1; q = n; eerst = `${argT} = ${g}^{\\frac{1}{${n}}}`;
  } else {
    const b = kies([2, 3]); const i = b === 2 ? kies([2, 3, 4]) : kies([2, 3]);
    g = b ** i; argT = `${b}`; p = 1; q = i; eerst = `${b} = ${wT(i, g)} = ${g}^{\\frac{1}{${i}}}`;
  }
  const ant = brT(p, q);
  return { soort: 'moeilijker', opdracht: 'Bereken zonder rekentoestel.', tex: logT(g, argT), antw: A(brE(p, q), ['getal'], ant),
    uitleg: [eerst, `${logT(g, argT)} = ${ant} \\quad\\text{want}\\quad ${g}^{${ant}} = ${argT}`] };
}
const D2 = {
  nr: 2, titel: 'Logaritmen berekenen (1)', kort: 'Gewone machten, log 1000, logₐ a en logₐ 1.', rekenmachine: false,
  theorie: `${DEF}
    <div class="twee">
      <div class="kader eig"><div class="kader-titel">Afspraken</div>
        <p>Staat er geen grondtal, dan is het grondtal 10: $\\log x = \\log_{10} x$.</p>
        <p>$\\log_a a = 1 \\quad (a^1 = a)$</p>
        <p>$\\log_a 1 = 0 \\quad (a^0 = 1)$</p></div>
      <div class="kader werk"><div class="kader-titel">Werkwijze</div>
        <ol><li>Schrijf het getal als macht van het grondtal.</li><li>De exponent is je antwoord.</li></ol>
        <p>$\\log_3 81$: $81 = 3^4$, dus $\\log_3 81 = 4$.</p></div>
    </div>
    ${HULP}`,
  voorbeelden: [
    { tex: '\\log_2 8', stappen: ['8 = 2^3', '\\log_2 8 = 3'] },
    { tex: '\\log_3 81', stappen: ['81 = 3^4', '\\log_3 81 = 4'] },
    { tex: '\\log 1000', stappen: ['\\text{grondtal 10: } 1000 = 10^3', '\\log 1000 = 3'] },
    { tex: '\\log_5 1', stappen: ['5^0 = 1', '\\log_5 1 = 0'] },
    { tex: '\\log_7 7', stappen: ['7^1 = 7', '\\log_7 7 = 1'] },
  ],
  soorten: { eenvoudig: { naam: 'Logaritme berekenen', gen: berekenEenvoudig } },
  oefenMix: [['eenvoudig', 1]],
  test: [['eenvoudig', 10]],
  testSchudden: false,
};
const D3 = {
  nr: 3, titel: 'Logaritmen berekenen (2)', kort: 'Breuken, kommagetallen en wortels: log₃ 1/9, log 0,001, log₅ √5, log₄ 2.', rekenmachine: false,
  theorie: `${DEF}
    <div class="kader werk"><div class="kader-titel">Hetzelfde idee, andere getallen</div>
      <p>Schrijf het getal als macht van het grondtal. De exponent kan nu negatief of een breuk zijn.</p>
      <p>$\\dfrac{1}{9} = 3^{-2} \\;\\Rightarrow\\; \\log_3 \\dfrac{1}{9} = -2$</p>
      <p>$0{,}001 = 10^{-3} \\;\\Rightarrow\\; \\log 0{,}001 = -3$</p>
      <p>$\\sqrt{5} = 5^{\\frac{1}{2}} \\;\\Rightarrow\\; \\log_5 \\sqrt{5} = \\dfrac{1}{2}$</p>
      <p>$2 = \\sqrt{4} = 4^{\\frac{1}{2}} \\;\\Rightarrow\\; \\log_4 2 = \\dfrac{1}{2}$</p></div>
    ${HULP}`,
  voorbeelden: [
    { tex: '\\log_3 \\frac{1}{9}', stappen: ['\\frac{1}{9} = 3^{-2}', '\\log_3 \\frac{1}{9} = -2'] },
    { tex: '\\log_2 0{,}25', stappen: ['0{,}25 = \\frac{1}{4} = 2^{-2}', '\\log_2 0{,}25 = -2'] },
    { tex: '\\log 0{,}001', stappen: ['0{,}001 = 10^{-3}', '\\log 0{,}001 = -3'] },
    { tex: '\\log_5 \\sqrt{5}', stappen: ['\\sqrt{5} = 5^{\\frac{1}{2}}', '\\log_5 \\sqrt{5} = \\frac{1}{2}'] },
    { tex: '\\log_4 2', stappen: ['2 = \\sqrt{4} = 4^{\\frac{1}{2}}', '\\log_4 2 = \\frac{1}{2}'] },
    { tex: '\\log_3 \\sqrt{27}', stappen: ['\\sqrt{27} = 27^{\\frac{1}{2}} = (3^3)^{\\frac{1}{2}} = 3^{\\frac{3}{2}}', '\\log_3 \\sqrt{27} = \\frac{3}{2}'] },
  ],
  soorten: { moeilijker: { naam: 'Logaritme berekenen', gen: berekenMoeilijker }, eenvoudig: { naam: 'Herhaling: gewone machten', gen: berekenEenvoudig } },
  oefenMix: [['moeilijker', 4], ['eenvoudig', 1]],
  test: [['eenvoudig', 2], ['moeilijker', 8]],
  testSchudden: true,
};

// ======================= macht ↔ logaritme =======================
function naarLog() {
  for (;;) {
    const g = kies([2, 3, 4, 5, 10]); const k = rnd(-3, 5); if (k === 0 || k === 1 || g ** Math.abs(k) > 1000) continue;
    const x = machtGetal(g, k);
    return { soort: 'naarlog', opdracht: 'Schrijf als logaritme. Vul ook het grondtal in (bij log x is dat 10).', tex: `${g}^{${k}} = ${x.T}`,
      antw: VAK([{ tex: '\\log' }, { veld: 0, sub: true }, { veld: 1 }, { tex: '=' }, { veld: 2 }],
        [{ expr: `${g}`, vormen: [] }, { expr: x.E, vormen: [] }, { expr: `${k}`, vormen: [] }], `${logT(g, x.T)} = ${k}`),
      uitleg: [`a^y = x \\;\\Leftrightarrow\\; \\log_a x = y`, `${g}^{${k}} = ${x.T} \\;\\Leftrightarrow\\; ${logT(g, x.T)} = ${k}`] };
  }
}
function naarMacht() {
  for (;;) {
    const g = kies([2, 3, 4, 5, 10]); const k = rnd(-3, 5); if (k === 0 || k === 1 || g ** Math.abs(k) > 1000) continue;
    const x = machtGetal(g, k);
    return { soort: 'naarmacht', opdracht: 'Schrijf als macht.', tex: `${logT(g, x.T)} = ${k}`,
      antw: VAK([{ veld: 0 }, { veld: 1, sup: true }, { tex: '=' }, { veld: 2 }],
        [{ expr: `${g}`, vormen: [] }, { expr: `${k}`, vormen: [] }, { expr: x.E, vormen: [] }], `${g}^{${k}} = ${x.T}`),
      uitleg: [`\\log_a x = y \\;\\Leftrightarrow\\; a^y = x`, `${logT(g, x.T)} = ${k} \\;\\Leftrightarrow\\; ${g}^{${k}} = ${x.T}`] };
  }
}
const D4 = {
  nr: 4, titel: 'Macht ↔ logaritme', kort: 'Een macht als logaritme schrijven en omgekeerd.', rekenmachine: false,
  theorie: `${DEF}
    <div class="kader werk"><div class="kader-titel">Zo zet je om</div>
      <p>Het <b>grondtal</b> blijft het grondtal. De <b>exponent</b> van de macht is de uitkomst van de logaritme.</p>
      <p class="midden">$2^5 = 32 \\;\\Leftrightarrow\\; \\log_2 32 = 5 \\qquad\\qquad 10^{-3} = 0{,}001 \\;\\Leftrightarrow\\; \\log 0{,}001 = -3$</p></div>
    ${HULP}`,
  voorbeelden: [
    { tex: '2^5 = 32 \\quad\\text{als logaritme}', stappen: ['\\log_2 32 = 5'] },
    { tex: '10^{-3} = 0{,}001 \\quad\\text{als logaritme}', stappen: ['\\log 0{,}001 = -3 \\quad (\\text{grondtal 10 mag je weglaten})'] },
    { tex: '4^3 = 64 \\quad\\text{als logaritme}', stappen: ['\\log_4 64 = 3'] },
    { tex: '\\log_2 \\frac{1}{8} = -3 \\quad\\text{als macht}', stappen: ['2^{-3} = \\frac{1}{8}'] },
  ],
  soorten: { naarlog: { naam: 'Macht → logaritme', gen: naarLog }, naarmacht: { naam: 'Logaritme → macht', gen: naarMacht } },
  oefenMix: [['naarlog', 1], ['naarmacht', 1]],
  test: [['naarlog', 5], ['naarmacht', 5]],
  testSchudden: true,
};

// ======================= x bepalen =======================
function xArg() {
  for (;;) {
    const g = kies([2, 3, 4, 5, 10]); const k = rnd(-3, 4); if (k === 0 || g ** Math.abs(k) > 1000) continue;
    const x = machtGetal(g, k), tex = `${logT(g, 'x')} = ${k}`;
    return { soort: 'xarg', opdracht: 'Bepaal x met de definitie van de logaritme.', tex, antw: A(x.E, ['getal'], x.T, { voor: 'x =' }),
      uitleg: [`${tex} \\;\\Leftrightarrow\\; x = ${g}^{${k}}`, `x = ${x.T}`] };
  }
}
function xGrondtal() {
  for (;;) {
    const g = rnd(2, 10), k = rnd(2, 4); if (g ** k > 1000) continue;
    const tex = `\\log_{x} ${g ** k} = ${k}`;
    return { soort: 'xgrondtal', opdracht: 'Bepaal x met de definitie van de logaritme.', tex, antw: A(`${g}`, ['getal'], `${g}`, { voor: 'x =' }),
      uitleg: [`${tex} \\;\\Leftrightarrow\\; x^{${k}} = ${g ** k}`, `x = ${wT(k, g ** k)} = ${g} \\quad (\\text{grondtal: } x > 0 \\text{ en } x \\neq 1)`] };
  }
}
function xLineair() {
  for (;;) {
    const g = kies([2, 3, 5, 10]), k = rnd(1, g === 2 ? 5 : g === 10 ? 2 : 3), a = kies([1, 1, 2, 3]), b = kies([-3, -2, -1, 1, 2, 3, 4]);
    const P = g ** k, tel = P - b; if (tel % a !== 0 || tel / a <= 0) continue;
    const arg = `${a === 1 ? '' : a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}`, tex = `${logT(g, `(${arg})`)} = ${k}`;
    const L = [`${tex} \\;\\Leftrightarrow\\; ${arg} = ${g}^{${k}}`, `${arg} = ${P}`];
    L.push(`${a === 1 ? '' : a}x = ${P} ${b < 0 ? '+' : '-'} ${Math.abs(b)} = ${tel}`);
    if (a !== 1) L.push(`x = \\frac{${tel}}{${a}} = ${tel / a}`);
    return { soort: 'xlineair', opdracht: 'Los op met de definitie van de logaritme.', tex, antw: A(`${tel / a}`, ['getal'], `${tel / a}`, { voor: 'x =' }), uitleg: L };
  }
}
const D5 = {
  nr: 5, titel: 'x bepalen', kort: 'log₂ x = −3, logₓ 49 = 2 en log₃(x + 1) = 2.', rekenmachine: false,
  theorie: `${DEF}
    <div class="kader werk"><div class="kader-titel">Werkwijze</div>
      <p>Schrijf de logaritme om naar een <b>macht</b>. Dan kan je x vinden.</p>
      <p>$\\log_2 x = -3 \\;\\Leftrightarrow\\; x = 2^{-3} = \\dfrac{1}{8}$</p>
      <p>$\\log_x 49 = 2 \\;\\Leftrightarrow\\; x^2 = 49 \\;\\Rightarrow\\; x = 7$ <span class="klein">(een grondtal is altijd positief en $\\neq 1$, dus niet $-7$)</span></p>
      <p>$\\log_3 (x + 1) = 2 \\;\\Leftrightarrow\\; x + 1 = 3^2 = 9 \\;\\Rightarrow\\; x = 8$</p></div>
    ${HULP}`,
  voorbeelden: [
    { tex: '\\log_2 x = -3', stappen: ['x = 2^{-3}', 'x = \\frac{1}{8}'] },
    { tex: '\\log_x 49 = 2', stappen: ['x^2 = 49', 'x = 7 \\quad (x > 0)'] },
    { tex: '\\log_3 (x + 1) = 2', stappen: ['x + 1 = 3^2 = 9', 'x = 9 - 1 = 8'] },
    { tex: '\\log_2 (3x - 1) = 3', stappen: ['3x - 1 = 2^3 = 8', '3x = 9', 'x = 3'] },
  ],
  soorten: { xarg: { naam: 'logₐ x = getal', gen: xArg }, xgrondtal: { naam: 'Grondtal x', gen: xGrondtal }, xlineair: { naam: 'log(… x …) = getal', gen: xLineair } },
  oefenMix: [['xarg', 2], ['xgrondtal', 1], ['xlineair', 1]],
  test: [['xarg', 4], ['xgrondtal', 3], ['xlineair', 3]],
  testSchudden: 'laatsteVast',
};

// ======================= rekenregels met getallen =======================
const L = logT;
function som() {
  for (;;) {
    const g = kies([2, 3, 6, 10, 10, 12]), k = rnd(1, 3), P = g ** k; if (P > 1000) continue;
    const ds = delers(P).filter(d => !isMachtVan(d, g) || Math.random() < 0.4); if (!ds.length) continue;
    const p = kies(ds), q = P / p;
    return { soort: 'som', opdracht: 'Bereken met de rekenregels, zonder rekentoestel.', tex: `${L(g, p)} + ${L(g, q)}`, antw: A(`${k}`, ['getal'], `${k}`),
      uitleg: [`= ${L(g, `(${p} \\cdot ${q})`)} \\qquad \\text{(productregel)}`, `= ${L(g, P)} = ${k} \\quad\\text{want}\\quad ${g}^{${k}} = ${P}`] };
  }
}
function verschil() {
  for (;;) {
    const g = kies([2, 3, 5, 10]), k = rnd(1, 3), q = kies([2, 3, 4, 5, 6, 7]);
    if (isMachtVan(q, g) || g ** k * q > 1000) continue;
    const p = g ** k * q;
    return { soort: 'verschil', opdracht: 'Bereken met de rekenregels, zonder rekentoestel.', tex: `${L(g, p)} - ${L(g, q)}`, antw: A(`${k}`, ['getal'], `${k}`),
      uitleg: [`= ${L(g, `\\frac{${p}}{${q}}`)} \\qquad \\text{(quotiëntregel)}`, `= ${L(g, g ** k)} = ${k}`] };
  }
}
function macht() {
  const g = kies([2, 3, 5]), m = g === 5 ? 2 : kies([2, 3]), r = rnd(2, 7);
  return { soort: 'macht', opdracht: 'Bereken met de rekenregels, zonder rekentoestel.', tex: L(g, `${g ** m}^{${r}}`), antw: A(`${m * r}`, ['getal'], `${m * r}`),
    uitleg: [`= ${r} \\cdot ${L(g, g ** m)} \\qquad \\text{(machtsregel)}`, `= ${r} \\cdot ${m} = ${m * r}`] };
}
function factor() {
  for (;;) {
    const g = kies([2, 3, 5]), s = kies([2, 3, 5, 6]), r = kies([2, 2, 3]);
    if (s === g || isMachtVan(s, g) || s ** r > 1000) continue;
    const p = g * s, q = s ** r;
    return { soort: 'factor', opdracht: 'Bereken met de rekenregels, zonder rekentoestel.', tex: `${r}${L(g, p)} - ${L(g, q)}`, antw: A(`${r}`, ['getal'], `${r}`),
      uitleg: [`= ${L(g, `${p}^{${r}}`)} - ${L(g, q)} = ${L(g, p ** r)} - ${L(g, q)} \\qquad \\text{(machtsregel)}`, `= ${L(g, `\\frac{${p ** r}}{${q}}`)} = ${L(g, g ** r)} = ${r}`] };
  }
}
function drie() {
  for (;;) {
    const g = kies([10, 10, 2, 6]), k = rnd(2, 3), s = kies([2, 3, 4, 5]); const P = g ** k * s;
    if (P > 5000 || isMachtVan(s, g)) continue;
    const ds = delers(P).filter(d => d >= 4 && P / d >= 4 && !isMachtVan(d, g) && d <= 200 && P / d <= 200 && d !== s && P / d !== s);
    if (!ds.length) continue;
    const p = kies(ds), q = P / p;
    return { soort: 'drie', opdracht: 'Bereken met de rekenregels, zonder rekentoestel.', tex: `${L(g, p)} + ${L(g, q)} - ${L(g, s)}`, antw: A(`${k}`, ['getal'], `${k}`),
      uitleg: [`= ${L(g, `\\frac{${p} \\cdot ${q}}{${s}}`)} = ${L(g, g ** k)} = ${k}`] };
  }
}
const D6 = {
  nr: 6, titel: 'Rekenregels: som en verschil', kort: 'log₆ 4 + log₆ 9 en log₃ 54 − log₃ 2.', rekenmachine: false,
  theorie: `${REGELS}
    <div class="kader werk"><div class="kader-titel">Werkwijze</div>
      <ol><li>Een <b>som</b> van logaritmen (zelfde grondtal) wordt de logaritme van het <b>product</b>.</li>
        <li>Een <b>verschil</b> wordt de logaritme van het <b>quotiënt</b>.</li>
        <li>Bereken die ene logaritme met de definitie.</li></ol>
      <p class="klein">Let op: dit mag enkel als de grondtallen gelijk zijn.</p></div>
    ${HULP}`,
  voorbeelden: [
    { tex: '\\log_2 4 + \\log_2 8', stappen: ['= \\log_2 (4 \\cdot 8) = \\log_2 32', '= 5 \\quad\\text{want}\\quad 2^5 = 32'] },
    { tex: '\\log 20 + \\log 5', stappen: ['= \\log (20 \\cdot 5) = \\log 100', '= 2'] },
    { tex: '\\log_6 4 + \\log_6 9', stappen: ['= \\log_6 36', '= 2'] },
    { tex: '\\log_3 54 - \\log_3 2', stappen: ['= \\log_3 \\frac{54}{2} = \\log_3 27', '= 3'] },
  ],
  soorten: { som: { naam: 'Som', gen: som }, verschil: { naam: 'Verschil', gen: verschil } },
  oefenMix: [['som', 1], ['verschil', 1]],
  test: [['som', 5], ['verschil', 5]],
  testSchudden: true,
};
const D7 = {
  nr: 7, titel: 'Rekenregels: getal vóór de log', kort: 'log₂ 8⁵, 2 log₃ 6 − log₃ 4 en drie termen.', rekenmachine: false,
  theorie: `${REGELS}
    <div class="kader werk"><div class="kader-titel">Werkwijze</div>
      <ol><li>Staat er een getal <b>vóór</b> de logaritme? Zet het eerst als <b>exponent</b>: $2\\log_3 6 = \\log_3 6^2 = \\log_3 36$.</li>
        <li>Neem alles samen tot één logaritme (product en quotiënt).</li>
        <li>Bereken die logaritme met de definitie.</li></ol>
      <p>Omgekeerd mag ook: $\\log_2 8^5 = 5 \\cdot \\log_2 8 = 5 \\cdot 3 = 15$.</p></div>
    ${HULP}`,
  voorbeelden: [
    { tex: '\\log_2 8^5', stappen: ['= 5 \\cdot \\log_2 8', '= 5 \\cdot 3 = 15'] },
    { tex: '2\\log_3 6 - \\log_3 4', stappen: ['= \\log_3 6^2 - \\log_3 4 = \\log_3 36 - \\log_3 4', '= \\log_3 \\frac{36}{4} = \\log_3 9', '= 2'] },
    { tex: '2\\log_5 10 - \\log_5 4', stappen: ['= \\log_5 100 - \\log_5 4', '= \\log_5 25 = 2'] },
    { tex: '\\log 50 + \\log 40 - \\log 2', stappen: ['= \\log \\frac{50 \\cdot 40}{2} = \\log 1000', '= 3'] },
  ],
  soorten: { macht: { naam: 'Logaritme van een macht', gen: macht }, factor: { naam: 'Getal vóór de log', gen: factor }, drie: { naam: 'Drie termen', gen: drie }, som: { naam: 'Herhaling: som', gen: som } },
  oefenMix: [['macht', 1], ['factor', 2], ['drie', 2], ['som', 1]],
  test: [['macht', 2], ['som', 1], ['factor', 4], ['drie', 3]],
  testSchudden: true,
};

// ======================= rekenregels met letters =======================
const COEF = [[1, 1], [2, 1], [3, 1], [1, 2], [-1, 1], [-2, 1], [-1, 2], [-3, 1]];
const coefT = ([p, q]) => (q === 1 ? (Math.abs(p) === 1 ? '' : `${Math.abs(p)}`) : `\\frac{${Math.abs(p)}}{${q}}`);
const factorT = (v, [p, q]) => { p = Math.abs(p); const m = p === 1 ? v : `${v}^{${p}}`; return q === 2 ? `\\sqrt{${m}}` : m; };
const op = (c) => c < 0 ? '-' : '+';
function argT(vs, cs) {
  const t = [], n = [];
  vs.forEach((v, i) => (cs[i][0] > 0 ? t : n).push(factorT(v, cs[i])));
  const T = t.join('') || '1';
  if (n.length) return `\\frac{${T}}{${n.join('')}}`;
  return t.length > 1 ? `\\left(${T}\\right)` : T;
}
function kiesCoefs(k, moeilijk) {
  for (;;) {
    const cs = Array.from({ length: k }, () => kies(moeilijk ? COEF : COEF.filter(c => c[1] === 1)));
    if (cs[0][0] > 0 && cs.some(c => c[0] < 0 || c[1] > 1 || Math.abs(c[0]) > 1)) return cs;
  }
}
function eenLogGen(moeilijk) {
  const vs = moeilijk && Math.random() < 0.6 ? ['x', 'y', 'z'] : ['x', 'y'];
  const cs = kiesCoefs(vs.length, moeilijk);
  const tex = vs.map((v, i) => `${i ? op(cs[i][0]) + ' ' : ''}${coefT(cs[i])}\\log_a ${v}`).join(' ');
  const expr = vs.map((v, i) => `${v}^(${brE(cs[i][0], cs[i][1])})`).join('*');
  const ant = `\\log_a ${argT(vs, cs)}`;
  return { soort: moeilijk ? 'eenlog2' : 'eenlog', opdracht: 'Schrijf als één logaritme (x, y, z > 0).', tex,
    antw: VAK([{ tex: '\\log_a \\Big(' }, { veld: 0, breed: true, vrij: true }, { tex: '\\Big)' }], [{ expr, vormen: [] }], ant),
    uitleg: [`= ${vs.map((v, i) => `${i ? (cs[i][0] < 0 ? '- ' : '+ ') : ''}\\log_a ${factorT(v, [Math.abs(cs[i][0]), cs[i][1]])}`).join(' ')} \\qquad \\text{(machtsregel)}`, `= ${ant} \\qquad \\text{(product- en quotiëntregel)}`] };
}
function uitsplitsen() {
  const vs = ['x', 'y', 'z'];
  const cs = kiesCoefs(3, Math.random() < 0.5);
  const tex = `\\log_a ${argT(vs, cs)}`;
  const sjabloon = [];
  vs.forEach((v, i) => { if (i) sjabloon.push({ tex: '+' }); sjabloon.push({ veld: i }); sjabloon.push({ tex: `\\log_a ${v}` }); });
  const ant = vs.map((v, i) => `${i ? op(cs[i][0]) + ' ' : (cs[i][0] < 0 ? '-' : '')}${coefT(cs[i])}\\log_a ${v}`).join(' ');
  return { soort: 'uitsplitsen', opdracht: 'Schrijf als som en verschil van logaritmen (x, y, z > 0). Typ een min mee als dat nodig is, bv. -1 of -1/2.', tex,
    antw: VAK(sjabloon, cs.map(c => ({ expr: brE(c[0], c[1]), vormen: [] })), ant),
    uitleg: [`${tex} = ${ant}`] };
}
const D8 = {
  nr: 8, titel: 'Rekenregels met letters', kort: 'Schrijf als één logaritme, of als som en verschil.', rekenmachine: false,
  theorie: `${REGELS}
    <div class="twee">
      <div class="kader werk"><div class="kader-titel">Als één logaritme</div>
        <ol><li>Getal vóór de log → exponent.</li><li>Plus → product, min → quotiënt (in de noemer).</li></ol>
        <p>$3\\log_a x - \\frac{1}{2}\\log_a y + \\log_a z$</p>
        <p>$= \\log_a x^3 - \\log_a y^{\\frac{1}{2}} + \\log_a z = \\log_a \\dfrac{x^3 z}{\\sqrt{y}}$</p></div>
      <div class="kader werk"><div class="kader-titel">Als som en verschil</div>
        <ol><li>Teller → plus, noemer → min.</li><li>Exponent → getal vóór de log.</li></ol>
        <p>$\\log_a \\dfrac{x^2 y}{z} = 2\\log_a x + \\log_a y - \\log_a z$</p>
        <p class="klein">$\\sqrt{y} = y^{\\frac{1}{2}}$, dus $\\log_a \\sqrt{y} = \\frac{1}{2}\\log_a y$.</p></div>
    </div>
    <div class="kader"><div class="kader-titel">Zo typ je het antwoord</div>
      <p>Bij "schrijf als één logaritme" typ je enkel wat tussen de haakjes komt, bv. <code>x*y^2</code> of <code>x^3*z/√y</code>.</p></div>
    ${HULP}`,
  voorbeelden: [
    { tex: '\\log_a x + 2\\log_a y', stappen: ['= \\log_a x + \\log_a y^2', '= \\log_a (x y^2)'] },
    { tex: '2\\log_a x - \\log_a y', stappen: ['= \\log_a x^2 - \\log_a y', '= \\log_a \\frac{x^2}{y}'] },
    { tex: '3\\log_a x - \\frac{1}{2}\\log_a y + \\log_a z', stappen: ['= \\log_a x^3 - \\log_a \\sqrt{y} + \\log_a z', '= \\log_a \\frac{x^3 z}{\\sqrt{y}}'] },
    { tex: '\\log_a \\frac{x^2 y}{z}', stappen: ['= \\log_a x^2 + \\log_a y - \\log_a z', '= 2\\log_a x + \\log_a y - \\log_a z'] },
  ],
  soorten: { eenlog: { naam: 'Als één logaritme (gehele getallen)', gen: () => eenLogGen(false) }, eenlog2: { naam: 'Als één logaritme (ook ½)', gen: () => eenLogGen(true) }, uitsplitsen: { naam: 'Als som en verschil', gen: uitsplitsen } },
  oefenMix: [['eenlog', 2], ['eenlog2', 2], ['uitsplitsen', 2]],
  test: [['eenlog', 3], ['uitsplitsen', 4], ['eenlog2', 3]],
  testSchudden: 'laatsteVast',
};

// ======================= grondtalwissel =======================
function deelW(eenvoudig) {
  for (;;) {
    const p = kies([2, 2, 3, 3, 5]);
    const bv = eenvoudig ? 'macht' : kies(['macht', 'macht', 'breuk', 'wortel']);
    let e, bT;
    if (bv === 'macht') { e = rnd(2, p === 2 ? 4 : p === 3 ? 3 : 2); bT = `${p ** e}`; }
    else if (bv === 'breuk') { e = -rnd(1, 2); bT = `\\frac{1}{${p ** -e}}`; }
    else { e = 0.5; bT = `\\sqrt{${p}}`; }
    const j = eenvoudig ? rnd(1, 6) : rnd(-3, 6); if (!j || j === e || Math.abs(p ** j) > 1000 || p ** -j > 1000) continue;
    const aT = j > 0 ? `${p ** j}` : `\\frac{1}{${p ** -j}}`;
    const [s, t] = e === 0.5 ? red(2 * j, 1) : red(j, e);
    if (eenvoudig && j % e === 0 && Math.random() < 0.6) continue;
    return { p, e, j, s, t, tex: `\\log_{${bT}} ${aT}`, bT, aT };
  }
}
const eT = (e) => e === 0.5 ? '\\frac{1}{2}' : `${e}`;
const wisselUitleg = (d) => { const zelfde = d.e !== 0.5 && d.e > 0 && d.j === d.s && d.e === d.t; return `${d.tex} = \\dfrac{\\log_{${d.p}} ${d.aT}}{\\log_{${d.p}} ${d.bT}} = \\dfrac{${d.j}}{${eT(d.e)}}${zelfde ? '' : ` = ${brT(d.s, d.t)}`}`; };
function wisselGen(eenvoudig) {
  const d = deelW(eenvoudig);
  return { soort: eenvoudig ? 'wissel1' : 'wissel2', opdracht: 'Bereken exact met de formule voor grondtalwissel.', tex: d.tex, antw: A(brE(d.s, d.t), ['getal'], brT(d.s, d.t)),
    uitleg: [`${d.bT} = ${d.p}^{${eT(d.e)}} \\text{ en } ${d.aT} = ${d.p}^{${d.j}} \\;\\Rightarrow\\; \\text{grondtal } ${d.p}`, wisselUitleg(d)] };
}
const D9 = {
  nr: 9, titel: 'Grondtalwissel (exact)', kort: 'log₈ 32 = log₂ 32 / log₂ 8 = 5/3.', rekenmachine: false,
  theorie: `${WISSEL}
    <div class="kader werk"><div class="kader-titel">Werkwijze (zonder rekentoestel)</div>
      <ol><li>Kies een handig grondtal: schrijf het grondtal én het getal als macht van <b>hetzelfde getal</b>. Bv. $8 = 2^3$ en $32 = 2^5$.</li>
        <li>Pas de formule toe met dat getal als nieuw grondtal.</li>
        <li>Bereken teller en noemer en vereenvoudig de breuk.</li></ol>
      <p class="midden">$\\log_8 32 = \\dfrac{\\log_2 32}{\\log_2 8} = \\dfrac{5}{3}$</p></div>
    <div class="kader eig"><div class="kader-titel">Ook met een breuk of wortel als grondtal</div>
      <p>$\\log_{\\frac{1}{4}} 32 = \\dfrac{\\log_2 32}{\\log_2 \\frac{1}{4}} = \\dfrac{5}{-2} = -\\dfrac{5}{2} \\qquad \\log_{\\sqrt{2}} 8 = \\dfrac{\\log_2 8}{\\log_2 \\sqrt{2}} = \\dfrac{3}{\\frac{1}{2}} = 6$</p></div>
    ${HULP}`,
  voorbeelden: [
    { tex: '\\log_8 32', stappen: ['8 = 2^3 \\text{ en } 32 = 2^5 \\;\\Rightarrow\\; \\text{grondtal 2}', '= \\dfrac{\\log_2 32}{\\log_2 8} = \\dfrac{5}{3}'] },
    { tex: '\\log_4 8', stappen: ['= \\dfrac{\\log_2 8}{\\log_2 4}', '= \\dfrac{3}{2}'] },
    { tex: '\\log_{27} 9', stappen: ['= \\dfrac{\\log_3 9}{\\log_3 27}', '= \\dfrac{2}{3}'] },
    { tex: '\\log_4 \\frac{1}{8}', stappen: ['= \\dfrac{\\log_2 \\frac{1}{8}}{\\log_2 4}', '= \\dfrac{-3}{2} = -\\dfrac{3}{2}'] },
    { tex: '\\log_{\\sqrt{2}} 8', stappen: ['= \\dfrac{\\log_2 8}{\\log_2 \\sqrt{2}}', '= \\dfrac{3}{\\frac{1}{2}} = 6'] },
  ],
  soorten: { wissel1: { naam: 'Grondtalwissel', gen: () => wisselGen(true) }, wissel2: { naam: 'Ook breuken en wortels', gen: () => wisselGen(false) } },
  oefenMix: [['wissel1', 2], ['wissel2', 2]],
  test: [['wissel1', 5], ['wissel2', 5]],
  testSchudden: 'laatsteVast',
};

function wSom() {
  for (;;) {
    const a = deelW(true), b = deelW(true); if (a.p === b.p || a.t === 1 || b.t === 1) continue;
    const [s, t] = red(a.s * b.t + b.s * a.t, a.t * b.t);
    return { soort: 'wsom', opdracht: 'Bereken met de formule voor grondtalwissel.', tex: `${a.tex} + ${b.tex}`, antw: A(brE(s, t), ['getal'], brT(s, t)),
      uitleg: [wisselUitleg(a), wisselUitleg(b), `${brT(a.s, a.t)} + ${brT(b.s, b.t)} = ${brT(s, t)}`] };
  }
}
function wProduct() {
  for (;;) {
    const [p, q] = kies([[2, 3], [3, 2], [2, 5], [5, 2], [3, 5]]);
    const i = rnd(1, 3), k = rnd(1, 2), j = rnd(1, 5), l = rnd(1, 5);
    if (p ** i > 125 || q ** k > 125 || q ** j > 250 || p ** l > 250 || (i === 1 && k === 1 && Math.random() < 0.5)) continue;
    const [s, t] = red(j * l, i * k);
    const c = (n, x) => n === 1 ? `\\log ${x}` : `${n}\\log ${x}`;
    return { soort: 'wproduct', opdracht: 'Bereken exact met de formule voor grondtalwissel.', tex: `\\log_{${p ** i}} ${q ** j} \\cdot \\log_{${q ** k}} ${p ** l}`, antw: A(brE(s, t), ['getal'], brT(s, t)),
      uitleg: [`= \\dfrac{\\log ${q ** j}}{\\log ${p ** i}} \\cdot \\dfrac{\\log ${p ** l}}{\\log ${q ** k}} \\qquad \\text{(grondtal 10)}`, `= \\dfrac{${c(j, q)}}{${c(i, p)}} \\cdot \\dfrac{${c(l, p)}}{${c(k, q)}} \\qquad \\text{(machtsregel)}`, `= \\dfrac{${j * l}}{${i * k}}${t !== i * k ? ` = ${brT(s, t)}` : ''} \\qquad (\\log ${p} \\text{ en } \\log ${q} \\text{ vallen weg})`] };
  }
}
function wBreuken() {
  const [p, q] = kies([[2, 3], [3, 5], [2, 5], [3, 7], [2, 7]]);
  if (Math.random() < 0.5) {
    const k = rnd(2, 4); const P = p ** k; if (P > 300) return wBreuken();
    return { soort: 'wbreuken', opdracht: 'Bereken exact zonder rekentoestel.', tex: `\\dfrac{\\log ${q}}{\\log ${p}} \\cdot \\dfrac{\\log ${P}}{\\log ${q}}`, antw: A(`${k}`, ['getal'], `${k}`),
      uitleg: [`= \\dfrac{\\log ${P}}{\\log ${p}} = \\log_{${p}} ${P} = ${k}`] };
  }
  const c = [rnd(1, 4), rnd(1, 4), rnd(1, 4), rnd(1, 4)];
  const cT = (n, x) => n === 1 ? `\\log ${x}` : `${n}\\log ${x}`;
  const [s, t] = red(c[0] * c[2], c[1] * c[3]);
  return { soort: 'wbreuken', opdracht: 'Bereken exact zonder rekentoestel.', tex: `\\dfrac{${cT(c[0], p)}}{${cT(c[1], q)}} \\cdot \\dfrac{${cT(c[2], q)}}{${cT(c[3], p)}}`, antw: A(brE(s, t), ['getal'], brT(s, t)),
    uitleg: [`\\log ${p} \\text{ en } \\log ${q} \\text{ vallen weg: } \\dfrac{${c[0]} \\cdot ${c[2]}}{${c[1]} \\cdot ${c[3]}} = ${brT(s, t)}`] };
}
const D10 = {
  nr: 10, titel: 'Grondtalwissel: sommen en producten', kort: 'log₈ 16 + log₉ 27 en log₄ 27 · log₃ 32.', rekenmachine: false,
  theorie: `${WISSEL}
    <div class="kader werk"><div class="kader-titel">Een som</div>
      <p>Reken elke logaritme apart uit met een handig grondtal en tel dan de breuken op (gelijknamig maken).</p>
      <p class="midden">$\\log_8 16 + \\log_9 27 = \\dfrac{\\log_2 16}{\\log_2 8} + \\dfrac{\\log_3 27}{\\log_3 9} = \\dfrac{4}{3} + \\dfrac{3}{2} = \\dfrac{8}{6} + \\dfrac{9}{6} = \\dfrac{17}{6}$</p></div>
    <div class="kader werk"><div class="kader-titel">Een product</div>
      <p>Schrijf elke logaritme als breuk met $\\log$ (grondtal 10). Gebruik de machtsregel. Gelijke factoren vallen weg.</p>
      <p class="midden">$\\log_4 27 \\cdot \\log_3 32 = \\dfrac{\\log 27}{\\log 4} \\cdot \\dfrac{\\log 32}{\\log 3} = \\dfrac{3\\log 3}{2\\log 2} \\cdot \\dfrac{5\\log 2}{\\log 3} = \\dfrac{15}{2}$</p></div>
    ${HULP}`,
  voorbeelden: [
    { tex: '\\log_4 8 + \\log_9 27', stappen: ['= \\dfrac{\\log_2 8}{\\log_2 4} + \\dfrac{\\log_3 27}{\\log_3 9}', '= \\dfrac{3}{2} + \\dfrac{3}{2} = 3'] },
    { tex: '\\log_8 16 + \\log_9 27', stappen: ['= \\dfrac{4}{3} + \\dfrac{3}{2}', '= \\dfrac{8}{6} + \\dfrac{9}{6} = \\dfrac{17}{6}'] },
    { tex: '\\log_2 3 \\cdot \\log_3 8', stappen: ['= \\dfrac{\\log 3}{\\log 2} \\cdot \\dfrac{\\log 8}{\\log 3}', '= \\dfrac{\\log 8}{\\log 2} = \\log_2 8 = 3'] },
    { tex: '\\log_4 27 \\cdot \\log_3 32', stappen: ['= \\dfrac{3\\log 3}{2\\log 2} \\cdot \\dfrac{5\\log 2}{\\log 3}', '= \\dfrac{15}{2}'] },
    { tex: '\\dfrac{2\\log 3}{3\\log 2} \\cdot \\dfrac{5\\log 2}{3\\log 3}', stappen: ['= \\dfrac{2 \\cdot 5}{3 \\cdot 3}', '= \\dfrac{10}{9}'] },
  ],
  soorten: { wbreuken: { naam: 'Breuken met log', gen: wBreuken }, wsom: { naam: 'Som van twee logaritmen', gen: wSom }, wproduct: { naam: 'Product van twee logaritmen', gen: wProduct } },
  oefenMix: [['wbreuken', 1], ['wsom', 2], ['wproduct', 2]],
  test: [['wbreuken', 3], ['wsom', 3], ['wproduct', 4]],
  testSchudden: 'laatsteVast',
};

// ======================= grondtalwissel met rekentoestel =======================
function rekentoestel() {
  for (;;) {
    const g = kies([2, 3, 5, 6, 7, 1.5]), x = kies([0.5, 0.7, 0.2, 12, 20, 40, 15, 50, 100, 3, 7]);
    if (g === x || isMachtVan(x, g) || (x === 100 && g === 10)) continue;
    const w = Math.log(x) / Math.log(g); if (W.grensgeval(w, 3) || Math.abs(w - Math.round(w)) < 1e-9) continue;
    const gT = tg(g), xT = tg(x);
    return { soort: 'rekentoestel', opdracht: 'Bereken met je rekentoestel. Gebruik de formule voor grondtalwissel en rond af op 0,001.', tex: `\\log_{${gT}} ${xT}`,
      antw: { soort: 'getal', waarde: w, dec: 3, voor: '' },
      uitleg: [`\\log_{${gT}} ${xT} = \\dfrac{\\log ${xT}}{\\log ${gT}} \\approx ${W.texGetal(w, 3, true)}`] };
  }
}
const D11 = {
  nr: 11, titel: 'Grondtalwissel met rekentoestel', kort: 'log₃ 20 = log 20 / log 3 ≈ 2,727.', rekenmachine: true,
  theorie: `${WISSEL}
    <div class="kader werk"><div class="kader-titel">Werkwijze (met rekentoestel)</div>
      <p>Is er geen handig grondtal? Ga dan over op grondtal 10: je rekentoestel heeft daarvoor de knop <b>log</b>.</p>
      <p class="midden">$\\log_3 20 = \\dfrac{\\log 20}{\\log 3} \\approx 2{,}727$</p>
      <p>Typ de deling in één keer in je rekentoestel en rond pas op het einde af op <b>0,001</b> (3 cijfers na de komma).</p></div>
    ${HULP}`,
  voorbeelden: [
    { tex: '\\log_3 20', stappen: ['= \\dfrac{\\log 20}{\\log 3}', '\\approx 2{,}727'] },
    { tex: '\\log_5 12', stappen: ['= \\dfrac{\\log 12}{\\log 5}', '\\approx 1{,}544'] },
    { tex: '\\log_2 0{,}7', stappen: ['= \\dfrac{\\log 0{,}7}{\\log 2}', '\\approx -0{,}515'] },
    { tex: '\\log_7 0{,}5', stappen: ['= \\dfrac{\\log 0{,}5}{\\log 7}', '\\approx -0{,}356'] },
  ],
  soorten: { rekentoestel: { naam: 'Met rekentoestel', gen: rekentoestel } },
  oefenMix: [['rekentoestel', 1]],
  test: [['rekentoestel', 10]],
  testSchudden: false,
};

// ======================= exponentiële vergelijkingen (cursus, instap halfwaardetijd) =======================
const r2 = (x) => W.texGetal(x, 2, true);
function expKaal() {
  for (;;) {
    const g = kies([2, 3, 5, 1.5]), b = kies([10, 20, 50, 7, 12, 100, 30]);
    if (isMachtVan(b, g)) continue;
    const x = Math.log(b) / Math.log(g); if (W.grensgeval(x, 2)) continue;
    const gT = tg(g), tex = `${gT}^x = ${b}`;
    return { soort: 'kaal', opdracht: 'Los op met logaritmen. Rond af op 2 decimalen.', tex, antw: { soort: 'getal', waarde: x, dec: 2, voor: 'x =' },
      uitleg: [`\\log ${gT}^x = \\log ${b} \\qquad \\text{(log van beide leden)}`, `x \\cdot \\log ${gT} = \\log ${b} \\qquad \\text{(machtsregel)}`, `x = \\dfrac{\\log ${b}}{\\log ${gT}} \\approx ${r2(x)}`] };
  }
}
function expIsoleer() {
  for (;;) {
    const g = kies([2, 3, 1.5, 4]), c = kies([2, 3, 4, 5, 10]), d = c * kies([6, 10, 12, 20, 25, 50]);
    const q = d / c; if (isMachtVan(q, g)) continue;
    const x = Math.log(q) / Math.log(g); if (W.grensgeval(x, 2)) continue;
    const gT = tg(g), tex = `${c} \\cdot ${gT}^x = ${d}`;
    return { soort: 'isoleer', opdracht: 'Los op met logaritmen. Rond af op 2 decimalen.', tex, antw: { soort: 'getal', waarde: x, dec: 2, voor: 'x =' },
      uitleg: [`${gT}^x = ${d} : ${c} = ${q} \\qquad \\text{(1. isoleer de macht)}`, `x \\cdot \\log ${gT} = \\log ${q} \\qquad \\text{(2. log van beide leden, 3. machtsregel)}`, `x = \\dfrac{\\log ${q}}{\\log ${gT}} \\approx ${r2(x)} \\qquad \\text{(4. oplossen)}`] };
  }
}
function halfwaarde() {
  for (;;) {
    const A0 = kies([800, 600, 1000, 500, 400]), T = kies([2, 3, 4, 5, 6]);
    const exact = Math.random() < 0.4;
    const B = exact ? A0 / kies([4, 8, 16]) : kies([100, 50, 150, 75, 120, 30, 60]);
    if (B >= A0 || !Number.isInteger(B)) continue;
    const t = T * Math.log(B / A0) / Math.log(0.5); if (W.grensgeval(t, 2)) continue;
    const stof = kies([['Een patiënt start met', 'mg medicatie in het lichaam', 'mg', 'uur'], ['Een radioactieve stof heeft een massa van', 'g', 'g', 'jaar']]);
    const tekst = `${stof[0]} ${A0} ${stof[1]}. De halfwaardetijd is ${T} ${stof[3]}. Na hoeveel ${stof[3]} is er nog maar ${B} ${stof[2]} over?`;
    return { soort: 'halfwaarde', opdracht: 'Los op met een logaritme. Rond af op 2 decimalen (komt het exact uit, dan typ je het gewoon zo).', html: `<p>${tekst}</p>`, sleutel: tekst, antw: { soort: 'getal', waarde: t, dec: 2, voor: 't =', na: `\\text{${stof[3]}}` },
      uitleg: [`${A0} \\cdot \\left(\\tfrac{1}{2}\\right)^{\\frac{t}{${T}}} = ${B}`, `\\left(\\tfrac{1}{2}\\right)^{\\frac{t}{${T}}} = ${B} : ${A0} = ${brT(B, A0)}`,
        `\\frac{t}{${T}} \\cdot \\log \\tfrac{1}{2} = \\log ${brT(B, A0)}`, `t = ${T} \\cdot \\dfrac{\\log ${brT(B, A0)}}{\\log \\frac{1}{2}} ${exact ? '=' : '\\approx'} ${exact ? tg(t) : r2(t)}`] };
  }
}
function verdubbel() {
  for (;;) {
    const T = kies([2, 3, 4, 5]), k = kies([5, 10, 20, 12, 6, 8, 16]);
    const t = T * Math.log(k) / Math.log(2); if (W.grensgeval(t, 2)) continue;
    const exact = isMachtVan(k, 2);
    const tekst = `Een bacteriecultuur verdubbelt elke ${T} uur. Na hoeveel uur is de cultuur ${k} keer zo groot?`;
    return { soort: 'verdubbel', opdracht: 'Los op met een logaritme. Rond af op 2 decimalen (komt het exact uit, dan typ je het gewoon zo).', html: `<p>${tekst}</p>`, sleutel: tekst, antw: { soort: 'getal', waarde: t, dec: 2, voor: 't =', na: '\\text{uur}' },
      uitleg: [`2^{\\frac{t}{${T}}} = ${k}`, `\\frac{t}{${T}} \\cdot \\log 2 = \\log ${k}`, `t = ${T} \\cdot \\dfrac{\\log ${k}}{\\log 2} ${exact ? '=' : '\\approx'} ${exact ? tg(t) : r2(t)}`] };
  }
}
const D12 = {
  nr: 12, titel: 'Exponentiële vergelijkingen', kort: 'De onbekende in de exponent: halfwaardetijd en verdubbelen.', rekenmachine: true,
  theorie: `
    <div class="kader"><div class="kader-titel">Terug naar de instap</div>
      <p>Een patiënt start met 800 mg paracetamol. De halfwaardetijd is 2 uur. Na hoeveel uur is er nog 100 mg over?</p>
      <p class="midden">$800 \\cdot \\left(\\tfrac{1}{2}\\right)^{\\frac{t}{2}} = 100$</p>
      <p>De onbekende $t$ staat in de <b>exponent</b>. Die haal je eruit met een logaritme.</p></div>
    <div class="kader werk"><div class="kader-titel">Werkwijze: een exponentiële vergelijking oplossen</div>
      <ol><li>Isoleer de macht met de onbekende in de exponent.</li>
        <li>Neem van beide leden de logaritme (zelfde grondtal).</li>
        <li>Gebruik de rekenregel $\\log_a x^n = n \\cdot \\log_a x$ om de exponent los te maken.</li>
        <li>Los de vergelijking op naar de onbekende.</li></ol></div>
    <div class="kader eig"><div class="kader-titel">Uitgewerkt</div>
      <p>$\\left(\\tfrac{1}{2}\\right)^{\\frac{t}{2}} = 100 : 800 = \\tfrac{1}{8}$</p>
      <p>$\\dfrac{t}{2} \\cdot \\log \\tfrac{1}{2} = \\log \\tfrac{1}{8}$</p>
      <p>$t = 2 \\cdot \\dfrac{\\log \\frac{1}{8}}{\\log \\frac{1}{2}} = 2 \\cdot 3 = 6$ uur</p></div>
    <div class="kader"><div class="kader-titel">Zo typ je het antwoord</div><p>Enkel het getal, bv. <code>6</code> of <code>9,97</code>. Rond af op 2 decimalen.</p></div>`,
  voorbeelden: [
    { tex: '2^x = 10', stappen: ['x \\cdot \\log 2 = \\log 10', 'x = \\dfrac{\\log 10}{\\log 2} \\approx 3{,}32'] },
    { tex: '5 \\cdot 3^x = 100', stappen: ['3^x = 20', 'x \\cdot \\log 3 = \\log 20', 'x = \\dfrac{\\log 20}{\\log 3} \\approx 2{,}73'] },
    { tex: '800 \\cdot \\left(\\tfrac{1}{2}\\right)^{\\frac{t}{2}} = 100', stappen: ['\\left(\\tfrac{1}{2}\\right)^{\\frac{t}{2}} = \\tfrac{1}{8}', '\\frac{t}{2} \\cdot \\log \\tfrac{1}{2} = \\log \\tfrac{1}{8}', 't = 6 \\text{ uur}'] },
    { tex: '\\text{verdubbelt elke 3 uur: wanneer 10 keer zo groot?}', stappen: ['2^{\\frac{t}{3}} = 10', '\\frac{t}{3} \\cdot \\log 2 = \\log 10', 't = 3 \\cdot \\dfrac{\\log 10}{\\log 2} \\approx 9{,}97 \\text{ uur}'] },
  ],
  soorten: { kaal: { naam: 'aˣ = b', gen: expKaal }, isoleer: { naam: 'Eerst de macht isoleren', gen: expIsoleer }, halfwaarde: { naam: 'Halfwaardetijd', gen: halfwaarde }, verdubbel: { naam: 'Verdubbelen', gen: verdubbel } },
  oefenMix: [['kaal', 2], ['isoleer', 2], ['halfwaarde', 2], ['verdubbel', 1]],
  test: [['kaal', 3], ['isoleer', 3], ['verdubbel', 2], ['halfwaarde', 2]],
  testSchudden: 'laatsteVast',
};

// ======================= eindtest: zoals de toets =======================
const D13 = {
  nr: 13, titel: 'Eindtest: zoals de toets', kort: 'Alles door elkaar, op het niveau van de toets (zonder rekentoestel).', rekenmachine: false,
  theorie: `
    <div class="kader"><div class="kader-titel">Eindtest</div>
      <p>Hier komt alles samen, zoals op de toets <b>n-de machtswortels en logaritmen</b> (deel logaritmen): berekenen, omzetten, x bepalen,
      rekenregels, één logaritme en grondtalwissel. Je werkt <b>zonder rekentoestel</b>.</p>
      <p>Twijfel je nog? Ga dan eerst terug naar de theorie van het deel waar het misloopt.</p></div>
    ${DEF}${REGELS}${WISSEL}${HULP}`,
  voorbeelden: [
    { tex: '\\log_5 \\sqrt{5}', stappen: ['= \\frac{1}{2}'] },
    { tex: '2\\log_3 6 - \\log_3 4', stappen: ['= \\log_3 9 = 2'] },
    { tex: '\\log_8 16 + \\log_9 27', stappen: ['= \\frac{4}{3} + \\frac{3}{2} = \\frac{17}{6}'] },
    { tex: '\\log_4 27 \\cdot \\log_3 32', stappen: ['= \\frac{15}{2}'] },
  ],
  soorten: {
    bereken: { naam: 'Logaritme berekenen', gen: berekenMoeilijker },
    naarlog: { naam: 'Macht → logaritme', gen: naarLog },
    bepaalx: { naam: 'x bepalen', gen: () => (Math.random() < 0.5 ? xArg() : xGrondtal()) },
    som: { naam: 'Som of verschil', gen: () => (Math.random() < 0.5 ? som() : verschil()) },
    factor: { naam: 'Getal vóór de log', gen: factor },
    eenlog: { naam: 'Als één logaritme', gen: () => eenLogGen(true) },
    wissel: { naam: 'Grondtalwissel', gen: () => wisselGen(false) },
    wsom: { naam: 'Som met grondtalwissel', gen: wSom },
    wproduct: { naam: 'Product met grondtalwissel', gen: wProduct },
  },
  oefenMix: [['bereken', 2], ['naarlog', 1], ['bepaalx', 1], ['som', 1], ['factor', 1], ['eenlog', 1], ['wissel', 1], ['wsom', 1], ['wproduct', 1]],
  test: [['bereken', 2], ['naarlog', 1], ['bepaalx', 1], ['som', 1], ['factor', 1], ['eenlog', 1], ['wissel', 1], ['wsom', 1], ['wproduct', 1]],
  testSchudden: false,
};

Leerpaden.registreer({
  code: 'rem-5ww-logaritmen',
  titel: 'Logaritmen (vakantietaak)',
  ondertitel: 'Remediëring wiskunde · 5WW',
  klas: '5WW',
  soort: 'remediëring',
  remediering: true,
  drempel: 80,
  intro: `<p>Dit traject helpt je om <b>logaritmen</b> (hoofdstuk 1, Reële getallen) alsnog goed onder de knie te krijgen.
    Je werkt stap voor stap: elke stap is maar een klein beetje moeilijker dan de vorige.</p>
    <p>Lees de theorie, bekijk de voorbeelden, oefen zoveel je wil en maak dan de test. Haal je <b>8 op 10</b>, dan gaat de volgende stap open.
    Neem een kladblad en schrijf je tussenstappen op. Bij elk deel zie je of je je rekentoestel mag gebruiken.</p>`,
  groepen: [
    { titel: 'A · Het begrip logaritme', delen: [1, 2, 3, 4, 5] },
    { titel: 'B · Rekenregels', delen: [6, 7, 8] },
    { titel: 'C · Grondtalwissel', delen: [9, 10, 11] },
    { titel: 'D · Toepassing en eindtest', delen: [12, 13] },
  ],
  delen: [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13],
});
})();
