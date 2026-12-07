// Intrarea în cont cu Google, prin Supabase — varianta pentru telefon.
// În browser se folosește `intrare-google.web.ts`.
//
// Pașii: 1) Supabase ne dă adresa paginii Google; 2) o deschidem într-o fereastră de browser
// peste aplicație; 3) după ce omul alege contul, Google → Supabase ne trimit înapoi în aplicație
// la `adresaIntoarcere`, cu sesiunea în adresă (după „#”); 4) o dăm clientului Supabase.
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { supabase } from '@/lib/supabase';

/** `true` dacă omul a intrat în cont, `false` dacă a închis fereastra fără să aleagă un cont. */
export async function intraCuGoogle(): Promise<boolean> {
  // În Expo Go: „exp://127.0.0.1:8081/--/cont”; în aplicația instalată: „primaaplicatie://cont”.
  // Ambele sunt trecute în Supabase → Authentication → URL Configuration.
  const adresaIntoarcere = Linking.createURL('cont');

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: adresaIntoarcere,
      skipBrowserRedirect: true, // nu deschide Supabase browserul: îl deschidem noi, mai jos
    },
  });
  if (error) throw error;

  const rezultat = await WebBrowser.openAuthSessionAsync(data.url, adresaIntoarcere);
  if (rezultat.type !== 'success') return false; // omul a închis fereastra

  // Adresa de întoarcere arată ca „primaaplicatie://cont#access_token=...&refresh_token=...”.
  // Dacă ceva n-a mers, în loc de token-uri vine „error_description=...”.
  const [faraFragment, fragment = ''] = rezultat.url.split('#');
  const parametri = new URLSearchParams(fragment);
  const parametriInterogare = new URLSearchParams(faraFragment.split('?')[1] ?? '');
  const eroare = parametri.get('error_description') ?? parametriInterogare.get('error_description');
  if (eroare) throw new Error(eroare);

  const access_token = parametri.get('access_token');
  const refresh_token = parametri.get('refresh_token');
  if (!access_token || !refresh_token) throw new Error('Google nu a trimis sesiunea.');

  // De aici, aplicația știe că omul e intrat (use-auth.tsx primește schimbarea automat).
  const { error: eroareSesiune } = await supabase.auth.setSession({ access_token, refresh_token });
  if (eroareSesiune) throw eroareSesiune;
  return true;
}
