import type { UnitatePret } from '@/types/anunt';

// Cum se afișează fiecare unitate de preț (ex. „1,50 lei / kg”).
export const UNITATI: Record<UnitatePret, string> = {
  buc: 'bucată',
  kg: 'kg',
  tona: 'tonă',
  sac: 'sac',
  lada: 'ladă',
  litru: 'litru',
};
