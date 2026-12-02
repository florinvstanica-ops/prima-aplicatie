import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

type CampFormularProps = {
  eticheta: string;
  /** Text mic în dreapta etichetei, ex. „12 / 80”. */
  info?: string;
  /** Mesajul de eroare, afișat cu roșu sub câmp. */
  eroare?: string;
  children: ReactNode;
};

// Un câmp de formular: eticheta deasupra, conținutul (input, butoane…) și eventual o eroare.
export function CampFormular({ eticheta, info, eroare, children }: CampFormularProps) {
  return (
    <View style={styles.camp}>
      <View style={styles.antet}>
        <ThemedText type="smallBold">{eticheta}</ThemedText>
        {info && (
          <ThemedText type="small" themeColor="textSecondary">
            {info}
          </ThemedText>
        )}
      </View>
      {children}
      {eroare && (
        <ThemedText type="small" style={styles.eroare}>
          {eroare}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  camp: {
    gap: Spacing.two,
  },
  antet: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  eroare: {
    color: '#D93025',
  },
});
