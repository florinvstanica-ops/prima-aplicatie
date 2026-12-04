import { UNITATI } from '@/constants/unitati';
import type { Anunt, UnitatePret } from '@/types/anunt';

// În română, de la 20 în sus se spune „20 DE zile”, „100 DE lei”;
// sub 20 (și 101–119 etc.) fără „de”: „5 zile”, „115 zile”.
function cuDe(numar: number): boolean {
  if (numar === 0) return false; // „0 rezultate”, nu „0 de rezultate”
  const ultimeleDouaCifre = numar % 100;
  return ultimeleDouaCifre === 0 || ultimeleDouaCifre >= 20;
}

// (1, 'rezultat', 'rezultate') → „1 rezultat”; 3 → „3 rezultate”; 25 → „25 de rezultate”
export function numarCuSubstantiv(numar: number, singular: string, plural: string): string {
  if (numar === 1) return `1 ${singular}`;
  return `${numar} ${cuDe(numar) ? 'de ' : ''}${plural}`;
}

// 1200 → „1.200”; 1.5 → „1,50”
function formatNumar(numar: number): string {
  const areZecimale = !Number.isInteger(numar);
  return new Intl.NumberFormat('ro-RO', {
    minimumFractionDigits: areZecimale ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(numar);
}

// Ex.: „1.200 lei / bucată”, „1,50 lei / kg” sau „Preț negociabil”.
export function formatPret(pret: number | null, unitate: UnitatePret | null): string {
  if (pret === null || unitate === null) {
    return 'Preț negociabil';
  }
  return `${formatNumar(pret)} lei / ${UNITATI[unitate]}`;
}

// „0700000001” → „0700 000 001”, ca numărul să fie ușor de citit.
// Numerele care nu au 10 cifre (ex. fixe vechi, străine) rămân cum au fost scrise.
export function formatTelefon(telefon: string): string {
  const cifre = telefon.replace(/\D/g, ''); // păstrează doar cifrele
  if (cifre.length !== 10) return telefon;
  return `${cifre.slice(0, 4)} ${cifre.slice(4, 7)} ${cifre.slice(7)}`;
}

// Ex.: „azi”, „ieri”, „acum 3 zile”, „acum 20 de zile”, iar după o lună data exactă: „02.11.2026”.
export function formatDataRelativa(dataIso: string): string {
  const data = new Date(dataIso);
  const azi = new Date();

  // Comparăm zilele din calendar, nu orele: ceva postat aseară la 23:00 e „ieri”, nu „azi”.
  const inceputZi = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const zile = Math.round((inceputZi(azi) - inceputZi(data)) / (24 * 60 * 60 * 1000));

  if (zile <= 0) return 'azi';
  if (zile === 1) return 'ieri';
  if (zile <= 30) return `acum ${numarCuSubstantiv(zile, 'zi', 'zile')}`;

  const zi = String(data.getDate()).padStart(2, '0');
  const luna = String(data.getMonth() + 1).padStart(2, '0');
  return `${zi}.${luna}.${data.getFullYear()}`;
}

// Mesajul trimis prin „Trimite” (WhatsApp, SMS…). Ex.:
// „Vând: Porumb boabe
//  Preț: 1,20 lei / kg
//  Localitate: Strehaia, jud. Mehedinți
//  Telefon: 0722 123 456
//
//  Vezi anunțul: https://…/anunt/<id>”
export function textPartajare(anunt: Anunt, adresaSite: string): string {
  const tip = anunt.tip === 'vand' ? 'Vând' : 'Cumpăr';
  return [
    `${tip}: ${anunt.titlu}`,
    // „Preț: 1,20 lei / kg” sau doar „Preț negociabil”
    anunt.pret === null ? 'Preț negociabil' : `Preț: ${formatPret(anunt.pret, anunt.unitate)}`,
    `Localitate: ${anunt.localitate}, jud. ${anunt.judet}`,
    `Telefon: ${formatTelefon(anunt.telefon)}`,
    '',
    `Vezi anunțul: ${adresaSite}/anunt/${anunt.id}`,
  ].join('\n');
}

// Câte zile întregi mai are un anunț până expiră (0 sau mai puțin = a expirat).
// Ex.: expiră peste 2 zile și 3 ore → 3 (rotunjim în sus: „mai are 3 zile”).
export function zilePanaLaExpirare(expiraLa: string): number {
  const ms = new Date(expiraLa).getTime() - Date.now();
  return Math.ceil(ms / (24 * 60 * 60 * 1000));
}

export function esteExpirat(expiraLa: string): boolean {
  return new Date(expiraLa).getTime() <= Date.now();
}

// „Expiră în mai puțin de o zi”, „Expiră mâine”, „Expiră în 12 zile”, „Expirat”.
export function textExpirare(expiraLa: string): string {
  if (esteExpirat(expiraLa)) return 'Expirat';
  const zile = zilePanaLaExpirare(expiraLa);
  if (zile <= 1) return 'Expiră în mai puțin de o zi';
  if (zile === 2) return 'Expiră mâine';
  return `Expiră în ${numarCuSubstantiv(zile, 'zi', 'zile')}`;
}
