-- =====================================================================
-- Categoria nouă „Apicultură” (miere, familii de albine, roiuri, ceară, propolis…).
-- Se rulează O SINGURĂ DATĂ, în Supabase → SQL Editor, după 08-sterge-poza-url.sql
-- și ÎNAINTE de publicarea site-ului cu categoria nouă.
-- =====================================================================

-- Regula din SQL-ul 05 are acum nume (`categorie_valida`), deci o putem șterge direct
-- și o punem la loc cu lista nouă. Totul într-o singură „tranzacție” (begin … commit):
-- dacă ceva nu merge, nu rămâne tabelul fără nicio regulă.
begin;

alter table public.anunturi
  drop constraint categorie_valida;

alter table public.anunturi
  add constraint categorie_valida check (
    categorie in ('animale', 'pasari', 'cereale', 'nutret', 'legume', 'fructe', 'apicultura')
  );

commit;
