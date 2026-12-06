# Filmulețul de prezentare

**Format:** vertical 9:16 (1080×1920), **~75 de secunde**, voce în română (ElevenLabs, fișierele `01.mp3`–`10.mp3`) + subtitrări (`subtitrari.srt`).

**Ideea:** o poveste scurtă — **Ion vinde porumb**, **Maria caută porumb**. Prin ei arătăm tot ce face aplicația.

> Verificat față de codul aplicației (decembrie 2026). Filmează în **aplicația instalată pe Android**, nu pe site: pe site formularul are un singur buton „🖼 Adaugă poze”, nu „📷 Fă o poză” + „🖼 Din galerie”.

## Scenariul, scenă cu scenă

| # | Timp | Ce înregistrezi exact pe ecran | Vocea |
| --- | --- | --- | --- |
| 1 | 0:00–0:04 | — (cartonașul verde, făcut în editor) | „Ai ceva de vândut de la țară? Sau cauți ceva anume?” |
| 2 | 0:04–0:12 | Tab-ul **Anunțuri**: derulezi lista, apeși **Vând** (sus), apoi chip-ul **🌽 Cereale**. Apoi atingi tab-ul **Caută**, cobori la **Localitate** și alegi satul/orașul anunțului cu porumb. *(Pe tab-ul Anunțuri nu există alegerea localității — e doar pe Caută.)* | „Cu Anunțuri agricole vezi tot ce se vinde în Mehedinți. Fără cont. Alegi categoria și satul.” |
| 3 | 0:12–0:18 | Tot pe **Caută**: atingi câmpul de sus și scrii **porumb**. Sub filtre apare „1 rezultat” / „N rezultate” și lista. | „Sau cauți direct: porumb, purcei, cartofi.” |
| 4 | 0:18–0:28 | Atingi anunțul cu porumb. Glisezi pozele (sau săgețile ‹ ›), arăți prețul și **📍 localitatea**, apoi apeși butonul negru de jos **„📞 Sună: 07xx…”** — se deschide aplicația de telefon cu numărul; ieși fără să suni. | „Vezi pozele și prețul. Îți place? Apeși «Sună» și vorbești direct cu omul. Fără intermediari.” |
| 5 | 0:28–0:32 | Pe aceeași pagină, sus în dreapta: **„↗ Trimite”** → apare meniul de partajare (WhatsApp, SMS…). Închizi meniul. | „Sau trimiți anunțul unui prieten.” |
| 6 | 0:32–0:40 | Tab-ul **Cont** (fără cont: formularul apare direct, nu există buton „Intră”). Scrii emailul → **Trimite codul** → scrii cele 6 cifre la „Codul din email” → **Intră în cont**. Apare „Ești conectat ca…”. | „Vrei să vinzi și tu? Intri doar cu emailul. Primești un cod. Fără parole.” |
| 7 | 0:40–0:54 | Tab-ul **Adaugă**. Formularul, de sus în jos: **Poze** → **Ce vrei să faci?** (Vând) → **Categorie** (🌽 Cereale) → **Titlu** → *Descriere* → **Preț** (scrii suma, apoi „pe:” **kg**; deasupra e bifa „Preț negociabil”) → **Localitate** → **Telefon** → **Publică**. Pozele: **„📷 Fă o poză”** și **„🖼 Din galerie”**. După „Publică” se deschide singură pagina anunțului, cu „📌 Anunțul tău”. | „Scrii ce vinzi, pui prețul pe kilogram, sac sau tonă, și adaugi până la cinci poze. Gata, anunțul e public.” |
| 8 | 0:54–1:04 | Tab-ul **Cont** → secțiunea **Anunțurile mele** (sub cardul cu emailul) → atingi un anunț → jos, **„✏️ Modifică”** (arăți formularul o clipă, înapoi). Pe pagina anunțului, caseta **⏳** cu **„🔄 Reînnoiește (încă 30 de zile)”** → o apeși. *(Butonul apare doar în ultimele 7 zile înainte de expirare — vezi pregătirea de mai jos.)* | „Îl modifici oricând. Iar după treizeci de zile, îl reînnoiești dintr-o apăsare.” |
| 9 | 1:04–1:10 | Tab-ul **Anunțuri**: derulezi încet spre dreapta rândul de chip-uri: Toate, 🐄 Animale, 🐓 Păsări, 🌽 Cereale, Nutreț, 🥕 Legume, 🍎 Fructe, 🐝 Apicultură. | „Animale, păsări, cereale, legume, fructe, miere. Gratuit, și fără reclame.” |
| 10 | 1:10–1:15 | — (cartonașul verde de final, cu **anunturi-agricole.com**) | „Anunțuri agricole. Vinde și cumpără, direct, de la om la om.” |

