import { FlatList, StyleSheet } from 'react-native';

import { AnuntCard } from '@/components/anunt-card';
import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, Spacing } from '@/constants/theme';
import type { Anunt } from '@/types/anunt';

type ListaAnunturiProps = {
  anunturi: Anunt[];
};

// Lista de anunțuri, folosită și pe tab-ul Anunțuri, și pe tab-ul Caută.
export function ListaAnunturi({ anunturi }: ListaAnunturiProps) {
  return (
    <FlatList
      data={anunturi}
      keyExtractor={(anunt) => anunt.id}
      renderItem={({ item }) => <AnuntCard anunt={item} />}
      ListEmptyComponent={
        <ThemedText themeColor="textSecondary" style={styles.gol}>
          Niciun anunț găsit.
        </ThemedText>
      }
      contentContainerStyle={styles.lista}
      // Atingerea unui anunț merge și când tastatura e deschisă,
      // iar tastatura se închide când derulezi lista.
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    />
  );
}

const styles = StyleSheet.create({
  lista: {
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
  },
  gol: {
    textAlign: 'center',
    paddingTop: Spacing.six,
  },
});
