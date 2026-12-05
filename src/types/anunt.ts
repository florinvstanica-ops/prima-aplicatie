// "Forma" unui anunț: ce câmpuri are și ce tip de valoare conține fiecare.

export type TipAnunt = 'vand' | 'cumpar';

export type CategorieId = 'animale' | 'pasari' | 'cereale' | 'nutret' | 'legume' | 'fructe' | 'apicultura';

export type UnitatePret = 'buc' | 'kg' | 'tona' | 'sac' | 'lada' | 'litru';

export type Anunt = {
  id: string;
  tip: TipAnunt;
  categorie: CategorieId;
  titlu: string;
  descriere: string;
  /** Suma în lei. `null` înseamnă „Preț negociabil”. */
  pret: number | null;
  /** Unitatea la care se referă prețul. `null` dacă prețul e negociabil. */
  unitate: UnitatePret | null;
  judet: string;
  localitate: string;
  telefon: string;
  /** Adresele pozelor (cel mult 5). Prima e poza principală. Listă goală = fără poze. */
  poze: string[];
  /** Data publicării, ca text în format ISO (ex. "2026-12-02T10:30:00.000Z"). */
  creatLa: string;
  /** Până când e valabil anunțul (ISO). După această dată nu mai apare în liste. */
  expiraLa: string;
  /** Contul care a publicat anunțul. `null` la anunțurile de probă. */
  userId: string | null;
};
