import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ButonProps = {
  eticheta: string;
  onPress: () => void;
  /** „principal” = plin, pentru acțiunea importantă; „secundar” = discret. */
  varianta?: 'principal' | 'secundar';
  /** Cât timp e `true`, butonul arată o rotiță și nu mai poate fi apăsat. */
  seIncarca?: boolean;
  /** Text opțional afișat lângă rotiță, ex. „Se încarcă poza…”. */
  textIncarcare?: string;
  dezactivat?: boolean;
};

export function Buton({
  eticheta,
  onPress,
  varianta = 'principal',
  seIncarca = false,
  textIncarcare,
  dezactivat = false,
}: ButonProps) {
  const theme = useTheme();
  const principal = varianta === 'principal';
  const blocat = seIncarca || dezactivat;

  return (
    <Pressable
      onPress={onPress}
      disabled={blocat}
      accessibilityRole="button"
      accessibilityState={{ disabled: blocat, busy: seIncarca }}
      style={({ pressed }) => [
        styles.buton,
        {
          backgroundColor: principal ? theme.text : theme.backgroundElement,
          opacity: dezactivat ? 0.4 : pressed ? 0.7 : 1,
        },
      ]}>
      {seIncarca ? (
        <View style={styles.rand}>
          <ActivityIndicator color={principal ? theme.background : theme.text} />
          {textIncarcare && (
            <ThemedText type="smallBold" themeColor={principal ? 'background' : 'text'}>
              {textIncarcare}
            </ThemedText>
          )}
        </View>
      ) : (
        <ThemedText type="smallBold" themeColor={principal ? 'background' : 'text'} style={styles.text}>
          {eticheta}
        </ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  buton: {
    minHeight: 52,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 17,
    lineHeight: 22,
  },
  rand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
});
