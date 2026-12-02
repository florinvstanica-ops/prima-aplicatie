import { Pressable, StyleSheet, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type CampCautareProps = {
  valoare: string;
  onSchimbare: (text: string) => void;
  placeholder?: string;
};

// Câmp de text cu lupă în stânga și buton „✕” (șterge) în dreapta.
export function CampCautare({ valoare, onSchimbare, placeholder }: CampCautareProps) {
  const theme = useTheme();

  return (
    <ThemedView type="backgroundElement" style={styles.container}>
      <ThemedText themeColor="textSecondary">🔍</ThemedText>
      <TextInput
        value={valoare}
        onChangeText={onSchimbare}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        style={[styles.input, { color: theme.text }]}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        accessibilityLabel="Caută"
      />
      {valoare !== '' && (
        <Pressable
          onPress={() => onSchimbare('')}
          accessibilityRole="button"
          accessibilityLabel="Șterge textul"
          hitSlop={Spacing.two}>
          <ThemedText themeColor="textSecondary">✕</ThemedText>
        </Pressable>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Spacing.three,
  },
});
