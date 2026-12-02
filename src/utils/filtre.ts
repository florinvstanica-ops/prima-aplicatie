import type { Anunt, CategorieId, TipAnunt } from '@/types/anunt';

// Filtrele active. `null` înseamnă „Toate” (filtrul nu se aplică).
export type Filtre = {
  tip: TipAnunt | null;
  categorie: CategorieId | null;
  localitate: string | null;
};

export const FARA_FILTRE: Filtre = {
  tip: null,
  categorie: null,
  localitate: null,
};

// Păstrează doar anunțurile care respectă TOATE filtrele active.
export function filtreazaAnunturi(anunturi: Anunt[], filtre: Filtre): Anunt[] {
  return anunturi.filter((anunt) => {
    if (filtre.tip !== null && anunt.tip !== filtre.tip) return false;
    if (filtre.categorie !== null && anunt.categorie !== filtre.categorie) return false;
    if (filtre.localitate !== null && anunt.localitate !== filtre.localitate) return false;
    return true;
  });
}
