import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CampCautare } from '@/components/camp-cautare';
import { CategoriiChips } from '@/components/categorii-chips';
import { Comutator } from '@/components/comutator';
import { ListaAnunturi } from '@/components/lista-anunturi';
import { SelectorLocalitate } from '@/components/selector-localitate';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { JUDETE } from '@/constants/localitati';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAnunturi } from '@/hooks/use-anunturi';
import type { TipAnunt } from '@/types/anunt';
import { FARA_FILTRE, type Filtre, filtreazaAnunturi } from '@/utils/filtre';
import { numarCuSubstantiv } from '@/utils/format';

// Deocamdată avem un singur județ. Când vor fi mai multe, aici va apărea un selector de județ.
const JUDET = JUDETE[0];

export default function CautaScreen() {
  const [filtre, setFiltre] = useState<Filtre>(FARA_FILTRE);
  const date = useAnunturi(); // anunțurile de pe server + starea încărcării

  // Schimbă un singur filtru și le păstrează pe celelalte neschimbate.
  function schimba<K extends keyof Filtre>(cheie: K, valoare: Filtre[K]) {
    setFiltre({ ...filtre, [cheie]: valoare });
  }

  const rezultate = filtreazaAnunturi(date.anunturi, filtre);
  const areFiltreActive =
    filtre.tip !== null || filtre.categorie !== null || filtre.localitate !== null || filtre.text !== '';

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <View style={styles.antet}>
          <ThemedText type="subtitle">Caută</ThemedText>
          <CampCautare
            valoare={filtre.text}
            onSchimbare={(text) => schimba('text', text)}
            placeholder="ex: porumb, capre, găini"
          />
          <Comutator<TipAnunt | null>
            optiuni={[
              { valoare: null, eticheta: 'Toate' },
              { valoare: 'vand', eticheta: 'Vând' },
              { valoare: 'cumpar', eticheta: 'Cumpăr' },
            ]}
            valoareSelectata={filtre.tip}
            onSchimbare={(tip) => schimba('tip', tip)}
          />
          <CategoriiChips
            valoareSelectata={filtre.categorie}
            onSchimbare={(categorie) => schimba('categorie', categorie)}
          />
          <ThemedText type="small" themeColor="textSecondary">
            Județ: {JUDET.nume}
          </ThemedText>
          <SelectorLocalitate
            judet={JUDET}
            valoareSelectata={filtre.localitate}
            onSchimbare={(localitate) => schimba('localitate', localitate)}
          />

          <View style={styles.rezumat}>
            <ThemedText type="small" themeColor="textSecondary">
              {date.seIncarca ? 'Se încarcă…' : numarCuSubstantiv(rezultate.length, 'rezultat', 'rezultate')}
            </ThemedText>
            {areFiltreActive && (
              <Pressable
                onPress={() => setFiltre(FARA_FILTRE)}
                accessibilityRole="button"
                hitSlop={Spacing.two}>
                <ThemedText type="linkPrimary">Șterge filtrele</ThemedText>
              </Pressable>
            )}
          </View>
        </View>

        <ListaAnunturi
          anunturi={rezultate}
          seIncarca={date.seIncarca}
          seReimprospateaza={date.seReimprospateaza}
          eroare={date.eroare}
          onReincarca={date.reincarca}
          onReimprospatare={date.reimprospateaza}
          mesajGol="N-am găsit ce cauți. Pune un anunț la „Cumpăr” și te sună vânzătorii."
          tipNou="cumpar"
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
  rezumat: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
