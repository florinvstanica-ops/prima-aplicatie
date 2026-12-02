import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AutentificareEmail } from '@/components/autentificare-email';
import { StareIncarcare } from '@/components/stare-incarcare';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useAutentificare } from '@/hooks/use-auth';

export default function ContScreen() {
  const { sesiune, seIncarca } = useAutentificare();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <KeyboardAvoidingView behavior="padding" style={styles.flex}>
          <ScrollView
            contentContainerStyle={styles.continut}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive">
            <ThemedText type="subtitle">Contul meu</ThemedText>

            {seIncarca ? (
              <StareIncarcare tip="incarcare" mesaj="Se verifică contul…" />
            ) : sesiune ? (
              // Temporar (Pasul 7.2): doar confirmăm intrarea. „Contul meu” complet vine la 7.3.
              <ThemedText>
                Ești conectat ca <ThemedText type="smallBold">{sesiune.user.email}</ThemedText>.
              </ThemedText>
            ) : (
              <AutentificareEmail />
            )}
          </ScrollView>
        </KeyboardAvoidingView>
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
  },
  flex: {
    flex: 1,
  },
  continut: {
    gap: Spacing.four,
    paddingHorizontal: Spacing.three,
    paddingTop: Platform.OS === 'web' ? Spacing.six * 1.5 : Spacing.three,
    paddingBottom: BottomTabInset + Spacing.four,
  },
});
