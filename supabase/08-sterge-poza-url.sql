-- =====================================================================
-- Etapa 14 (final): ștergerea coloanei vechi `poza_url`.
-- De rulat DOAR după ce APK-ul vechi (cu o singură poză) nu mai e folosit,
-- iar aplicația și site-ul citesc pozele numai din coloana `poze`.
-- =====================================================================

-- 1. Siguranță: dacă un anunț a fost publicat din build-ul vechi DUPĂ
--    SQL-ul 04, are poza doar în `poza_url`. O mutăm în listă, ca să nu se piardă.
update public.anunturi
  set poze = array[poza_url]
  where poza_url is not null
    and cardinality(poze) = 0;

-- 2. Regula veche care verifica adresa din `poza_url` (din SQL-ul 02).
--    (S-ar șterge oricum odată cu coloana; o scriem explicit, ca să fie clar.)
alter table public.anunturi
  drop constraint if exists poza_din_aplicatie;

-- 3. Coloana însăși. Odată cu ea dispar și drepturile de adăugare/modificare
--    date pe ea în SQL-urile 02 și 03 (drepturile pe celelalte coloane rămân).
alter table public.anunturi
  drop column poza_url;
