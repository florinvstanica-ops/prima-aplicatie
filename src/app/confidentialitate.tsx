import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';

// Politica de confidențialitate. Adresa e /confidentialitate (în aplicație și pe site).
// Linkul de pe site se dă și la Magazin Play.

const OPERATOR = 'Tech Collective SRL';
// Numele de dezvoltator din Google Play (contul Play e personal; „Tech Collective” era ocupat).
const NUME_DEZVOLTATOR = 'KyronTech';
const EMAIL_CONTACT = 'techcollective.reply@gmail.com';
const ULTIMA_ACTUALIZARE = '7 decembrie 2026';

type Sectiune = {
  titlu: string;
  paragrafe: string[];
};

const SECTIUNI: Sectiune[] = [
  {
    titlu: 'Cine suntem',
    paragrafe: [
      `Aplicația și site-ul „Anunțuri agricole” sunt administrate de ${OPERATOR}, care este operatorul datelor tale personale. În Google Play, aplicația este publicată sub numele ${NUME_DEZVOLTATOR}.`,
      `Pentru orice întrebare sau cerere legată de datele tale, ne scrii la ${EMAIL_CONTACT}.`,
    ],
  },
  {
    titlu: 'Ce date strângem',
    paragrafe: [
      'Adresa de email — doar dacă îți faci cont. Intri în cont fie cu un cod primit pe email, fie cu contul tău Google. Adresa de email nu o afișăm nimănui.',
      'Dacă intri cu Google, Google ne transmite adresa de email, numele și poza de profil din contul tău Google. Folosim doar adresa de email; numele și poza nu le afișăm nicăieri și nu le folosim la nimic. Parola contului Google nu o primim.',
      'Datele din anunțurile tale — titlul, descrierea, prețul, categoria, localitatea, numărul de telefon și pozele pe care le adaugi. Le completezi tu, la publicarea unui anunț.',
      'Date tehnice — furnizorii noștri (mai jos) primesc, ca orice server de pe internet, informații tehnice precum adresa IP, necesare ca aplicația să funcționeze și să fie protejată de abuzuri.',
      'Nu folosim reclame, nu urmărim ce faci în aplicație și nu vindem datele nimănui.',
    ],
  },
  {
    titlu: 'Cine vede datele',
    paragrafe: [
      'Anunțurile sunt publice: oricine folosește aplicația sau site-ul vede textul, prețul, localitatea, pozele și numărul de telefon din anunț, ca să te poată contacta. Pune în anunț doar ce vrei să fie văzut.',
      'Adresa ta de email nu apare în anunțuri și nu este arătată altor utilizatori.',
    ],
  },
  {
    titlu: 'De ce le folosim',
    paragrafe: [
      'Folosim datele doar ca să funcționeze serviciul pe care îl ceri: contul tău, publicarea, afișarea, modificarea și ștergerea anunțurilor tale. Temeiul legal este furnizarea serviciului cerut de tine (art. 6 alin. (1) lit. b din Regulamentul (UE) 2016/679 — GDPR).',
    ],
  },
  {
    titlu: 'Unde sunt păstrate',
    paragrafe: [
      'Conturile, anunțurile și pozele sunt păstrate la Supabase, furnizorul nostru de bază de date și stocare.',
      'Site-ul este găzduit de Cloudflare.',
      'Emailurile cu codul de intrare sunt trimise prin serviciul de email Google (Gmail).',
      'Dacă alegi „Continuă cu Google”, intrarea în cont se face pe pagina Google, după regulile Google.',
      'Acești furnizori prelucrează datele doar în numele nostru, ca să ne ofere serviciile lor.',
    ],
  },
  {
    titlu: 'Cât timp le păstrăm',
    paragrafe: [
      'Un anunț apare public 30 de zile. După ce expiră, nu mai este afișat altora, dar rămâne păstrat în contul tău, ca să-l poți reînnoi, până când îl ștergi.',
      'Poți șterge oricând un anunț din aplicație; odată cu el se șterg și pozele lui.',
      `Contul (adresa de email și, dacă ai intrat cu Google, numele și poza de profil primite de la Google) îl păstrăm până îl ștergi. Îl poți șterge oricând din aplicație sau de pe site: tab-ul Cont → „Șterge contul”. Dacă nu mai ai acces la cont, scrie-ne la ${EMAIL_CONTACT} și îl ștergem noi. La ștergerea contului se șterg definitiv și toate anunțurile și pozele lui.`,
    ],
  },
  {
    titlu: 'Drepturile tale',
    paragrafe: [
      'Ai dreptul să afli ce date avem despre tine, să le corectezi, să ceri ștergerea lor, să restricționezi sau să te opui prelucrării și să primești datele într-un format pe care îl poți folosi în altă parte.',
      `Pentru oricare dintre acestea, scrie-ne la ${EMAIL_CONTACT}. Îți răspundem în cel mult o lună.`,
      'Dacă nu ești mulțumit de răspuns, poți depune o plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP), www.dataprotection.ro.',
    ],
  },
  {
    titlu: 'Vârsta',
    paragrafe: ['Contul și publicarea anunțurilor sunt destinate persoanelor de cel puțin 16 ani.'],
  },
  {
    titlu: 'Modificări',
    paragrafe: [
      'Dacă schimbăm această politică, actualizăm pagina de față și data de mai jos.',
      `Ultima actualizare: ${ULTIMA_ACTUALIZARE}.`,
    ],
  },
];

export default function ConfidentialitateScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.continut, { paddingBottom: insets.bottom + Spacing.five }]}>
        <ThemedText type="subtitle">Politica de confidențialitate</ThemedText>
        <ThemedText themeColor="textSecondary">
          Pe scurt: strângem doar ce e nevoie ca să poți publica anunțuri, anunțurile sunt publice,
          iar emailul tău nu îl vede nimeni.
        </ThemedText>

        {SECTIUNI.map((sectiune) => (
          <View key={sectiune.titlu} style={styles.sectiune}>
            <ThemedText type="smallBold" style={styles.titluSectiune}>
              {sectiune.titlu}
            </ThemedText>
            {sectiune.paragrafe.map((paragraf) => (
              <ThemedText key={paragraf} style={styles.paragraf}>
                {paragraf}
              </ThemedText>
            ))}
          </View>
        ))}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  continut: {
    gap: Spacing.four,
    padding: Spacing.three,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  sectiune: {
    gap: Spacing.two,
  },
  titluSectiune: {
    fontSize: 18,
    lineHeight: 24,
  },
  paragraf: {
    fontSize: 16,
    lineHeight: 24,
  },
});
