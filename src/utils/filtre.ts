import { CATEGORII } from '@/constants/categorii';
import type { Anunt, CategorieId, TipAnunt } from '@/types/anunt';

// Filtrele active. `null` înseamnă „Toate” (filtrul nu se aplică).
export type Filtre = {
  tip: TipAnunt | null;
  categorie: CategorieId | null;
  localitate: string | null;
  /** Textul căutat. Gol = nu se caută după text. */
  text: string;
};

export const FARA_FILTRE: Filtre = {
  tip: null,
  categorie: null,
  localitate: null,
  text: '',
};

const FARA_DIACRITICE: Record<string, string> = {
  ă: 'a',
  â: 'a',
  î: 'i',
  ș: 's',
  ş: 's', // varianta veche, cu sedilă
  ț: 't',
  ţ: 't', // varianta veche, cu sedilă
};

// „Găini ouătoare” → „gaini ouatoare”: litere mici, fără diacritice.
// Așa „gaini”, „GĂINI” și „găini” sunt considerate același cuvânt.
export function normalizeazaText(text: string): string {
  return text
    .toLowerCase()
    .split('')
    .map((litera) => FARA_DIACRITICE[litera] ?? litera)
    .join('');
}

// Tot textul în care se caută: titlu, descriere, localitate și categorie.
function textCautabil(anunt: Anunt): string {
  const categorie = CATEGORII.find((c) => c.id === anunt.categorie);
  return normalizeazaText(
    [anunt.titlu, anunt.descriere, anunt.localitate, categorie?.nume ?? ''].join(' '),
  );
}

// Păstrează doar anunțurile care respectă TOATE filtrele active.
export function filtreazaAnunturi(anunturi: Anunt[], filtre: Filtre): Anunt[] {
  // „porumb strehaia” → ['porumb', 'strehaia']; fiecare cuvânt trebuie găsit.
  const cuvinte = normalizeazaText(filtre.text).split(' ').filter((c) => c !== '');

  return anunturi.filter((anunt) => {
    if (filtre.tip !== null && anunt.tip !== filtre.tip) return false;
    if (filtre.categorie !== null && anunt.categorie !== filtre.categorie) return false;
    if (filtre.localitate !== null && anunt.localitate !== filtre.localitate) return false;

    if (cuvinte.length > 0) {
      const text = textCautabil(anunt);
      if (!cuvinte.every((cuvant) => text.includes(cuvant))) return false;
    }

    return true;
  });
}