## Pregătirea, înainte de filmare

1. **Un cont de test** cu un email pe care nu te deranjează să-l arăți: emailul apare pe ecran în scenele 6 și 8 („Ești conectat ca…”).
   **Nu** folosi contul de verificare Google Play (`…+verificare@gmail.com`): pentru el aplicația cere **parolă**, nu cod, iar vocea spune „Primești un cod. Fără parole.”
2. **4–6 anunțuri frumoase**, cu poze reale, publicate de pe contul de test. Unul neapărat **porumb, Vând, Cereale, preț pe kg**, într-o localitate pe care o alegi și în scena 2.
3. **Numărul de telefon** din anunțul cu porumb se vede pe butonul „📞 Sună: …” (scena 4). Pune un număr pe care ești de acord să-l arăți.
4. **Butonul „Reînnoiește” (scena 8):** apare doar dacă anunțul expiră în cel mult 7 zile. Pentru un anunț nou nu apare. Ca să-l poți filma:
   Supabase → **Table Editor** → tabelul **anunturi** → rândul unui anunț de test → coloana **expira_la** → pune o dată de peste **3 zile** → Save. Redeschide anunțul în aplicație: apare caseta ⏳ „Expiră în 3 zile” cu butonul.
5. Telefonul pe **tema luminoasă**, **„Nu deranja”** pornit, bateria plină.

## Date personale — ce apare pe ecran și ce faci cu ele

| Ce se vede | Unde | Soluția |
| --- | --- | --- |
| Emailul | Scenele 6 și 8 („Ești conectat ca…”) | Un Gmail nou, doar pentru filmare (ex. `ion.porumb.test@gmail.com`) — nu mai ai ce ascunde. |
| Telefonul | Scena 4 („📞 Sună: …”), scena 7 (câmpul Telefon) | În anunțurile de test pui **0700 000 000** (aplicația îl acceptă). **Ștergi anunțurile de test imediat după filmare**, ca să nu sune nimeni la el. |
| Contactele din meniul de partajare | Scena 5 | Samsung: Setări → Funcții avansate → oprești „Afișare contacte la partajare”. Alt telefon: în editor acoperi rândul de contacte cu un dreptunghi. |
| Pozele tale din galerie | Scena 7 („🖼 Din galerie”) | Faci pozele cu produsul chiar înainte de filmare, ca să fie primele; altfel tai sau acoperi. |
| Sugestii de email la tastatură | Scena 6 | Dacă apar adrese vechi deasupra tastaturii, le acoperi în editor sau tai bucata. |
| Notificări | Oriunde | „Nu deranja” pornit. |
| Aplicația de email cu codul | Scena 6 | Oprești înregistrarea cât iei codul. |

## Ordinea în care filmezi (ca să nu tot intri și ieși din cont)

**A. Conectat cu contul de test**
- Scena **7** — publici anunțul cu porumb (dacă nu-l ai deja; îl poți filma chiar pe el).
- Scena **8** — după ce ai schimbat `expira_la` (pasul 4 de mai sus).

**B. Ieși din cont** (Cont → „Ieși din cont”). Fără cont:
- Scenele **2, 3, 4, 5, 9**. *Important:* butonul „📞 Sună” apare doar pe anunțurile **altcuiva**. Cât ești conectat cu contul care a publicat anunțul, în locul lui vezi „✏️ Modifică” și „🗑 Șterge”. De aceea le filmezi deconectat.

**C. Scena 6** — intri din nou în cont din tab-ul Cont. Codul vine pe email: oprește înregistrarea cât îl iei din email (sau taie partea aceea la montaj), apoi pornește-o din nou când îl scrii.

## Cum filmezi

- Android: trage de sus în jos de două ori → **Înregistrare ecran**, **fără sunet** (vocea o ai deja).
- O înregistrare pentru fiecare scenă, cu 2–3 secunde în plus la început și la sfârșit.
- Mișcări lente: atingi, aștepți o secundă, mergi mai departe.
- Nu atinge „Șterge contul” (jos, în Cont): e definitiv.

## Variante scurte

- **15 secunde:** scenele 1, 4, 7, 10.
- **30 de secunde:** scenele 1, 2, 4, 6, 7, 10.
