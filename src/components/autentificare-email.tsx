import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Buton } from '@/components/buton';
import { CampFormular } from '@/components/camp-formular';
import { InputText } from '@/components/input-text';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { intraCuGoogle } from '@/lib/intrare-google';
import { supabase } from '@/lib/supabase';
import { mesajEroareAutentificare } from '@/utils/erori-autentificare';

// Supabase permite un cod nou pentru același email abia după 60 de secunde.
const SECUNDE_INTRE_CODURI = 60;

// Contul pentru verificatorii Google Play: singurul care intră cu parolă, pentru că ei
// nu pot citi codul din email. Parola NU e în aplicație — o primesc doar ei, în Play Console.
const EMAIL_VERIFICARE = process.env.EXPO_PUBLIC_CONT_VERIFICARE_EMAIL?.trim().toLowerCase();

// Verificare simplă: „ceva@ceva.ceva”, fără spații.
function emailValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Intrarea în cont în doi pași: 1) scrii emailul, 2) scrii codul primit pe email.
// Dacă emailul nu are încă un cont, Supabase îl creează automat.
export function AutentificareEmail() {
  const [pas, setPas] = useState<'email' | 'cod' | 'parola'>('email');
  const [email, setEmail] = useState('');
  const [cod, setCod] = useState('');
  const [parola, setParola] = useState('');
  const [seTrimite, setSeTrimite] = useState(false);
  const [eroare, setEroare] = useState<string | null>(null);
  const [secundeRamase, setSecundeRamase] = useState(0);

  // Numărătoarea inversă până când se poate cere un cod nou.
  useEffect(() => {
    if (secundeRamase <= 0) return;
    const temporizator = setTimeout(() => setSecundeRamase((s) => s - 1), 1000);
    return () => clearTimeout(temporizator);
  }, [secundeRamase]);

  const emailCurat = email.trim().toLowerCase();

  async function trimiteCod() {
    if (!emailValid(emailCurat)) {
      setEroare('Scrie o adresă de email validă, ex. nume@gmail.com.');
      return;
    }
    // Contul de verificare nu primește cod: îi cerem parola.
    if (EMAIL_VERIFICARE && emailCurat === EMAIL_VERIFICARE) {
      setEroare(null);
      setParola('');
      setPas('parola');
      return;
    }
    setSeTrimite(true);
    setEroare(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: emailCurat,
      options: { shouldCreateUser: true }, // prima dată, contul se creează automat
    });
    setSeTrimite(false);

    if (error) {
      setEroare(mesajEroareAutentificare(error));
      return;
    }
    setPas('cod');
    setCod('');
    setSecundeRamase(SECUNDE_INTRE_CODURI);
  }

  async function verificaCod() {
    const doarCifre = cod.replace(/\D/g, '');
    if (doarCifre.length < 6) {
      setEroare('Codul are 6 cifre. Verifică emailul primit.');
      return;
    }
    setSeTrimite(true);
    setEroare(null);
    const { error } = await supabase.auth.verifyOtp({
      email: emailCurat,
      token: doarCifre,
      type: 'email',
    });
    setSeTrimite(false);

    if (error) {
      setEroare(mesajEroareAutentificare(error));
    }
    // Dacă a mers, nu facem nimic aici: AutentificareProvider află singur de noua sesiune
    // și ecranul Cont se schimbă automat.
  }

  async function intraCuParola() {
    if (!parola) {
      setEroare('Scrie parola.');
      return;
    }
    setSeTrimite(true);
    setEroare(null);
    const { error } = await supabase.auth.signInWithPassword({ email: emailCurat, password: parola });
    setSeTrimite(false);

    if (error) {
      setEroare(mesajEroareAutentificare(error));
    }
    // Ca la cod: dacă a mers, ecranul Cont se schimbă singur.
  }

  async function continuaCuGoogle() {
    setSeTrimite(true);
    setEroare(null);
    try {
      // Pe web, pagina pleacă spre Google. Pe telefon, se deschide o fereastră de browser,
      // iar la întoarcere ecranul Cont arată automat contul (vezi use-auth.tsx).
      await intraCuGoogle();
    } catch (e) {
      console.warn('Intrarea cu Google a eșuat:', e);
      setEroare('Intrarea cu Google nu a reușit. Verifică conexiunea și încearcă din nou.');
    } finally {
      // Pe web, pagina oricum pleacă; pe telefon, butonul revine la normal (și dacă omul a renunțat).
      setSeTrimite(false);
    }
  }

  function inapoiLaEmail() {
    setPas('email');
    setEroare(null);
  }

  if (pas === 'parola') {
    return (
      <View style={styles.container}>
        <ThemedText themeColor="textSecondary">
          Cont de verificare: <ThemedText type="smallBold">{emailCurat}</ThemedText>
        </ThemedText>
        <CampFormular eticheta="Parola" eroare={eroare ?? undefined}>
          <InputText
            value={parola}
            onChangeText={setParola}
            secureTextEntry // ascunde caracterele (●●●)
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="password"
            textContentType="password"
            returnKeyType="done"
            onSubmitEditing={intraCuParola}
          />
        </CampFormular>
        <Buton eticheta="Intră în cont" onPress={intraCuParola} seIncarca={seTrimite} />
        <Buton
          eticheta="Schimbă adresa de email"
          onPress={inapoiLaEmail}
          varianta="secundar"
          dezactivat={seTrimite}
        />
      </View>
    );
  }

  if (pas === 'email') {
    return (
      <View style={styles.container}>
        <Buton eticheta="Continuă cu Google" onPress={continuaCuGoogle} seIncarca={seTrimite} />
        <ThemedText type="small" themeColor="textSecondary" style={styles.sau}>
          sau cu adresa de email
        </ThemedText>
        <ThemedText themeColor="textSecondary">
          Scrie adresa de email. Îți trimitem un cod de 6 cifre — fără parolă de ținut minte.
        </ThemedText>
        <CampFormular eticheta="Email" eroare={eroare ?? undefined}>
          <InputText
            value={email}
            onChangeText={setEmail}
            placeholder="nume@gmail.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="send"
            onSubmitEditing={trimiteCod}
          />
        </CampFormular>
        <Buton eticheta="Trimite codul" onPress={trimiteCod} seIncarca={seTrimite} />
        <ThemedText type="small" themeColor="textSecondary" style={styles.acord}>
          Intrând în cont, ești de acord cu{' '}
          <Link href="/confidentialitate" style={styles.subliniat}>
            politica de confidențialitate
          </Link>
          .
        </ThemedText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ThemedText themeColor="textSecondary">
        Ți-am trimis un cod pe <ThemedText type="smallBold">{emailCurat}</ThemedText>. Uită-te și
        în dosarul Spam.
      </ThemedText>
      <CampFormular eticheta="Codul din email" eroare={eroare ?? undefined}>
        <InputText
          value={cod}
          onChangeText={setCod}
          placeholder="123456"
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={10}
          returnKeyType="done"
          onSubmitEditing={verificaCod}
          style={styles.inputCod}
        />
      </CampFormular>
      <Buton eticheta="Intră în cont" onPress={verificaCod} seIncarca={seTrimite} />
      <Buton
        eticheta={secundeRamase > 0 ? `Retrimite codul (${secundeRamase} s)` : 'Retrimite codul'}
        onPress={trimiteCod}
        varianta="secundar"
        dezactivat={secundeRamase > 0 || seTrimite}
      />
      <Buton
        eticheta="Schimbă adresa de email"
        onPress={inapoiLaEmail}
        varianta="secundar"
        dezactivat={seTrimite}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  acord: {
    textAlign: 'center',
  },
  sau: {
    textAlign: 'center',
  },
  subliniat: {
    textDecorationLine: 'underline',
  },
  container: {
    gap: Spacing.three,
  },
  inputCod: {
    fontSize: 24,
    letterSpacing: 6,
    textAlign: 'center',
  },
});
