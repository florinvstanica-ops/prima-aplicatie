import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Linking from 'expo-linking';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { alerta } from '@/utils/alerta';

const ESTE_WEB = process.env.EXPO_OS === 'web';

const OPTIUNI_POZA: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  // Fără ecran de decupare: un pas în minus pentru utilizator.
  // (Pe iPhone, decuparea ar fi oricum doar pătrată.)
  allowsEditing: false,
  // Comprimare JPEG: 1 = calitate maximă, 0.7 = fișier mai mic, diferență greu de observat.
  quality: 0.7,
};

type SelectorPozaProps = {
  /** Adresa pozei alese (un fișier de pe telefon), sau `null` dacă nu e aleasă. */
  uri: string | null;
  onSchimbare: (uri: string | null) => void;
};

// Zona de poză din formular: previzualizare + butoanele Cameră / Galerie / Șterge.
export function SelectorPoza({ uri, onSchimbare }: SelectorPozaProps) {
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
      onSchimbare(rezultat.assets[0].uri);
    }
  }

  async function alegeDinGalerie() {
    // Pentru poze din galerie nu e nevoie de permisiune: telefonul deschide
    // propriul selector, iar aplicația primește doar poza aleasă.
    const rezultat = await ImagePicker.launchImageLibraryAsync(OPTIUNI_POZA);
    if (!rezultat.canceled) {
      onSchimbare(rezultat.assets[0].uri);
    }
  }

  return (
    <View style={styles.container}>
      <ThemedView type="backgroundElement" style={styles.poza}>
        {uri ? (
          <Image source={{ uri }} style={styles.imagine} contentFit="cover" />
        ) : (
          <>
            <ThemedText style={styles.simbol}>📷</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Un anunț cu poză se vinde mai repede
            </ThemedText>
          </>
        )}
      </ThemedView>

      <View style={styles.butoane}>
        {ESTE_WEB ? (
          // În browser: un singur buton. Pe PC se deschide selectorul de fișiere,
          // iar pe un telefon browserul oferă singur și varianta „Cameră”.
          <ButonPoza eticheta={uri ? '🖼 Altă poză' : '🖼 Alege poza'} onPress={alegeDinGalerie} />
        ) : (
          <>
            <ButonPoza eticheta={uri ? '📷 Altă poză' : '📷 Fă o poză'} onPress={faPoza} />
            <ButonPoza eticheta="🖼 Din galerie" onPress={alegeDinGalerie} />
          </>
        )}
        {uri && <ButonPoza eticheta="✕ Șterge" onPress={() => onSchimbare(null)} />}
      </View>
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
  poza: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    overflow: 'hidden',
  },
  imagine: {
    width: '100%',
    height: '100%',
  },
  simbol: {
    fontSize: 48,
    lineHeight: 56,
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
});
