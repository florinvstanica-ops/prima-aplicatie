-- =====================================================================
-- Etapa 14: până la 5 poze pe anunț.
-- Se rulează O SINGURĂ DATĂ, în Supabase → SQL Editor, după 03-anunturile-mele.sql.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Coloana nouă: lista de poze
-- ---------------------------------------------------------------------

-- `text[]` = o listă de texte (aici: adresele pozelor). Prima e poza principală.
-- `default '{}'` = un anunț fără poze are lista goală (nu „nimic”).
alter table public.anunturi
  add column poze text[] not null default '{}';

-- Anunțurile care aveau deja o poză o primesc ca primă (și singură) poză din listă.
update public.anunturi
  set poze = array[poza_url]
  where poza_url is not null;


-- ---------------------------------------------------------------------
-- 2. Reguli pentru listă
-- ---------------------------------------------------------------------

-- Funcție ajutătoare: sunt TOATE pozele din spațiul de stocare al aplicației?
-- (O regulă `check` nu poate parcurge singură o listă, așa că o face funcția.)
-- `immutable` = pentru aceeași listă, răspunsul e mereu același.
create function public.poze_din_aplicatie(poze text[])
  returns boolean
  language sql
  immutable
  set search_path = ''
as $$
  select coalesce(
    bool_and(
      poza like 'https://niojbcszonyxuhjqhsfa.supabase.co/storage/v1/object/public/poze-anunturi/%'
    ),
    true  -- lista goală e în regulă
  )
  from unnest(poze) as poza
$$;

alter table public.anunturi
  -- Cel mult 5 poze.
  add constraint cel_mult_5_poze check (cardinality(poze) <= 5),
  -- Fără „găuri” în listă (o poză lipsă, `null`).
  add constraint poze_fara_goluri check (array_position(poze, null) is null),
  -- Doar poze din aplicație, nu link-uri spre alte site-uri.
  add constraint poze_doar_din_aplicatie check (public.poze_din_aplicatie(poze));


-- ---------------------------------------------------------------------
-- 3. Drepturi: utilizatorii conectați pot completa și modifica lista
-- ---------------------------------------------------------------------

-- Coloana nouă se adaugă la cele pe care le pot scrie. Cine și ce rânduri
-- e hotărât în continuare de politicile RLS existente (doar anunțurile proprii).
grant insert (poze) on public.anunturi to authenticated;
grant update (poze) on public.anunturi to authenticated;

-- Notă: coloana veche `poza_url` rămâne deocamdată, ca aplicația instalată
-- pe telefon (build-ul vechi) să meargă în continuare. O ștergem mai târziu.
