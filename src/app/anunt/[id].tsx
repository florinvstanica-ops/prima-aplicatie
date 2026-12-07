import * as Linking from 'expo-linking';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Buton } from '@/components/buton';
import { GaleriePoze } from '@/components/galerie-poze';
import { SimbolCategorie } from '@/components/simbol-categorie';
import { StareIncarcare } from '@/components/stare-incarcare';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CATEGORII } from '@/constants/categorii';
import { ADRESA_SITE } from '@/constants/site';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAnunt } from '@/hooks/use-anunturi';
import { useAutentificare } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';
import { reinnoiesteAnunt, stergeAnunt } from '@/lib/anunturi';
import { alerta } from '@/utils/alerta';
import {
  esteExpirat,
  formatDataRelativa,
  formatPret,
  formatTelefon,
  textExpirare,
  textPartajare,
  zilePanaLaExpirare,
} from '@/utils/format';
import { partajeaza } from '@/utils/partajare';

// Pagina unui anunț. Adresa e /anunt/<id>, unde id e codul anunțului din baza de date.
export default function AnuntScreen() {
  // `nou` = '1' când pagina se deschide imediat după publicare (vezi tab-ul Adaugă).
  const { id, nou } = useLocalSearchParams<{ id: string; nou?: string }>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const { anunt, seIncarca, eroare, reincarca } = useAnunt(id);
  const { sesiune } = useAutentificare();
  // `true` cât timp anunțul se șterge. (Hook-urile stau înaintea oricărui `return`.)
  const [seSterge, setSeSterge] = useState(false);
  // `true` cât timp anunțul se reînnoiește.
  const [seReinnoieste, setSeReinnoieste] = useState(false);
  // `true` după ce omul a închis (✕) chenarul „Anunțul tău e publicat”.
  const [felicitareInchisa, setFelicitareInchisa] = useState(false);

  if (seIncarca) {
    return (
      <ThemedView style={styles.container}>
        <StareIncarcare tip="incarcare" mesaj="Se încarcă anunțul…" />
      </ThemedView>
    );
  }

  if (eroare) {
    return (
      <ThemedView style={styles.container}>
        <StareIncarcare tip="eroare" mesaj={eroare} onReincarca={reincarca} />
      </ThemedView>
    );
  }

  if (!anunt) {
    return (
      <ThemedView style={styles.negasit}>
        <ThemedText themeColor="textSecondary">Anunțul nu a fost găsit.</ThemedText>
      </ThemedView>
    );
  }

  const categorie = CATEGORII.find((c) => c.id === anunt.categorie);
  // E anunțul utilizatorului conectat? (Doar pentru ce afișăm; siguranța reală e pe server, prin RLS.)
  const esteAlMeu = anunt.userId !== null && anunt.userId === sesiune?.user.id;
  const expirat = esteExpirat(anunt.expiraLa);

  // Un anunț expirat îl vede doar proprietarul (ca să-l poată reînnoi).
  // Ceilalți, ajunși aici de pe un link vechi, află doar că nu mai e valabil.
  if (expirat && !esteAlMeu) {
    return (
      <ThemedView style={styles.negasit}>
        <ThemedText themeColor="textSecondary">Anunțul a expirat.</ThemedText>
      </ThemedView>
    );
  }

  // Butonul „Reînnoiește” apare cu o săptămână înainte de expirare (sau după).
  const poateReinnoi = esteAlMeu && (expirat || zilePanaLaExpirare(anunt.expiraLa) <= 7);

  async function reinnoieste() {
    if (!anunt) return;
    setSeReinnoieste(true);
    try {
      await reinnoiesteAnunt(anunt.id);
      reincarca(); // citim din nou anunțul, cu noua dată de expirare
    } catch {
      alerta('Anunțul nu a fost reînnoit', 'Verifică conexiunea la internet și încearcă din nou.');
    } finally {
      setSeReinnoieste(false);
    }
  }

  async function sterge() {
    if (!anunt) return;
    setSeSterge(true);
    try {
      await stergeAnunt(anunt);
      // Înapoi la ecranul de unde ai venit; listele se reîncarcă singure la revenire.
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/');
      }
    } catch {
      setSeSterge(false);
      alerta(
        'Anunțul nu a fost șters',
        'Verifică conexiunea la internet și încearcă din nou.',
      );
    }
  }

  function confirmaStergerea() {
    alerta('Ștergi anunțul?', 'Anunțul și poza lui se vor șterge definitiv.', [
      { text: 'Renunță', style: 'cancel' },
      { text: 'Șterge', style: 'destructive', onPress: sterge },
    ]);
  }
  const telefon = anunt.telefon.replace(/\s/g, ''); // fără spații, pentru apel
  const telefonAfisat = formatTelefon(anunt.telefon);

  // Deschide aplicația de telefon cu numărul completat. Apelul îl pornește utilizatorul.
  async function suna() {
    try {
      await Linking.openURL(`tel:${telefon}`);
    } catch {
      // Ex. pe o tabletă fără SIM sau în browser: arătăm măcar numărul.
      alerta('Nu se poate deschide aplicația de telefon', `Numărul este: ${telefonAfisat}`);
    }
  }

  // Trimite anunțul altcuiva (WhatsApp, SMS…), cu linkul lui de pe site.
  async function trimite() {
    if (!anunt) return;
    try {
      await partajeaza(anunt.titlu, textPartajare(anunt, ADRESA_SITE));
    } catch {
      alerta('Nu am putut trimite anunțul', 'Încearcă din nou.');
    }
  }

  return (
    <ThemedView style={styles.container}>
      {/* Butonul „Trimite” din dreapta barei de sus. */}
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              onPress={trimite}
              accessibilityRole="button"
              accessibilityLabel="Trimite anunțul"
              hitSlop={Spacing.two}
              style={({ pressed }) => [styles.butonTrimite, { opacity: pressed ? 0.6 : 1 }]}>
              <ThemedText type="smallBold">↗ Trimite</ThemedText>
            </Pressable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={styles.continut}>
        {/* Imediat după publicare: îl îndemnăm pe om să-și trimită anunțul mai departe. */}
        {nou === '1' && esteAlMeu && !felicitareInchisa && (
          <ThemedView type="backgroundElement" style={styles.felicitare}>
            <View style={styles.felicitareSus}>
              <ThemedText type="smallBold" style={styles.felicitareText}>
                ✅ Anunțul tău e publicat! Trimite-l pe WhatsApp sau Facebook ca să-l vadă mai mulți.
              </ThemedText>
              <Pressable
                onPress={() => setFelicitareInchisa(true)}
                accessibilityRole="button"
                accessibilityLabel="Închide"
                hitSlop={Spacing.three}>
                <ThemedText themeColor="textSecondary">✕</ThemedText>
              </Pressable>
            </View>
            <Buton eticheta="↗ Trimite anunțul" onPress={trimite} />
          </ThemedView>
        )}

        {anunt.poze.length > 0 ? (
          <GaleriePoze poze={anunt.poze} />
        ) : (
          // Fără poze: simbolul categoriei, mare.
          <ThemedView type="backgroundElement" style={styles.poza}>
            <SimbolCategorie categorie={categorie} marime={96} />
          </ThemedView>
        )}

        {esteAlMeu && (
          <ThemedView type="backgroundSelected" style={styles.alMeu}>
            <ThemedText type="smallBold">📌 Anunțul tău</ThemedText>
          </ThemedView>
        )}

        {/* Doar proprietarul vede cât mai e valabil anunțul. */}
        {esteAlMeu && (
          <ThemedView type="backgroundElement" style={styles.expirare}>
            <ThemedText type="smallBold" style={expirat ? styles.textExpirat : undefined}>
              {expirat ? '⏰ ' : '⏳ '}
              {textExpirare(anunt.expiraLa)}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {expirat
                ? 'Nu mai apare în liste. Reînnoiește-l ca să fie din nou văzut.'
                : 'Anunțurile sunt valabile 30 de zile. Le poți reînnoi oricând în ultima săptămână.'}
            </ThemedText>
            {poateReinnoi && (
              <Buton
                eticheta="🔄 Reînnoiește (încă 30 de zile)"
                onPress={reinnoieste}
                seIncarca={seReinnoieste}
                textIncarcare="Se reînnoiește…"
              />
            )}
          </ThemedView>
        )}

        <View style={styles.detalii}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            {anunt.tip === 'vand' ? 'VÂND' : 'CUMPĂR'} · {categorie?.nume}
          </ThemedText>
          <ThemedText style={styles.titlu}>{anunt.titlu}</ThemedText>
          <ThemedText style={styles.pret}>{formatPret(anunt.pret, anunt.unitate)}</ThemedText>
          <ThemedText themeColor="textSecondary">
            📍 {anunt.localitate}, {anunt.judet}
          </ThemedText>
          <ThemedText themeColor="textSecondary">🕒 {formatDataRelativa(anunt.creatLa)}</ThemedText>
        </View>

        <ThemedView type="backgroundSelected" style={styles.separator} />

        <ThemedText>{anunt.descriere}</ThemedText>
      </ScrollView>

      {/* Bara de jos, fixă: rămâne vizibilă oricât ai derula. */}
      <ThemedView
        type={esteAlMeu ? 'background' : 'backgroundElement'}
        style={[styles.baraJos, { paddingBottom: insets.bottom + Spacing.three }]}>
        {esteAlMeu ? (
          // Pentru proprietar: acțiuni pe anunț, în loc de „Sună” (n-are sens să-ți suni numărul).
          <View style={styles.actiuni}>
            <View style={styles.actiune}>
              <Buton
                eticheta="✏️ Modifică"
                onPress={() => router.push({ pathname: '/editeaza/[id]', params: { id: anunt.id } })}
                dezactivat={seSterge}
              />
            </View>
            <View style={styles.actiune}>
              <Buton
                eticheta="🗑 Șterge"
                onPress={confirmaStergerea}
                varianta="secundar"
                seIncarca={seSterge}
                textIncarcare="Se șterge…"
              />
            </View>
          </View>
        ) : (
          <Pressable
            onPress={suna}
            accessibilityRole="button"
            accessibilityLabel={`Sună la ${telefonAfisat}`}
            style={({ pressed }) => [
              styles.butonSuna,
              { backgroundColor: theme.text, opacity: pressed ? 0.7 : 1 },
            ]}>
            <ThemedText type="smallBold" themeColor="background" style={styles.textSuna}>
              📞 Sună: {telefonAfisat}
            </ThemedText>
          </Pressable>
        )}
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  negasit: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continut: {
    gap: Spacing.three,
    padding: Spacing.three,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  poza: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  detalii: {
    gap: Spacing.one,
  },
  titlu: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: 600,
  },
  pret: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 700,
  },
  felicitare: {
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.three,
    borderWidth: 2,
    borderColor: '#43A047', // verdele din iconița aplicației
  },
  felicitareSus: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  felicitareText: {
    flex: 1,
  },
  alMeu: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.three,
  },
  expirare: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  textExpirat: {
    color: '#D93025',
  },
  separator: {
    height: StyleSheet.hairlineWidth,
  },
  actiuni: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  actiune: {
    flex: 1,
  },
  butonTrimite: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  baraJos: {
    paddingTop: Spacing.three,
    paddingHorizontal: Spacing.three,
  },
  butonSuna: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    alignItems: 'center',
  },
  textSuna: {
    fontSize: 18,
    lineHeight: 24,
  },
});
