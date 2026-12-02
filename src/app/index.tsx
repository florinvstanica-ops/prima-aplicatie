import { useState } from 'react';
import { FlatList, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnuntCard } from '@/components/anunt-card';
import { CategoriiChips } from '@/components/categorii-chips';
import { Comutator } from '@/components/comutator';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { ANUNTURI_DEMO } from '@/data/anunturi-demo';
import type { CategorieId, TipAnunt } from '@/types/anunt';
import { FARA_FILTRE, filtreazaAnunturi } from '@/utils/filtre';

export default function AnunturiScreen() {
  const [tip, setTip] = useState<TipAnunt>('vand');
  const [categorie, setCategorie] = useState<CategorieId | null>(null);

  const anunturi = filtreazaAnunturi(ANUNTURI_DEMO, { ...FARA_FILTRE, tip, categorie });

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <View style={styles.antet}>
          <ThemedText type="subtitle">Anunțuri</ThemedText>
          <Comutator
            optiuni={[
              { valoare: 'vand', eticheta: 'Vând' },
              { valoare: 'cumpar', eticheta: 'Cumpăr' },
            ]}
            valoareSelectata={tip}
            onSchimbare={setTip}
          />
          <CategoriiChips valoareSelectata={categorie} onSchimbare={setCategorie} />
        </View>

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
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  antet: {
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingTop: Platform.OS === 'web' ? Spacing.six * 1.5 : Spacing.three,
    paddingBottom: Spacing.three,
  },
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
