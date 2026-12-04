// Deschide fereastra de partajare a telefonului („Trimite prin…”: WhatsApp, SMS, email…).
// În browser se folosește `partajare.web.ts`.
import { Share } from 'react-native';

export async function partajeaza(titlu: string, text: string): Promise<void> {
  // Pe Android contează doar `message`; `title` apare ca titlu al ferestrei / subiect la email.
  await Share.share({ title: titlu, message: text });
}
