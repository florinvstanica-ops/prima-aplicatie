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
import { incarcaPozeleNoi, stergePoze } from '@/lib/poze';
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
    pozeAlese: string[],
    raporteaza: (etapa: string) => void,
  ) {
    // 1. Pozele noi (de pe telefon) se încarcă; cele rămase din anunț rămân cum sunt.
    const { poze, incarcateAcum } = await incarcaPozeleNoi(pozeAlese, raporteaza);

    // 2. Salvăm anunțul.
    raporteaza('Se salvează…');
    try {
      await actualizeazaAnunt(anuntOriginal.id, date, poze);
    } catch (e) {
      // Salvarea a eșuat: pozele tocmai încărcate n-ar mai fi folosite de nimeni.
      await stergePoze(incarcateAcum);
      throw e;
    }

    // 3. Pozele vechi pe care omul le-a scos (cu ✕) se șterg din stocare.
    await stergePoze(anuntOriginal.poze.filter((poza) => !poze.includes(poza)));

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
