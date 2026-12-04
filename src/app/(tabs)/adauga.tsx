import { router } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CerereCont } from '@/components/cerere-cont';
import { EditorAnunt } from '@/components/editor-anunt';
import { StareIncarcare } from '@/components/stare-incarcare';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useAutentificare } from '@/hooks/use-auth';
import { publicaAnunt } from '@/lib/anunturi';
import { incarcaPozeleNoi, stergePoze } from '@/lib/poze';
import { type AnuntNou, FORMULAR_GOL } from '@/utils/formular-anunt';

// Tab-ul Adaugă: formularul apare doar pentru utilizatorii conectați.
export default function AdaugaScreen() {
  const { sesiune, seIncarca } = useAutentificare();

  if (seIncarca) {
    return (
      <ThemedView style={styles.container}>
        <StareIncarcare tip="incarcare" mesaj="Se verifică contul…" />
      </ThemedView>
    );
  }

  if (!sesiune) {
    return (
      <CerereCont
        titlu="Adaugă anunț"
        mesaj="Ca să publici un anunț, intră în cont cu adresa ta de email. Durează un minut."
      />
    );
  }

  // Ce se întâmplă la „Publică”, după ce formularul a verificat datele.
  async function publica(
    anunt: AnuntNou,
    pozeAlese: string[],
    raporteaza: (etapa: string) => void,
  ) {
    // 1. Pozele: le micșorăm și le încărcăm pe server, pe rând.
    const { poze } = await incarcaPozeleNoi(pozeAlese, raporteaza);

    // 2. Salvăm anunțul, apoi deschidem pagina lui.
    raporteaza('Se publică…');
    let id: string;
    try {
      id = await publicaAnunt(anunt, poze);
    } catch (e) {
      // Anunțul nu s-a salvat: pozele tocmai încărcate n-ar mai fi folosite de nimeni.
      await stergePoze(poze);
      throw e;
    }
    router.push({ pathname: '/anunt/[id]', params: { id } });
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <View style={styles.flex}>
          <EditorAnunt
            valoriInitiale={FORMULAR_GOL}
            titlu="Adaugă anunț"
            etichetaButon="Publică"
            titluEroare="Anunțul nu a fost publicat"
            golesteDupaSucces
            spatiuJos={BottomTabInset + Spacing.four}
            onTrimite={publica}
          />
        </View>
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
    paddingTop: Platform.OS === 'web' ? Spacing.six * 1.5 - Spacing.three : 0,
  },
  flex: {
    flex: 1,
  },
});
