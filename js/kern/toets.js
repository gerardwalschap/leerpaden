// Toetspagina voor leerlingen (toets.html), bedoeld voor Safe Exam Browser (SEB).
// Los van de leerpaden: eigen aanmelding, enkel de toetsen die openstaan voor de leerling.
// SEB-controle: SEB geeft deze pagina een sleutel (SafeExamBrowser.security.configKey).
// De databank aanvaardt een SEB-toets enkel met de sleutel die de leerkracht instelde.
(() => {
  const app = document.getElementById('app');
  const esc = W.esc;
  const IN_SEB = !!window.SafeExamBrowser || /\bSEB\//.test(navigator.userAgent);
  const pad = location.pathname.replace(/[^/]*$/, '');
  const SEB_LINK = (location.protocol === 'https:' ? 'sebs://' : 'seb://') + location.host + pad + 'toets.seb';
  const AFSLUITEN = pad + 'toets-afsluiten.html';

  const S = {
    token: API.sessie.get('toets-token'), seb: null, leerling: null, toetsen: [], sebOk: false,
    view: 'login', fout: '', toets: null, afname: null, resultaat: null, bezig: false,
  };

  // ---------- SEB-sleutel lezen (SEB 3.3.2+ Windows en 3.1+ macOS: meteen; 3.0 macOS: via updateKeys)
  function leesSleutel() {
    return new Promise(res => {
      const B = window.SafeExamBrowser;
      if (!B || !B.security) return res(null);
      if (B.security.configKey) return res(B.security.configKey);
      if (typeof B.security.updateKeys === 'function') {
        let klaar = false;
        try { B.security.updateKeys(() => { klaar = true; res(B.security.configKey || null); }); } catch (e) { return res(null); }
        setTimeout(() => { if (!klaar) res(B.security.configKey || null); }, 3000);
      } else res(null);
    });
  }

  async function roep(fn, params) {
    try { return await API.call(fn, { p_token: S.token, ...params }); }
    catch (e) {
      if (e.code === 'SESSIE_VERLOPEN') { afmelden(true); }
      throw e;
    }
  }
  function afmelden(verlopen) {
    if (!verlopen && S.token) API.call('ll_logout', { p_token: S.token }).catch(() => {});
    API.sessie.del('toets-token');
    Object.assign(S, { token: null, leerling: null, toetsen: [], view: 'login', toets: null, afname: null, resultaat: null,
      fout: verlopen ? 'Je sessie is verlopen. Meld je opnieuw aan.' : '' });
    render();
  }
  async function laad() {
    const r = await roep('ll_toetsen', { p_seb: S.seb });
    S.leerling = r.leerling; S.toetsen = r.toetsen || []; S.sebOk = !!r.seb_ok;
  }

  // ---------- schermen
  function kop() {
    return `<header class="balk"><div class="schoollogo" role="img" aria-label="De Resonant"></div>
      <div class="logo">Toetsen wiskunde<small>${esc(CONFIG.ONDERTITEL || '')}</small></div>
      <div class="auteur" title="Gerard Walschap"><span class="auteur-foto" role="img" aria-label="Gerard Walschap"></span><span class="auteur-naam">Gerard Walschap</span></div>
      ${S.leerling ? `<div class="rechts"><span>${esc(S.leerling.voornaam)} ${esc(S.leerling.naam)}</span>
        ${S.view === 'toets' ? '' : '<button class="licht" data-a="afmelden">Afmelden</button>'}</div>` : ''}
    </header>`;
  }

  function sebBalk() {
    if (IN_SEB && S.seb) return '';
    if (IN_SEB) return `<div class="melding let">Je zit in Safe Exam Browser, maar deze versie geeft geen toetssleutel door.
      Vraag je leerkracht om Safe Exam Browser bij te werken.</div>`;
    return `<div class="kaart midden">
      <h2 style="margin-top:0">Open de toets in Safe Exam Browser</h2>
      <p>Toetsen maak je in <b>Safe Exam Browser</b>. Klik op de knop: Safe Exam Browser start en opent de toets.</p>
      <div class="knoppen"><a class="knop oranje" href="${esc(SEB_LINK)}">🔒 Start Safe Exam Browser</a></div>
      <p class="klein">Gebeurt er niets? Kijk of Safe Exam Browser op je laptop staat, of vraag het aan je leerkracht.</p></div>`;
  }

  function vLogin() {
    return `${sebBalk()}<div class="login kaart"${IN_SEB ? '' : ' style="margin-top:14px"'}>
      <h1>Aanmelden</h1>
      <p class="klein midden">Gebruik dezelfde gebruikersnaam en hetzelfde wachtwoord als voor de leerpaden.</p>
      ${S.fout ? `<div class="melding fout">${esc(S.fout)}</div>` : ''}
      <form id="loginform">
        <label for="gn">Gebruikersnaam</label><input type="text" id="gn" autocomplete="username" autocapitalize="none" spellcheck="false" required>
        <label for="pw">Wachtwoord</label><input type="password" id="pw" autocomplete="current-password" required>
        <div style="margin-top:16px"><button type="submit" style="width:100%" ${S.bezig ? 'disabled' : ''}>Aanmelden</button></div>
      </form></div>
      ${IN_SEB && S.seb ? '<p class="klein midden" style="margin-top:30px"><button class="link" data-a="sleutel">Leerkracht: Safe Exam Browser instellen</button></p>' : ''}`;
  }

  function vLijst() {
    const open = S.toetsen.filter(t => t.open && !(t.afname && t.afname.status === 'ingediend'));
    const klaar = S.toetsen.filter(t => t.afname && t.afname.status === 'ingediend');
    const kaart = (t) => {
      const bezig = t.afname && t.afname.status === 'bezig';
      const kanNiet = t.seb && !S.sebOk;
      return `<div class="kaart"><h2 style="margin-top:0">${esc(t.titel)}</h2>
        <p>${t.aantal} vragen${t.seb ? ' · in Safe Exam Browser' : ''}</p>
        ${t.info ? `<div class="melding info">${esc(t.info)}</div>` : ''}
        ${kanNiet ? `<div class="melding let">${IN_SEB ? 'Je zit niet in de juiste Safe Exam Browser-toetsomgeving. Sluit Safe Exam Browser en start opnieuw met de toetslink.' : 'Deze toets kan je enkel in Safe Exam Browser maken.'}</div>` : ''}
        <div class="knoppen" style="justify-content:flex-start"><button class="oranje" data-a="start" data-id="${t.id}" ${kanNiet ? 'disabled' : ''}>${bezig ? 'Ga verder met de toets' : 'Start de toets'}</button></div></div>`;
    };
    return `${sebBalk()}
      <h1>Mijn toetsen</h1>
      ${open.length ? open.map(kaart).join('') : '<div class="kaart"><p>Er staat nu geen toets voor jou open. Wacht tot je leerkracht de toets openzet en klik dan op <b>Vernieuwen</b>.</p></div>'}
      <div class="knoppen" style="justify-content:flex-start"><button class="licht" data-a="vernieuw">↻ Vernieuwen</button></div>
      ${klaar.length ? `<h2>Ingediend</h2><div class="kaart">${klaar.map(t => `<div class="testvraag" style="grid-template-columns:34px 1fr auto">
          <div class="vnr">✓</div><div><b>${esc(t.titel)}</b> <span class="klein">· ingediend op ${esc(Toets.datum(t.afname.ingediend))}</span>
            ${t.toon && t.afname.max ? ` · <b>${t.afname.score}/${t.afname.max}</b>` : ''}</div>
          <div>${t.toon ? `<button class="licht" data-a="bekijk" data-id="${t.afname.id}">Bekijk verbetering</button>` : '<span class="klein">resultaat volgt</span>'}</div></div>`).join('')}</div>` : ''}
      ${IN_SEB ? `<div class="knoppen" style="margin-top:30px"><a class="knop licht" href="${esc(AFSLUITEN)}">Safe Exam Browser afsluiten</a></div>` : ''}`;
  }

  function vToets() {
    const t = S.toets, a = S.afname;
    const n = a.vragen.filter((v, k) => Antwoord.isIngevuld(v.antw, a.antw[k])).length;
    const sets = new Set(); a.vragen.forEach(v => Antwoord.toetsen(v.antw, sets));
    let vorige = '', vorigeKop = '';
    return `<h1>${esc(t.titel)}</h1>
      ${t.info ? `<div class="melding info">${esc(t.info)}</div>` : ''}
      <div class="melding info" id="teller">${n} van ${a.vragen.length} vragen beantwoord. Je antwoorden worden bijgehouden tot je indient.</div>
      <div class="kaart">
      ${a.vragen.map((v, k) => {
        const kop = v.kop && v.kop !== vorigeKop ? v.kop : ''; if (kop) { vorigeKop = v.kop; vorige = ''; }
        const o = v.opdracht || 'Bereken.', toon = o !== vorige; vorige = o;
        return `${kop ? `<h2 class="instap-kop">${esc(kop)}</h2>` : ''}<div class="testvraag blok"><div class="vnr">${k + 1}.</div>
          <div class="inhoud-blok">${toon ? `<div class="klein">${esc(o)}</div>` : ''}
            <div class="opg">${W.opgave(v)}</div>${Antwoord.html('t' + k, v.antw, a.antw[k], false)}</div></div>`;
      }).join('')}
      ${sets.size ? `<div class="toetsenbord-plakker">${Antwoord.toetsenbord(sets)}</div>` : ''}
      <div class="knoppen"><button class="oranje" data-a="indienen">Toets indienen</button></div></div>`;
  }

  function vKlaar() {
    const r = S.resultaat;
    return `<div class="kaart midden">
      <h1>Je toets is ingediend ✓</h1>
      ${r.toon ? `<div class="score-groot">${r.score}/${r.max}</div>` : '<p>Je leerkracht bekijkt de resultaten. Je ziet je score later.</p>'}
      <div class="knoppen">${IN_SEB ? `<a class="knop oranje" href="${esc(AFSLUITEN)}">Safe Exam Browser afsluiten</a>` : ''}
        <button class="licht" data-a="lijst">Terug naar mijn toetsen</button></div></div>`;
  }

  function vVerbetering() {
    const r = S.resultaat;
    return `<div class="kaart midden"><h1 style="margin-top:0">${esc(r.titel)}</h1><div class="score-groot">${r.score}/${r.max}</div>
      <p class="klein">ingediend op ${esc(Toets.datum(r.ingediend))}</p>
      <div class="knoppen"><button class="licht" data-a="lijst">← Terug</button></div></div>
      <h2>Verbetering</h2>${Toets.verbeteringHTML(r.vragen, r.antwoorden)}`;
  }

  function render() {
    let inhoud = '';
    if (S.view === 'login') inhoud = vLogin();
    else if (S.view === 'lijst') inhoud = vLijst();
    else if (S.view === 'toets') inhoud = vToets();
    else if (S.view === 'klaar') inhoud = vKlaar();
    else if (S.view === 'verbetering') inhoud = vVerbetering();
    app.innerHTML = kop() + `<main>${inhoud}</main>`;
    W.renderIn(app);
    koppel();
  }

  // ---------- toets
  const sleutelAntw = (id) => `toets-antw-${id}`;
  function bewaar() { if (S.afname) API.sessie.set(sleutelAntw(S.afname.id), JSONX.stringify(S.afname.antw)); }
  function leesInvoer() { if (S.view !== 'toets' || !S.afname) return; S.afname.vragen.forEach((v, k) => Antwoord.lees('t' + k, v.antw, S.afname.antw[k])); bewaar(); }

  async function start(id) {
    const t = S.toetsen.find(x => x.id === id); if (!t) return;
    const bezig = t.afname && t.afname.status === 'bezig';
    if (!bezig) {
      const ok = await Toets.modaal('Toets starten?', `<p><b>${esc(t.titel)}</b> · ${t.aantal} vragen</p>
        <p>Je krijgt <b>één kans</b>. Zodra je start, telt je toets (ook als je de pagina sluit; je antwoorden blijven wel bewaard tot je indient).</p>
        <p>Neem een kladblad en een pen.</p>`, [['Nog niet', false, 'licht'], ['Start de toets', true, 'oranje']]);
      if (!ok) return;
    }
    const r = await roep('ll_toets_start', { p_toets: id, p_seb: S.seb, p_vragen: Toets.maak(t.programma, t.onderdelen, t.schudden) });
    let antw = null;
    try { antw = JSONX.parse(API.sessie.get(sleutelAntw(r.id))); } catch (e) { }
    if (!Array.isArray(antw) || antw.length !== r.vragen.length) antw = r.vragen.map(v => Antwoord.leeg(v.antw));
    S.toets = t; S.afname = { id: r.id, vragen: r.vragen, antw }; S.view = 'toets';
    render(); window.scrollTo(0, 0);
  }

  async function indienen() {
    leesInvoer();
    const a = S.afname;
    const resultaten = a.vragen.map((v, k) => Antwoord.nakijk(v.antw, a.antw[k]));
    const open = a.vragen.filter((v, k) => !Antwoord.isIngevuld(v.antw, a.antw[k])).length;
    const ongeldig = resultaten.filter(r => r.status === 'ongeldig').length;
    let w = '';
    if (open) w += `<div class="melding let">Je hebt nog <b>${open}</b> ${open === 1 ? 'vraag' : 'vragen'} niet (volledig) beantwoord.</div>`;
    if (ongeldig) w += `<div class="melding let"><b>${ongeldig}</b> ${ongeldig === 1 ? 'antwoord kan' : 'antwoorden kunnen'} niet gelezen worden en ${ongeldig === 1 ? 'telt' : 'tellen'} als fout. Kijk naar de tekst onder het invulvak.</div>`;
    const ok = await Toets.modaal('Toets indienen?', `${w}<p>Na het indienen kan je niets meer veranderen.</p>`, [['Terug naar de toets', false, 'licht'], ['Indienen', true, 'oranje']]);
    if (!ok) return;
    const { details, score } = Toets.verbeter(a.vragen, a.antw);
    try {
      const r = await roep('ll_toets_indienen', { p_afname: a.id, p_antwoorden: details, p_score: score, p_seb: S.seb });
      API.sessie.del(sleutelAntw(a.id));
      S.resultaat = r; S.view = 'klaar'; S.afname = null; S.toets = null;
      await laad().catch(() => {});
      render(); window.scrollTo(0, 0);
    } catch (e) { await Toets.modaal('Indienen mislukt', `<p>${esc(Toets.melding(e))}</p><p>Je antwoorden zijn bewaard. Probeer opnieuw.</p>`, [['OK', true]]); }
  }

  // De leerkracht stelt (eenmalig) de SEB-sleutel in: toets.html openen in SEB met het toetsbestand.
  async function sleutelInstellen() {
    const pw = await Toets.modaal('Safe Exam Browser instellen', `<p>Je opende deze pagina in Safe Exam Browser met het toetsbestand (toets.seb).
      Bewaar de sleutel van deze omgeving: daarna aanvaarden SEB-toetsen enkel nog deze omgeving.</p>
      <p class="klein">Sleutel: <code>${esc(String(S.seb).slice(0, 16))}…</code></p>
      <label for="lkpw">Leerkrachtwachtwoord</label><input type="password" id="lkpw">`,
      [['Annuleren', null, 'licht'], ['Sleutel bewaren', (m) => m.querySelector('#lkpw').value, 'oranje']]);
    if (!pw) return;
    try {
      const r = await API.call('lk_login', { p_wachtwoord: pw });
      await API.call('lk_seb_sleutel', { p_token: r.token, p_sleutel: S.seb });
      API.call('lk_logout', { p_token: r.token }).catch(() => {});
      await Toets.modaal('Klaar', '<p>De Safe Exam Browser-sleutel is bewaard. Leerlingen kunnen nu SEB-toetsen maken.</p>', [['OK', true]]);
    } catch (e) { await Toets.modaal('Dat lukte niet', `<p>${esc(Toets.melding(e))}</p>`, [['OK', true]]); }
  }

  // ---------- events
  function koppel() {
    const f = document.getElementById('loginform');
    if (f) f.onsubmit = async (e) => {
      e.preventDefault();
      S.bezig = true; S.fout = ''; f.querySelector('button').disabled = true;
      try {
        const r = await API.call('ll_login', { p_gebruikersnaam: document.getElementById('gn').value, p_wachtwoord: document.getElementById('pw').value });
        S.token = r.token; API.sessie.set('toets-token', r.token);
        await laad(); S.view = 'lijst';
      } catch (err) { S.fout = Toets.melding(err); }
      S.bezig = false; render();
    };

    if (S.view === 'toets' && S.afname) {
      const a = S.afname;
      const tel = () => {
        const n = a.vragen.filter((v, k) => Antwoord.isIngevuld(v.antw, a.antw[k])).length;
        const el = document.getElementById('teller');
        if (el) el.textContent = `${n} van ${a.vragen.length} vragen beantwoord. Je antwoorden worden bijgehouden tot je indient.`;
        bewaar();
      };
      const alle = a.vragen.map((v, k) => Antwoord.koppel('t' + k, v.antw, a.antw[k], { bijWijziging: tel, bijEnter: () => {} }));
      alle.forEach((velden, k) => { const l = velden[velden.length - 1]; if (l) l.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const n = alle.slice(k + 1).find(x => x.length); if (n) n[0].focus(); } }); });
    }
    Antwoord.koppelToetsenbord(app);

    app.querySelectorAll('[data-a]').forEach(el => el.onclick = async () => {
      const a = el.dataset.a;
      try {
        if (a === 'afmelden') return afmelden(false);
        if (a === 'vernieuw') { el.disabled = true; await laad(); return render(); }
        if (a === 'start') { el.disabled = true; try { return await start(+el.dataset.id); } finally { el.disabled = false; } }
        if (a === 'indienen') return await indienen();
        if (a === 'lijst') { await laad(); S.view = 'lijst'; S.resultaat = null; render(); return window.scrollTo(0, 0); }
        if (a === 'bekijk') { S.resultaat = await roep('ll_toets_bekijken', { p_afname: +el.dataset.id }); S.view = 'verbetering'; render(); return window.scrollTo(0, 0); }
        if (a === 'sleutel') return await sleutelInstellen();
      } catch (e) {
        if (e.code !== 'SESSIE_VERLOPEN') await Toets.modaal('Dat lukte niet', `<p>${esc(Toets.melding(e))}</p>`, [['OK', true]]);
        if (S.token && S.view === 'lijst') { await laad().catch(() => {}); render(); }
      }
    });
  }

  // ---------- start
  (async () => {
    S.seb = await leesSleutel();
    if (S.token) {
      try {
        await laad(); S.view = 'lijst';
        // een lopende toets meteen weer openen (bv. na herladen of na een crash)
        const bezig = S.toetsen.find(t => t.afname && t.afname.status === 'bezig' && (!t.seb || S.sebOk));
        if (bezig) { render(); return await start(bezig.id); }
      } catch (e) { API.sessie.del('toets-token'); S.token = null; S.view = 'login'; }
    }
    render();
  })();
})();
