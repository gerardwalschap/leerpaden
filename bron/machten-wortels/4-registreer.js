
// ---------- omzetten naar het formaat van het leerpadenplatform
// Deel 1: elk antwoord krijgt het invulvak met de knop "bestaat niet" (soort getalbn), zoals vroeger.
// 'voor' (bv. "x =") staat nu bij het antwoord; testSchudAlles → testSchudden.
function zetVraag(v, deel1) {
  if (deel1 && v.antw) v.antw = v.antw.soort === 'bn' ? { soort: 'getalbn', bestaatNiet: true } : { soort: 'getalbn', waarde: v.antw.waarde };
  if (v.voor && v.antw) { v.antw = { ...v.antw, voor: v.voor }; delete v.voor; }
  return v;
}
function zetDeel(d) {
  const deel1 = d.nr === 1, soorten = {};
  for (const [k, s] of Object.entries(d.soorten)) soorten[k] = { naam: s.naam, gen: () => zetVraag(s.gen(), deel1) };
  return {
    nr: d.nr, titel: d.titel, kort: d.kort, rekenmachine: false, opdracht: d.opdracht,
    theorie: d.theorie, voorbeelden: d.voorbeelden, soorten, oefenMix: d.oefenMix, test: d.test,
    // vroeger: alles door elkaar (testSchudAlles) of alles door elkaar behalve de moeilijkste soort achteraan
    testSchudden: d.testSchudAlles ? true : 'laatsteVast',
  };
}

Leerpaden.registreer({
  code: 'machten-wortels',
  titel: 'Machten en wortels',
  ondertitel: 'Wiskunde · 5WW / 5BCW',
  klas: '5BCW',
  drempel: 80,
  intro: `<p>Je werkt het hoofdstuk <b>n-de machtswortels en logaritmen</b> stap voor stap door: wortels berekenen en vereenvoudigen,
    machten met rationale exponenten en logaritmen.</p>
    <p>Lees de theorie, bekijk de voorbeelden, oefen zoveel je wil en maak dan de test van 10 vragen. Haal je <b>8 op 10</b>, dan gaat het volgende deel open.
    Je werkt <b>zonder rekentoestel</b>; neem een kladblad voor je tussenstappen. Een antwoord dat klopt maar niet in de gevraagde vorm staat (bv. niet vereenvoudigd), telt als fout.</p>`,
  groepen: [
    { titel: 'A · n-de machtswortels', delen: [1, 2, 3] },
    { titel: 'B · Machten met rationale exponenten', delen: [4, 5] },
    { titel: 'C · Wortels met letters', delen: [6, 7] },
    { titel: 'D · Logaritmen', delen: [8, 9, 10] },
  ],
  delen: DELEN.map(zetDeel),
});
