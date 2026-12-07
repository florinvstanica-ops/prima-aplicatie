import { router, useLocalSearchParams } from 'expo-router';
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
import type { TipAnunt } from '@/types/anunt';
import { type AnuntNou, FORMULAR_GOL } from '@/utils/formular-anunt';

// Tab-ul Adaugă: formularul apare doar pentru utilizatorii conectați.
export default function AdaugaScreen() {
  const { sesiune, seIncarca } = useAutentificare();
  // Tipul cerut în adresă (ex. „/adauga?tip=cumpar”, de la butonul din lista goală).
  // Fără el (sau cu altă valoare), formularul pornește pe „Vând”.
  const parametri = useLocalSearchParams<{ tip?: string }>();
  const tipInitial: TipAnunt = parametri.tip === 'cumpar' ? 'cumpar' : 'vand';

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
    // `nou: '1'`: pagina anunțului știe că tocmai a fost publicat și arată îndemnul „Trimite-l”.
    router.push({ pathname: '/anunt/[id]', params: { id, nou: '1' } });
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <View style={styles.flex}>
          {/* `key`: când se schimbă tipul cerut, formularul pornește din nou, cu noul tip. */}
          <EditorAnunt
            key={tipInitial}
            valoriInitiale={{ ...FORMULAR_GOL, tip: tipInitial }}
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
