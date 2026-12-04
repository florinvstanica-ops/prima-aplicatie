-- =====================================================================
-- Etapa 9: modificarea și ștergerea anunțurilor proprii.
-- Se rulează O SINGURĂ DATĂ, în Supabase → SQL Editor, după 02-publicare-anunturi.sql.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Modificarea anunțurilor
-- ---------------------------------------------------------------------

-- Politica 4: un utilizator poate modifica DOAR anunțurile lui.
--   `using (...)`       → ce rânduri EXISTENTE are voie să modifice: doar pe ale lui
--   `with check (...)`  → cum trebuie să arate rândul DUPĂ modificare: tot al lui
--                         (nu poate „muta” un anunț pe alt cont)
create policy "Utilizatorii pot modifica doar anunturile proprii"
  on public.anunturi
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Permisiunea de modificare, DOAR pe coloanele completate de om.
-- `id`, `creat_la` și `user_id` nu pot fi schimbate de nimeni din aplicație.
revoke update, delete on public.anunturi from anon, authenticated;
grant update (tip, categorie, titlu, descriere, pret, unitate, judet, localitate, telefon, poza_url)
  on public.anunturi to authenticated;


-- ---------------------------------------------------------------------
-- 2. Ștergerea anunțurilor
-- ---------------------------------------------------------------------

-- Politica 5: un utilizator poate șterge DOAR anunțurile lui.
--   La ștergere există doar `using`: ce rânduri existente are voie să șteargă.
create policy "Utilizatorii pot sterge doar anunturile proprii"
  on public.anunturi
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant delete on public.anunturi to authenticated;


-- ---------------------------------------------------------------------
-- 3. Ștergerea pozelor proprii (Supabase Storage)
-- ---------------------------------------------------------------------

-- Documentația Supabase: o ștergere de fișier are nevoie și de o politică de CITIRE (select).
-- Ambele politici sunt limitate la dosarul utilizatorului („<id-cont>/…”), deci nimeni
-- nu poate vedea lista pozelor altora și nici nu le poate șterge.

-- Politica 6: utilizatorul își poate vedea propriile fișiere (necesară pentru ștergere).
create policy "Utilizatorii pot vedea fisierele din dosarul lor"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'poze-anunturi'
    and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
  );

-- Politica 7: utilizatorul își poate șterge doar pozele din dosarul lui.
create policy "Utilizatorii pot sterge pozele din dosarul lor"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'poze-anunturi'
    and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
  );
