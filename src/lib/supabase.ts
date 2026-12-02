// Conexiunea aplicației la proiectul Supabase (după ghidul Expo „Using Supabase”).
import 'expo-sqlite/localStorage/install';
import { createClient } from '@supabase/supabase-js';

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
    // Pe telefon nu există o adresă web din care să citim sesiunea.
    detectSessionInUrl: false,
  },
});
