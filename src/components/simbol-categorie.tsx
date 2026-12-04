import { Image } from 'expo-image';

import { ThemedText } from '@/components/themed-text';
import type { Categorie } from '@/constants/categorii';

type SimbolCategorieProps = {
  categorie: Categorie | undefined;
  /** Mărimea simbolului (cât un font de această mărime). */
  marime: number;
};

// Simbolul unei categorii: imaginea desenată de noi (dacă are una, ex. paiele de la Nutreț)
// sau emoji-ul ei (ex. 🐄 la Animale).
export function SimbolCategorie({ categorie, marime }: SimbolCategorieProps) {
  if (!categorie) return null;

  if (categorie.imagine !== undefined) {
    // Puțin mai mare decât textul, ca să pară cât un emoji de aceeași mărime.
    const latura = Math.round(marime * 1.15);
    return (
      <Image
        source={categorie.imagine}
        style={{ width: latura, height: latura }}
        contentFit="contain"
        accessibilityLabel={categorie.nume}
      />
    );
  }

  return (
    <ThemedText style={{ fontSize: marime, lineHeight: Math.round(marime * 1.2) }}>
      {categorie.simbol}
    </ThemedText>
  );
}
