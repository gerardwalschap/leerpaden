// Leerkrachtpagina voor de toetsen in Safe Exam Browser (toetsen.html).
// Een toets = vragen uit één bestaand leerpad. Wie aan dat leerpad gekoppeld is, krijgt de toets
// (eventueel beperkt tot bepaalde klassen). De leerpaden zelf veranderen niet.
(() => {
  const app = document.getElementById('app');
  const esc = W.esc;
  const pad = location.pathname.replace(/[^/]*$/, '');
  const TOETS_URL = location.origin + pad + 'toets.html';
  const SEB_LINK = (location.protocol === 'https:' ? 'sebs://' : 'seb://') + location.host + pad + 'toets.seb';

  const S = {
    token: API.sessie.get('lk-token'), view: 'login', fout: '',
    data: null, bewerk: null, toets: null, rijen: null, puntenOp: null,
  };
  // Vanuit een leerpad op leerkracht.html: ?nieuw=<leerpad>, ?bewerk=<id> of ?resultaten=<id>. Daarna terug naar dat leerpad.
  const URLP = new URLSearchParams(location.search);
  const VAN = { nieuw: URLP.get('nieuw'), bewerk: +URLP.get('bewerk') || null, resultaten: +URLP.get('resultaten') || null, prog: null };
  // Geopend in een apart venster vanuit het leerpad? Dan gewoon dit venster sluiten (het leerpad staat nog open in het andere).
  const terugNaarLeerpad = () => {
    if (window.opener && !window.opener.closed) { window.close(); if (!window.closed) location.href = 'leerkracht.html?prog=' + encodeURIComponent(VAN.prog); return; }
    location.href = 'leerkracht.html?prog=' + encodeURIComponent(VAN.prog);
  };

  async function roep(fn, params = {}) {
    try { return await API.call(fn, { p_token: S.token, ...params }); }
    catch (e) {
      if (e.code === 'SESSIE_VERLOPEN') { API.sessie.del('lk-token'); S.token = null; S.view = 'login'; S.fout = 'Je sessie is verlopen. Meld je opnieuw aan.'; render(); }
      throw e;
    }
  }
  async function laad() {
    // De databank moet de leerpaden kennen (zoals op de leerkrachtpagina).
    await roep('lk_programmas', { p_lijst: Leerpaden.lijst.map(p => ({ code: p.code, titel: p.titel, eenmalig: !!p.eenmalig })) }).catch(() => {});
    S.data = await roep('lk_toetsen');
  }
  const progTitel = (code) => { const P = Leerpaden.vind(code); return P ? (P.icoon ? P.icoon + ' ' : '') + P.titel + (P.ondertitel ? ` (${P.ondertitel})` : '') : code; };

  // ---------- schermen
  function kop() {
    return `<header class="balk"><div class="schoollogo" role="img" aria-label="De Resonant"></div>
      <div class="logo">Toetsen in Safe Exam Browser<small>Leerkracht · ${esc(CONFIG.ONDERTITEL || '')}</small></div>
      <div class="auteur" title="Gerard Walschap"><span class="auteur-foto" role="img" aria-label="Gerard Walschap"></span><span class="auteur-naam">Gerard Walschap</span></div>
      ${S.token ? `<div class="rechts">
        ${VAN.prog ? `<button class="licht" data-a="terug">${window.opener ? '✕ Sluiten' : '← Terug naar ' + esc(progTitel(VAN.prog))}</button>` : ''}
        ${S.view !== 'lijst' ? '<button class="licht" data-a="lijst">← Alle toetsen</button>' : ''}
        <a class="knop licht" href="leerkracht.html">Leerpaden</a>
        <button class="licht" data-a="afmelden">Afmelden</button></div>` : ''}
    </header>`;
  }

  function vLogin() {
    return `<div class="login kaart"><h1>Leerkracht</h1>
      ${S.fout ? `<div class="melding fout">${esc(S.fout)}</div>` : ''}
      <form id="loginform"><label for="pw">Wachtwoord</label><input type="password" id="pw" required autocomplete="current-password">
      <div style="margin-top:16px"><button type="submit" style="width:100%">Aanmelden</button></div></form></div>`;
  }

  function sebKaart() {
    const s = S.data.seb || {};
    return `<div class="kaart">
      <h2 style="margin-top:0">🔒 Safe Exam Browser</h2>
      ${s.aanwezig
        ? `<div class="melding ok">✓ De SEB-sleutel is ingesteld (${esc(Toets.datum(s.ingesteld))}). SEB-toetsen werken enkel in die omgeving.</div>`
        : `<div class="melding let"><b>Nog niet ingesteld.</b> Doe dit één keer: open op een laptop met Safe Exam Browser de toetslink hieronder,
            klik onderaan de aanmeldpagina op <i>Leerkracht: Safe Exam Browser instellen</i> en geef je leerkrachtwachtwoord.</div>`}
      <p><b>Toetslink voor leerlingen</b> (bv. in Smartschool zetten): <span class="seb-link">${esc(SEB_LINK)}</span>
        <button class="licht" data-a="kopieer" data-tekst="${esc(SEB_LINK)}">Kopieer</button></p>
      <p class="klein">Werkt de link niet? Leerlingen kunnen ook het bestand <a href="toets.seb" download>toets.seb</a> downloaden en openen.
        Zonder Safe Exam Browser: <a href="${esc(TOETS_URL)}" target="_blank">${esc(TOETS_URL)}</a> (enkel voor toetsen waar SEB niet verplicht is).</p>
      ${s.aanwezig ? '<p class="klein"><button class="link" data-a="sleutelwis">SEB-sleutel wissen</button> (bv. na een nieuw toets.seb-bestand; stel hem daarna opnieuw in)</p>' : ''}
    </div>`;
  }

  function vLijst() {
    const L = S.data.toetsen;
    return `${sebKaart()}
      <div class="knoppen" style="justify-content:space-between;align-items:center"><h1 style="margin:0">Toetsen</h1>
        <button class="oranje" data-a="nieuw">+ Nieuwe toets</button></div>
      ${L.length ? L.map(t => `<div class="kaart">
        <div class="toets-kaart-kop"><h2>${esc(t.titel)}</h2>
          ${t.open ? '<span class="etiket groen">● Open</span>' : '<span class="etiket grijs">Dicht</span>'}
          ${t.seb ? '<span class="etiket blauw">🔒 SEB</span>' : '<span class="etiket oranje">zonder SEB</span>'}
          ${t.toon ? '<span class="etiket blauw">resultaat zichtbaar</span>' : ''}</div>
        <p class="klein">${esc(progTitel(t.programma))} · ${t.aantal} vragen · ${t.leerlingen} leerlingen${t.klassen.length ? ' (' + t.klassen.map(esc).join(', ') + ')' : ''}
          · <b>${t.ingediend}</b> ingediend${t.bezig ? `, <b>${t.bezig}</b> bezig` : ''}</p>
        <div class="knoppen" style="justify-content:flex-start">
          <button class="${t.open ? 'licht' : 'oranje'}" data-a="open" data-id="${t.id}" data-w="${t.open ? 0 : 1}">${t.open ? 'Toets sluiten' : 'Toets openzetten'}</button>
          <button data-a="resultaten" data-id="${t.id}">Resultaten</button>
          <button class="licht" data-a="bewerk" data-id="${t.id}">Bewerken</button>
          <button class="licht" data-a="kopie" data-id="${t.id}">Kopie maken</button>
          <button class="licht" data-a="verwijder" data-id="${t.id}">Verwijderen</button></div></div>`).join('')
        : '<div class="kaart"><p>Nog geen toetsen. Klik op <b>+ Nieuwe toets</b>.</p></div>'}`;
  }

  // ---------- bewerken
  function nieuweBewerk(t) {
    return t ? { id: t.id, titel: t.titel, programma: t.programma, info: t.info, klassen: t.klassen.slice(), seb: t.seb, toon: t.toon, schudden: t.schudden,
        aantallen: Object.fromEntries(t.onderdelen.map(o => [o.deel + '|' + o.soort, o.aantal])) }
      : { id: null, titel: '', programma: '', info: '', klassen: [], seb: true, toon: false, schudden: false, aantallen: {} };
  }
  function onderdelen(b) {
    const uit = [];
    for (const d of Toets.soorten(b.programma)) for (const s of d.soorten) {
      const n = +b.aantallen[d.nr + '|' + s.k] || 0; if (n > 0) uit.push({ deel: d.nr, soort: s.k, aantal: n });
    }
    return uit;
  }
  function vBewerk() {
    const b = S.bewerk;
    const metLeerlingen = Leerpaden.lijst.filter(p => (S.data.leerpaden[p.code] || {}).leerlingen && !p.instaptoets);
    const zonder = Leerpaden.lijst.filter(p => !(S.data.leerpaden[p.code] || {}).leerlingen && !p.instaptoets);
    const opt = (p) => `<option value="${esc(p.code)}" ${p.code === b.programma ? 'selected' : ''}>${esc(progTitel(p.code))}</option>`;
    const info = S.data.leerpaden[b.programma] || { leerlingen: 0, klassen: [] };
    const delen = b.programma ? Toets.soorten(b.programma) : [];
    const totaal = onderdelen(b).reduce((s, o) => s + o.aantal, 0);
    return `<h1>${b.id ? 'Toets bewerken' : 'Nieuwe toets'}</h1>
      <div class="kaart toets-form">
        <label for="titel">Titel (zien de leerlingen)</label><input type="text" id="titel" value="${esc(b.titel)}" placeholder="bv. Toets stelsels deel 1–3">
        <label for="prog">Leerpad</label>
        <select id="prog"><option value="">— kies een leerpad —</option>
          <optgroup label="Leerpaden met gekoppelde leerlingen">${metLeerlingen.map(opt).join('')}</optgroup>
          <optgroup label="Nog zonder leerlingen">${zonder.map(opt).join('')}</optgroup></select>
        ${b.programma ? `<p class="klein">Alle leerlingen die aan dit leerpad gekoppeld zijn, krijgen de toets: nu <b>${info.leerlingen}</b>.</p>
          ${(info.klassen || []).length > 1 ? `<label>Enkel voor deze klassen <span class="klein">(niets aangevinkt = alle gekoppelde leerlingen)</span></label>
            ${info.klassen.map(k => `<label class="inline"><input type="checkbox" class="klas" value="${esc(k)}" ${b.klassen.includes(k) ? 'checked' : ''}> ${esc(k)}</label>`).join('')}` : ''}` : ''}
        <label for="info">Afspraken voor de leerlingen <span class="klein">(optioneel, bv. "Rekenmachine toegestaan. Rond af op 2 decimalen.")</span></label>
        <textarea id="info" rows="2">${esc(b.info)}</textarea>
        <label>Instellingen</label>
        <label class="inline"><input type="checkbox" id="seb" ${b.seb ? 'checked' : ''}> enkel in Safe Exam Browser</label>
        <label class="inline"><input type="checkbox" id="schudden" ${b.schudden ? 'checked' : ''}> vragen door elkaar</label>
        <label class="inline"><input type="checkbox" id="toon" ${b.toon ? 'checked' : ''}> leerling ziet meteen score + verbetering</label>
      </div>
      ${b.programma ? `<h2>Vragen kiezen <span class="etiket ${totaal ? 'oranje' : 'grijs'}" id="totaal">${totaal} vragen</span></h2>
        <p class="klein">Kies per deel welke soorten vragen en hoeveel. Elke leerling krijgt andere getallen (zoals bij de testen in het leerpad).</p>
        ${delen.map(d => {
          const n = d.soorten.reduce((s, x) => s + (+b.aantallen[d.nr + '|' + x.k] || 0), 0);
          return `<details class="toets-deel" ${n ? 'open' : ''}><summary>Deel ${d.nr}: ${esc(d.titel)} <span class="etiket ${n ? 'oranje' : 'grijs'} teller">${n}</span></summary>
            ${d.soorten.map(s => { const w = +b.aantallen[d.nr + '|' + s.k] || 0; return `<div class="soortrij ${w ? 'gekozen' : ''}"><span>${esc(s.naam)}</span>
              <input type="number" min="0" max="20" class="aantal" data-k="${d.nr}|${esc(s.k)}" value="${w || ''}" placeholder="0"></div>`; }).join('')}
            <div class="deelknoppen">${d.test.length ? `<button class="licht" data-a="zoalstest" data-nr="${d.nr}">Zoals de test van dit deel</button>` : ''}
              <button class="licht" data-a="deelleeg" data-nr="${d.nr}">Alles op 0</button></div></details>`;
        }).join('')}` : ''}
      <div class="knoppen" style="justify-content:flex-end">
        ${b.programma ? '<button class="licht" data-a="voorbeeld">👁 Voorbeeld</button>' : ''}
        <button class="licht" data-a="${VAN.prog ? 'terug' : 'lijst'}">Annuleren</button><button class="oranje" data-a="bewaar">Bewaren</button></div>`;
  }
  function leesBewerk() {
    const b = S.bewerk; if (!b || S.view !== 'bewerk') return;
    const v = (id) => document.getElementById(id);
    if (v('titel')) b.titel = v('titel').value;
    if (v('info')) b.info = v('info').value;
    if (v('seb')) { b.seb = v('seb').checked; b.toon = v('toon').checked; b.schudden = v('schudden').checked; }
    if (document.querySelector('.klas')) b.klassen = [...document.querySelectorAll('.klas:checked')].map(x => x.value);
    document.querySelectorAll('.aantal').forEach(x => { b.aantallen[x.dataset.k] = Math.max(0, Math.min(20, +x.value || 0)); });
  }

  // ---------- resultaten
  function vResultaten() {
    const t = S.toets, R = S.rijen;
    const ingediend = R.filter(r => r.status === 'ingediend');
    const op = S.puntenOp || t.aantal;
    const punten = (r) => r.max ? Math.round(10 * op * r.score / r.max) / 10 : null;
    const gem = ingediend.length ? Math.round(10 * ingediend.reduce((s, r) => s + punten(r), 0) / ingediend.length) / 10 : null;
    return `<div class="toets-kaart-kop"><h1 style="margin:0">${esc(t.titel)}</h1>
        ${t.open ? '<span class="etiket groen">● Open</span>' : '<span class="etiket grijs">Dicht</span>'}</div>
      <p class="klein">${esc(progTitel(t.programma))} · ${t.aantal} vragen · ${ingediend.length} van ${R.length} ingediend${gem !== null ? ` · gemiddelde ${String(gem).replace('.', ',')}/${op}` : ''}</p>
      <div class="knoppen" style="justify-content:flex-start;align-items:center">
        <button class="${t.open ? 'licht' : 'oranje'}" data-a="open" data-id="${t.id}" data-w="${t.open ? 0 : 1}">${t.open ? 'Toets sluiten' : 'Toets openzetten'}</button>
        <button class="licht" data-a="toon" data-w="${t.toon ? 0 : 1}">${t.toon ? 'Resultaat verbergen voor leerlingen' : 'Resultaat + verbetering vrijgeven aan leerlingen'}</button>
        <button class="licht" data-a="vernieuwres">↻ Vernieuwen</button>
        <span>Punten op <input type="number" id="puntenop" min="1" value="${op}" style="width:70px"></span>
        <button class="licht" data-a="csv">⬇ CSV (Excel)</button></div>
      <div class="kaart tabelwrap"><table class="lijst">
        <tr><th>Leerling</th><th>Klas</th><th>Status</th><th class="sc">Score</th><th class="sc">Op ${op}</th><th>Ingediend</th><th></th></tr>
        ${R.map(r => `<tr><td>${esc(r.naam)} ${esc(r.voornaam)}</td><td>${esc(r.klas)}</td>
          <td>${r.status === 'ingediend' ? '<span class="etiket groen">ingediend</span>' : r.status === 'bezig' ? '<span class="etiket oranje">bezig</span>' : '<span class="etiket grijs">niet gestart</span>'}</td>
          <td class="sc">${r.status === 'ingediend' ? `${r.score}/${r.max}` : ''}</td>
          <td class="sc"><b>${r.status === 'ingediend' ? String(punten(r)).replace('.', ',') : ''}</b></td>
          <td class="klein">${r.ingediend ? esc(Toets.datum(r.ingediend)) : r.gestart ? 'gestart ' + esc(Toets.datum(r.gestart)) : ''}</td>
          <td style="white-space:nowrap">${r.afname ? `${r.status === 'ingediend' ? `<button class="licht" data-a="afname" data-id="${r.afname}">Bekijk</button>` : ''}
            <button class="licht" data-a="wis" data-id="${r.afname}" title="De leerling krijgt een nieuwe kans met nieuwe vragen">Nieuwe kans</button>` : ''}</td></tr>`).join('')}
      </table></div>`;
  }

  function csv() {
    const t = S.toets, op = S.puntenOp || t.aantal;
    const r2 = (x) => String(Math.round(10 * x) / 10).replace('.', ',');
    const regels = [['Naam', 'Voornaam', 'Klas', 'Status', 'Score', 'Max', `Op ${op}`, 'Ingediend'].join(';')]
      .concat(S.rijen.map(r => [r.naam, r.voornaam, r.klas, r.status || 'niet gestart', r.score ?? '', r.max ?? '',
        r.max ? r2(op * r.score / r.max) : '', r.ingediend ? Toets.datum(r.ingediend) : ''].map(x => `"${String(x).replace(/"/g, '""')}"`).join(';')));
    const blob = new Blob(['﻿' + regels.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `Toets_${t.titel.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_')}.csv`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function render() {
    let inhoud = '';
    if (S.view === 'login') inhoud = vLogin();
    else if (S.view === 'lijst') inhoud = vLijst();
    else if (S.view === 'bewerk') inhoud = vBewerk();
    else if (S.view === 'resultaten') inhoud = vResultaten();
    app.innerHTML = kop() + `<main>${inhoud}</main>`;
    W.renderIn(app);
    koppel();
  }

  async function openResultaten(id) {
    S.toets = S.data.toetsen.find(t => t.id === id);
    S.rijen = (await roep('lk_toets_resultaten', { p_id: id })).rijen;
    S.view = 'resultaten'; render(); window.scrollTo(0, 0);
  }

  async function naarGevraagd() {
    if (VAN.nieuw && Leerpaden.vind(VAN.nieuw)) {
      VAN.prog = VAN.nieuw; S.bewerk = nieuweBewerk(null); S.bewerk.programma = VAN.nieuw; S.view = 'bewerk';
    } else if (VAN.bewerk || VAN.resultaten) {
      const t = S.data.toetsen.find(x => x.id === (VAN.bewerk || VAN.resultaten));
      if (!t) return;
      VAN.prog = t.programma;
      if (VAN.bewerk) { S.bewerk = nieuweBewerk(t); S.view = 'bewerk'; }
      else { S.toets = t; S.rijen = (await roep('lk_toets_resultaten', { p_id: t.id })).rijen; S.view = 'resultaten'; }
    }
    VAN.nieuw = VAN.bewerk = VAN.resultaten = null;
    history.replaceState(null, '', location.pathname);
  }

  // ---------- events
  function koppel() {
    const f = document.getElementById('loginform');
    if (f) f.onsubmit = async (e) => {
      e.preventDefault();
      try {
        const r = await API.call('lk_login', { p_wachtwoord: document.getElementById('pw').value });
        S.token = r.token; API.sessie.set('lk-token', r.token); S.fout = '';
        await laad(); S.view = 'lijst'; await naarGevraagd();
      } catch (err) { S.fout = Toets.melding(err); }
      render();
    };
    const prog = document.getElementById('prog');
    if (prog) prog.onchange = () => { leesBewerk(); S.bewerk.programma = prog.value; S.bewerk.aantallen = {}; S.bewerk.klassen = []; render(); };
    document.querySelectorAll('.aantal').forEach(x => x.oninput = () => {
      leesBewerk();
      const tot = onderdelen(S.bewerk).reduce((s, o) => s + o.aantal, 0);
      const el = document.getElementById('totaal'); if (el) { el.textContent = tot + ' vragen'; el.className = 'etiket ' + (tot ? 'oranje' : 'grijs'); }
      x.closest('.soortrij').classList.toggle('gekozen', +x.value > 0);
      const det = x.closest('details'), n = [...det.querySelectorAll('.aantal')].reduce((s, y) => s + (+y.value || 0), 0);
      const t = det.querySelector('.teller'); t.textContent = n; t.className = 'etiket teller ' + (n ? 'oranje' : 'grijs');
    });
    const po = document.getElementById('puntenop');
    if (po) po.onchange = () => { S.puntenOp = Math.max(1, +po.value || S.toets.aantal); render(); };

    app.querySelectorAll('[data-a]').forEach(el => el.onclick = async () => {
      const a = el.dataset.a, id = +el.dataset.id;
      try {
        if (a === 'afmelden') { API.call('lk_logout', { p_token: S.token }).catch(() => {}); API.sessie.del('lk-token'); S.token = null; S.view = 'login'; return render(); }
        if (a === 'terug') return terugNaarLeerpad();
        if (a === 'lijst') { VAN.prog = null; await laad(); S.view = 'lijst'; S.bewerk = null; render(); return window.scrollTo(0, 0); }
        if (a === 'kopieer') { await navigator.clipboard.writeText(el.dataset.tekst).catch(() => {}); el.textContent = '✓ Gekopieerd'; return; }
        if (a === 'sleutelwis') {
          const ok = await Toets.modaal('SEB-sleutel wissen?', '<p>SEB-toetsen kunnen dan pas weer starten nadat je de sleutel opnieuw instelt in Safe Exam Browser.</p>', [['Annuleren', false, 'licht'], ['Wissen', true, 'rood']]);
          if (ok) { await roep('lk_seb_sleutel', { p_sleutel: null }); await laad(); render(); } return;
        }
        if (a === 'nieuw') { S.bewerk = nieuweBewerk(null); S.view = 'bewerk'; render(); return window.scrollTo(0, 0); }
        if (a === 'bewerk' || a === 'kopie') {
          const t = S.data.toetsen.find(x => x.id === id); S.bewerk = nieuweBewerk(t);
          if (a === 'kopie') { S.bewerk.id = null; S.bewerk.titel = t.titel + ' (kopie)'; }
          S.view = 'bewerk'; render(); return window.scrollTo(0, 0);
        }
        if (a === 'zoalstest' || a === 'deelleeg') {
          leesBewerk(); const d = Toets.soorten(S.bewerk.programma).find(x => x.nr === +el.dataset.nr);
          d.soorten.forEach(s => { S.bewerk.aantallen[d.nr + '|' + s.k] = 0; });
          if (a === 'zoalstest') d.test.forEach(([s, n]) => { S.bewerk.aantallen[d.nr + '|' + s] = (S.bewerk.aantallen[d.nr + '|' + s] || 0) + n; });
          return render();
        }
        if (a === 'voorbeeld') {
          leesBewerk(); const o = onderdelen(S.bewerk);
          if (!o.length) return Toets.modaal('Voorbeeld', '<p>Kies eerst vragen.</p>', [['OK', true]]);
          const v = Toets.maak(S.bewerk.programma, o, S.bewerk.schudden);
          return Toets.modaal('Voorbeeld (één willekeurige reeks)', `<div style="max-height:65vh;overflow:auto">${Toets.verbeteringHTML(v, v.map(() => ({ juist: true })))}</div>`, [['Sluiten', true]]);
        }
        if (a === 'bewaar') {
          leesBewerk(); const b = S.bewerk;
          el.disabled = true;
          await roep('lk_toets_bewaar', { p_id: b.id, p_titel: b.titel, p_programma: b.programma, p_info: b.info, p_onderdelen: onderdelen(b),
            p_klassen: b.klassen, p_seb: b.seb, p_toon: b.toon, p_schudden: b.schudden });
          if (VAN.prog) return terugNaarLeerpad();
          await laad(); S.view = 'lijst'; S.bewerk = null; render(); return window.scrollTo(0, 0);
        }
        if (a === 'open') {
          await roep('lk_toets_zet', { p_id: id, p_open: el.dataset.w === '1', p_toon: null });
          await laad();
          if (S.view === 'resultaten') return openResultaten(id);
          return render();
        }
        if (a === 'toon') { await roep('lk_toets_zet', { p_id: S.toets.id, p_open: null, p_toon: el.dataset.w === '1' }); await laad(); return openResultaten(S.toets.id); }
        if (a === 'verwijder') {
          const t = S.data.toetsen.find(x => x.id === id);
          const ok = await Toets.modaal('Toets verwijderen?', `<p><b>${esc(t.titel)}</b> en alle ${t.ingediend + t.bezig} afnames (antwoorden en scores) worden gewist. Dit kan je niet ongedaan maken.</p>`, [['Annuleren', false, 'licht'], ['Verwijderen', true, 'rood']]);
          if (ok) { await roep('lk_toets_verwijder', { p_id: id }); await laad(); render(); } return;
        }
        if (a === 'resultaten') { S.puntenOp = null; return openResultaten(id); }
        if (a === 'vernieuwres') { await laad(); return openResultaten(S.toets.id); }
        if (a === 'csv') return csv();
        if (a === 'afname') {
          const r = await roep('lk_toets_afname', { p_afname: id });
          return Toets.modaal(`${esc(r.leerling.voornaam)} ${esc(r.leerling.naam)} · ${r.score}/${r.max}`,
            `<p class="klein">${esc(r.leerling.klas)} · ingediend op ${esc(Toets.datum(r.ingediend))}</p><div style="max-height:65vh;overflow:auto">${Toets.verbeteringHTML(r.vragen, r.antwoorden)}</div>`, [['Sluiten', true]]);
        }
        if (a === 'wis') {
          const ok = await Toets.modaal('Nieuwe kans geven?', '<p>De afname van deze leerling (antwoorden en score) wordt gewist. Staat de toets open, dan kan de leerling hem opnieuw maken, met nieuwe vragen.</p>', [['Annuleren', false, 'licht'], ['Nieuwe kans', true, 'oranje']]);
          if (ok) { await roep('lk_toets_afname_wissen', { p_afname: id }); await laad(); return openResultaten(S.toets.id); } return;
        }
      } catch (e) {
        el.disabled = false;
        if (e.code !== 'SESSIE_VERLOPEN') await Toets.modaal('Dat lukte niet', `<p>${esc(Toets.melding(e))}</p>`, [['OK', true]]);
      }
    });
  }

  (async () => {
    if (S.token) { try { await laad(); S.view = 'lijst'; } catch (e) { API.sessie.del('lk-token'); S.token = null; S.view = 'login'; } }
    if (S.view === 'lijst') await naarGevraagd();
    render();
  })();
})();
