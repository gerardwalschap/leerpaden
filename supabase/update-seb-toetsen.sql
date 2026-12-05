-- Update december 2026: TOETSEN IN SAFE EXAM BROWSER (los van de leerpaden).
-- Eenmalig uitvoeren in Supabase → SQL Editor → New query → plakken → Run.
-- Er verandert niets aan de bestaande leerpaden: dit voegt enkel nieuwe tabellen en functies toe.
--
-- * De leerkracht stelt op toetsen.html een toets samen uit vragen van de bestaande leerpaden
--   (één leerpad → deel → soort vraag → aantal) en zet de toets open of dicht.
--   Elke leerling die aan dat leerpad gekoppeld is, krijgt de toets automatisch
--   (optioneel te beperken tot bepaalde klassen, bv. enkel 7VJHOa).
-- * Leerlingen maken de toets op toets.html, in Safe Exam Browser (SEB). Elke leerling krijgt
--   zijn eigen vragen en ÉÉN kans (de leerkracht kan een afname wissen = nieuwe kans).
-- * SEB-controle: SEB geeft de pagina een sleutel (Config Key gehasht met de pagina-URL).
--   De leerkracht stelt die sleutel één keer in door toets.html zelf in SEB te openen.
--   Een toets met "SEB verplicht" start en wordt enkel aanvaard met precies die sleutel.

create table if not exists toetsen (
  id             bigserial primary key,
  titel          text not null,
  programma      text not null references programmas(code) on delete cascade on update cascade,
  info           text not null default '',
  onderdelen     jsonb not null default '[]'::jsonb,   -- [{deel, soort, aantal}] uit het leerpad 'programma'
  klassen        text[] not null default '{}',          -- leeg = alle gekoppelde leerlingen
  open           boolean not null default false,
  seb            boolean not null default true,         -- enkel in Safe Exam Browser
  toon_resultaat boolean not null default false,        -- leerling ziet score + verbetering
  schudden       boolean not null default false,
  aangemaakt     timestamptz not null default now()
);

create table if not exists toets_afnames (
  id          bigserial primary key,
  toets_id    bigint not null references toetsen(id) on delete cascade,
  leerling_id uuid   not null references leerlingen(id) on delete cascade,
  vragen      jsonb  not null,
  antwoorden  jsonb,
  score       int,
  max_score   int,
  status      text   not null default 'bezig',
  gestart     timestamptz not null default now(),
  ingediend   timestamptz,
  unique (toets_id, leerling_id)
);

create table if not exists toets_instellingen (
  id          int primary key default 1 check (id = 1),
  seb_sleutel text,
  ingesteld   timestamptz
);
insert into toets_instellingen (id) values (1) on conflict do nothing;

alter table toetsen            enable row level security;
alter table toets_afnames      enable row level security;
alter table toets_instellingen enable row level security;

-- ---------- hulp -------------------------------------------------------

