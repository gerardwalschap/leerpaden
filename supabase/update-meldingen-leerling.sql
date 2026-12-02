-- ===================================================================
-- Meldingen: leerlingen zien zelf de reactie op hun melding (dec 2026)
--   * reactie_leerling: korte uitleg in eenvoudige taal, gericht aan de leerling
--     (de kolom reactie blijft de uitleg voor de leerkracht)
--   * ll_gelezen: wanneer de leerling de reactie gezien heeft
--   * ll_meldingen: eigen meldingen van de leerling ophalen
--   * ll_meldingen_gelezen: alle beantwoorde meldingen als gelezen aanduiden
-- Veilig om meermaals uit te voeren.
-- ===================================================================

alter table meldingen add column if not exists reactie_leerling text;
alter table meldingen add column if not exists ll_gelezen timestamptz;

create or replace function ll_meldingen(p_token uuid) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v uuid;
begin
  v := _leerling(p_token);
  return coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'programma', m.programma, 'deel', m.deel,
            'plaats', m.plaats, 'opmerking', m.opmerking,
            -- 'bekeken' zonder uitleg voor de leerling = de leerkracht handelde het zelf af
            'status', m.status, 'reactie', m.reactie_leerling, 'gemeld', m.gemeld, 'behandeld', m.behandeld,
            'gelezen', m.ll_gelezen, 'vraag', m.vraag, 'antwoord', m.antwoord) order by m.gemeld desc)
          from (select * from meldingen where leerling_id = v order by gemeld desc limit 30) m), '[]'::jsonb);
end $$;

create or replace function ll_meldingen_gelezen(p_token uuid) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare v uuid;
begin
  v := _leerling(p_token);
  update meldingen set ll_gelezen = now()
   where leerling_id = v and ll_gelezen is null and status <> 'nieuw';
end $$;

do $$ declare f text; begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    foreach f in array array['ll_meldingen(uuid)', 'll_meldingen_gelezen(uuid)'] loop
      execute format('revoke all on function %s from public, anon, authenticated', f);
      execute format('grant execute on function %s to anon', f);
    end loop;
  end if;
end $$;

-- De leerkracht ziet ook de uitleg die de leerling kreeg (en of die al gelezen is).
create or replace function lk_meldingen(p_token uuid) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform _leerkracht(p_token);
  return coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'programma', m.programma, 'deel', m.deel, 'soort', m.soort,
            'plaats', m.plaats, 'opmerking', m.opmerking, 'status', m.status, 'reactie', m.reactie,
            'reactie_leerling', m.reactie_leerling, 'll_gelezen', m.ll_gelezen, 'gemeld', m.gemeld,
            'behandeld', m.behandeld, 'vraag', m.vraag, 'antwoord', m.antwoord,
            'leerling', coalesce(l.voornaam || ' ' || l.naam, '(verwijderd)'), 'klas', l.klas) order by m.gemeld desc)
          from (select * from meldingen order by gemeld desc limit 300) m left join leerlingen l on l.id = m.leerling_id), '[]'::jsonb);
end $$;
