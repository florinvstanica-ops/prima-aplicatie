import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StareIncarcare } from '@/components/stare-incarcare';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CATEGORII } from '@/constants/categorii';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAnunt } from '@/hooks/use-anunturi';
import { useTheme } from '@/hooks/use-theme';
import { formatDataRelativa, formatPret, formatTelefon } from '@/utils/format';

// Pagina unui anunț. Adresa e /anunt/<id>, unde id e codul anunțului din baza de date.
export default function AnuntScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const { anunt, seIncarca, eroare, reincarca } = useAnunt(id);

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

  if (!anunt) {
    return (
      <ThemedView style={styles.negasit}>
        <ThemedText themeColor="textSecondary">Anunțul nu a fost găsit.</ThemedText>
      </ThemedView>
    );
  }

  const categorie = CATEGORII.find((c) => c.id === anunt.categorie);
  const telefon = anunt.telefon.replace(/\s/g, ''); // fără spații, pentru apel
  const telefonAfisat = formatTelefon(anunt.telefon);

  // Deschide aplicația de telefon cu numărul completat. Apelul îl pornește utilizatorul.
  async function suna() {
    try {
      await Linking.openURL(`tel:${telefon}`);
    } catch {
      // Ex. pe o tabletă fără SIM sau în browser: arătăm măcar numărul.
      Alert.alert('Nu se poate deschide aplicația de telefon', `Numărul este: ${telefonAfisat}`);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.continut}>
        <ThemedView type="backgroundElement" style={styles.poza}>
          {anunt.pozaUrl ? (
            <Image source={{ uri: anunt.pozaUrl }} style={styles.imagine} contentFit="cover" />
          ) : (
            <ThemedText style={styles.simbol}>{categorie?.simbol}</ThemedText>
          )}
        </ThemedView>

        <View style={styles.detalii}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            {anunt.tip === 'vand' ? 'VÂND' : 'CUMPĂR'} · {categorie?.nume}
          </ThemedText>
          <ThemedText style={styles.titlu}>{anunt.titlu}</ThemedText>
          <ThemedText style={styles.pret}>{formatPret(anunt.pret, anunt.unitate)}</ThemedText>
          <ThemedText themeColor="textSecondary">
            📍 {anunt.localitate}, {anunt.judet}
          </ThemedText>
          <ThemedText themeColor="textSecondary">🕒 {formatDataRelativa(anunt.creatLa)}</ThemedText>
        </View>

        <ThemedView type="backgroundSelected" style={styles.separator} />

        <ThemedText>{anunt.descriere}</ThemedText>
      </ScrollView>

      {/* Bara de jos, fixă: rămâne vizibilă oricât ai derula. */}
      <ThemedView
        type="backgroundElement"
        style={[styles.baraJos, { paddingBottom: insets.bottom + Spacing.three }]}>
        <Pressable
          onPress={suna}
          accessibilityRole="button"
          accessibilityLabel={`Sună la ${telefonAfisat}`}
          style={({ pressed }) => [
            styles.butonSuna,
            { backgroundColor: theme.text, opacity: pressed ? 0.7 : 1 },
          ]}>
          <ThemedText type="smallBold" themeColor="background" style={styles.textSuna}>
            📞 Sună: {telefonAfisat}
          </ThemedText>
        </Pressable>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  negasit: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continut: {
    gap: Spacing.three,
    padding: Spacing.three,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  poza: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  imagine: {
    width: '100%',
    height: '100%',
  },
  simbol: {
    fontSize: 96,
    lineHeight: 112,
  },
  detalii: {
    gap: Spacing.one,
  },
  titlu: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: 600,
  },
  pret: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 700,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
  },
  baraJos: {
    paddingTop: Spacing.three,
    paddingHorizontal: Spacing.three,
  },
  butonSuna: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    alignItems: 'center',
  },
  textSuna: {
    fontSize: 18,
    lineHeight: 24,
  },
});
