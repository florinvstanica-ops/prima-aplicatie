// Conexiunea aplicației la proiectul Supabase (după ghidul Expo „Using Supabase”).
import '@/lib/stocare-sesiune';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

// Valorile vin din fișierul .env.local (vezi .env.example).
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    'Lipsesc cheile Supabase. Completează EXPO_PUBLIC_SUPABASE_URL și ' +
      'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY în .env.local, apoi repornește `npx expo start`.',
  );
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    // Unde se păstrează sesiunea pe telefon (ca utilizatorul să rămână autentificat).
    // Pe web, paginile se pregătesc întâi pe server, unde `localStorage` nu există.
    storage: typeof localStorage === 'undefined' ? undefined : localStorage,
    autoRefreshToken: true,
    persistSession: true,
    // Pe web: după „Continuă cu Google”, sesiunea vine în adresa paginii și o citim de acolo.
    // Pe telefon nu există o adresă web din care să citim sesiunea.
    detectSessionInUrl: Platform.OS === 'web',
  },
});

// Sesiunea expiră periodic și trebuie reînnoită. O reînnoim doar cât aplicația e deschisă
// (recomandarea din ghidul Expo pentru Supabase), ca să nu consumăm baterie în fundal.
AppState.addEventListener('change', (stare) => {
  if (stare === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});
