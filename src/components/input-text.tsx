import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Un TextInput cu culorile temei. Primește toate opțiunile unui TextInput obișnuit.
export function InputText({ style, multiline, ...rest }: TextInputProps) {
  const theme = useTheme();

  return (
    <TextInput
      placeholderTextColor={theme.textSecondary}
      multiline={multiline}
      style={[
        styles.input,
        multiline && styles.multiline,
        { color: theme.text, backgroundColor: theme.backgroundElement },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    fontSize: 16,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
  },
  multiline: {
    minHeight: 120,
    textAlignVertical: 'top', // pe Android, textul începe sus, nu la mijloc
  },
});
