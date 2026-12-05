import type { CategorieId } from '@/types/anunt';

export type Categorie = {
  id: CategorieId;
  nume: string;
  /** Emoji-ul categoriei. */
  simbol: string;
  /** Opțional: o imagine desenată de noi, afișată în locul emoji-ului (vezi SimbolCategorie). */
  imagine?: number;
};

// Ca să adaugi o categorie nouă: adaug-o aici, în `CategorieId` din src/types/anunt.ts
// și în regula `categorie_valida` din baza de date (vezi supabase/09-categoria-apicultura.sql).
export const CATEGORII: Categorie[] = [
  { id: 'animale', nume: 'Animale', simbol: '🐄' },
  { id: 'pasari', nume: 'Păsări', simbol: '🐓' },
  { id: 'cereale', nume: 'Cereale', simbol: '🌽' },
  {
    id: 'nutret',
    nume: 'Nutreț',
    simbol: '🌾',
    // Nu există emoji cu paie fără spic, așa că le-am desenat noi.
    imagine: require('@/assets/images/categorii/nutret.png'),
  },
  { id: 'legume', nume: 'Legume', simbol: '🥕' },
  { id: 'fructe', nume: 'Fructe', simbol: '🍎' },
  { id: 'apicultura', nume: 'Apicultură', simbol: '🐝' },
];
