import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Bifa } from '@/components/bifa';
import { CampFormular } from '@/components/camp-formular';
import { CategoriiChips } from '@/components/categorii-chips';
import { Chips } from '@/components/chips';
import { Comutator } from '@/components/comutator';
import { InputText } from '@/components/input-text';
import { SelectorLocalitate } from '@/components/selector-localitate';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { JUDETE } from '@/constants/localitati';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { UNITATI } from '@/constants/unitati';
import type { CategorieId, TipAnunt, UnitatePret } from '@/types/anunt';

// Deocamdată avem un singur județ.
const JUDET = JUDETE[0];

// Butoanele de unitate: [bucată] [kg] [tonă] [sac] [ladă] [litru]
const OPTIUNI_UNITATE = (Object.keys(UNITATI) as UnitatePret[]).map((u) => ({
  valoare: u,
  eticheta: UNITATI[u],
}));

const LUNGIME_MAX_TITLU = 80;
const LUNGIME_MAX_DESCRIERE = 1000;

// Ce completează utilizatorul în formular.
type Formular = {
  tip: TipAnunt;
  categorie: CategorieId | null;
  titlu: string;
  descriere: string;
  /** Prețul exact cum l-a scris omul (ex. „1,50”). Îl transformăm în număr la Publică. */
  pretText: string;
  unitate: UnitatePret | null;
  negociabil: boolean;
  localitate: string | null;
  telefon: string;
};

const FORMULAR_GOL: Formular = {
  tip: 'vand',
  categorie: null,
  titlu: '',
  descriere: '',
  pretText: '',
  unitate: null,
  negociabil: false,
  localitate: null,
  telefon: '',
};

// Păstrează doar cifrele și cel mult un separator zecimal („,” sau „.”).
function curataPret(text: string): string {
  const doarCifre = text.replace(/[^0-9.,]/g, '');
  const [parteIntreaga, ...rest] = doarCifre.split(/[.,]/);
  return rest.length === 0 ? parteIntreaga : `${parteIntreaga},${rest.join('')}`;
}

export default function AdaugaScreen() {
  const [formular, setFormular] = useState<Formular>(FORMULAR_GOL);

  // Schimbă un singur câmp, la fel ca `schimba` de pe ecranul Caută.
  function schimba<K extends keyof Formular>(cheie: K, valoare: Formular[K]) {
    setFormular({ ...formular, [cheie]: valoare });
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        {/* Când apare tastatura, micșorează zona de dedesubt ca să nu acopere câmpurile. */}
        <KeyboardAvoidingView behavior="padding" style={styles.flex}>
          <ScrollView
            contentContainerStyle={styles.continut}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive">
            <ThemedText type="subtitle">Adaugă anunț</ThemedText>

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

            <CampFormular eticheta="Categorie">
              <CategoriiChips
                valoareSelectata={formular.categorie}
                onSchimbare={(categorie) => schimba('categorie', categorie)}
                faraOptiuneaToate
              />
            </CampFormular>

            <CampFormular
              eticheta="Titlu"
              info={`${formular.titlu.length} / ${LUNGIME_MAX_TITLU}`}>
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
              eticheta="Descriere"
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

            <CampFormular eticheta="Preț">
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

            <CampFormular eticheta={`Localitate · județul ${JUDET.nume}`}>
              <SelectorLocalitate
                judet={JUDET}
                valoareSelectata={formular.localitate}
                onSchimbare={(localitate) => schimba('localitate', localitate)}
                faraOptiuneaToate
              />
            </CampFormular>

            <CampFormular eticheta="Telefon">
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
});
