// Gedeeld door toets.html (leerling, in Safe Exam Browser) en toetsen.html (leerkracht):
// een toets samenstellen uit de vragen van een bestaand leerpad, verbeteren en tonen.
// Een toets = één leerpad + onderdelen [{deel, soort, aantal}].
const Toets = (() => {
  const esc = W.esc, T = (s, d) => W.tex(s, d);

  // Unieke reeks vragen volgens de onderdelen (elke leerling krijgt zijn eigen reeks).
  function maak(programma, onderdelen, schudden) {
    const P = Leerpaden.vind(programma);
    if (!P) throw new Error('Het leerpad van deze toets is niet geladen. Herlaad de pagina.');
    const vragen = [], gezien = new Set();
    for (const o of onderdelen) {
      const deel = P.delen.find(d => d.nr === +o.deel);
      const G = deel && deel.soorten && deel.soorten[o.soort];
      if (!G) throw new Error(`Vraag niet gevonden (deel ${o.deel}, ${o.soort}).`);
      let n = 0, pogingen = 0;
      while (n < o.aantal && pogingen++ < 500) {
        const v = G.gen();
        const sleutel = v.sleutel || v.tex || v.html;
        if (sleutel && gezien.has(sleutel)) continue;
        if (sleutel) gezien.add(sleutel);
        vragen.push({ ...v, opdracht: v.opdracht || G.opdracht || deel.opdracht || 'Bereken.', kop: v.kop || deel.titel });
        n++;
      }
    }
    return schudden ? W.schud(vragen) : vragen;
  }

  // Alle soorten vragen van een leerpad, per deel (voor de leerkracht).
  function soorten(programma) {
    const P = Leerpaden.vind(programma); if (!P) return [];
    return P.delen.filter(d => d.klaar !== false && d.soorten).map(d => ({
      nr: d.nr, titel: d.titel,
      test: (d.test || []).filter(([s]) => d.soorten[s]),
      soorten: Object.entries(d.soorten).map(([k, s]) => ({ k, naam: s.naam || k })),
    }));
  }

  const aantal = (onderdelen) => (onderdelen || []).reduce((s, o) => s + (+o.aantal || 0), 0);

  // Verbeteren in de browser (zoals de leerpadtesten) → details per vraag + score.
  function verbeter(vragen, antw) {
    const details = vragen.map((v, k) => {
      const g = Antwoord.gegeven(v.antw, antw[k]), r = Antwoord.nakijk(v.antw, antw[k]);
      const d = { gegeven: g.tekst, g, juist: r.status === 'juist' };
      if ((r.status === 'vorm' || r.status === 'ongeldig' || r.status === 'fout') && r.bericht) d.bericht = r.bericht;
      return d;
    });
    return { details, score: details.filter(x => x.juist).length };
  }

  const uitlegHTML = (v) => (v.uitlegHtml || '') + [].concat(v.uitleg || []).map(u => `<div class="uitlegregel">${T(u)}</div>`).join('');

  function verbeteringHTML(vragen, details) {
    let vorigeKop = '';
    return `<div class="kaart">${vragen.map((v, k) => {
      const a = (details || [])[k] || {};
      const kop = v.kop && v.kop !== vorigeKop ? v.kop : ''; if (kop) vorigeKop = v.kop;
      const jouw = a.g ? Antwoord.gegevenHTML(a.g) : (a.gegeven ? `<b>${esc(a.gegeven)}</b>` : '—');
      return `${kop ? `<h2 class="instap-kop">${esc(kop)}</h2>` : ''}<div class="testvraag blok ${a.juist ? 'j' : 'f'}"><div class="vnr">${a.juist ? '✓' : '✗'}</div>
        <div class="inhoud-blok"><div class="klein">${k + 1}. ${esc(v.opdracht || 'Bereken.')}</div><div class="opg">${W.opgave(v)}</div>
        <div>Juiste antwoord: ${Antwoord.juistHTML(v.antw)}</div>
        <div class="klein">Antwoord leerling: ${jouw}${a.bericht ? ` · <i>${esc(a.bericht)}</i>` : ''}</div>
        ${a.juist ? '' : `<div class="klein">${uitlegHTML(v)}</div>`}</div></div>`;
    }).join('')}</div>`;
  }

  function modaal(titel, html, knoppen) {
    return new Promise(res => {
      const m = document.createElement('div');
      m.className = 'modaal-achter';
      m.innerHTML = `<div class="modaal" role="dialog" aria-modal="true"><h2>${titel}</h2>${html}<div class="knoppen" style="justify-content:flex-end"></div></div>`;
      const k = m.querySelector('.knoppen');
      knoppen.forEach(([tekst, waarde, klasse]) => {
        const b = document.createElement('button'); b.textContent = tekst; if (klasse) b.className = klasse;
        b.onclick = () => { const w = typeof waarde === 'function' ? waarde(m) : waarde; m.remove(); res(w); }; k.appendChild(b);
      });
      document.body.appendChild(m); W.renderIn(m);
      const eerste = m.querySelector('input,textarea'); (eerste || k.lastChild).focus();
    });
  }

  const datum = (iso) => iso ? new Date(iso).toLocaleString('nl-BE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

  // Extra foutmeldingen (bovenop die van API)
  const FOUTEN = {
    SEB_NIET_INGESTELD: 'Safe Exam Browser is nog niet ingesteld voor toetsen. Meld dit aan je leerkracht.',
    GEEN_SEB: 'Deze toets kan je enkel maken in Safe Exam Browser.',
    SEB_SLEUTEL_FOUT: 'Je zit niet in de juiste Safe Exam Browser-toetsomgeving. Sluit Safe Exam Browser en start de toets opnieuw met de toetslink.',
    TOETS_GESLOTEN: 'Deze toets staat (nog) niet open.',
    TOETS_AL_GEMAAKT: 'Je hebt deze toets al ingediend. Je krijgt maar één kans; vraag je leerkracht als er iets misliep.',
    TOETS_NIET_VOOR_JOU: 'Deze toets is niet voor jou.',
    ONBEKENDE_TOETS: 'Deze toets bestaat niet (meer).',
    NOG_GEEN_RESULTAAT: 'Je leerkracht heeft het resultaat nog niet vrijgegeven.',
    TITEL_NODIG: 'Geef de toets een titel.',
    GEEN_VRAGEN: 'Kies minstens één vraag.',
  };
  const melding = (e) => FOUTEN[e && (e.code || e.message)] || (e && e.message) || String(e);

  return { maak, soorten, aantal, verbeter, verbeteringHTML, modaal, datum, melding, uitlegHTML };
})();
