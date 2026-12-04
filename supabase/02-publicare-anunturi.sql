-- =====================================================================
-- Etapa 8: publicarea anunțurilor de către utilizatorii conectați.
-- Se rulează O SINGURĂ DATĂ, în Supabase → SQL Editor, după schema.sql.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Cine a publicat anunțul
-- ---------------------------------------------------------------------

-- Coloana `user_id` = contul care a publicat anunțul.
--   `default auth.uid()`      → se completează AUTOMAT, pe server, cu contul conectat
--   `references auth.users`   → trebuie să fie un cont existent
--   `on delete cascade`       → dacă un cont e șters, se șterg și anunțurile lui
-- Cele 10 anunțuri de probă rămân fără proprietar (NULL).
alter table public.anunturi
  add column user_id uuid default auth.uid() references auth.users (id) on delete cascade;

create index anunturi_user_id_idx on public.anunturi (user_id);


-- ---------------------------------------------------------------------
-- 2. Cine are voie să ADAUGE anunțuri
-- ---------------------------------------------------------------------

-- Politica 2: un utilizator conectat poate adăuga anunțuri, dar doar în numele lui.
--   `for insert`                         → se aplică doar la adăugare
--   `to authenticated`                   → doar utilizatorii conectați (nu vizitatorii)
--   `with check (auth.uid() = user_id)`  → anunțul nou trebuie să aibă ca proprietar
--                                          chiar contul care îl trimite
create policy "Utilizatorii conectati pot adauga anunturi in numele lor"
  on public.anunturi
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- Permisiunea de adăugare, DOAR pentru coloanele pe care le completează omul.
-- `id`, `creat_la` și `user_id` lipsesc intenționat din listă: le pune serverul,
-- deci nimeni nu poate trimite o dată falsă sau un alt proprietar.
revoke insert on public.anunturi from anon, authenticated;
grant insert (tip, categorie, titlu, descriere, pret, unitate, judet, localitate, telefon, poza_url)
  on public.anunturi to authenticated;

-- Pozele trebuie să fie din spațiul de stocare al aplicației, nu link-uri spre alte site-uri.
alter table public.anunturi
  add constraint poza_din_aplicatie check (
    poza_url is null
    or poza_url like 'https://niojbcszonyxuhjqhsfa.supabase.co/storage/v1/object/public/poze-anunturi/%'
  );


-- ---------------------------------------------------------------------
-- 3. Spațiul de stocare pentru poze (Supabase Storage)
-- ---------------------------------------------------------------------

-- Un „bucket” = un dosar mare pentru fișiere.
--   `public = true`          → oricine are adresa unei poze o poate vedea (anunțurile sunt publice)
--   `file_size_limit`        → maximum 5 MB pe poză (5 × 1024 × 1024 octeți)
--   `allowed_mime_types`     → doar imagini JPEG, PNG sau WebP
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'poze-anunturi',
  'poze-anunturi',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
);

-- Politica 3: un utilizator conectat poate încărca poze, dar doar în dosarul lui.
-- Fiecare poză se salvează la „<id-ul contului>/<nume-fisier>.jpg”;
-- `storage.foldername(name)[1]` = primul dosar din cale, care trebuie să fie id-ul contului.
-- (Nu adăugăm o politică de citire: documentația Supabase spune că pozele dintr-un bucket
--  public se văd prin adresa lor fără politică, iar o politică de citire ar permite
--  oricui să LISTEZE toate fișierele.)
create policy "Utilizatorii conectati pot incarca poze in dosarul lor"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'poze-anunturi'
    and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
  );
