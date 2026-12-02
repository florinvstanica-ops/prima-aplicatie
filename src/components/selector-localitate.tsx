import { useState } from 'react';
import { FlatList, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { CampCautare } from '@/components/camp-cautare';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { type Judet, type TipLocalitate } from '@/constants/localitati';
import { Spacing } from '@/constants/theme';
import { normalizeazaText } from '@/utils/filtre';

const NUME_TIP: Record<TipLocalitate, string> = {
  municipiu: 'municipiu',
  oras: 'oraș',
  comuna: 'comună',
};

type SelectorLocalitateProps = {
  judet: Judet;
  /** Numele localității alese, sau `null` pentru „Toate”. */
  valoareSelectata: string | null;
  onSchimbare: (localitate: string | null) => void;
  /** Ascunde „Toate localitățile” (ex. în formular, unde trebuie aleasă una anume). */
  faraOptiuneaToate?: boolean;
};

// Un buton „📍 Localitate: Toate ▾”, care deschide o fereastră cu lista localităților.
export function SelectorLocalitate({
  judet,
  valoareSelectata,
  onSchimbare,
  faraOptiuneaToate = false,
}: SelectorLocalitateProps) {
  const textGol = faraOptiuneaToate ? 'Alege' : 'Toate';

  const [deschis, setDeschis] = useState(false);
  const [text, setText] = useState('');

  const cuvant = normalizeazaText(text.trim());
  const localitati = judet.localitati.filter((l) => normalizeazaText(l.nume).includes(cuvant));

  function alege(localitate: string | null) {
    onSchimbare(localitate);
    setDeschis(false);
    setText('');
  }

  return (
    <>
      <Pressable
        onPress={() => setDeschis(true)}
        accessibilityRole="button"
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
        <ThemedView type="backgroundElement" style={styles.buton}>
          <ThemedText type="small">
            📍 Localitate: <ThemedText type="smallBold">{valoareSelectata ?? textGol}</ThemedText>
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            ▾
          </ThemedText>
        </ThemedView>
      </Pressable>

      <Modal
        visible={deschis}
        animationType="slide"
        // Pe iPhone: fereastră tip „foaie”, cu marginea de sus vizibilă.
        presentationStyle={Platform.OS === 'ios' ? 'pageSheet' : undefined}
        // Butonul „Înapoi” de pe Android închide fereastra.
        onRequestClose={() => setDeschis(false)}>
        <SafeAreaProvider>
          <ThemedView style={styles.fereastra}>
            <SafeAreaView style={styles.fereastra}>
              <View style={styles.antet}>
                <View style={styles.titluRand}>
                  <ThemedText type="smallBold">Alege localitatea · {judet.nume}</ThemedText>
                  <Pressable
                    onPress={() => setDeschis(false)}
                    accessibilityRole="button"
                    hitSlop={Spacing.two}>
                    <ThemedText type="linkPrimary">Închide</ThemedText>
                  </Pressable>
                </View>
                <CampCautare valoare={text} onSchimbare={setText} placeholder="ex: simian, orsova" />
              </View>

              <FlatList
                data={localitati}
                keyExtractor={(l) => String(l.siruta)}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                contentContainerStyle={styles.lista}
                ListHeaderComponent={
                  cuvant === '' && !faraOptiuneaToate ? (
                    <Rand
                      eticheta="Toate localitățile"
                      selectat={valoareSelectata === null}
                      onPress={() => alege(null)}
                    />
                  ) : undefined
                }
                renderItem={({ item }) => (
                  <Rand
                    eticheta={item.nume}
                    detaliu={NUME_TIP[item.tip]}
                    selectat={item.nume === valoareSelectata}
                    onPress={() => alege(item.nume)}
                  />
                )}
                ListEmptyComponent={
                  <ThemedText themeColor="textSecondary" style={styles.gol}>
                    Nicio localitate găsită.
                  </ThemedText>
                }
              />
            </SafeAreaView>
          </ThemedView>
        </SafeAreaProvider>
      </Modal>
    </>
  );
}

type RandProps = {
  eticheta: string;
  detaliu?: string;
  selectat: boolean;
  onPress: () => void;
};

// Un rând din listă: numele, tipul (municipiu / oraș / comună) și ✓ dacă e ales.
function Rand({ eticheta, detaliu, selectat, onPress }: RandProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: selectat }}
      style={({ pressed }) => [styles.rand, { opacity: pressed ? 0.6 : 1 }]}>
      <View style={styles.randText}>
        <ThemedText type={selectat ? 'smallBold' : 'default'}>{eticheta}</ThemedText>
        {detaliu && (
          <ThemedText type="small" themeColor="textSecondary">
            {detaliu}
          </ThemedText>
        )}
      </View>
      {selectat && <ThemedText type="smallBold">✓</ThemedText>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  buton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + Spacing.one,
    borderRadius: Spacing.three,
  },
  fereastra: {
    flex: 1,
  },
  antet: {
    gap: Spacing.three,
    padding: Spacing.three,
  },
  titluRand: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lista: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.six,
  },
  rand: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.three,
  },
  randText: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.two,
  },
  gol: {
    textAlign: 'center',
    paddingTop: Spacing.six,
  },
});
