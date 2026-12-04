-- =====================================================================
-- Categoria nouă „Nutreț” (fân, lucernă, siloz, paie…).
-- Se rulează O SINGURĂ DATĂ, în Supabase → SQL Editor, după 04-mai-multe-poze.sql.
-- =====================================================================

-- Regula veche („categorie in (...)”) a fost creată în schema.sql fără nume,
-- așa că Postgres i-a dat el unul. O găsim după conținut și o ștergem.
do $$
declare
  regula text;
begin
  for regula in
    select conname
    from pg_constraint
    where conrelid = 'public.anunturi'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) like '%categorie%'
  loop
    execute format('alter table public.anunturi drop constraint %I', regula);
  end loop;
end
$$;

-- Regula nouă, cu nume, care acceptă și „nutret”.
alter table public.anunturi
  add constraint categorie_valida check (
    categorie in ('animale', 'pasari', 'cereale', 'nutret', 'legume', 'fructe')
  );
