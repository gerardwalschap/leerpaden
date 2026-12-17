// ====================================================================
//  CATALOGUS — de structuur van het platform: klas → vak → hoofdstuk.
//
//  Hier staat GEEN leerinhoud en niets over leerlingen; enkel waar elk
//  leerpad thuishoort. Welke leerling een leerpad ziet, bepaal je nog
//  altijd zelf op de leerkrachtpagina (koppelen).
//
//  Een nieuw leerpad toevoegen:
//    1. het programmabestand in programmas/ (zoals vroeger);
//    2. de code van het leerpad bij het juiste hoofdstuk zetten, bv.
//         leerpaden: ['remediering-vergelijkingen']
//  Hoofdstukken zonder leerpad ziet enkel de leerkracht ("nog te maken").
// ====================================================================
window.CATALOGUS = {

  // Klassen. Een leerling hoort bij een klas als zijn klasnaam ermee begint
  // (bv. "7VJHOa" en "7VJHOb" horen bij 7VJHO).
  klassen: [
    { code: '4BW',   vakken: ['twisk-4bw', 'wisk-4bw-mww'] },
    { code: '4MWW',  vakken: ['wisk-4bw-mww'] },
    { code: '5BCW',  vakken: ['twisk-5bcw', 'wisk-5bcw-ww'] },
    { code: '5WW',   vakken: ['wisk-5bcw-ww'] },
    { code: '7VJHO', vakken: ['wisk-7vjho'] },
  ],

  // Remediëringstrajecten: per leerling op maat gemaakt (na de klassenraad, op basis van het
  // rapportcommentaar uit Skore). Ze staan NIET in een vak/hoofdstuk, maar in het tabblad
  // 🛟 Remediëringen. Het programmabestand krijgt  remediering: true.
  //   { code: 'rem-5ww-naam-voornaam', klas: '5WW' }
  remedieringen: [
    { code: 'rem-5ww-logaritmen', klas: '5WW' },   // Logaritmen (H1 Reële getallen), volgens de cursus 5WW
    { code: 'rem-7vjho-getallenleer', klas: '7VJHO' }, // Getallenleer ℕ, ℤ, ℚ, ℝ — vakantietaak (kerstvakantie 2026)
  ],

  // Vakken = de wiskundemappen in OneDrive > Vakken.
  vakken: {
    'twisk-4bw': {
      naam: 'Toegepaste wiskunde', map: 'TWISKUNDE 4BW',
      hoofdstukken: [
        { nr: 1, titel: 'Tweedegraadsvergelijkingen', sub: 'Merkwaardige producten · Ontbinden in factoren · Discriminant',
          leerpaden: ['merkwaardige-producten-ontbinden'] },
        { nr: 2, titel: 'Tweedegraadsongelijkheden', sub: 'Grafisch oplossen · Tekenschema · Algebraïsch oplossen',
          leerpaden: ['tweedegraadsongelijkheden'] },
        { nr: 3, titel: 'Tweedegraadsfuncties: transformaties en kenmerken', sub: 'Verschuiven · Rek en spiegeling · Topvorm · Kwadraat afsplitsen · Functieoverzicht',
          leerpaden: ['tweedegraadsfuncties-transformaties'] },
        { nr: 4, titel: 'De functie c/x', sub: 'Omgekeerd evenredig · Hyperbool · Invloed van c · Kenmerken · Functieoverzicht · Toepassingen',
          leerpaden: ['functie-c-op-x'] },
        { nr: 5, titel: 'De homothetie', sub: 'Centrum en factor · Beeld van een punt en een figuur · Eigenschappen · Coördinaten · Factor bepalen · Toepassingen',
          leerpaden: ['homothetie'] },
        { nr: 6, titel: 'De stelling van Thales', sub: 'Driehoeksvorm · Vlindervorm · Omgekeerde stelling · Middenparallel · Toepassingen',
          leerpaden: ['thales'] },
        { nr: 7, titel: 'Goniometrische formules', sub: 'Goniometrische cirkel · Kwadranten · Grondformule · Verwante hoeken · Vereenvoudigen',
          leerpaden: ['goniometrische-formules'] },
        { nr: 8, titel: 'Sinus- en cosinusregel', sub: 'Sinusregel · Dubbelzinnig geval · Cosinusregel · Welke regel? · Toepassingen',
          leerpaden: ['sinus-cosinusregel-4bw'] },
        { nr: 9, titel: 'Vectoren (uitdieping)', sub: 'Componenten · Lengte · Som, verschil, k·u · Midden · Evenwijdig · Parallellogram en collineair',
          leerpaden: ['vectoren-coordinaten'] },
        { nr: 10, titel: 'Meetkundige constructies', sub: 'Middelloodlijn · Bissectrice · Loodlijn · Evenwijdige · Hoek overbrengen · Lijnstuk verdelen · Om- en ingeschreven cirkel · Zeshoek · Raaklijn',
          leerpaden: ['meetkundige-constructies'] },
        { nr: 11, titel: 'Statistiek (uitdieping)', sub: 'Spreidingsdiagram · Soorten verbanden · Vorm en sterkte · Trendlijn · Uitschieters · Correlatie en causaliteit',
          leerpaden: ['spreidingsdiagrammen'] },
      ],
    },
    'wisk-4bw-mww': {
      naam: 'Wiskunde', map: 'WISKUNDE 4BW_MWW',
      hoofdstukken: [
        { nr: 1, titel: 'Logica', sub: 'Herhaling · Logische poorten · Schakelingen · Domotica',
          leerpaden: ['logica'] },
        { nr: 2, titel: 'Stelsels van vergelijkingen', sub: 'Grafisch · Gelijkstelling · Substitutie · Combinatie · Vraagstukken',
          leerpaden: ['stelsels', 'remediering-vergelijkingen'] },
        { nr: 3, titel: 'Tweedegraadsfuncties', sub: 'f(x) = ax² · Invloed van a · Kenmerken · Toepassingen',
          leerpaden: ['tweedegraadsfuncties-ax2', 'tweedegraadsfuncties-contexten', 'tweedegraadsfuncties-contexten-plus'] },
        { nr: 4, titel: 'Vectoren', sub: 'Gelijke en tegengestelde vectoren · Som · k·a · Verschil · Verschuivingen · Context',
          leerpaden: ['vectoren'] },
        { nr: 5, titel: 'Telproblemen', sub: 'Boomdiagram · Vermenigvuldigingsregel · Venndiagram met 2 en 3 verzamelingen',
          leerpaden: ['telproblemen'] },
        { nr: 6, titel: 'Ruimtemeetkunde', sub: 'Twee rechten · Twee vlakken · Rechte en vlak · Kubus',
          leerpaden: ['ruimtemeetkunde'] },
        { nr: 7, titel: 'Statistiek', sub: 'Gegroepeerde gegevens · Frequentietabel · Gewogen gemiddelde · Histogram · Steekproeven · Samenhang en causaliteit',
          leerpaden: ['statistiek-gegroepeerd', 'steekproeven-samenhang'] },
      ],
    },
    'twisk-5bcw': {
      naam: 'Toegepaste wiskunde', map: 'TWISKUNDE 5BCW',
      hoofdstukken: [
        { nr: 1, titel: 'Tweedegraadsfuncties', sub: 'Topvorm en algemene vorm · Kenmerken · Product-som · Discriminant · Ongelijkheden',
          leerpaden: ['tweedegraadsfuncties-5bcw'] },
        { nr: 2, titel: 'Complexe getallen', sub: 'Complexe vlak · Cartesische en goniometrische vorm · De Moivre · Vergelijkingen',
          leerpaden: ['complexe-getallen'] },
        { nr: 3, titel: 'Matrices en stelsels', sub: 'Bewerkingen · Overgangsmatrices · Grafen · Gauss-Jordan',
          leerpaden: ['matrices-stelsels'] },
        { nr: 4, titel: 'Sinus- en cosinusregel', sub: 'Sinusregel · Cosinusregel · Welke regel? · Toepassingen',
          leerpaden: ['sinus-cosinusregel'] },
        { nr: 5, titel: 'Afgeleiden', sub: 'Definitie · Continuïteit en afleidbaarheid · Som-, product-, quotiënt- en kettingregel · Goniometrisch · Exponentieel, logaritmisch en irrationaal · Toepassingen',
          leerpaden: ['afgeleiden-rekenregels'] },
      ],
    },
    'wisk-5bcw-ww': {
      naam: 'Wiskunde', map: 'WISKUNDE 5BCW_WW',
      hoofdstukken: [
        { nr: 1, titel: 'Reële getallen', sub: 'n-de machtswortels · Machten met rationale exponenten · Logaritmen',
          leerpaden: ['machten-wortels'] },
        { nr: 2, titel: 'Veeltermfuncties', sub: 'In context: kenmerken interpreteren · Praktisch domein · Kritisch kijken · Schetsen · Modellen op maat',
          leerpaden: ['veeltermfuncties-context'] },
        { nr: 3, titel: 'Rationale functies', sub: 'In context: kenmerken interpreteren · Praktisch domein · Kritisch kijken · Schetsen · Modellen aanpassen',
          leerpaden: ['rationale-functies-context'] },
        { nr: 4, titel: 'Machtswortelfuncties', sub: 'Even en oneven · Domein en bereik · Gedrag op oneindig · In de zorg en welzijn',
          leerpaden: ['machtswortelfuncties'] },
        { nr: 5, titel: 'Sinusfuncties', sub: 'Radialen · Grafiek van sin x · Transformaties · Kenmerken · Vergelijkingen grafisch · Zorg en welzijn',
          leerpaden: ['sinusfunctie'] },
        { nr: 6, titel: 'Afgeleiden', sub: 'Differentiequotiënt · Afgeleide als limiet · Rico van de raaklijn · Verband f en f \' · Zorg en welzijn',
          leerpaden: ['afgeleiden'] },
        { nr: 7, titel: 'Statistiek', sub: 'Gegroepeerde gegevens · Frequentietabel · Gewogen gemiddelde · Histogram · Steekproeven · Samenhang en causaliteit',
          leerpaden: ['statistiek-gegroepeerd', 'steekproeven-samenhang'] },
      ],
    },
    'wisk-7vjho': {
      naam: 'Wiskunde', map: 'WISKUNDE 7VJHO',
      hoofdstukken: [
        // nr 0 = vóór hoofdstuk 1 (geen hoofdstuknummer getoond)
        { nr: 0, titel: 'Instaptoets', sub: 'Eerste schooldag · niveau bepalen in getallenleer (ℕ, ℤ, ℚ, ℝ) · beginner of gevorderd',
          leerpaden: ['instaptoets-7vjho'] },
        { nr: 1, titel: 'Getallenleer', sub: 'Rekenen in ℕ, ℤ, ℚ en ℝ',
          leerpaden: ['getallenleer-n', 'getallenleer-n-plus', 'getallenleer-z', 'getallenleer-z-plus', 'getallenleer-q', 'getallenleer-q-plus', 'reele-getallen', 'reele-getallen-plus'] },
        // ster: true = blok zonder hoofdstuknummer (★); nr 1.5 = tussen getallenleer en functieleer
        { nr: 1.5, ster: true, titel: 'Proeftoets getallenleer', sub: 'Rekenen in ℕ, ℤ, ℚ en ℝ · alle soorten oefeningen · in 5 stukken, over meerdere dagen',
          leerpaden: ['proeftoets-getallenleer'] },
        { nr: 2, titel: 'Functieleer', sub: 'Functies · Domein en bereik · ax + b · Exponentiële functies',
          leerpaden: ['functieleer'] },
        { nr: 3, titel: 'Telproblemen en kansrekenen', sub: 'Boomdiagram · Product-, som- en complementregel · Venndiagram · Wet van Laplace · Kansboom',
          leerpaden: ['telproblemen-kansen'] },
        { nr: 4, titel: 'Statistiek', sub: 'Steekproeven · Frequentietabel en histogram · Gemiddelde en standaardafwijking · Normale verdeling',
          leerpaden: ['statistiek'] },
        // spellen: oefenspellen (map spellen/), koppelen zoals een leerpad; speeltijd en voortgang bij 🎮 Spellen
        { nr: 9, ster: true, titel: 'Spellen', sub: 'Oefenen al spelend · getallenleer, functieleer, kansrekenen en statistiek · speeltijd en voortgang volg je bij 🎮 Spellen',
          spellen: ['spel-codekraker', 'spel-getallenshow-n', 'spel-expeditie-z', 'spel-getallenshow', 'spel-expeditie-q', 'spel-oefenarena-q', 'spel-expeditie-r', 'spel-oefenarena-r',
                    'spel-expeditie-n-plus', 'spel-oefenarena-n-plus', 'spel-expeditie-z-plus', 'spel-oefenarena-z-plus',
                    'spel-expeditie-q-plus', 'spel-oefenarena-q-plus', 'spel-expeditie-r-plus', 'spel-oefenarena-r-plus', 'spel-galaxie',
                    'spel-expeditie-functies', 'spel-oefenarena-functies', 'spel-functie-of-niet', 'spel-rechtenschieter',
                    'spel-expeditie-kansen', 'spel-oefenarena-kansen', 'spel-codekraker-tellen', 'spel-kermis-kansen',
                    'spel-expeditie-statistiek', 'spel-oefenarena-statistiek', 'spel-enquetebureau'] },
      ],
    },
  },
};

