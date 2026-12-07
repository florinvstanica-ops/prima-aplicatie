// Worker-ul Cloudflare din fața site-ului anunturi-agricole.com.
//
// Site-ul e o aplicație „single page”: orice adresă primește aceeași pagină (index.html),
// iar anunțul apare abia după ce rulează JavaScript-ul. Roboții (Google, WhatsApp, Facebook)
// adesea nu rulează JavaScript, așa că ar vedea doar „Anunțuri agricole”.
//
// Pentru adresele /anunt/<id>, Worker-ul ia anunțul din Supabase și scrie în pagină,
// înainte s-o trimită: titlul, descrierea, poza și linkul canonic.
// Tot aici se face /sitemap.xml: lista anunțurilor valabile, pentru Google.
// Restul site-ului nu trece pe aici (vezi `run_worker_first` din wrangler.jsonc).
import { formatPret } from '../src/utils/format';
import type { UnitatePret } from '../src/types/anunt';

type Env = {
  ASSETS: Fetcher; // fișierele site-ului (dist/)
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string; // cheia publică, aceeași pe care o are deja site-ul
};

// Doar câmpurile de care avem nevoie (fără telefon: nu-l punem în etichetele pentru roboți).
type AnuntPagina = {
  tip: 'vand' | 'cumpar';
  titlu: string;
  descriere: string;
  pret: number | null;
  unitate: UnitatePret | null;
  localitate: string;
  judet: string;
  poze: string[];
};

const NUME_SITE = 'Anunțuri agricole';
const ADRESA_SITE = 'https://anunturi-agricole.com';
const FORMAT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname === '/sitemap.xml') {
      return sitemap(env);
    }

    // Pagina obișnuită (index.html), exact ca până acum.
    const pagina = await env.ASSETS.fetch(request);

    const potrivire = new URL(request.url).pathname.match(/^\/anunt\/([^/]+)\/?$/);
    if (!potrivire || !FORMAT_ID.test(potrivire[1])) return pagina;

    let anunt: AnuntPagina | null;
    try {
      anunt = await incarcaAnunt(potrivire[1], env);
    } catch (eroare) {
      // Dacă Supabase nu răspunde, pagina merge oricum (doar fără etichetele anunțului).
      console.warn('Nu am putut citi anunțul pentru etichete:', eroare);
      return pagina;
    }
    if (!anunt) return pagina; // nu există sau a expirat

    return adaugaEtichete(pagina, anunt, `${ADRESA_SITE}/anunt/${potrivire[1]}`);
  },
} satisfies ExportedHandler<Env>;

// /sitemap.xml: prima pagină + fiecare anunț valabil, cu data publicării.
// Google îl citește ca să afle ce pagini există (îl trimitem o dată în Google Search Console).
async function sitemap(env: Env): Promise<Response> {
  const parametri = new URLSearchParams({
    select: 'id,creat_la',
    expira_la: `gt.${new Date().toISOString()}`,
    order: 'creat_la.desc',
  });
  const raspuns = await fetch(`${env.SUPABASE_URL}/rest/v1/anunturi?${parametri}`, {
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY },
  });
  if (!raspuns.ok) {
    // Mai bine o eroare (Google reîncearcă) decât o listă goală (Google ar crede că nu mai e nimic).
    return new Response('Sitemap indisponibil temporar', { status: 503 });
  }
  const anunturi = (await raspuns.json()) as { id: string; creat_la: string }[];

  const adrese = [
    `<url><loc>${ADRESA_SITE}/</loc></url>`,
    ...anunturi.map(
      (a) =>
        `<url><loc>${ADRESA_SITE}/anunt/${atribut(a.id)}</loc><lastmod>${atribut(a.creat_la)}</lastmod></url>`,
    ),
  ];
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    adrese.join('\n') +
    '\n</urlset>\n';

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600', // o oră: nu întrebăm Supabase la fiecare cerere
    },
  });
}

// Citește anunțul prin API-ul REST Supabase. Doar anunțurile valabile (neexpirate).
// Aceleași reguli ca în aplicație: RLS permite oricui doar citirea.
async function incarcaAnunt(id: string, env: Env): Promise<AnuntPagina | null> {
  const parametri = new URLSearchParams({
    select: 'tip,titlu,descriere,pret,unitate,localitate,judet,poze',
    id: `eq.${id}`,
    expira_la: `gt.${new Date().toISOString()}`,
  });
  const raspuns = await fetch(`${env.SUPABASE_URL}/rest/v1/anunturi?${parametri}`, {
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY },
  });
  if (!raspuns.ok) throw new Error(`Supabase a răspuns ${raspuns.status}`);
  const randuri = (await raspuns.json()) as AnuntPagina[];
  const anunt = randuri[0];
  if (!anunt) return null;
  // Postgres poate trimite numerele zecimale ca text (la fel ca în src/lib/anunturi.ts).
  return { ...anunt, pret: anunt.pret === null ? null : Number(anunt.pret) };
}

// Scrie etichetele în <head>, folosind HTMLRewriter (modifică pagina pe măsură ce trece prin Worker).
function adaugaEtichete(pagina: Response, anunt: AnuntPagina, adresa: string): Response {
  const tip = anunt.tip === 'vand' ? 'Vând' : 'Cumpăr';
  const titlu = `${tip}: ${anunt.titlu} – ${anunt.localitate}`;
  const descriere = scurteaza(
    `${formatPret(anunt.pret, anunt.unitate)} · ${anunt.localitate}, jud. ${anunt.judet}. ${anunt.descriere}`,
    200,
  );
  const poza = anunt.poze[0];

  const etichete = [
    `<meta name="description" content="${atribut(descriere)}">`,
    `<link rel="canonical" href="${atribut(adresa)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${NUME_SITE}">`,
    `<meta property="og:locale" content="ro_RO">`,
    `<meta property="og:title" content="${atribut(titlu)}">`,
    `<meta property="og:description" content="${atribut(descriere)}">`,
    `<meta property="og:url" content="${atribut(adresa)}">`,
    poza ? `<meta property="og:image" content="${atribut(poza)}">` : '',
    `<meta name="twitter:card" content="${poza ? 'summary_large_image' : 'summary'}">`,
  ].join('');

  return new HTMLRewriter()
    .on('html', {
      element(el) {
        el.setAttribute('lang', 'ro');
      },
    })
    .on('title', {
      element(el) {
        el.setInnerContent(`${titlu} | ${NUME_SITE}`); // text simplu, protejat automat
      },
    })
    .on('head', {
      element(el) {
        el.append(etichete, { html: true });
      },
    })
    .transform(pagina);
}

// Textul pus într-un atribut HTML: caracterele speciale devin sigure (ex. " → &quot;),
// ca un anunț cu ghilimele în titlu să nu poată strica sau modifica pagina.
function atribut(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Descrierile lungi se taie la un număr de caractere, cu „…” la final.
function scurteaza(text: string, maxim: number): string {
  const curat = text.replace(/\s+/g, ' ').trim();
  return curat.length <= maxim ? curat : `${curat.slice(0, maxim - 1).trimEnd()}…`;
}
