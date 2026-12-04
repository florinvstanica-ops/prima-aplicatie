// "Forma" unui anunț: ce câmpuri are și ce tip de valoare conține fiecare.

export type TipAnunt = 'vand' | 'cumpar';

export type CategorieId = 'animale' | 'pasari' | 'cereale' | 'legume' | 'fructe';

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
  /** Adresa pozei. `null` dacă anunțul nu are poză. */
  pozaUrl: string | null;
  /** Data publicării, ca text în format ISO (ex. "2026-12-02T10:30:00.000Z"). */
  creatLa: string;
  /** Contul care a publicat anunțul. `null` la anunțurile de probă. */
  userId: string | null;
};
