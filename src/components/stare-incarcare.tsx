import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type StareIncarcareProps =
  | { tip: 'incarcare'; mesaj: string }
  | { tip: 'eroare'; mesaj: string; onReincarca: () => void };

// Afișează fie „se încarcă” (cu rotiță), fie o eroare cu buton „Încearcă din nou”.
export function StareIncarcare(props: StareIncarcareProps) {
  const theme = useTheme();

  if (props.tip === 'incarcare') {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={theme.textSecondary} />
        <ThemedText themeColor="textSecondary">{props.mesaj}</ThemedText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ThemedText style={styles.simbol}>📡</ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.text}>
        {props.mesaj}
      </ThemedText>
      <Pressable
        onPress={props.onReincarca}
        accessibilityRole="button"
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
        <ThemedView type="backgroundElement" style={styles.buton}>
          <ThemedText type="smallBold">Încearcă din nou</ThemedText>
        </ThemedView>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: Spacing.three,
    paddingTop: Spacing.six,
    paddingHorizontal: Spacing.four,
  },
  simbol: {
    fontSize: 40,
    lineHeight: 48,
  },
  text: {
    textAlign: 'center',
  },
  buton: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
  },
});
