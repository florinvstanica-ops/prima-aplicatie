import { FlatList, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnuntCard } from '@/components/anunt-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { ANUNTURI_DEMO } from '@/data/anunturi-demo';

export default function AnunturiScreen() {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <FlatList
          data={ANUNTURI_DEMO}
          keyExtractor={(anunt) => anunt.id}
          renderItem={({ item }) => <AnuntCard anunt={item} />}
          ListHeaderComponent={<ThemedText type="subtitle">Anunțuri</ThemedText>}
          ListEmptyComponent={
            <ThemedText themeColor="textSecondary" style={styles.gol}>
              Niciun anunț încă.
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
  lista: {
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingTop: Platform.OS === 'web' ? Spacing.six * 1.5 : Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
  },
  gol: {
    textAlign: 'center',
    paddingTop: Spacing.six,
  },
});
