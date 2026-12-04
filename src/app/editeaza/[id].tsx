import { router, useLocalSearchParams } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EditorAnunt } from '@/components/editor-anunt';
import { StareIncarcare } from '@/components/stare-incarcare';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAnunt } from '@/hooks/use-anunturi';
import { useAutentificare } from '@/hooks/use-auth';
import { actualizeazaAnunt } from '@/lib/anunturi';
import { estePozaLocala, incarcaPoza, pregatestePoza, stergePoza } from '@/lib/poze';
import { type AnuntNou, formularDinAnunt } from '@/utils/formular-anunt';

// Pagina „Modifică anunțul”. Adresa e /editeaza/<id>.
export default function EditeazaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { anunt, seIncarca, eroare, reincarca } = useAnunt(id);
  const { sesiune } = useAutentificare();
  const insets = useSafeAreaInsets();
  const inaltimeBaraSus = useHeaderHeight();

  if (seIncarca) {
    return (
      <ThemedView style={styles.container}>
        <StareIncarcare tip="incarcare" mesaj="Se încarcă anunțul…" />
      </ThemedView>
    );
  }

  if (eroare) {
    return (
      <ThemedView style={styles.container}>
        <StareIncarcare tip="eroare" mesaj={eroare} onReincarca={reincarca} />
      </ThemedView>
    );
  }

  // Doar proprietarul ajunge aici din aplicație; verificăm totuși, iar serverul verifică oricum (RLS).
  if (!anunt || anunt.userId === null || anunt.userId !== sesiune?.user.id) {
    return (
      <ThemedView style={[styles.container, styles.centru]}>
        <ThemedText themeColor="textSecondary">Nu poți modifica acest anunț.</ThemedText>
      </ThemedView>
    );
  }

  const anuntOriginal = anunt;

  async function salveaza(
    date: AnuntNou,
    pozaUri: string | null,
    raporteaza: (etapa: string) => void,
  ) {
    const pozeVechi = anuntOriginal.poze;
    const pozeNoi: string[] = [];
    let pozaIncarcataAcum: string | null = null;

    if (pozaUri !== null && estePozaLocala(pozaUri)) {
      // Omul a ales o poză nouă de pe telefon: o micșorăm și o încărcăm.
      raporteaza('Se pregătește poza…');
      const pozaMica = await pregatestePoza(pozaUri);
      raporteaza('Se încarcă poza…');
      pozaIncarcataAcum = await incarcaPoza(pozaMica);
      pozeNoi.push(pozaIncarcataAcum);
    } else if (pozaUri !== null) {
      pozeNoi.push(pozaUri); // poza a rămas aceeași
    }

    raporteaza('Se salvează…');
    try {
      await actualizeazaAnunt(anuntOriginal.id, date, pozeNoi);
    } catch (e) {
      // Salvarea a eșuat: poza tocmai încărcată n-ar mai fi folosită de nimeni, o ștergem.
      if (pozaIncarcataAcum) await stergePoza(pozaIncarcataAcum).catch(() => {});
      throw e;
    }

    // Pozele vechi care nu mai sunt în anunț se șterg din stocare.
    const pozeScoase = pozeVechi.filter((poza) => !pozeNoi.includes(poza));
    await Promise.all(pozeScoase.map((poza) => stergePoza(poza).catch(() => {})));

    // Înapoi la pagina anunțului, care se reîncarcă singură cu datele noi.
    // Pe site, pagina poate fi deschisă direct (link sau F5), fără „înapoi”: atunci o deschidem noi.
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace({ pathname: '/anunt/[id]', params: { id: anuntOriginal.id } });
    }
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.continut}>
        <EditorAnunt
          valoriInitiale={formularDinAnunt(anunt)}
          etichetaButon="Salvează modificările"
          titluEroare="Modificările nu au fost salvate"
          spatiuJos={insets.bottom + Spacing.four}
          decalajTastatura={inaltimeBaraSus}
          onTrimite={salveaza}
        />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  centru: {
    justifyContent: 'center',
  },
  continut: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
  },
});
