// Ferestre de mesaj și de confirmare, în stilul aplicației (pe telefon și în browser).
//
// `alerta(...)` nu desenează nimic: pune mesajul într-o „cutie” de aici, iar componenta
// `FereastraDialog` (pusă o singură dată în `_layout.tsx`) vede schimbarea și se deschide.
// Butoanele au aceeași formă ca la `Alert.alert` din React Native:
//   { text: 'Șterge', style: 'destructive', onPress: () => … }
import type { AlertButton } from 'react-native';

export type DateDialog = {
  titlu: string;
  mesaj?: string;
  butoane: AlertButton[];
};

// Fereastra afișată acum (`null` = niciuna) și cine trebuie anunțat când se schimbă.
let dialogCurent: DateDialog | null = null;
const ascultatori = new Set<() => void>();

function anuntaSchimbarea() {
  ascultatori.forEach((asculta) => asculta());
}

export function alerta(titlu: string, mesaj?: string, butoane?: AlertButton[]): void {
  dialogCurent = {
    titlu,
    mesaj,
    // Fără butoane: doar „OK”, care închide fereastra.
    butoane: butoane && butoane.length > 0 ? butoane : [{ text: 'OK' }],
  };
  anuntaSchimbarea();
}

export function inchideDialogul(): void {
  dialogCurent = null;
  anuntaSchimbarea();
}

// Pentru `useSyncExternalStore` din FereastraDialog: abonare și citire.
export function abonareLaDialog(asculta: () => void): () => void {
  ascultatori.add(asculta);
  return () => {
    ascultatori.delete(asculta);
  };
}

export function citesteDialogul(): DateDialog | null {
  return dialogCurent;
}
