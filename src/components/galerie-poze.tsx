import { Image } from 'expo-image';
import { type ComponentRef, useRef, useState } from 'react';
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

type GaleriePozeProps = {
  /** Adresele pozelor (cel puțin una). */
  poze: string[];
};

// Galeria de pe pagina anunțului: pozele una lângă alta, treci de la una la alta
// cu degetul (sau cu săgețile ‹ ›), iar punctele de dedesubt arată la ce poză ești.
export function GaleriePoze({ poze }: GaleriePozeProps) {
  // Lățimea galeriei, aflată după ce se desenează (diferă de la un ecran la altul).
  const [latime, setLatime] = useState(0);
  // Poza afișată acum (0 = prima).
  const [pozitie, setPozitie] = useState(0);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const maiMulte = poze.length > 1;

  // La fiecare derulare: la ce poză am ajuns? (ex. derulat 1,9 lățimi → poza a 2-a, adică 1)
  function laDerulare(e: NativeSyntheticEvent<NativeScrollEvent>) {
    if (latime === 0) return;
    const noua = Math.round(e.nativeEvent.contentOffset.x / latime);
    if (noua !== pozitie) setPozitie(noua);
  }

  function mergiLa(index: number) {
    const tinta = Math.max(0, Math.min(poze.length - 1, index));
    scrollRef.current?.scrollTo({ x: tinta * latime, animated: true });
    setPozitie(tinta);
  }

  return (
    <View style={styles.container}>
      <View style={styles.cadru} onLayout={(e) => setLatime(e.nativeEvent.layout.width)}>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={laDerulare}
          scrollEventThrottle={16}>
          {poze.map((poza, index) => (
            <Image
              key={index}
              source={{ uri: poza }}
              style={{ width: latime, height: '100%' }}
              contentFit="cover"
            />
          ))}
        </ScrollView>

        {maiMulte && (
          <>
            {/* Numărătoarea din colț: „2 / 3” */}
            <View style={styles.numar}>
              <ThemedText type="smallBold" style={styles.textAlb}>
                {pozitie + 1} / {poze.length}
              </ThemedText>
            </View>

            {pozitie > 0 && (
              <Sageata eticheta="‹" stanga onPress={() => mergiLa(pozitie - 1)} />
            )}
            {pozitie < poze.length - 1 && (
              <Sageata eticheta="›" onPress={() => mergiLa(pozitie + 1)} />
            )}
          </>
        )}
      </View>

      {maiMulte && (
        <View style={styles.puncte}>
          {poze.map((_, index) => (
            <Pressable
              key={index}
              onPress={() => mergiLa(index)}
              accessibilityRole="button"
              accessibilityLabel={`Poza ${index + 1}`}
              hitSlop={Spacing.one}>
              <ThemedText
                themeColor={index === pozitie ? 'text' : 'textSecondary'}
                style={styles.punct}>
                {index === pozitie ? '●' : '○'}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

type SageataProps = {
  eticheta: string;
  stanga?: boolean;
  onPress: () => void;
};

function Sageata({ eticheta, stanga = false, onPress }: SageataProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={stanga ? 'Poza anterioară' : 'Poza următoare'}
      style={({ pressed }) => [
        styles.sageata,
        stanga ? styles.sageataStanga : styles.sageataDreapta,
        { opacity: pressed ? 0.6 : 1 },
      ]}>
      <ThemedText style={[styles.textAlb, styles.textSageata]}>{eticheta}</ThemedText>
    </Pressable>
  );
}

const FUNDAL_SEMI = 'rgba(0, 0, 0, 0.45)';

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  cadru: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: Spacing.three,
    overflow: 'hidden',
  },
  numar: {
    position: 'absolute',
    top: Spacing.two,
    right: Spacing.two,
    backgroundColor: FUNDAL_SEMI,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.three,
  },
  textAlb: {
    color: '#FFFFFF',
  },
  sageata: {
    position: 'absolute',
    top: '50%',
    marginTop: -22,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: FUNDAL_SEMI,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sageataStanga: {
    left: Spacing.two,
  },
  sageataDreapta: {
    right: Spacing.two,
  },
  textSageata: {
    fontSize: 30,
    lineHeight: 34,
  },
  puncte: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  punct: {
    fontSize: 14,
    lineHeight: 18,
  },
});
