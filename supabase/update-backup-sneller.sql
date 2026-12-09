-- Back-up sneller maken (9 dec 2026)
-- Probleem: de knop "Backup databank" gaf een fout (HTTP 500). De databank was intussen ±36 MB groot
-- (vooral de tabel testen) en het opbouwen van de back-up als jsonb duurde ±16 s, terwijl Supabase
-- een verzoek na 3 à 8 s afbreekt. Opbouwen als json duurt ±2 s. Archiveren en schooljaar afsluiten
-- hadden hetzelfde probleem.
-- Reeds uitgevoerd in het Supabase-project "leerpaden"; dit bestand is enkel ter documentatie.

create or replace function public._momentopname_json()
returns json language sql security definer set search_path to 'public','extensions' as $f$
  select json_build_object(
    'soort', 'leerpaden-backup', 'versie', 3, 'gemaakt', now(),
    'programmas',     coalesce((select json_agg(p order by p.aangemaakt) from programmas p), '[]'::json),
    'leerlingen',     coalesce((select json_agg(l order by l.klas, l.naam, l.voornaam) from leerlingen l), '[]'::json),
    'inschrijvingen', coalesce((select json_agg(i) from inschrijvingen i), '[]'::json),
    'oefeningen',     coalesce((select json_agg(o order by o.id) from oefeningen o), '[]'::json),
    'testen',         coalesce((select json_agg(t order by t.id) from testen t), '[]'::json),
    'toegang',        coalesce((select json_agg(a) from toegang a), '[]'::json),
    'spel_staat',     coalesce((select json_agg(s) from spel_staat s), '[]'::json),
    'spel_tijd',      coalesce((select json_agg(t order by t.dag) from spel_tijd t), '[]'::json),
    'meldingen',      coalesce((select json_agg(m order by m.id) from meldingen m), '[]'::json),
    'toetsen',        coalesce((select json_agg(t order by t.id) from toetsen t), '[]'::json),
    'toets_afnames',  coalesce((select json_agg(a order by a.id) from toets_afnames a), '[]'::json));
$f$;
revoke all on function public._momentopname_json() from public, anon, authenticated;

create or replace function public._momentopname()
returns jsonb language sql security definer set search_path to 'public','extensions' as $f$
  select public._momentopname_json()::jsonb;
$f$;

drop function public.lk_backup(uuid);
create function public.lk_backup(p_token uuid)
returns json language plpgsql security definer
set search_path to 'public','extensions'
set statement_timeout to '120s'
as $f$
begin
  perform _leerkracht(p_token);
  update instellingen set laatste_backup = now() where id = 1;
  return _momentopname_json();
end $f$;
revoke all on function public.lk_backup(uuid) from public;
grant execute on function public.lk_backup(uuid) to anon;

alter function public.lk_archiveren(uuid, text) set statement_timeout to '120s';
alter function public.lk_schooljaar_afsluiten(uuid, text, text, text) set statement_timeout to '120s';

notify pgrst, 'reload schema';
