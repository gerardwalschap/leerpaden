-- Dec 2026: remediëring klaarzetten zonder dat de leerling ze ziet.
-- Toegepast via de Supabase-connector (migratie "remediering_zichtbaar").
-- inschrijvingen.zichtbaar (standaard true). Leerling ziet/gebruikt enkel zichtbare koppelingen
-- (_programmas_van, _ingeschreven, _toets_voor). Leerkracht: lk_alle_leerlingen geeft 'verborgen',
-- lk_zichtbaar(token, leerling, programma, zichtbaar, koppel) zet het vinkje (of koppelt meteen verborgen).
alter table inschrijvingen add column if not exists zichtbaar boolean not null default true;
