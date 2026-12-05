import { AuthError } from '@supabase/supabase-js';

// Transformă erorile Supabase (în engleză, tehnice) în mesaje clare, în română.
export function mesajEroareAutentificare(eroare: unknown): string {
  if (eroare instanceof AuthError) {
    if (eroare.status === 429 || eroare.code?.includes('rate_limit')) {
      return 'Ai cerut prea multe coduri într-un timp scurt. Așteaptă câteva minute și încearcă din nou.';
    }
    if (eroare.code === 'otp_expired') {
      return 'Codul e greșit sau a expirat. Verifică-l sau cere un cod nou.';
    }
    if (eroare.code === 'invalid_credentials') {
      return 'Parola e greșită.';
    }
    if (eroare.code === 'email_address_invalid') {
      return 'Adresa de email nu pare validă. Verifică-o.';
    }
    if (eroare.code === 'email_address_not_authorized') {
      // Serviciul de email inclus în Supabase trimite doar către membrii proiectului.
      return 'Deocamdată se pot trimite coduri doar către adresa administratorului aplicației.';
    }
    // Fără răspuns de la server (ex. fără internet) — Supabase pune status 0 sau nimic.
    if (!eroare.status) {
      return 'Nu ne-am putut conecta la server. Verifică conexiunea la internet.';
    }
  }
  return 'A apărut o eroare. Încearcă din nou.';
}
