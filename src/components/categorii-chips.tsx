import { Chips, type OptiuneChip } from '@/components/chips';
import { SimbolCategorie } from '@/components/simbol-categorie';
import { CATEGORII } from '@/constants/categorii';
import type { CategorieId } from '@/types/anunt';

type CategoriiChipsProps = {
  /** Categoria selectată, sau `null` pentru „Toate”. */
  valoareSelectata: CategorieId | null;
  onSchimbare: (categorie: CategorieId | null) => void;
  /** Ascunde butonul „Toate” (ex. în formular, unde trebuie aleasă o categorie). */
  faraOptiuneaToate?: boolean;
};

// Rând derulabil orizontal: [Toate] [🐄 Animale] [🐓 Păsări] ...
export function CategoriiChips({
  valoareSelectata,
  onSchimbare,
  faraOptiuneaToate = false,
}: CategoriiChipsProps) {
  const optiuni: OptiuneChip<CategorieId | null>[] = [
    ...(faraOptiuneaToate ? [] : [{ valoare: null, eticheta: 'Toate' }]),
    ...CATEGORII.map((c) => ({
      valoare: c.id,
      eticheta: c.nume,
      simbol: <SimbolCategorie categorie={c} marime={14} />,
    })),
  ];

  return <Chips optiuni={optiuni} valoareSelectata={valoareSelectata} onSchimbare={onSchimbare} />;
}
