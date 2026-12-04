import { useState, useSyncExternalStore } from 'react';
import { type AlertButton, Modal, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  abonareLaDialog,
  citesteDialogul,
  type DateDialog,
  inchideDialogul,
} from '@/utils/alerta';

const ROSU = '#D93025';

// Fereastra de mesaj / confirmare a aplicației. Se pune O SINGURĂ DATĂ, în `_layout.tsx`,
// și se deschide singură când cineva apelează `alerta(...)` (vezi src/utils/alerta.ts).
export function FereastraDialog() {
  const theme = useTheme();
  // Ce cere „cutia” acum. (Pe server, la pregătirea paginilor web, nu e nicio fereastră.)
  const dialog = useSyncExternalStore(abonareLaDialog, citesteDialogul, () => null);

  // Ultima fereastră cerută: o păstrăm desenată cât timp dispare (animația de închidere),
  // ca să nu se golească brusc înainte să se stingă.
  const [afisat, setAfisat] = useState<DateDialog | null>(dialog);
  if (dialog !== null && dialog !== afisat) {
    setAfisat(dialog);
  }

  function apasa(buton: AlertButton) {
    inchideDialogul();
    buton.onPress?.();
  }

  // „Înapoi” pe Android sau atingere pe fundal = „Renunță” (sau „OK”, dacă e singurul buton).
  function renunta() {
    if (!dialog) return;
    const anulare =
      dialog.butoane.find((b) => b.style === 'cancel') ??
      (dialog.butoane.length === 1 ? dialog.butoane[0] : undefined);
    if (anulare) {
      apasa(anulare);
    } else {
      inchideDialogul();
    }
  }

  // Butonul „Renunță” stă ultimul, sub acțiunea principală.
  const butoane = afisat
    ? [
        ...afisat.butoane.filter((b) => b.style !== 'cancel'),
        ...afisat.butoane.filter((b) => b.style === 'cancel'),
      ]
    : [];

  return (
    <Modal
      visible={dialog !== null}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={renunta}>
      {/* Fundalul întunecat; o atingere pe el = „Renunță”. */}
      <Pressable style={styles.fundal} onPress={renunta} accessibilityLabel="Închide fereastra">
        {/* Cardul: atingerile pe el NU închid fereastra. */}
        <Pressable
          style={[styles.card, { backgroundColor: theme.background }]}
          onPress={() => {}}
          accessible={false}>
          {afisat && (
            <>
              <ThemedText type="subtitle" style={styles.titlu}>
                {afisat.titlu}
              </ThemedText>
              {afisat.mesaj && (
                <ThemedText themeColor="textSecondary" style={styles.mesaj}>
                  {afisat.mesaj}
                </ThemedText>
              )}

              <View style={styles.butoane}>
                {butoane.map((buton, index) => {
                  const distructiv = buton.style === 'destructive';
                  const anulare = buton.style === 'cancel';
                  return (
                    <Pressable
                      key={index}
                      onPress={() => apasa(buton)}
                      accessibilityRole="button"
                      style={({ pressed }) => [
                        styles.buton,
                        {
                          backgroundColor: distructiv
                            ? ROSU
                            : anulare
                              ? theme.backgroundElement
                              : theme.text,
                          opacity: pressed ? 0.7 : 1,
                        },
                      ]}>
                      <ThemedText
                        type="smallBold"
                        themeColor={anulare ? 'text' : 'background'}
                        style={[styles.textButon, distructiv && styles.textAlb]}>
                        {buton.text}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundal: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  card: {
    width: '100%',
    maxWidth: 400,
    padding: Spacing.four,
    borderRadius: Spacing.four,
    gap: Spacing.three,
  },
  titlu: {
    fontSize: 22,
    lineHeight: 28,
  },
  mesaj: {
    fontSize: 16,
    lineHeight: 22,
  },
  butoane: {
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  buton: {
    minHeight: 52,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textButon: {
    fontSize: 17,
    lineHeight: 22,
  },
  textAlb: {
    color: '#FFFFFF',
  },
});
