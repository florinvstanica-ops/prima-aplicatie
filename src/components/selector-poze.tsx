import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Linking from 'expo-linking';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { alerta } from '@/utils/alerta';
import { MAX_POZE } from '@/utils/formular-anunt';

const ESTE_WEB = process.env.EXPO_OS === 'web';

const OPTIUNI_POZA: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  // Fără ecran de decupare: un pas în minus pentru utilizator.
  allowsEditing: false,
  // Comprimare JPEG: 1 = calitate maximă, 0.7 = fișier mai mic, diferență greu de observat.
  quality: 0.7,
};

type SelectorPozeProps = {
  /** Pozele alese până acum (prima e cea principală). */
  poze: string[];
  onSchimbare: (poze: string[]) => void;
};

// Zona de poze din formular: miniaturile alese (fiecare cu ✕) și butoanele de adăugare.
export function SelectorPoze({ poze, onSchimbare }: SelectorPozeProps) {
  const locuriLibere = MAX_POZE - poze.length;

  // Adaugă pozele noi la final, fără să depășim limita.
  function adauga(noi: string[]) {
    onSchimbare([...poze, ...noi].slice(0, MAX_POZE));
  }

  function scoate(index: number) {
    onSchimbare(poze.filter((_, i) => i !== index));
  }

  async function faPoza() {
    const permisiune = await ImagePicker.requestCameraPermissionsAsync();

    if (!permisiune.granted) {
      if (permisiune.canAskAgain) {
        alerta('Fără acces la cameră', 'Ca să faci o poză, apasă „Permite” când ești întrebat.');
      } else {
        // Omul a refuzat definitiv: singura cale e din setările telefonului.
        alerta(
          'Fără acces la cameră',
          'Ai refuzat accesul la cameră. Îl poți activa din setările telefonului.',
          [
            { text: 'Renunță', style: 'cancel' },
            { text: 'Deschide setările', onPress: () => Linking.openSettings() },
          ],
        );
      }
      return;
    }

    const rezultat = await ImagePicker.launchCameraAsync(OPTIUNI_POZA);
    if (!rezultat.canceled) {
      adauga([rezultat.assets[0].uri]);
    }
  }

  async function alegeDinGalerie() {
    // Pentru poze din galerie nu e nevoie de permisiune: telefonul deschide
    // propriul selector, iar aplicația primește doar pozele alese.
    const rezultat = await ImagePicker.launchImageLibraryAsync({
      ...OPTIUNI_POZA,
      // Se pot alege mai multe deodată, dar cel mult câte locuri au mai rămas.
      allowsMultipleSelection: locuriLibere > 1,
      selectionLimit: locuriLibere,
    });
    if (!rezultat.canceled) {
      const noi = rezultat.assets.map((poza) => poza.uri);
      if (noi.length > locuriLibere) {
        // (În browser limita nu poate fi impusă din selector.)
        alerta(
          `Cel mult ${MAX_POZE} poze`,
          `Am păstrat doar primele ${locuriLibere} dintre pozele alese.`,
        );
      }
      adauga(noi);
    }
  }

  return (
    <View style={styles.container}>
      {poze.length === 0 ? (
        <ThemedView type="backgroundElement" style={styles.gol}>
          <ThemedText style={styles.simbol}>📷</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Un anunț cu poze se vinde mai repede
          </ThemedText>
        </ThemedView>
      ) : (
        <View style={styles.grila}>
          {poze.map((poza, index) => (
            <View key={`${index}-${poza}`} style={styles.miniatura}>
              <Image source={{ uri: poza }} style={styles.imagine} contentFit="cover" />
              {index === 0 && (
                <View style={styles.eticheta}>
                  <ThemedText type="small" style={styles.textAlb}>
                    Principală
                  </ThemedText>
                </View>
              )}
              <Pressable
                onPress={() => scoate(index)}
                accessibilityRole="button"
                accessibilityLabel={`Scoate poza ${index + 1}`}
                hitSlop={Spacing.one}
                style={({ pressed }) => [styles.butonScoate, { opacity: pressed ? 0.6 : 1 }]}>
                <ThemedText type="smallBold" style={styles.textAlb}>
                  ✕
                </ThemedText>
              </Pressable>
            </View>
          ))}
        </View>
      )}

      {locuriLibere > 0 ? (
        <View style={styles.butoane}>
          {ESTE_WEB ? (
            // În browser: un singur buton. Pe PC se deschide selectorul de fișiere,
            // iar pe un telefon browserul oferă singur și varianta „Cameră”.
            <ButonPoza eticheta="🖼 Adaugă poze" onPress={alegeDinGalerie} />
          ) : (
            <>
              <ButonPoza eticheta="📷 Fă o poză" onPress={faPoza} />
              <ButonPoza eticheta="🖼 Din galerie" onPress={alegeDinGalerie} />
            </>
          )}
        </View>
      ) : (
        <ThemedText type="small" themeColor="textSecondary" style={styles.nota}>
          Ai adăugat numărul maxim de poze. Ca să pui alta, scoate una cu ✕.
        </ThemedText>
      )}
    </View>
  );
}

type ButonPozaProps = {
  eticheta: string;
  onPress: () => void;
};

function ButonPoza({ eticheta, onPress }: ButonPozaProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.butonContainer, { opacity: pressed ? 0.7 : 1 }]}>
      <ThemedView type="backgroundElement" style={styles.buton}>
        <ThemedText type="small">{eticheta}</ThemedText>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  gol: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  simbol: {
    fontSize: 48,
    lineHeight: 56,
  },
  // Miniaturile, câte 3 pe rând.
  grila: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  miniatura: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: Spacing.two,
    overflow: 'hidden',
  },
  imagine: {
    width: '100%',
    height: '100%',
  },
  eticheta: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  butonScoate: {
    position: 'absolute',
    top: Spacing.one,
    right: Spacing.one,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  textAlb: {
    color: '#FFFFFF',
  },
  butoane: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  butonContainer: {
    flex: 1,
  },
  buton: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
  },
  nota: {
    textAlign: 'center',
  },
});
