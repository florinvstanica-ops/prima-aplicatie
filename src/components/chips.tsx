import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type OptiuneChip<T> = {
  valoare: T;
  eticheta: string;
  /** Opțional: un mic simbol afișat înaintea textului (ex. simbolul unei categorii). */
  simbol?: ReactNode;
};

type ChipsProps<T> = {
  optiuni: OptiuneChip<T>[];
  valoareSelectata: T;
  onSchimbare: (valoare: T) => void;
};

// Rând derulabil orizontal de butoane rotunjite, din care unul e selectat.
// Generic (`T`): merge pentru categorii, unități de preț sau orice altă listă.
export function Chips<T>({ optiuni, valoareSelectata, onSchimbare }: ChipsProps<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.scroll}
      contentContainerStyle={styles.rand}>
      {optiuni.map((optiune) => (
        <Chip
          key={optiune.eticheta}
          eticheta={optiune.eticheta}
          simbol={optiune.simbol}
          selectat={optiune.valoare === valoareSelectata}
          onPress={() => onSchimbare(optiune.valoare)}
        />
      ))}
    </ScrollView>
  );
}

type ChipProps = {
  eticheta: string;
  simbol?: ReactNode;
  selectat: boolean;
  onPress: () => void;
};

// Un singur buton rotunjit. Cel selectat are culorile inversate, ca să iasă în evidență.
function Chip({ eticheta, simbol, selectat, onPress }: ChipProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: selectat }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selectat ? theme.text : theme.backgroundElement,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      {simbol}
      <ThemedText type="small" themeColor={selectat ? 'background' : 'text'}>
        {eticheta}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
    // Lăsăm rândul să ajungă până la marginea ecranului când derulezi.
    marginHorizontal: -Spacing.three,
  },
  rand: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.five,
  },
});
