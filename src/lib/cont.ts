// Operații pe contul utilizatorului conectat.
import { stergeToatePozeleUtilizatorului } from '@/lib/poze';
import { supabase } from '@/lib/supabase';

// Șterge definitiv contul conectat: întâi pozele (din Storage), apoi contul,
// care ia cu el și anunțurile (vezi supabase/07-stergere-cont.sql). La final, iese din cont.
export async function stergeContul(): Promise<void> {
  const { data } = await supabase.auth.getSession();
  const idUtilizator = data.session?.user.id;
  if (!idUtilizator) throw new Error('Nu ești conectat.');

  // 1. Pozele. Dacă pică aici, contul rămâne neatins și omul poate încerca din nou.
  await stergeToatePozeleUtilizatorului(idUtilizator);

  // 2. Contul (și, automat, anunțurile).
  const { error } = await supabase.rpc('sterge_contul');
  if (error) throw error;

  // 3. Sesiunea de pe telefon nu mai are cont în spate: o închidem.
  //    (Eventualele erori de aici nu mai contează: contul e deja șters.)
  await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
}
