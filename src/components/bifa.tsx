import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type BifaProps = {
  eticheta: string;
  bifat: boolean;
  onSchimbare: (bifat: boolean) => void;
};

// O căsuță de bifat (checkbox) cu text alături. Atingerea oriunde pe rând o schimbă.
export function Bifa({ eticheta, bifat, onSchimbare }: BifaProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={() => onSchimbare(!bifat)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: bifat }}
      style={({ pressed }) => [styles.rand, { opacity: pressed ? 0.7 : 1 }]}>
      <View
        style={[
          styles.casuta,
          {
            borderColor: theme.text,
            backgroundColor: bifat ? theme.text : 'transparent',
          },
        ]}>
        {bifat && (
          <ThemedText type="smallBold" themeColor="background">
            ✓
          </ThemedText>
        )}
      </View>
      <ThemedText>{eticheta}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  rand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  casuta: {
    width: 24,
    height: 24,
    borderRadius: Spacing.one + Spacing.half,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
