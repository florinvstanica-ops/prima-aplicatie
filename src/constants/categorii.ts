import type { CategorieId } from '@/types/anunt';

export type Categorie = {
  id: CategorieId;
  nume: string;
  simbol: string;
};

// Ca să adaugi o categorie nouă: adaug-o aici și în `CategorieId` din src/types/anunt.ts.
export const CATEGORII: Categorie[] = [
  { id: 'animale', nume: 'Animale', simbol: '🐄' },
  { id: 'pasari', nume: 'Păsări', simbol: '🐓' },
  { id: 'cereale', nume: 'Cereale', simbol: '🌽' },
  { id: 'legume', nume: 'Legume', simbol: '🥕' },
  { id: 'fructe', nume: 'Fructe', simbol: '🍎' },
];
