import { router } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Buton } from '@/components/buton';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

type CerereContProps = {
  titlu: string;
  mesaj: string;
};

// Ecran afișat când o acțiune cere cont, dar utilizatorul nu e conectat.
export function CerereCont({ titlu, mesaj }: CerereContProps) {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <ThemedText type="subtitle">{titlu}</ThemedText>
        <View style={styles.centru}>
          <ThemedText style={styles.simbol}>🔒</ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.mesaj}>
            {mesaj}
          </ThemedText>
          {/* Ne mută pe tab-ul Cont, unde e formularul de intrare. */}
          <Buton eticheta="Intră în cont" onPress={() => router.navigate('/cont')} />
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
    paddingHorizontal: Spacing.three,
    paddingTop: Platform.OS === 'web' ? Spacing.six * 1.5 : Spacing.three,
    paddingBottom: BottomTabInset + Spacing.four,
  },
  centru: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.four,
  },
  simbol: {
    fontSize: 48,
    lineHeight: 56,
    textAlign: 'center',
  },
  mesaj: {
    textAlign: 'center',
  },
});
