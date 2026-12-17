// Programma 'rem-7vjho-getallenleer' — automatisch samengevoegd uit bron/rem-7vjho-getallenleer/ (niet rechtstreeks bewerken)
(() => {
// ===================================================================
//  REMEDIËRING GETALLENLEER 7VJHO — vakantietaak (kerstvakantie 2026)
//  Herhaling van de volledige getallenleer (ℕ, ℤ, ℚ en ℝ) in 16 korte delen.
//  Alle theorie, voorbeelden en vragen komen rechtstreeks uit de bestaande leerpaden
//  (Rekenen in ℕ, ℤ, ℚ en De reële getallen): dezelfde afspraken, notaties en verbeteringen.
//  Enkel de basisvragen (geen ★-denkvragen of uitdagende vragen). Test per deel: 8 vragen.
//  Dit bestand moet NA die leerpaden geladen worden (zie index.html).
// ===================================================================

const BRONTITEL = { 'getallenleer-n': 'Rekenen in ℕ', 'getallenleer-z': 'Rekenen in ℤ', 'getallenleer-q': 'Rekenen in ℚ', 'reele-getallen': 'De reële getallen' };

// Per deel: [leerpad, deel in dat leerpad, soort, aantal in de test]
const REM_DELEN = [
  // ---------------- A · ℕ
  { nr: 1, titel: 'ℕ: volgorde van bewerkingen en eentermen', kort: 'Haakjes, machten, wortels, log · vereenvoudigen · getalwaarde.', rm: false,
    vragen: [['getallenleer-n', 1, 'basis', 2], ['getallenleer-n', 1, 'wortel', 1], ['getallenleer-n', 1, 'log', 1], ['getallenleer-n', 2, 'vereenvoudig', 2], ['getallenleer-n', 2, 'getalwaarde', 2]] },
  { nr: 2, titel: 'ℕ: getallenas, ordenen en procenten', kort: 'Vergelijken · oplossingen opsommen · aflezen · x % van een getal · vraagstukken.', rm: false,
    vragen: [['getallenleer-n', 3, 'vergelijk', 1], ['getallenleer-n', 3, 'opsommen', 2], ['getallenleer-n', 3, 'aflezen', 1], ['getallenleer-n', 4, 'van', 2], ['getallenleer-n', 4, 'vraagstuk', 2]] },
  { nr: 3, titel: 'ℕ: evenredigheden', kort: 'Recht of omgekeerd evenredig · verhoudingstabel.', rm: false,
    vragen: [['getallenleer-n', 5, 'soortVerband', 2], ['getallenleer-n', 5, 'recht', 3], ['getallenleer-n', 5, 'omgekeerd', 3]] },
  // ---------------- B · ℤ
  { nr: 4, titel: 'ℤ: de vier hoofdbewerkingen', kort: 'Optellen, aftrekken, vermenigvuldigen en delen met negatieve getallen.', rm: false,
    vragen: [['getallenleer-z', 1, 'plus', 2], ['getallenleer-z', 1, 'min', 2], ['getallenleer-z', 2, 'maal', 1], ['getallenleer-z', 2, 'deel', 1], ['getallenleer-z', 2, 'ketting', 2]] },
  { nr: 5, titel: 'ℤ: machten, wortels en logaritmen', kort: '(−a)ⁿ en −aⁿ · vierkants- en derdemachtswortels · log.', rm: false,
    vragen: [['getallenleer-z', 3, 'haakjes', 2], ['getallenleer-z', 3, 'zonder', 2], ['getallenleer-z', 3, 'bijzonder', 1], ['getallenleer-z', 4, 'vierkant', 1], ['getallenleer-z', 4, 'derde', 1], ['getallenleer-z', 4, 'log', 1]] },
  { nr: 6, titel: 'ℤ: volgorde, getallenas en coördinaten', kort: 'Volgorde van de bewerkingen · vergelijken · getallenas · coördinaten.', rm: false,
    vragen: [['getallenleer-z', 5, 'gemengd', 3], ['getallenleer-z', 6, 'vergelijk', 2], ['getallenleer-z', 6, 'as', 1], ['getallenleer-z', 6, 'coord', 2]] },
  { nr: 7, titel: 'ℤ: letterrekenen en verbanden', kort: 'Vereenvoudigen · getalwaarde · rekenregels · uitwerken · tabellen.', rm: false,
    vragen: [['getallenleer-z', 7, 'vereenvoudig', 2], ['getallenleer-z', 7, 'getalwaarde', 2], ['getallenleer-z', 8, 'regels', 2], ['getallenleer-z', 8, 'uitwerken', 1], ['getallenleer-z', 9, 'verband', 1]] },
  // ---------------- C · ℚ
  { nr: 8, titel: 'ℚ: decimale vormen, afronden en vereenvoudigen', kort: 'Begrensd of repeterend · afronden · breuken vereenvoudigen en ordenen.', rm: false,
    vragen: [['getallenleer-q', 1, 'vorm', 2], ['getallenleer-q', 2, 'decimaal', 1], ['getallenleer-q', 2, 'repeterend', 2], ['getallenleer-q', 3, 'vereenvoudig', 2], ['getallenleer-q', 3, 'ordenen', 1]] },
  { nr: 9, titel: 'ℚ: percentages en de getallenas', kort: 'Percentage ↔ breuk · hoeveel procent · breuken aflezen.', rm: false,
    vragen: [['getallenleer-q', 4, 'naarBreuk', 2], ['getallenleer-q', 4, 'naarProcent', 2], ['getallenleer-q', 4, 'hoeveel', 1], ['getallenleer-q', 5, 'aflezen', 3]] },
  { nr: 10, titel: 'ℚ: rekenen met breuken', kort: 'Optellen, aftrekken, vermenigvuldigen, delen · volgorde van de bewerkingen.', rm: false,
    vragen: [['getallenleer-q', 6, 'som', 3], ['getallenleer-q', 7, 'maal', 2], ['getallenleer-q', 7, 'deel', 2], ['getallenleer-q', 9, 'gemengd', 1]] },
  { nr: 11, titel: 'ℚ: machten, wortels en decimaal getal → breuk', kort: 'Machten en wortels van breuken · rekenregels · repeterend getal als breuk.', rm: false,
    vragen: [['getallenleer-q', 8, 'macht', 2], ['getallenleer-q', 8, 'wortel', 1], ['getallenleer-q', 8, 'regels', 2], ['getallenleer-q', 10, 'begrensd', 1], ['getallenleer-q', 10, 'zuiver', 1], ['getallenleer-q', 10, 'gemengd', 1]] },
  { nr: 12, titel: 'ℚ: vraagstukken met procenten en evenredigheden', kort: 'Btw, korting, stijging · recht en omgekeerd evenredig.', rm: true,
    vragen: [['getallenleer-q', 11, 'vraagstuk', 4], ['getallenleer-q', 12, 'soortVerband', 1], ['getallenleer-q', 12, 'recht', 1], ['getallenleer-q', 12, 'omgekeerd', 2]] },
  // ---------------- D · ℝ
  { nr: 13, titel: 'ℝ: reële getallen en intervallen', kort: 'Rationaal of irrationaal · diagram · intervallen, ongelijkheden en de getallenas.', rm: true,
    vragen: [['reele-getallen', 1, 'qofr', 1], ['reele-getallen', 1, 'diagram', 1], ['reele-getallen', 1, 'waarniet', 1], ['reele-getallen', 4, 'naarongelijkheid', 1], ['reele-getallen', 4, 'naarinterval', 1], ['reele-getallen', 4, 'hoortbij', 1], ['reele-getallen', 4, 'tekenen', 1], ['reele-getallen', 4, 'leesaf', 1]] },
  { nr: 14, titel: 'ℝ: rekenen met wortels zonder rekenmachine', kort: 'Vereenvoudigen · vermenigvuldigen · optellen · noemer wortelvrij.', rm: false,
    vragen: [['reele-getallen', 3, 'vereenvoudig', 2], ['reele-getallen', 3, 'vermenigvuldig', 2], ['reele-getallen', 3, 'optellen', 1], ['reele-getallen', 3, 'eerstvereenv', 1], ['reele-getallen', 3, 'wortelvrij', 2]] },
  { nr: 15, titel: 'ℝ: benaderen, rationale exponenten en logaritmen', kort: 'Wortels benaderen · macht ↔ wortel · logaritmen en rekenregels.', rm: true,
    vragen: [['reele-getallen', 2, 'tussen', 1], ['reele-getallen', 2, 'vijfdec', 1], ['reele-getallen', 5, 'wortelvorm', 1], ['reele-getallen', 5, 'machtsvorm', 1], ['reele-getallen', 5, 'eenmacht', 1], ['reele-getallen', 6, 'bereken', 1], ['reele-getallen', 6, 'omzetten', 1], ['reele-getallen', 7, 'berekenx', 1]] },
  { nr: 16, titel: 'ℝ: Pythagoras, vergelijkingen en formules omvormen', kort: 'Ontbrekende zijde · afstand · vergelijkingen oplossen · formules omvormen.', rm: true,
    vragen: [['reele-getallen', 8, 'zijde', 1], ['reele-getallen', 8, 'afstand', 1], ['reele-getallen', 8, 'vraagstuk', 1], ['reele-getallen', 9, 'lineair', 1], ['reele-getallen', 9, 'haakjes', 1], ['reele-getallen', 9, 'noemer', 1], ['reele-getallen', 10, 'omvormen', 2]] },
];

const bronDeel = (lp, nr) => { const P = Leerpaden.vind(lp); return P && P.delen.find(d => d.nr === nr); };

const REM_7VJHO_DELEN = REM_DELEN.map((S) => {
  const soorten = {}, test = [];
  S.vragen.forEach(([lp, deelnr, soort, n], i) => {
    const sleutel = `v${String(i + 1).padStart(2, '0')}`;
    soorten[sleutel] = {
      naam: `${BRONTITEL[lp]} · ${soort}`,
      gen() {
        const deel = bronDeel(lp, deelnr);
        const G = deel && deel.soorten[soort];
        if (!G) throw new Error(`Remediëring 7VJHO: vraag niet gevonden (${lp}, deel ${deelnr}, ${soort})`);
        const v = G.gen();
        return { ...v, soort: sleutel, opdracht: v.opdracht || G.opdracht || deel.opdracht || 'Bereken.' };
      },
    };
    test.push([sleutel, n]);
  });
  // de namen van de soorten pas invullen als alle leerpaden geladen zijn
  S.vragen.forEach(([lp, deelnr, soort], i) => {
    const sleutel = `v${String(i + 1).padStart(2, '0')}`;
    Object.defineProperty(soorten[sleutel], 'naam', { enumerable: true, get: () => { const d = bronDeel(lp, deelnr); return (d && d.soorten[soort] && d.soorten[soort].naam) || soort; } });
  });
  // bronnen: welke delen van welke leerpaden (in volgorde, zonder dubbels)
  const bronnen = [];
  for (const [lp, deelnr] of S.vragen) if (!bronnen.some(b => b[0] === lp && b[1] === deelnr)) bronnen.push([lp, deelnr]);
  const D = {
    nr: S.nr, titel: S.titel, kort: S.kort, rekenmachine: S.rm,
    soorten, oefenMix: test.map(([s]) => [s, 1]), test, testSchudden: false,
  };
  Object.defineProperty(D, 'theorie', { enumerable: true, get: () => {
    const kop = `<div class="kader"><div class="kader-titel">Herhaling</div>
      <p>${S.rm ? 'In dit deel mag je je <b>rekenmachine</b> gebruiken.' : 'In dit deel werk je <b>zonder rekenmachine</b>.'}
      Je herhaalt de theorie uit ${bronnen.map(([lp, nr]) => { const d = bronDeel(lp, nr); return `<b>${BRONTITEL[lp]}, deel ${nr}${d ? ` (${d.titel})` : ''}</b>`; }).join(', ')}.</p></div>`;
    const afspraak = S.vragen.some(v => v[0] === 'reele-getallen') && S.rm && Leerpaden.vind('reele-getallen') ? (Leerpaden.vind('reele-getallen').afspraken || '') : '';
    return kop + afspraak + bronnen.map(([lp, nr]) => { const d = bronDeel(lp, nr); return d ? `<h2>${d.titel}</h2>${d.theorie || ''}` : ''; }).join('');
  } });
  Object.defineProperty(D, 'voorbeelden', { enumerable: true, get: () => bronnen.flatMap(([lp, nr]) => { const d = bronDeel(lp, nr); return d && d.voorbeelden ? d.voorbeelden.slice(0, 3) : []; }) });
  return D;
});

Leerpaden.registreer({
  code: 'rem-7vjho-getallenleer',
  titel: 'Getallenleer (vakantietaak)',
  ondertitel: 'Remediëring wiskunde · 7VJHO',
  klas: '7VJHO',
  soort: 'remediëring',
  remediering: true,
  drempel: 75,
  intro: `<p>Dit traject herhaalt de <b>volledige getallenleer</b>: rekenen in ℕ, ℤ, ℚ en ℝ. Het is je <b>vakantietaak</b>.</p>
    <p>Er zijn <b>16 korte delen</b>. Per deel lees je de theorie, bekijk je de voorbeelden, oefen je zoveel je wil en maak je de test van <b>8 vragen</b>.
    Haal je <b>6 op 8</b>, dan gaat het volgende deel open. Lukt het niet, dan kan je meteen opnieuw (met nieuwe vragen).</p>
    <p>Neem een kladblad en schrijf je tussenstappen op. Bij elk deel zie je of je je rekenmachine mag gebruiken.
    Spreid het werk over de vakantie: bijvoorbeeld een paar delen per dag.</p>`,
  groepen: [
    { titel: 'A · Rekenen in ℕ', delen: [1, 2, 3] },
    { titel: 'B · Rekenen in ℤ', delen: [4, 5, 6, 7] },
    { titel: 'C · Rekenen in ℚ', delen: [8, 9, 10, 11, 12] },
    { titel: 'D · Rekenen in ℝ', delen: [13, 14, 15, 16] },
  ],
  delen: REM_7VJHO_DELEN,
});
})();
