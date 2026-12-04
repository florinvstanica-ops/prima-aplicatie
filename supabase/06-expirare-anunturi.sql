-- =====================================================================
-- Expirarea anunțurilor: fiecare anunț e valabil 30 de zile și poate fi reînnoit.
-- Se rulează O SINGURĂ DATĂ, în Supabase → SQL Editor, după 05-categoria-nutret.sql.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Data expirării
-- ---------------------------------------------------------------------

-- Se completează automat la publicare: „acum + 30 de zile”.
-- Anunțurile care există deja primesc și ele 30 de zile, socotite de azi.
alter table public.anunturi
  add column expira_la timestamptz not null default now() + interval '30 days';

-- Listele cer des „anunțurile neexpirate”: un index face căutarea rapidă.
create index anunturi_expira_la_idx on public.anunturi (expira_la);

-- Notă: `expira_la` NU e în lista de coloane pe care utilizatorii le pot scrie
-- (grant insert / grant update din fișierele 02 și 03), deci nimeni nu-și poate
-- pune singur un anunț „valabil 10 ani”. Se schimbă doar prin funcția de mai jos.


-- ---------------------------------------------------------------------
-- 2. Reînnoirea: încă 30 de zile, doar pentru anunțurile proprii
-- ---------------------------------------------------------------------

-- Funcție apelată din aplicație cu `supabase.rpc('reinnoieste_anunt', { id_anunt })`.
-- `security definer` = rulează cu drepturile proprietarului bazei de date (poate scrie
-- în `expira_la`), de aceea verifică ea însăși că anunțul e al celui conectat.
-- Întoarce noua dată de expirare, sau nimic (null) dacă anunțul nu e al lui.
create function public.reinnoieste_anunt(id_anunt uuid)
  returns timestamptz
  language sql
  security definer
  set search_path = ''
as $$
  update public.anunturi
    set expira_la = now() + interval '30 days'
    where id = id_anunt
      and user_id = (select auth.uid())
    returning expira_la;
$$;

-- Doar utilizatorii conectați o pot apela (vizitatorii fără cont, nu).
revoke execute on function public.reinnoieste_anunt(uuid) from public, anon;
grant execute on function public.reinnoieste_anunt(uuid) to authenticated;
