// Citirea anunțurilor din baza de date Supabase.
import { stergePoze } from '@/lib/poze';
import { supabase } from '@/lib/supabase';
import type { Anunt, CategorieId, TipAnunt, UnitatePret } from '@/types/anunt';
import type { AnuntNou } from '@/utils/formular-anunt';

// Un rând din tabelul `anunturi`, exact cum vine de la server (nume cu „_”).
type RandAnunt = {
  id: string;
  creat_la: string;
  expira_la: string;
  tip: TipAnunt;
  categorie: CategorieId;
  titlu: string;
  descriere: string;
  pret: number | null;
  unitate: UnitatePret | null;
  judet: string;
  localitate: string;
  telefon: string;
  poza_url: string | null; // coloana veche (o singură poză), folosită încă de build-ul vechi
  poze: string[];
  user_id: string | null;
};

const COLOANE =
  'id, creat_la, expira_la, tip, categorie, titlu, descriere, pret, unitate, judet, localitate, telefon, poza_url, poze, user_id';

// Transformă un rând de la server în `Anunt`-ul folosit de aplicație (creat_la → creatLa etc.).
function dinRand(rand: RandAnunt): Anunt {
  return {
    id: rand.id,
    creatLa: rand.creat_la,
    expiraLa: rand.expira_la,
    tip: rand.tip,
    categorie: rand.categorie,
    titlu: rand.titlu,
    descriere: rand.descriere,
    // Postgres poate trimite numerele zecimale și ca text: ne asigurăm că e număr.
    pret: rand.pret === null ? null : Number(rand.pret),
    unitate: rand.unitate,
    judet: rand.judet,
    localitate: rand.localitate,
    telefon: rand.telefon,
    // Un anunț publicat din build-ul vechi are doar `poza_url`: îl tratăm ca listă cu o poză.
    poze: rand.poze.length > 0 ? rand.poze : rand.poza_url ? [rand.poza_url] : [],
    userId: rand.user_id,
  };
}

// Anunțurile valabile (neexpirate), cele mai noi primele.
// Cu `idUtilizator`: TOATE anunțurile acelui cont, inclusiv cele expirate (pentru „Anunțurile mele”).
export async function incarcaAnunturi(idUtilizator?: string): Promise<Anunt[]> {
  let cerere = supabase.from('anunturi').select(COLOANE);
  if (idUtilizator) {
    cerere = cerere.eq('user_id', idUtilizator);
  } else {
    // `gt` = „greater than”: doar cele care expiră DUPĂ momentul de acum.
    cerere = cerere.gt('expira_la', new Date().toISOString());
  }
  const { data, error } = await cerere
    .order('creat_la', { ascending: false })
    // Îi spunem lui TypeScript ce formă au rândurile primite.
    .overrideTypes<RandAnunt[], { merge: false }>();

  if (error) throw error;
  return data.map(dinRand);
}

// Un singur anunț, după id. `null` dacă nu există.
export async function incarcaAnunt(id: string): Promise<Anunt | null> {
  // Codurile anunțurilor au forma „0a3da459-9dee-4ae0-bd3a-f6d760baf1d4” (UUID).
  // Un cod cu altă formă (ex. un link vechi „/anunt/3”) sigur nu există: nu mai întrebăm serverul.
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return null;

  const { data, error } = await supabase
    .from('anunturi')
    .select(COLOANE)
    .eq('id', id)
    .maybeSingle() // cel mult un rând; `null` dacă nu există
    .overrideTypes<RandAnunt | null, { merge: false }>();

  if (error) throw error;
  return data ? dinRand(data) : null;
}

// Salvează un anunț nou și întoarce codul (id-ul) lui.
// `user_id`, `id` și `creat_la` nu se trimit: le completează serverul.
export async function publicaAnunt(anunt: AnuntNou, poze: string[]): Promise<string> {
  const { data, error } = await supabase
    .from('anunturi')
    .insert({
      tip: anunt.tip,
      categorie: anunt.categorie,
      titlu: anunt.titlu,
      descriere: anunt.descriere,
      pret: anunt.pret,
      unitate: anunt.unitate,
      judet: anunt.judet,
      localitate: anunt.localitate,
      telefon: anunt.telefon,
      poze,
      // Coloana veche primește poza principală, ca build-ul vechi să arate măcar una.
      poza_url: poze[0] ?? null,
    })
    .select('id') // după salvare, cere înapoi codul anunțului nou
    .single()
    .overrideTypes<{ id: string }, { merge: false }>();

  if (error) throw error;
  return data.id;
}

// Șterge un anunț (doar dacă e al utilizatorului conectat — așa cere regula RLS) și poza lui.
export async function stergeAnunt(anunt: Anunt): Promise<void> {
  // 1. Întâi anunțul. `.select('id')` cere înapoi rândurile șterse: dacă regula RLS nu
  //    permite ștergerea, serverul nu dă eroare, ci pur și simplu nu șterge nimic.
  const { data, error } = await supabase
    .from('anunturi')
    .delete()
    .eq('id', anunt.id)
    .select('id')
    .overrideTypes<{ id: string }[], { merge: false }>();

  if (error) throw error;
  if (data.length === 0) {
    throw new Error('Anunțul nu a fost șters (poate nu e al tău sau a fost deja șters).');
  }

  // 2. Apoi pozele. Dacă vreuna nu se șterge, anunțul e oricum șters;
  //    rămâne doar un fișier nefolosit, deci nu oprim totul pentru asta.
  await stergePoze(anunt.poze);
}

// Salvează modificările unui anunț (doar dacă e al utilizatorului conectat — regula RLS).
export async function actualizeazaAnunt(
  id: string,
  anunt: AnuntNou,
  poze: string[],
): Promise<void> {
  const { data, error } = await supabase
    .from('anunturi')
    .update({
      tip: anunt.tip,
      categorie: anunt.categorie,
      titlu: anunt.titlu,
      descriere: anunt.descriere,
      pret: anunt.pret,
      unitate: anunt.unitate,
      judet: anunt.judet,
      localitate: anunt.localitate,
      telefon: anunt.telefon,
      poze,
      poza_url: poze[0] ?? null,
    })
    .eq('id', id)
    .select('id') // ca la ștergere: dacă RLS nu permite, serverul pur și simplu nu modifică nimic
    .overrideTypes<{ id: string }[], { merge: false }>();

  if (error) throw error;
  if (data.length === 0) {
    throw new Error('Anunțul nu a fost modificat (poate nu e al tău sau a fost șters).');
  }
}

// Mai dă unui anunț propriu încă 30 de zile. Verificarea „e al tău?” o face funcția din
// baza de date (vezi supabase/06-expirare-anunturi.sql). Întoarce noua dată de expirare.
export async function reinnoiesteAnunt(id: string): Promise<string> {
  const { data, error } = await supabase.rpc('reinnoieste_anunt', { id_anunt: id });
  if (error) throw error;
  if (!data) {
    throw new Error('Anunțul nu a fost reînnoit (poate nu e al tău sau a fost șters).');
  }
  return data as string;
}
