import { type ComponentRef, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Bifa } from '@/components/bifa';
import { CampFormular } from '@/components/camp-formular';
import { CategoriiChips } from '@/components/categorii-chips';
import { CerereCont } from '@/components/cerere-cont';
import { Chips } from '@/components/chips';
import { Comutator } from '@/components/comutator';
import { InputText } from '@/components/input-text';
import { SelectorLocalitate } from '@/components/selector-localitate';
import { SelectorPoza } from '@/components/selector-poza';
import { StareIncarcare } from '@/components/stare-incarcare';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { JUDETE } from '@/constants/localitati';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { UNITATI } from '@/constants/unitati';
import { useAutentificare } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';
import type { TipAnunt, UnitatePret } from '@/types/anunt';
import { formatPret, formatTelefon } from '@/utils/format';
import {
  curataPret,
  FORMULAR_GOL,
  type FormularAnunt,
  valideazaFormular,
} from '@/utils/formular-anunt';

const LUNGIME_MAX_TITLU = 80;
const LUNGIME_MAX_DESCRIERE = 1000;

// Deocamdată avem un singur județ.
const JUDET = JUDETE[0];

// Butoanele de unitate: [bucată] [kg] [tonă] [sac] [ladă] [litru]
const OPTIUNI_UNITATE = (Object.keys(UNITATI) as UnitatePret[]).map((u) => ({
  valoare: u,
  eticheta: UNITATI[u],
}));

// Tab-ul Adaugă: formularul apare doar pentru utilizatorii conectați.
export default function AdaugaScreen() {
  const { sesiune, seIncarca } = useAutentificare();

  if (seIncarca) {
    return (
      <ThemedView style={styles.container}>
        <StareIncarcare tip="incarcare" mesaj="Se verifică contul…" />
      </ThemedView>
    );
  }

  if (!sesiune) {
    return (
      <CerereCont
        titlu="Adaugă anunț"
        mesaj="Ca să publici un anunț, intră în cont cu adresa ta de email. Durează un minut."
      />
    );
  }

  return <FormularAdaugare />;
}

