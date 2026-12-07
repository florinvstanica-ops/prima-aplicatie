// Intrarea în cont cu Google, prin Supabase — varianta pentru browser.
// Pe telefon se folosește `intrare-google.ts`.
// Pe web: pagina pleacă la Google, apoi Google o trimite înapoi pe site, la aceeași adresă,
// cu sesiunea în adresă (după „#”). Clientul Supabase o citește singur la pornire
// (`detectSessionInUrl`, vezi src/lib/supabase.ts) și omul apare intrat în cont.
import { supabase } from '@/lib/supabase';

export async function intraCuGoogle(): Promise<boolean> {
  // Ne întoarcem pe pagina de unde a plecat omul (ex. /cont), fără nimic după „?” sau „#”.
  const adresaIntoarcere = window.location.origin + window.location.pathname;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: adresaIntoarcere },
  });
  if (error) throw error;
  // Dacă a mers, browserul pleacă deja spre Google; omul revine pe site intrat în cont.
  return true;
}
