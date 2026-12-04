-- =====================================================================
-- Ștergerea propriului cont, din aplicație (cerută de Magazin Play).
-- Se rulează O SINGURĂ DATĂ, în Supabase → SQL Editor, după 06-expirare-anunturi.sql.
-- =====================================================================

-- Funcție apelată din aplicație cu `supabase.rpc('sterge_contul')`.
-- Șterge DOAR contul celui conectat (`auth.uid()`). Anunțurile lui se șterg automat,
-- datorită legăturii `user_id ... references auth.users on delete cascade` (fișierul 02).
-- Pozele NU se pot șterge din SQL (Supabase cere ștergerea lor prin Storage),
-- așa că aplicația le șterge înainte să apeleze funcția.
--
-- `security definer` = rulează cu drepturile proprietarului bazei de date
-- (singurul care poate șterge din `auth.users`); de aceea verifică ea însăși cine cere.
create function public.sterge_contul()
  returns void
  language plpgsql
  security definer
  set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Nu ești conectat.';
  end if;

  delete from auth.users where id = auth.uid();
end;
$$;

-- Doar utilizatorii conectați o pot apela (vizitatorii fără cont, nu).
revoke execute on function public.sterge_contul() from public, anon;
grant execute on function public.sterge_contul() to authenticated;
