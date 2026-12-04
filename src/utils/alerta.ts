// Ferestre de mesaj și de confirmare, pe telefon.
// În browser se folosește `alerta.web.ts` (Expo alege singur fișierul potrivit).
import { Alert, type AlertButton } from 'react-native';

export function alerta(titlu: string, mesaj?: string, butoane?: AlertButton[]): void {
  Alert.alert(titlu, mesaj, butoane);
}