// ---------- Hulpfuncties (gebruikt door leerlingen- en leerkrachtpagina)
window.Catalogus = (() => {
  const C = window.CATALOGUS;
  const norm = (s) => String(s || '').replace(/\s+/g, '').toUpperCase();

  // Bij welke klas hoort een leerling met deze klasnaam? (langste overeenkomst wint)
  function klasVan(klasnaam) {
    const k = norm(klasnaam);
    return C.klassen.filter(x => k.startsWith(norm(x.code))).sort((a, b) => b.code.length - a.code.length)[0] || null;
  }
  // Alle plaatsen (vak + hoofdstuk) waar een leerpad staat.
  function plaatsenVan(code) {
    const uit = [];
    for (const [vak, V] of Object.entries(C.vakken))
      for (const h of V.hoofdstukken)
        if ((h.leerpaden || []).includes(code)) uit.push({ vak, V, h });
    return uit;
  }
  // Beste plaats voor een leerling: liefst in een vak van zijn eigen klas.
  function plaatsVoor(code, klasnaam) {
    const p = plaatsenVan(code), kl = klasVan(klasnaam);
    return (kl && p.find(x => kl.vakken.includes(x.vak))) || p[0] || null;
  }
  // Klassen die een vak volgen (voor de titel, bv. "4BW · 4MWW").
  const klassenMetVak = (vak) => C.klassen.filter(k => k.vakken.includes(vak)).map(k => k.code);
  // Hoort een leerling (klasnaam) bij klas k?
  const inKlas = (klasnaam, k) => { const kl = klasVan(klasnaam); return !!kl && kl.code === k; };

  // Remediëringstrajecten
  const remediering = (code) => (C.remedieringen || []).find(r => r.code === code) || null;
  const isRemediering = (code) => !!remediering(code) || !!(window.Leerpaden && Leerpaden.vind(code) && Leerpaden.vind(code).remediering);
  const remedieringenVoor = (k) => (C.remedieringen || []).filter(r => r.klas === k).map(r => r.code);

  // Mag een leerling (klasnaam) aan dit leerpad/spel gekoppeld worden?
  // Enkel leerpaden en spellen uit de vakken van zijn eigen klas, en remediëringen voor zijn klas.
  function magKoppelen(code, klasnaam) {
    const kl = klasVan(klasnaam);
    if (!kl) return false;
    const r = remediering(code);
    if (r) return r.klas === kl.code;
    return kl.vakken.some(vak => C.vakken[vak].hoofdstukken.some(h => (h.leerpaden || []).includes(code) || (h.spellen || []).includes(code)));
  }

  return { C, klasVan, plaatsenVan, plaatsVoor, klassenMetVak, inKlas, magKoppelen, isRemediering, remedieringenVoor };
})();
