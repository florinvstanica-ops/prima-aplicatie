# Google Play — textele și răspunsurile pentru Play Console

Ciornă pentru fișa aplicației „Anunțuri agricole” (pachet `ro.anunturiagricole.app`).
Parola contului de verificare NU se scrie aici (depozitul e public) — o iei din notița ta privată.

---

## 1. Fișa din Magazin (Grow → Store presence → Main store listing)

**Numele aplicației** (max. 30): `Anunțuri agricole`

**Descrierea scurtă** (max. 80, are 74):

```
Vinde și cumpără animale, cereale, legume, fructe și altele, în Mehedinți.
```

**Descrierea completă** (max. 4000):

```
Anunțuri agricole este locul simplu unde oamenii din județul Mehedinți vând și cumpără produse de la țară, direct, fără intermediari.

CE GĂSEȘTI
• Animale și păsări
• Cereale și nutreț
• Legume și fructe
• Miere și produse apicole

CUM FUNCȚIONEAZĂ
• Vezi anunțurile fără cont: alegi „Vând” sau „Cumpăr”, categoria și localitatea.
• Cauți după cuvinte: „porumb”, „purcei”, „cartofi”…
• Ai găsit ce-ți trebuie? Apeși „Sună” și vorbești direct cu omul.
• Vrei să publici? Intri în cont cu Google dintr-o apăsare, sau cu adresa de email și un cod de 6 cifre — fără parolă de ținut minte.
• Adaugi până la 5 poze, din cameră sau din galerie.
• Prețul îl pui pe bucată, kilogram, tonă, sac, ladă sau litru — sau scrii „Preț negociabil”.
• Anunțurile stau publice 30 de zile și le poți reînnoi oricând dintr-o apăsare.
• Îți modifici sau îți ștergi anunțurile când vrei. Contul îl poți șterge din aplicație, cu tot cu anunțuri și poze.

FĂRĂ RECLAME
Aplicația e gratuită și nu are reclame. Nu urmărim ce faci în aplicație și nu vindem datele nimănui.

Deocamdată aplicația acoperă toate orașele și comunele din județul Mehedinți. Urmează și alte județe.

Ai o întrebare sau o sugestie? Scrie-ne la techcollective.reply@gmail.com.
```

**Categoria aplicației:** App → **Shopping** (Cumpărături)

**Datele de contact:**
- Email: `techcollective.reply@gmail.com`
- Site (opțional): `https://anunturi-agricole.com`

**Imagini** (pasul C3):
- Iconiță 512×512 PNG — o generăm din iconița existentă.
- Imagine de prezentare (feature graphic) 1024×500.
- Minimum 2 capturi de ecran de pe telefon.

---

## 2. Conținutul aplicației (Policy → App content)

### Politica de confidențialitate
`https://anunturi-agricole.com/confidentialitate`

### App access (accesul verificatorilor)
Alege: **„All or some functionality is restricted”**, apoi **Add instructions**:
- Name: `Cont de verificare`
- Username / email: `techcollective.reply+verificare@gmail.com`
- Password: *(din notița ta privată)*
- Any other information:

```
Tab „Cont”: NU apăsa „Continuă cu Google”. Scrie adresa de mai sus în câmpul de email și apasă „Trimite codul”. Pentru această adresă aplicația cere parola (ceilalți utilizatori primesc un cod pe email). Contul are deja 3 anunțuri de probă în „Anunțurile mele”.
```

### Ads (reclame)
**No, my app does not contain ads.**

### Content rating (clasificarea pe vârste)
- Email de contact: `techcollective.reply@gmail.com`
- Categoria: **All other app types**
- Violență, sex, limbaj vulgar, droguri, jocuri de noroc: **No** la toate.
- „Users can interact or exchange content” (utilizatorii pot schimba conținut): **Yes** — anunțurile sunt publice și au număr de telefon.
- „Shares user's current physical location”: **No** (localitatea o alege omul din listă; aplicația nu citește locația telefonului).
- „Allows users to purchase digital goods”: **No**.

### Target audience (publicul țintă)
Grupe de vârstă: **16–17** și **18 și peste** (Politica spune „cel puțin 16 ani”).
„Ar putea atrage copiii?” → **No**.

### Celelalte declarații
- News app: **No**
- Government app: **No**
- Financial features: **My app doesn't provide any financial features**
- Health: **My app doesn't have any health features**

---

## 3. Data safety (siguranța datelor)

**Întrebări generale**
- Metode de creare a contului: **Nume de utilizator și alte autentificări** (cod pe email) + **OAuth** (Google). NU „nume de utilizator și parolă” (parola există doar la contul de verificare).
- Does your app collect or share any of the required user data types? **Yes**
- Is all of the user data collected by your app encrypted in transit? **Yes** (totul merge prin HTTPS)
- Do you provide a way for users to request that their data is deleted? **Yes**
- Delete account URL: `https://anunturi-agricole.com/confidentialitate` (secțiunea „Cât timp le păstrăm” explică pașii: Cont → „Șterge contul”, sau email la adresa de contact)

**Tipurile de date** — la toate: *Collected* = Da, *Shared* = **Nu**, *Processed ephemerally* = **Nu**, *Optional* = **Da** (aplicația se poate folosi fără cont).

| Categorie Google | Tip de date | Scop |
|---|---|---|
| Personal info | Email address | Account management, App functionality |
| Personal info | Name | Account management |
| Personal info | Phone number | App functionality |
| Photos and videos | Photos | App functionality |
| App activity | Other user-generated content (textul anunțurilor) | App functionality |

Răspunsurile complete sunt și în `docs/play-imagini/siguranta-datelor.csv` (se poate importa în Play Console → Siguranța datelor → Importă din CSV).

De ce „Name”: la intrarea cu Google, Supabase primește și păstrează în cont numele (și poza de profil) din contul Google, chiar dacă aplicația nu le folosește. Le declarăm ca să fim corecți; se șterg odată cu contul.

De ce „Shared = Nu”: Google nu socotește „partajare” datele pe care omul le face publice singur (anunțul cu telefon și poze), nici trimiterea către furnizorii care lucrează pentru noi (Supabase, Expo, Gmail).

Nu bifăm: locație (nu citim locația telefonului; localitatea o alege omul din listă, ca parte din anunț), contacte, date financiare, istoric de navigare, identificatori de dispozitiv, statistici sau rapoarte de erori (nu avem așa ceva în aplicație).
