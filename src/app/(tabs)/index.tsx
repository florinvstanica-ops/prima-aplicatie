import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Comutator } from '@/components/comutator';
import { ListaAnunturi } from '@/components/lista-anunturi';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAnunturi } from '@/hooks/use-anunturi';
import type { TipAnunt } from '@/types/anunt';
import { FARA_FILTRE, filtreazaAnunturi } from '@/utils/filtre';

// Categoriile nu apar aici (cât sunt puține anunțuri, multe ar fi goale); filtrul pe categorii e în Caută.
export default function AnunturiScreen() {
  // `null` = „Toate”: Vând și Cumpăr amestecate, cele mai noi primele.
  const [tip, setTip] = useState<TipAnunt | null>(null);

  const date = useAnunturi(); // anunțurile de pe server + starea încărcării

  const anunturi = filtreazaAnunturi(date.anunturi, { ...FARA_FILTRE, tip });

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <View style={styles.antet}>
          <ThemedText type="subtitle">Anunțuri</ThemedText>
          <Comutator<TipAnunt | null>
            optiuni={[
              { valoare: null, eticheta: 'Toate' },
              { valoare: 'vand', eticheta: 'Vând' },
              { valoare: 'cumpar', eticheta: 'Cumpăr' },
            ]}
            valoareSelectata={tip}
            onSchimbare={setTip}
          />
        </View>

        <ListaAnunturi
          anunturi={anunturi}
          seIncarca={date.seIncarca}
          seReimprospateaza={date.seReimprospateaza}
          eroare={date.eroare}
          onReincarca={date.reincarca}
          onReimprospatare={date.reimprospateaza}
          mesajGol={
            tip === 'cumpar'
              ? 'Încă nu sunt cereri. Cauți ceva? Pune un anunț gratuit și te sună vânzătorii.'
              : 'Încă nu sunt anunțuri aici. Ai ceva de vândut? Pune-l gratuit.'
          }
          tipNou={tip === 'cumpar' ? 'cumpar' : 'vand'}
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
});
