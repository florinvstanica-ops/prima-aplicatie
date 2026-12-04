// Ferestre de mesaj și de confirmare, în browser.
// `Alert.alert` din React Native nu face nimic pe web, așa că folosim ferestrele browserului:
// - un singur buton (sau niciunul) → window.alert (doar „OK”);
// - „Renunță” + o acțiune → window.confirm („OK” face acțiunea, „Cancel” renunță).
import type { AlertButton } from 'react-native';

export function alerta(titlu: string, mesaj?: string, butoane?: AlertButton[]): void {
  const text = mesaj ? `${titlu}\n\n${mesaj}` : titlu;
  const actiune = butoane?.find((b) => b.style !== 'cancel');
  const areRenunta = butoane?.some((b) => b.style === 'cancel') ?? false;

  if (actiune && areRenunta) {
    if (window.confirm(text)) actiune.onPress?.();
    return;
  }

  window.alert(text);
  actiune?.onPress?.();
}