function FormularAdaugare() {
  const theme = useTheme();
  const [formular, setFormular] = useState<FormularAnunt>(FORMULAR_GOL);
  // Erorile apar abia după prima apăsare pe „Publică”, nu cât timp omul încă scrie.
  const [aIncercatSaPublice, setAIncercatSaPublice] = useState(false);
  // O „referință” la ScrollView, ca să-l putem derula sus din cod.
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  // Verificăm la fiecare redesenare: după prima încercare, erorile dispar pe măsură ce le corectezi.
  const { erori, anunt } = valideazaFormular(formular, JUDET.nume);
  const eroriAfisate = aIncercatSaPublice ? erori : {};

  // Schimbă un singur câmp, la fel ca `schimba` de pe ecranul Caută.
  function schimba<K extends keyof FormularAnunt>(cheie: K, valoare: FormularAnunt[K]) {
    setFormular({ ...formular, [cheie]: valoare });
  }

  function publica() {
    setAIncercatSaPublice(true);
    if (anunt === null) return; // sunt erori: le afișăm și ne oprim aici

    // Deocamdată doar confirmăm. Salvarea reală vine în Etapa 8 (Supabase).
    Alert.alert(
      'Anunțul e gata ✅',
      `${anunt.titlu}\n${formatPret(anunt.pret, anunt.unitate)}\n${anunt.localitate} · ${formatTelefon(anunt.telefon)}\n\n` +
        'Îl vom putea salva după ce conectăm baza de date.',
    );
    setFormular(FORMULAR_GOL);
    setAIncercatSaPublice(false);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        {/* Când apare tastatura, micșorează zona de dedesubt ca să nu acopere câmpurile. */}
        <KeyboardAvoidingView behavior="padding" style={styles.flex}>
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.continut}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive">
            <ThemedText type="subtitle">Adaugă anunț</ThemedText>

            <CampFormular eticheta="Poză (opțional)">
              <SelectorPoza
                uri={formular.pozaUri}
                onSchimbare={(pozaUri) => schimba('pozaUri', pozaUri)}
              />
            </CampFormular>

            <CampFormular eticheta="Ce vrei să faci?">
              <Comutator<TipAnunt>
                optiuni={[
                  { valoare: 'vand', eticheta: 'Vând' },
                  { valoare: 'cumpar', eticheta: 'Cumpăr' },
                ]}
                valoareSelectata={formular.tip}
                onSchimbare={(tip) => schimba('tip', tip)}
              />
            </CampFormular>

            <CampFormular eticheta="Categorie" eroare={eroriAfisate.categorie}>
              <CategoriiChips
                valoareSelectata={formular.categorie}
                onSchimbare={(categorie) => schimba('categorie', categorie)}
                faraOptiuneaToate
              />
            </CampFormular>

            <CampFormular
              eticheta="Titlu"
              info={`${formular.titlu.length} / ${LUNGIME_MAX_TITLU}`}
              eroare={eroriAfisate.titlu}>
              <InputText
                value={formular.titlu}
                onChangeText={(titlu) => schimba('titlu', titlu)}
                placeholder="ex: Porumb boabe, recolta 2026"
                maxLength={LUNGIME_MAX_TITLU}
                autoCapitalize="sentences"
                returnKeyType="next"
              />
            </CampFormular>

            <CampFormular
              eticheta="Descriere (opțional)"
              info={`${formular.descriere.length} / ${LUNGIME_MAX_DESCRIERE}`}>
              <InputText
                value={formular.descriere}
                onChangeText={(descriere) => schimba('descriere', descriere)}
                placeholder="Cantitate, stare, dacă livrezi, când se poate ridica…"
                maxLength={LUNGIME_MAX_DESCRIERE}
                autoCapitalize="sentences"
                multiline
              />
            </CampFormular>

            <CampFormular eticheta="Preț" eroare={eroriAfisate.pretText ?? eroriAfisate.unitate}>
              <Bifa
                eticheta="Preț negociabil"
                bifat={formular.negociabil}
                onSchimbare={(negociabil) => schimba('negociabil', negociabil)}
              />
              {/* Prețul și unitatea apar doar dacă prețul NU e negociabil. */}
              {!formular.negociabil && (
                <>
                  <View style={styles.randPret}>
                    <InputText
                      value={formular.pretText}
                      onChangeText={(text) => schimba('pretText', curataPret(text))}
                      placeholder="ex: 1,50"
                      keyboardType="decimal-pad"
                      style={styles.inputPret}
                    />
                    <ThemedText>lei</ThemedText>
                  </View>
                  <ThemedText type="small" themeColor="textSecondary">
                    pe:
                  </ThemedText>
                  <Chips
                    optiuni={OPTIUNI_UNITATE}
                    valoareSelectata={formular.unitate}
                    onSchimbare={(unitate) => schimba('unitate', unitate)}
                  />
                </>
              )}
            </CampFormular>

            <CampFormular
              eticheta={`Localitate · județul ${JUDET.nume}`}
              eroare={eroriAfisate.localitate}>
              <SelectorLocalitate
                judet={JUDET}
                valoareSelectata={formular.localitate}
                onSchimbare={(localitate) => schimba('localitate', localitate)}
                faraOptiuneaToate
              />
            </CampFormular>

            <CampFormular eticheta="Telefon" eroare={eroriAfisate.telefon}>
              <InputText
                value={formular.telefon}
                onChangeText={(telefon) => schimba('telefon', telefon)}
                placeholder="07xx xxx xxx"
                keyboardType="phone-pad"
                textContentType="telephoneNumber"
                autoComplete="tel"
                maxLength={15}
              />
            </CampFormular>

            {aIncercatSaPublice && anunt === null && (
              <ThemedText type="small" style={styles.eroareGenerala}>
                Mai ai de completat câmpurile marcate cu roșu.
              </ThemedText>
            )}

            <Pressable
              onPress={publica}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.butonPublica,
                { backgroundColor: theme.text, opacity: pressed ? 0.7 : 1 },
              ]}>
              <ThemedText type="smallBold" themeColor="background" style={styles.textPublica}>
                Publică
              </ThemedText>
            </Pressable>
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
  randPret: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  inputPret: {
    flex: 1,
    maxWidth: 160,
  },
  eroareGenerala: {
    color: '#D93025',
    textAlign: 'center',
  },
  butonPublica: {
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    alignItems: 'center',
  },
  textPublica: {
    fontSize: 18,
    lineHeight: 24,
  },
});
