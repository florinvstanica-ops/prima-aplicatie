import { type ComponentRef, useRef, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';

import { Bifa } from '@/components/bifa';
import { Buton } from '@/components/buton';
import { CampFormular } from '@/components/camp-formular';
import { CategoriiChips } from '@/components/categorii-chips';
import { Chips } from '@/components/chips';
import { Comutator } from '@/components/comutator';
import { InputText } from '@/components/input-text';
import { SelectorLocalitate } from '@/components/selector-localitate';
import { SelectorPoze } from '@/components/selector-poze';
import { ThemedText } from '@/components/themed-text';
import { JUDETE } from '@/constants/localitati';
import { Spacing } from '@/constants/theme';
import { UNITATI } from '@/constants/unitati';
import type { TipAnunt, UnitatePret } from '@/types/anunt';
import { alerta } from '@/utils/alerta';
import { mesajEroarePublicare } from '@/utils/erori-publicare';
import {
  type AnuntNou,
  curataPret,
  type FormularAnunt,
  MAX_POZE,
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

type EditorAnuntProps = {
  /** Cu ce valori pornește formularul: gol (anunț nou) sau datele unui anunț existent. */
  valoriInitiale: FormularAnunt;
  /** Titlul mare de sus (opțional: pagina de modificare are deja titlu în bara de sus). */
  titlu?: string;
  /** Textul butonului de jos, ex. „Publică” sau „Salvează modificările”. */
  etichetaButon: string;
  /** Titlul ferestrei de eroare, ex. „Anunțul nu a fost publicat”. */
  titluEroare: string;
  /** Golește formularul după ce trimiterea a reușit (pentru anunțuri noi). */
  golesteDupaSucces?: boolean;
  /** Spațiul liber de la final (ca butonul să nu stea sub bara de tab-uri / bara de gesturi). */
  spatiuJos: number;
  /** Înălțimea barei de sus, dacă există (pentru ca tastatura să nu acopere câmpurile). */
  decalajTastatura?: number;
  /**
   * Ce se întâmplă când datele sunt corecte și omul apasă butonul.
   * `poze` = lista de poze din formular (noi de pe telefon și/sau deja încărcate).
   * `raporteaza` schimbă textul de pe buton (ex. „Se încarcă poza…”).
   * Dacă aruncă o eroare, formularul afișează mesajul și rămâne completat.
   */
  onTrimite: (
    anunt: AnuntNou,
    poze: string[],
    raporteaza: (etapa: string) => void,
  ) => Promise<void>;
};

// Formularul unui anunț — folosit și la „Adaugă”, și la „Modifică”.
export function EditorAnunt({
  valoriInitiale,
  titlu,
  etichetaButon,
  titluEroare,
  golesteDupaSucces = false,
  spatiuJos,
  decalajTastatura = 0,
  onTrimite,
}: EditorAnuntProps) {
  const [formular, setFormular] = useState<FormularAnunt>(valoriInitiale);
  // Erorile apar abia după prima apăsare pe buton, nu cât timp omul încă scrie.
  const [aIncercat, setAIncercat] = useState(false);
  // Ce se întâmplă acum la trimitere (afișat pe buton), sau `null` dacă nu se trimite.
  const [etapa, setEtapa] = useState<string | null>(null);
  // O „referință” la ScrollView, ca să-l putem derula sus din cod.
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  // Verificăm la fiecare redesenare: după prima încercare, erorile dispar pe măsură ce le corectezi.
  const { erori, anunt } = valideazaFormular(formular, JUDET.nume);
  const eroriAfisate = aIncercat ? erori : {};

  // Schimbă un singur câmp, la fel ca `schimba` de pe ecranul Caută.
  function schimba<K extends keyof FormularAnunt>(cheie: K, valoare: FormularAnunt[K]) {
    setFormular({ ...formular, [cheie]: valoare });
  }

  async function trimite() {
    setAIncercat(true);
    if (anunt === null) return; // sunt erori: le afișăm și ne oprim aici

    try {
      await onTrimite(anunt, formular.poze, setEtapa);
      if (golesteDupaSucces) {
        setFormular(valoriInitiale);
        setAIncercat(false);
        scrollRef.current?.scrollTo({ y: 0, animated: false });
      }
    } catch (eroare) {
      // Eroarea completă, pentru depanare (în terminal pe telefon, în consola browserului pe web).
      console.warn('Trimiterea anunțului a eșuat:', eroare);
      alerta(titluEroare, mesajEroarePublicare(eroare));
    } finally {
      setEtapa(null);
    }
  }

  return (
    // Când apare tastatura, micșorează zona de dedesubt ca să nu acopere câmpurile.
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={decalajTastatura}
      style={styles.flex}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.continut, { paddingBottom: spatiuJos }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive">
        {titlu && <ThemedText type="subtitle">{titlu}</ThemedText>}

        <CampFormular eticheta="Poze (opțional)" info={`${formular.poze.length} / ${MAX_POZE}`}>
          <SelectorPoze poze={formular.poze} onSchimbare={(poze) => schimba('poze', poze)} />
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
            onChangeText={(titluNou) => schimba('titlu', titluNou)}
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

        {aIncercat && anunt === null && (
          <ThemedText type="small" style={styles.eroareGenerala}>
            Mai ai de completat câmpurile marcate cu roșu.
          </ThemedText>
        )}

        <Buton
          eticheta={etichetaButon}
          onPress={trimite}
          seIncarca={etapa !== null}
          textIncarcare={etapa ?? undefined}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  continut: {
    gap: Spacing.four,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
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
});
