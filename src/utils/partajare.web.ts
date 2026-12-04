// Partajarea în browser:
// - pe telefon, browserul are de obicei fereastra de partajare (navigator.share);
// - pe calculator, de cele mai multe ori nu o are: atunci copiem textul, ca omul să-l lipească (Ctrl+V).
import { alerta } from '@/utils/alerta';

export async function partajeaza(titlu: string, text: string): Promise<void> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: titlu, text });
      return;
    } catch (eroare) {
      // Omul a închis fereastra fără să trimită: nu e o eroare.
      if (eroare instanceof DOMException && eroare.name === 'AbortError') return;
      // Altă problemă: încercăm varianta cu copierea.
    }
  }

  await navigator.clipboard.writeText(text);
  alerta(
    'Anunțul a fost copiat',
    'Lipește-l (Ctrl+V) într-un mesaj pe WhatsApp, Facebook sau email.',
  );
}
