import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { SimbolCategorie } from '@/components/simbol-categorie';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CATEGORII } from '@/constants/categorii';
import { Spacing } from '@/constants/theme';
import type { Anunt } from '@/types/anunt';
import { esteExpirat, formatDataRelativa, formatPret } from '@/utils/format';

type AnuntCardProps = {
  anunt: Anunt;
};

// Afișează un singur anunț din listă: poza (sau simbolul categoriei) și detaliile.
// La atingere deschide pagina anunțului (/anunt/<id>).
export function AnuntCard({ anunt }: AnuntCardProps) {
  const categorie = CATEGORII.find((c) => c.id === anunt.categorie);

  return (
    <Link href={{ pathname: '/anunt/[id]', params: { id: anunt.id } }} asChild>
      <Pressable style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedView type="backgroundSelected" style={styles.poza}>
            {anunt.poze.length > 0 ? (
              <Image source={{ uri: anunt.poze[0] }} style={styles.imagine} contentFit="cover" />
            ) : (
              <SimbolCategorie categorie={categorie} marime={40} />
            )}
            {/* Mai multe poze: un semn mic în colț, ex. „📷 3”. */}
            {anunt.poze.length > 1 && (
              <View style={styles.numarPoze}>
                <ThemedText type="small" style={styles.textNumarPoze}>
                  📷 {anunt.poze.length}
                </ThemedText>
              </View>
            )}
          </ThemedView>

          <View style={styles.detalii}>
            <ThemedText type="smallBold" themeColor="textSecondary">
              {anunt.tip === 'vand' ? 'VÂND' : 'CUMPĂR'}
            </ThemedText>
            <ThemedText type="default" numberOfLines={2}>
              {anunt.titlu}
            </ThemedText>
            <ThemedText type="smallBold">{formatPret(anunt.pret, anunt.unitate)}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {anunt.localitate} · {categorie?.nume}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {formatDataRelativa(anunt.creatLa)}
            </ThemedText>
            {/* Apare doar la „Anunțurile mele”: în listele publice nu ajung anunțuri expirate. */}
            {esteExpirat(anunt.expiraLa) && (
              <ThemedText type="smallBold" style={styles.expirat}>
                ⏰ Expirat
              </ThemedText>
            )}
          </View>
        </ThemedView>
      </Pressable>
    </Link>
  );
}

const MARIME_POZA = 88;

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  poza: {
    width: MARIME_POZA,
    height: MARIME_POZA,
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  imagine: {
    width: '100%',
    height: '100%',
  },
  numarPoze: {
    position: 'absolute',
    right: Spacing.one,
    bottom: Spacing.one,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: Spacing.one,
    borderRadius: Spacing.two,
  },
  textNumarPoze: {
    color: '#FFFFFF',
    fontSize: 12,
    lineHeight: 18,
  },
  expirat: {
    color: '#D93025',
  },
  detalii: {
    flex: 1,
    gap: Spacing.half,
  },
});
