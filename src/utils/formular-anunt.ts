import type { Anunt, CategorieId, TipAnunt, UnitatePret } from '@/types/anunt';

// Ce completează utilizatorul în formularul „Adaugă anunț”.
export type FormularAnunt = {
  /**
   * Pozele anunțului, în ordine (prima e cea principală). Cel mult `MAX_POZE`.
   * Pot fi poze noi de pe telefon („file://…”) sau poze deja încărcate („https://…”).
   */
  poze: string[];
  tip: TipAnunt;
  categorie: CategorieId | null;
  titlu: string;
  descriere: string;
  /** Prețul exact cum l-a scris omul (ex. „1,50”). Devine număr doar la publicare. */
  pretText: string;
  unitate: UnitatePret | null;
  negociabil: boolean;
  localitate: string | null;
  telefon: string;
};

// Câte poze poate avea un anunț (aceeași limită e verificată și în baza de date).
export const MAX_POZE = 5;

export const FORMULAR_GOL: FormularAnunt = {
  poze: [],
  tip: 'vand',
  categorie: null,
  titlu: '',
  descriere: '',
  pretText: '',
  unitate: null,
  negociabil: false,
  localitate: null,
  telefon: '',
};

/** Câte un mesaj de eroare pentru fiecare câmp greșit. Câmpurile corecte lipsesc. */
export type EroriFormular = Partial<Record<keyof FormularAnunt, string>>;

/** Textul anunțului gata de salvat: tot ce are un `Anunt`, mai puțin ce adaugă serverul
 *  (id, date, proprietar) și pozele, care se încarcă separat. */
export type AnuntNou = Omit<Anunt, 'id' | 'creatLa' | 'expiraLa' | 'userId' | 'poze'>;

export const LUNGIME_MIN_TITLU = 3;

// Păstrează doar cifrele și cel mult un separator zecimal („,” sau „.”).
export function curataPret(text: string): string {
  const doarCifre = text.replace(/[^0-9.,]/g, '');
  const [parteIntreaga, ...rest] = doarCifre.split(/[.,]/);
  return rest.length === 0 ? parteIntreaga : `${parteIntreaga},${rest.join('')}`;
}

// „1,50” → 1.5; „” sau „,” → null (nu e un număr).
export function citestePret(pretText: string): number | null {
  if (!/\d/.test(pretText)) return null; // nicio cifră
  const numar = Number(pretText.replace(',', '.'));
  return Number.isFinite(numar) ? numar : null;
}

// Aduce numărul la forma „07xxxxxxxx”: fără spații/cratime, iar „+40 7…” devine „07…”.
// Întoarce `null` dacă nu e un număr românesc valid (mobil 07…, fix 02… / 03…).
export function citesteTelefon(telefon: string): string | null {
  let cifre = telefon.replace(/\D/g, '');
  if (cifre.startsWith('40') && cifre.length === 11) cifre = `0${cifre.slice(2)}`;
  if (cifre.startsWith('0040') && cifre.length === 13) cifre = `0${cifre.slice(4)}`;
  return /^0[237]\d{8}$/.test(cifre) ? cifre : null;
}

// Verifică formularul. Dacă e corect, întoarce și anunțul gata de salvat.
export function valideazaFormular(
  formular: FormularAnunt,
  judet: string,
): { erori: EroriFormular; anunt: AnuntNou | null } {
  const erori: EroriFormular = {};

  if (formular.categorie === null) {
    erori.categorie = 'Alege o categorie.';
  }

  if (formular.titlu.trim().length < LUNGIME_MIN_TITLU) {
    erori.titlu = `Scrie un titlu de cel puțin ${LUNGIME_MIN_TITLU} litere.`;
  }

  const pret = citestePret(formular.pretText);
  if (!formular.negociabil) {
    if (pret === null) {
      erori.pretText = 'Scrie prețul sau bifează „Preț negociabil”.';
    } else if (pret <= 0) {
      erori.pretText = 'Prețul trebuie să fie mai mare decât 0.';
    } else if (formular.unitate === null) {
      erori.unitate = 'Alege unitatea: bucată, kg, sac…';
    }
  }

  if (formular.localitate === null) {
    erori.localitate = 'Alege localitatea.';
  }

  const telefon = citesteTelefon(formular.telefon);
  if (telefon === null) {
    erori.telefon = 'Scrie un număr de telefon de 10 cifre, ex. 0745 123 456.';
  }

  // Dacă există vreo eroare, nu construim anunțul.
  // (Verificările de `null` de aici îi arată lui TypeScript că valorile sigur există mai jos.)
  const { categorie, localitate } = formular;
  if (Object.keys(erori).length > 0 || categorie === null || localitate === null || telefon === null) {
    return { erori, anunt: null };
  }

  return {
    erori,
    anunt: {
      tip: formular.tip,
      categorie,
      titlu: formular.titlu.trim(),
      descriere: formular.descriere.trim(),
      pret: formular.negociabil ? null : pret,
      unitate: formular.negociabil ? null : formular.unitate,
      judet,
      localitate,
      telefon,
    },
  };
}

// Completează formularul cu datele unui anunț existent (pentru „Modifică”).
// Ex. preț 1.5 → „1,5” în câmpul de preț; preț `null` → „Preț negociabil” bifat.
export function formularDinAnunt(anunt: Anunt): FormularAnunt {
  return {
    poze: anunt.poze,
    tip: anunt.tip,
    categorie: anunt.categorie,
    titlu: anunt.titlu,
    descriere: anunt.descriere,
    pretText: anunt.pret === null ? '' : String(anunt.pret).replace('.', ','),
    unitate: anunt.unitate,
    negociabil: anunt.pret === null,
    localitate: anunt.localitate,
    telefon: anunt.telefon,
  };
}