create or replace function _toets_seb(t toetsen, p_seb text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare s text;
begin
  if not t.seb then return; end if;
  select seb_sleutel into s from toets_instellingen where id = 1;
  if s is null then raise exception 'SEB_NIET_INGESTELD'; end if;
  if p_seb is null or p_seb = '' then raise exception 'GEEN_SEB'; end if;
  if lower(p_seb) <> lower(s) then raise exception 'SEB_SLEUTEL_FOUT'; end if;
end $$;

create or replace function _toets_aantal(o jsonb) returns int
language sql immutable as $$
  select coalesce(sum(greatest(0, (x->>'aantal')::int)), 0)::int from jsonb_array_elements(coalesce(o, '[]'::jsonb)) x;
$$;

-- Hoort leerling v bij toets t? Gekoppeld aan het leerpad (en eventueel in een van de gekozen klassen).
create or replace function _toets_voor(t toetsen, v uuid) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select exists (select 1 from inschrijvingen i join leerlingen l on l.id = i.leerling_id
                  where i.leerling_id = v and i.programma = t.programma and l.actief
                    and (cardinality(t.klassen) = 0 or l.klas = any(t.klassen)));
$$;

-- ---------- leerling ---------------------------------------------------

create or replace function ll_toetsen(p_token uuid, p_seb text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v uuid := _leerling(p_token); l leerlingen; s text;
begin
  select * into l from leerlingen where id = v;
  select seb_sleutel into s from toets_instellingen where id = 1;
  return jsonb_build_object(
    'leerling', jsonb_build_object('voornaam', l.voornaam, 'naam', l.naam, 'klas', l.klas, 'gebruikersnaam', l.gebruikersnaam),
    'seb_ok', s is not null and p_seb is not null and lower(p_seb) = lower(s),
    'toetsen', coalesce((select jsonb_agg(jsonb_build_object(
        'id', t.id, 'titel', t.titel, 'programma', t.programma, 'info', t.info, 'open', t.open, 'seb', t.seb, 'onderdelen', t.onderdelen,
        'aantal', _toets_aantal(t.onderdelen), 'toon', t.toon_resultaat, 'schudden', t.schudden,
        'afname', (select jsonb_build_object('id', a.id, 'status', a.status, 'gestart', a.gestart, 'ingediend', a.ingediend,
                     'score', case when t.toon_resultaat then a.score end, 'max', case when t.toon_resultaat then a.max_score end)
                   from toets_afnames a where a.toets_id = t.id and a.leerling_id = v)) order by t.id desc)
      from toetsen t
     where _toets_voor(t, v)
       and (t.open or exists (select 1 from toets_afnames a where a.toets_id = t.id and a.leerling_id = v))), '[]'::jsonb));
end $$;

create or replace function ll_toets_start(p_token uuid, p_toets bigint, p_seb text, p_vragen jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v uuid := _leerling(p_token); t toetsen; a toets_afnames;
begin
  select * into t from toetsen where id = p_toets;
  if t.id is null then raise exception 'ONBEKENDE_TOETS'; end if;
  if not _toets_voor(t, v) then raise exception 'TOETS_NIET_VOOR_JOU'; end if;
  perform _toets_seb(t, p_seb);
  select * into a from toets_afnames where toets_id = t.id and leerling_id = v;
  if a.id is not null then
    if a.status <> 'bezig' then raise exception 'TOETS_AL_GEMAAKT'; end if;
    return jsonb_build_object('id', a.id, 'vragen', a.vragen, 'gestart', a.gestart);   -- herladen = dezelfde vragen
  end if;
  if not t.open then raise exception 'TOETS_GESLOTEN'; end if;
  if jsonb_typeof(p_vragen) <> 'array' or jsonb_array_length(p_vragen) < 1 then raise exception 'GEEN_VRAGEN'; end if;
  insert into toets_afnames (toets_id, leerling_id, vragen) values (t.id, v, p_vragen) returning * into a;
  return jsonb_build_object('id', a.id, 'vragen', a.vragen, 'gestart', a.gestart);
end $$;

-- Indienen mag ook nog als de leerkracht de toets intussen sloot (wie bezig is, kan afwerken).
create or replace function ll_toets_indienen(p_token uuid, p_afname bigint, p_antwoorden jsonb, p_score int, p_seb text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v uuid := _leerling(p_token); a toets_afnames; t toetsen; mx int; sc int;
begin
  select * into a from toets_afnames where id = p_afname and leerling_id = v;
  if a.id is null then raise exception 'ONBEKENDE_TOETS'; end if;
  if a.status <> 'bezig' then raise exception 'AL_INGEDIEND'; end if;
  select * into t from toetsen where id = a.toets_id;
  perform _toets_seb(t, p_seb);
  mx := jsonb_array_length(a.vragen);
  sc := greatest(0, least(coalesce(p_score, 0), mx));
  update toets_afnames set antwoorden = p_antwoorden, score = sc, max_score = mx, status = 'ingediend', ingediend = now()
   where id = a.id;
  return jsonb_build_object('toon', t.toon_resultaat,
    'score', case when t.toon_resultaat then sc end, 'max', case when t.toon_resultaat then mx end);
end $$;

create or replace function ll_toets_bekijken(p_token uuid, p_afname bigint) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v uuid := _leerling(p_token); a toets_afnames; t toetsen;
begin
  select * into a from toets_afnames where id = p_afname and leerling_id = v;
  if a.id is null then raise exception 'ONBEKENDE_TOETS'; end if;
  select * into t from toetsen where id = a.toets_id;
  if not t.toon_resultaat then raise exception 'NOG_GEEN_RESULTAAT'; end if;
  if a.status <> 'ingediend' then raise exception 'NOG_NIET_INGEDIEND'; end if;
  return jsonb_build_object('id', a.id, 'titel', t.titel, 'vragen', a.vragen, 'antwoorden', a.antwoorden,
    'score', a.score, 'max', a.max_score, 'ingediend', a.ingediend);
end $$;

-- ---------- leerkracht -------------------------------------------------

create or replace function lk_seb_sleutel(p_token uuid, p_sleutel text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform _leerkracht(p_token);
  update toets_instellingen set seb_sleutel = nullif(trim(coalesce(p_sleutel, '')), ''), ingesteld = now() where id = 1;
  return (select jsonb_build_object('ingesteld', ingesteld, 'aanwezig', seb_sleutel is not null) from toets_instellingen where id = 1);
end $$;

create or replace function lk_toetsen(p_token uuid) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform _leerkracht(p_token);
  return jsonb_build_object(
    'seb', (select jsonb_build_object('aanwezig', seb_sleutel is not null, 'ingesteld', ingesteld) from toets_instellingen where id = 1),
    'leerpaden', coalesce((select jsonb_object_agg(programma, jsonb_build_object('leerlingen', n, 'klassen', kl)) from (
        select i.programma, count(*) n, jsonb_agg(distinct l.klas) filter (where l.klas <> '') kl
          from inschrijvingen i join leerlingen l on l.id = i.leerling_id where l.actief group by i.programma) q), '{}'::jsonb),
    'toetsen', coalesce((select jsonb_agg(jsonb_build_object(
        'id', t.id, 'titel', t.titel, 'programma', t.programma, 'info', t.info, 'onderdelen', t.onderdelen, 'klassen', to_jsonb(t.klassen),
        'open', t.open, 'seb', t.seb, 'toon', t.toon_resultaat, 'schudden', t.schudden, 'aangemaakt', t.aangemaakt,
        'aantal', _toets_aantal(t.onderdelen),
        'leerlingen', (select count(*) from inschrijvingen i where _toets_voor(t, i.leerling_id) and i.programma = t.programma),
        'bezig', (select count(*) from toets_afnames a where a.toets_id = t.id and a.status = 'bezig'),
        'ingediend', (select count(*) from toets_afnames a where a.toets_id = t.id and a.status = 'ingediend')) order by t.id desc)
      from toetsen t), '[]'::jsonb));
end $$;

create or replace function lk_toets_bewaar(p_token uuid, p_id bigint, p_titel text, p_programma text, p_info text, p_onderdelen jsonb,
  p_klassen jsonb, p_seb boolean, p_toon boolean, p_schudden boolean) returns bigint
language plpgsql security definer set search_path = public, extensions as $$
declare nid bigint; kl text[];
begin
  perform _leerkracht(p_token);
  if coalesce(trim(p_titel), '') = '' then raise exception 'TITEL_NODIG'; end if;
  if _toets_aantal(p_onderdelen) < 1 then raise exception 'GEEN_VRAGEN'; end if;
  if not exists (select 1 from programmas where code = p_programma) then raise exception 'ONBEKEND_PROGRAMMA'; end if;
  select coalesce(array_agg(trim(x)), '{}') into kl from jsonb_array_elements_text(coalesce(p_klassen, '[]'::jsonb)) x where trim(x) <> '';
  if p_id is null then
    insert into toetsen (titel, programma, info, onderdelen, klassen, seb, toon_resultaat, schudden)
      values (trim(p_titel), p_programma, coalesce(p_info, ''), p_onderdelen, kl, coalesce(p_seb, true), coalesce(p_toon, false), coalesce(p_schudden, false))
      returning id into nid;
  else
    update toetsen set titel = trim(p_titel), programma = p_programma, info = coalesce(p_info, ''), onderdelen = p_onderdelen, klassen = kl,
           seb = coalesce(p_seb, true), toon_resultaat = coalesce(p_toon, false), schudden = coalesce(p_schudden, false)
     where id = p_id returning id into nid;
    if nid is null then raise exception 'ONBEKENDE_TOETS'; end if;
  end if;
  return nid;
end $$;

create or replace function lk_toets_zet(p_token uuid, p_id bigint, p_open boolean default null, p_toon boolean default null) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform _leerkracht(p_token);
  update toetsen set open = coalesce(p_open, open), toon_resultaat = coalesce(p_toon, toon_resultaat) where id = p_id;
end $$;

create or replace function lk_toets_verwijder(p_token uuid, p_id bigint) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform _leerkracht(p_token);
  delete from toetsen where id = p_id;
end $$;

create or replace function lk_toets_resultaten(p_token uuid, p_id bigint) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare t toetsen;
begin
  perform _leerkracht(p_token);
  select * into t from toetsen where id = p_id;
  if t.id is null then raise exception 'ONBEKENDE_TOETS'; end if;
  return jsonb_build_object('rijen', coalesce((select jsonb_agg(jsonb_build_object(
      'leerling', l.id, 'voornaam', l.voornaam, 'naam', l.naam, 'klas', l.klas, 'gebruikersnaam', l.gebruikersnaam,
      'afname', a.id, 'status', a.status, 'score', a.score, 'max', a.max_score, 'gestart', a.gestart, 'ingediend', a.ingediend)
      order by l.klas, l.naam, l.voornaam)
    from leerlingen l left join toets_afnames a on a.leerling_id = l.id and a.toets_id = t.id
   where _toets_voor(t, l.id) or a.id is not null), '[]'::jsonb));
end $$;

create or replace function lk_toets_afname(p_token uuid, p_afname bigint) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a toets_afnames;
begin
  perform _leerkracht(p_token);
  select * into a from toets_afnames where id = p_afname;
  if a.id is null then raise exception 'ONBEKENDE_TOETS'; end if;
  return jsonb_build_object('id', a.id, 'toets', a.toets_id, 'vragen', a.vragen, 'antwoorden', a.antwoorden, 'score', a.score,
    'max', a.max_score, 'status', a.status, 'gestart', a.gestart, 'ingediend', a.ingediend,
    'leerling', (select jsonb_build_object('voornaam', voornaam, 'naam', naam, 'klas', klas) from leerlingen where id = a.leerling_id));
end $$;

-- Afname wissen = de leerling krijgt een nieuwe kans (met nieuwe vragen).
create or replace function lk_toets_afname_wissen(p_token uuid, p_afname bigint) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform _leerkracht(p_token);
  delete from toets_afnames where id = p_afname;
end $$;

-- ---------- backup: toetsen mee in de momentopname ---------------------

create or replace function _momentopname() returns jsonb
language sql security definer set search_path = public, extensions as $$
  select jsonb_build_object(
    'soort', 'leerpaden-backup',
    'versie', 3,
    'gemaakt', now(),
    'programmas',     coalesce((select jsonb_agg(to_jsonb(p) order by p.aangemaakt) from programmas p), '[]'::jsonb),
    'leerlingen',     coalesce((select jsonb_agg(to_jsonb(l) order by l.klas, l.naam, l.voornaam) from leerlingen l), '[]'::jsonb),
    'inschrijvingen', coalesce((select jsonb_agg(to_jsonb(i)) from inschrijvingen i), '[]'::jsonb),
    'oefeningen',     coalesce((select jsonb_agg(to_jsonb(o) order by o.id) from oefeningen o), '[]'::jsonb),
    'testen',         coalesce((select jsonb_agg(to_jsonb(t) order by t.id) from testen t), '[]'::jsonb),
    'toegang',        coalesce((select jsonb_agg(to_jsonb(a)) from toegang a), '[]'::jsonb),
    'spel_staat',     coalesce((select jsonb_agg(to_jsonb(s)) from spel_staat s), '[]'::jsonb),
    'spel_tijd',      coalesce((select jsonb_agg(to_jsonb(t) order by t.dag) from spel_tijd t), '[]'::jsonb),
    'meldingen',      coalesce((select jsonb_agg(to_jsonb(m) order by m.id) from meldingen m), '[]'::jsonb),
    'toetsen',        coalesce((select jsonb_agg(to_jsonb(t) order by t.id) from toetsen t), '[]'::jsonb),
    'toets_afnames',  coalesce((select jsonb_agg(to_jsonb(a) order by a.id) from toets_afnames a), '[]'::jsonb)
  );
$$;

-- ---------- rechten -----------------------------------------------------

do $$ declare f text; begin
  foreach f in array array['_toets_seb(toetsen, text)', '_toets_aantal(jsonb)', '_toets_voor(toetsen, uuid)'] loop
    execute format('revoke all on function %s from public', f);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on function %s from anon, authenticated', f);
    end if;
  end loop;
  if exists (select 1 from pg_roles where rolname = 'anon') then
    foreach f in array array[
      'll_toetsen(uuid, text)', 'll_toets_start(uuid, bigint, text, jsonb)', 'll_toets_indienen(uuid, bigint, jsonb, int, text)',
      'll_toets_bekijken(uuid, bigint)', 'lk_seb_sleutel(uuid, text)', 'lk_toetsen(uuid)',
      'lk_toets_bewaar(uuid, bigint, text, text, text, jsonb, jsonb, boolean, boolean, boolean)', 'lk_toets_zet(uuid, bigint, boolean, boolean)',
      'lk_toets_verwijder(uuid, bigint)', 'lk_toets_resultaten(uuid, bigint)', 'lk_toets_afname(uuid, bigint)',
      'lk_toets_afname_wissen(uuid, bigint)'] loop
      execute format('revoke all on function %s from public, anon, authenticated', f);
      execute format('grant execute on function %s to anon', f);
    end loop;
  end if;
end $$;
