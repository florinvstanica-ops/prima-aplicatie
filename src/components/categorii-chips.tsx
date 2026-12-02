import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { CATEGORII } from '@/constants/categorii';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { CategorieId } from '@/types/anunt';

type CategoriiChipsProps = {
  /** Categoria selectată, sau `null` pentru „Toate”. */
  valoareSelectata: CategorieId | null;
  onSchimbare: (categorie: CategorieId | null) => void;
};

// Rând derulabil orizontal: [Toate] [🐄 Animale] [🐓 Păsări] ...
export function CategoriiChips({ valoareSelectata, onSchimbare }: CategoriiChipsProps) {
  const optiuni = [
    { id: null, eticheta: 'Toate' },
    ...CATEGORII.map((c) => ({ id: c.id, eticheta: `${c.simbol} ${c.nume}` })),
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.rand}>
      {optiuni.map((optiune) => (
        <Chip
          key={optiune.eticheta}
          eticheta={optiune.eticheta}
          selectat={optiune.id === valoareSelectata}
          onPress={() => onSchimbare(optiune.id)}
        />
      ))}
    </ScrollView>
  );
}

type ChipProps = {
  eticheta: string;
  selectat: boolean;
  onPress: () => void;
};

// Un singur buton rotunjit. Cel selectat are culorile inversate, ca să iasă în evidență.
function Chip({ eticheta, selectat, onPress }: ChipProps) {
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
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.five,
  },
});
