# CLAUDE.md

@AGENTS.md

## Despre mine

Sunt începător în programare și în dezvoltarea de aplicații mobile.

## Limbă

- Vorbește-mi întotdeauna în **română**.
- Codul (nume de variabile, funcții, fișiere) rămâne în engleză; comentariile din cod pot fi în română.

## Stack

- **Expo** (SDK 58) + **TypeScript** + **Expo Router** pentru navigare.
- **Supabase** pentru backend (bază de date, autentificare, stocare fișiere) — încă neinstalat; îl adăugăm când ajungem la el.
- Proiectul folosește **npm** (există `package-lock.json`), deci comenzile sunt cu `npx`.

## Cum lucrăm

1. **Plan înainte de cod:** înainte de orice funcționalitate nouă, propune un plan scurt (ce fișiere se schimbă, ce pași urmează) și **așteaptă acordul meu** înainte să scrii cod.
2. **Explică conceptele noi:** când apare un concept nou (ex. hook, componentă, props, state, rută, query), explică-l pe scurt, în 1–3 propoziții, cu un exemplu simplu dacă ajută.
3. **Pași mici:** împarte munca în pași mici, fiecare testabil separat. Nu face mai multe schimbări mari deodată.
4. **Testare pe telefon după fiecare pas:** la finalul fiecărui pas, spune-mi exact cum testez pe telefon (ex. „pornește `npx expo start`, scanează codul QR cu Expo Go, apasă pe tab-ul X și verifică că apare Y"). Menționează dacă e nevoie de un development build în loc de Expo Go.
5. **Sugestii de commit:** când un pas e terminat și funcționează, sugerează-mi să fac commit și propune un mesaj de commit clar.
6. Înainte să declari un pas terminat, rulează `npx expo lint` și `npx tsc --noEmit`.

## Supabase — reguli

- Cheile (URL-ul proiectului și cheia `anon`/publishable) se pun în variabile de mediu `EXPO_PUBLIC_...` într-un fișier `.env.local`, care este deja ignorat de git (vezi `.gitignore`).
- Nu pune niciodată cheia `service_role` (secretă) în aplicația mobilă.
- Activează Row Level Security (RLS) pe tabele și explică-mi ce face fiecare politică.
