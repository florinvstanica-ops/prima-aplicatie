-- =====================================================================
-- Structura bazei de date pentru aplicația „Anunțuri agricole”.
-- Se rulează o singură dată, în Supabase → SQL Editor.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Tabelul `anunturi`
--    Fiecare rând = un anunț. Coloanele corespund tipului `Anunt` din
--    src/types/anunt.ts (aici cu „_” în loc de litere mari: creat_la ↔ creatLa).
-- ---------------------------------------------------------------------
create table public.anunturi (
  -- Identificator unic, generat automat de baza de date.
  id uuid primary key default gen_random_uuid(),

  -- Data publicării, completată automat cu momentul inserării.
  creat_la timestamptz not null default now(),

  tip text not null
    check (tip in ('vand', 'cumpar')),

  categorie text not null
    check (categorie in ('animale', 'pasari', 'cereale', 'legume', 'fructe')),

  titlu text not null
    check (char_length(trim(titlu)) between 3 and 80),

  descriere text not null default ''
    check (char_length(descriere) <= 1000),

  -- Prețul în lei; NULL = „Preț negociabil”.
  pret numeric(12, 2)
    check (pret > 0),

  unitate text
    check (unitate in ('buc', 'kg', 'tona', 'sac', 'lada', 'litru')),

  judet text not null,
  localitate text not null,

  -- Număr românesc de 10 cifre: mobil 07…, fix 02… / 03…
  telefon text not null
    check (telefon ~ '^0[237][0-9]{8}$'),

  -- Adresa pozei; NULL = anunț fără poză.
  poza_url text,

  -- Prețul și unitatea vin împreună: ori amândouă, ori niciuna (negociabil).
  constraint pret_si_unitate_impreuna check ((pret is null) = (unitate is null))
);

-- Index: face rapidă afișarea anunțurilor „cele mai noi primele”.
create index anunturi_creat_la_idx on public.anunturi (creat_la desc);


-- ---------------------------------------------------------------------
-- 2. Securitate: Row Level Security (RLS)
--    Cu RLS activat, NIMENI nu poate citi sau scrie în tabel, decât dacă
--    o „politică” (regulă) îi permite explicit.
-- ---------------------------------------------------------------------
alter table public.anunturi enable row level security;

-- Politica 1: oricine (cu sau fără cont) poate CITI toate anunțurile.
--   `for select`               → se aplică doar la citire
--   `to anon, authenticated`   → vizitatori fără cont + utilizatori autentificați
--   `using (true)`             → toate rândurile, fără excepție
-- Scrierea (adăugare, modificare, ștergere) rămâne BLOCATĂ: nu există nicio
-- politică pentru ea. O adăugăm în Etapa 8, doar pentru utilizatorii cu cont.
create policy "Oricine poate citi anunturile"
  on public.anunturi
  for select
  to anon, authenticated
  using (true);

-- Permisiunea de bază de a citi tabelul prin API (RLS filtrează apoi rândurile).
grant select on public.anunturi to anon, authenticated;


-- ---------------------------------------------------------------------
-- 3. Anunțurile de probă (aceleași 10 ca în aplicație)
--    `now() - interval '2 days'` = acum 2 zile, ca datele să pară recente.
-- ---------------------------------------------------------------------
insert into public.anunturi
  (tip, categorie, titlu, descriere, pret, unitate, judet, localitate, telefon, creat_la)
values
  ('vand',   'cereale', 'Porumb boabe, recolta 2026',
   'Porumb uscat, depozitat în pătul. Se poate livra în zonă.',
   1.5,  'kg',   'Mehedinți', 'Strehaia',              '0700000001', now()),
  ('vand',   'animale', 'Vițel Bălțată românească, 6 luni',
   'Vițel sănătos, cu crotalii și carnet de sănătate.',
   3500, 'buc',  'Mehedinți', 'Vânju Mare',            '0700000002', now() - interval '1 day'),
  ('cumpar', 'pasari',  'Cumpăr găini ouătoare',
   'Caut 20–30 de găini ouătoare, de preferat sub 2 ani.',
   null, null,   'Mehedinți', 'Drobeta-Turnu Severin', '0700000003', now() - interval '2 days'),
  ('vand',   'legume',  'Cartofi albi pentru consum',
   'Cartofi din grădină, fără tratamente chimice. Saci de 25 kg.',
   50,   'sac',  'Mehedinți', 'Baia de Aramă',         '0700000004', now() - interval '3 days'),
  ('vand',   'fructe',  'Mere ionatan',
   'Mere culese din livadă, păstrate în pivniță.',
   60,   'lada', 'Mehedinți', 'Orșova',                '0700000005', now() - interval '4 days'),
  ('cumpar', 'cereale', 'Cumpăr grâu pentru furaj',
   'Cumpăr cantități mari, minim 2 tone. Ridic de la domiciliu.',
   900,  'tona', 'Mehedinți', 'Strehaia',              '0700000006', now() - interval '5 days'),
  ('vand',   'pasari',  'Rațe leșești',
   'Rațe crescute în curte, hrănite cu cereale.',
   70,   'buc',  'Mehedinți', 'Drobeta-Turnu Severin', '0700000007', now() - interval '7 days'),
  ('vand',   'animale', 'Capre cu iezi',
   'Două capre, fiecare cu câte un ied. Se vând împreună.',
   null, null,   'Mehedinți', 'Baia de Aramă',         '0700000008', now() - interval '10 days'),
  ('cumpar', 'fructe',  'Cumpăr prune pentru țuică',
   'Cumpăr prune coapte, orice soi. Plata pe loc.',
   1,    'kg',   'Mehedinți', 'Vânju Mare',            '0700000009', now() - interval '14 days'),
  ('vand',   'legume',  'Ardei kapia',
   'Ardei proaspeți, buni pentru zacuscă.',
   4,    'kg',   'Mehedinți', 'Orșova',                '0700000010', now() - interval '20 days');
