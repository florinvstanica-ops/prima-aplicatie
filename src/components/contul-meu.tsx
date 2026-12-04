import type { User } from '@supabase/supabase-js';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AnuntCard } from '@/components/anunt-card';
import { Buton } from '@/components/buton';
import { StareIncarcare } from '@/components/stare-incarcare';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAnunturi } from '@/hooks/use-anunturi';
import { supabase } from '@/lib/supabase';
import { alerta } from '@/utils/alerta';
import { numarCuSubstantiv } from '@/utils/format';
import { mesajEroareAutentificare } from '@/utils/erori-autentificare';

type ContulMeuProps = {
  utilizator: User;
};

// „2026-12-02T08:14:05Z” → „2 decembrie 2026”
function formatDataLunga(dataIso: string): string {
  return new Date(dataIso).toLocaleDateString('ro-RO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

// Ce vede un utilizator conectat pe tab-ul Cont.
export function ContulMeu({ utilizator }: ContulMeuProps) {
  const [seIese, setSeIese] = useState(false);
  // Doar anunțurile acestui cont (se reîncarcă singure când revii pe tab).
  const mele = useAnunturi(utilizator.id);

  async function iesi() {
    setSeIese(true);
    // scope 'local' = ieși doar de pe acest telefon (nu și de pe alte dispozitive).
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    setSeIese(false);
    if (error) {
      alerta('Nu am putut ieși din cont', mesajEroareAutentificare(error));
    }
    // Dacă a mers, AutentificareProvider află singur, iar ecranul revine la formularul de intrare.
  }

  function confirmaIesirea() {
    alerta('Ieși din cont?', 'Ca să publici din nou, vei avea nevoie de un cod nou pe email.', [
      { text: 'Renunță', style: 'cancel' },
      { text: 'Ieși', style: 'destructive', onPress: iesi },
    ]);
  }

  return (
    <View style={styles.container}>
      <ThemedView type="backgroundElement" style={styles.card}>
        <ThemedText style={styles.simbol}>👤</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Ești conectat ca
        </ThemedText>
        <ThemedText type="smallBold" style={styles.email}>
          {utilizator.email}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Cont creat pe {formatDataLunga(utilizator.created_at)}
        </ThemedText>
      </ThemedView>

      <View style={styles.sectiune}>
        <ThemedText type="smallBold">
          Anunțurile mele
          {!mele.seIncarca && !mele.eroare && ` (${mele.anunturi.length})`}
        </ThemedText>

        {mele.seIncarca ? (
          <StareIncarcare tip="incarcare" mesaj="Se încarcă anunțurile tale…" />
        ) : mele.eroare ? (
          <StareIncarcare tip="eroare" mesaj={mele.eroare} onReincarca={mele.reincarca} />
        ) : mele.anunturi.length === 0 ? (
          <>
            <ThemedText type="small" themeColor="textSecondary" style={styles.nota}>
              Nu ai publicat încă niciun anunț.
            </ThemedText>
            <Buton eticheta="Adaugă un anunț" onPress={() => router.navigate('/adauga')} />
          </>
        ) : (
          <>
            <ThemedText type="small" themeColor="textSecondary">
              {numarCuSubstantiv(mele.anunturi.length, 'anunț publicat', 'anunțuri publicate')}.
              Atinge unul ca să-l modifici sau să-l ștergi.
            </ThemedText>
            {/* Puține anunțuri: le afișăm direct, fără FlatList (suntem deja într-un ScrollView). */}
            {mele.anunturi.map((anunt) => (
              <AnuntCard key={anunt.id} anunt={anunt} />
            ))}
          </>
        )}
      </View>

      <Buton
        eticheta="Ieși din cont"
        onPress={confirmaIesirea}
        varianta="secundar"
        seIncarca={seIese}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.four,
  },
  card: {
    alignItems: 'center',
    gap: Spacing.one,
    padding: Spacing.four,
    borderRadius: Spacing.three,
  },
  simbol: {
    fontSize: 40,
    lineHeight: 48,
    marginBottom: Spacing.two,
  },
  email: {
    fontSize: 18,
    lineHeight: 24,
  },
  nota: {
    textAlign: 'center',
  },
  sectiune: {
    gap: Spacing.three,
  },
});
