// Pregătirea și încărcarea pozelor de anunț în Supabase Storage.
import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { supabase } from '@/lib/supabase';

const BUCKET = 'poze-anunturi';
// Latura cea mai lungă a pozei, după micșorare (în pixeli). Destul de clară pe orice telefon.
const LATURA_MAXIMA = 1600;
// Comprimare JPEG: 0.7 = fișier mult mai mic, diferență greu de observat.
const CALITATE = 0.7;

// Micșorează poza (dacă e mai mare decât LATURA_MAXIMA) și o salvează ca JPEG comprimat.
// Întoarce adresa noului fișier, din memoria temporară a telefonului.
export async function pregatestePoza(uri: string): Promise<string> {
  const context = ImageManipulator.manipulate(uri);
  let imagine = await context.renderAsync();

  const latura = Math.max(imagine.width, imagine.height);
  if (latura > LATURA_MAXIMA) {
    // Dăm doar o dimensiune; cealaltă se calculează singură, ca poza să nu se deformeze.
    context.resize(
      imagine.width >= imagine.height
        ? { width: LATURA_MAXIMA, height: null }
        : { width: null, height: LATURA_MAXIMA },
    );
    imagine = await context.renderAsync();
  }

  const rezultat = await imagine.saveAsync({ compress: CALITATE, format: SaveFormat.JPEG });
  return rezultat.uri;
}

// Încarcă poza în dosarul utilizatorului conectat și întoarce adresa ei publică.
export async function incarcaPoza(uriLocal: string): Promise<string> {
  const { data: sesiune } = await supabase.auth.getSession();
  const idUtilizator = sesiune.session?.user.id;
  if (!idUtilizator) throw new Error('Nu ești conectat.');

  // Cale unică: „<id-cont>/<momentul-acum>-<cod-aleator>.jpg”.
  // Primul dosar TREBUIE să fie id-ul contului — așa cere politica din Supabase.
  const nume = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const cale = `${idUtilizator}/${nume}`;

  // Citim fișierul de pe telefon ca date binare.
  const continut = await new File(uriLocal).arrayBuffer();

  const { error } = await supabase.storage.from(BUCKET).upload(cale, continut, {
    contentType: 'image/jpeg',
    upsert: false, // nu suprascrie niciodată o poză existentă
  });
  if (error) throw error;

  return supabase.storage.from(BUCKET).getPublicUrl(cale).data.publicUrl;
}

// Șterge o poză din stocare, după adresa ei publică.
// „https://…/object/public/poze-anunturi/<id-cont>/123.jpg” → cale „<id-cont>/123.jpg”
export async function stergePoza(pozaUrl: string): Promise<void> {
  const marcaj = `/${BUCKET}/`;
  const pozitie = pozaUrl.indexOf(marcaj);
  if (pozitie === -1) return; // nu e o poză din aplicație
  const cale = decodeURIComponent(pozaUrl.slice(pozitie + marcaj.length));

  const { error } = await supabase.storage.from(BUCKET).remove([cale]);
  if (error) throw error;
}

// O poză abia aleasă de pe telefon are o adresă locală („file://…”);
// una deja încărcată are o adresă web („https://…”).
export function estePozaLocala(uri: string): boolean {
  return !uri.startsWith('http');
}
