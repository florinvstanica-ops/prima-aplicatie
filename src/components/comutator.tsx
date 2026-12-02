import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

export type OptiuneComutator<T> = {
  valoare: T;
  eticheta: string;
};

type ComutatorProps<T> = {
  optiuni: OptiuneComutator<T>[];
  valoareSelectata: T;
  onSchimbare: (valoare: T) => void;
};

// Un rând de butoane lipite, din care doar unul e selectat (ex. Vând | Cumpăr).
// `T` e tipul valorilor — astfel același comutator merge pentru orice listă de opțiuni.
export function Comutator<T>({ optiuni, valoareSelectata, onSchimbare }: ComutatorProps<T>) {
  return (
    <ThemedView type="backgroundElement" style={styles.container}>
      {optiuni.map((optiune) => {
        const selectat = optiune.valoare === valoareSelectata;
        return (
          <Pressable
            key={optiune.eticheta}
            onPress={() => onSchimbare(optiune.valoare)}
            accessibilityRole="button"
            accessibilityState={{ selected: selectat }}
            style={styles.buton}>
            <ThemedView type={selectat ? 'background' : 'backgroundElement'} style={styles.interior}>
              <ThemedText
                type={selectat ? 'smallBold' : 'small'}
                themeColor={selectat ? 'text' : 'textSecondary'}>
                {optiune.eticheta}
              </ThemedText>
            </ThemedView>
          </Pressable>
        );
      })}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: Spacing.one,
    borderRadius: Spacing.three,
  },
  buton: {
    flex: 1,
  },
  interior: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
  },
});
