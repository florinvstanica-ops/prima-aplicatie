import { router } from 'expo-router';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { AnuntCard } from '@/components/anunt-card';
import { Buton } from '@/components/buton';
import { StareIncarcare } from '@/components/stare-incarcare';
import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Anunt, TipAnunt } from '@/types/anunt';

type ListaAnunturiProps = {
  anunturi: Anunt[];
  seIncarca: boolean;
  seReimprospateaza: boolean;
  eroare: string | null;
  onReincarca: () => void;
  onReimprospatare: () => void;
  /** Textul afișat când lista e goală, deasupra butonului „Adaugă anunț”. */
  mesajGol: string;
  /** Cu ce tip pornește formularul deschis de butonul „Adaugă anunț”. */
  tipNou: TipAnunt;
};

// Lista de anunțuri, folosită și pe tab-ul Anunțuri, și pe tab-ul Caută.
export function ListaAnunturi({
  anunturi,
  seIncarca,
  seReimprospateaza,
  eroare,
  onReincarca,
  onReimprospatare,
  mesajGol,
  tipNou,
}: ListaAnunturiProps) {
  const theme = useTheme();

  // Ce apare când lista e goală: se încarcă, eroare, sau chiar nu sunt anunțuri.
  let gol;
  if (seIncarca) {
    gol = <StareIncarcare tip="incarcare" mesaj="Se încarcă anunțurile…" />;
  } else if (eroare) {
    gol = <StareIncarcare tip="eroare" mesaj={eroare} onReincarca={onReincarca} />;
  } else {
    // Lista goală nu e un capăt de drum: îl îndemnăm pe om să pună el un anunț.
    gol = (
      <View style={styles.gol}>
        <ThemedText themeColor="textSecondary" style={styles.textGol}>
          {mesajGol}
        </ThemedText>
        <Buton eticheta="Adaugă anunț" onPress={() => router.navigate({ pathname: '/adauga', params: { tip: tipNou } })} />
      </View>
    );
  }

  return (
    <FlatList
      data={anunturi}
      keyExtractor={(anunt) => anunt.id}
      renderItem={({ item }) => <AnuntCard anunt={item} />}
      ListEmptyComponent={gol}
      // Dacă reîmprospătarea eșuează, dar avem deja anunțuri, le păstrăm și afișăm un mesaj sus.
      ListHeaderComponent={
        eroare && anunturi.length > 0 ? (
          <ThemedText type="small" style={styles.eroareSus}>
            {eroare}
          </ThemedText>
        ) : undefined
      }
      // „Trage în jos” ca să reîncarci lista.
      refreshControl={
        <RefreshControl
          refreshing={seReimprospateaza}
          onRefresh={onReimprospatare}
          tintColor={theme.textSecondary}
          colors={[theme.text]}
        />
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
    gap: Spacing.four,
    paddingTop: Spacing.six,
    paddingHorizontal: Spacing.three,
  },
  textGol: {
    textAlign: 'center',
  },
  eroareSus: {
    color: '#D93025',
    textAlign: 'center',
  },
});
