import { PlaceholderScreen } from '@/components/placeholder-screen';
import { JUDETE } from '@/constants/localitati';

export default function CautaScreen() {
  const judet = JUDETE[0];

  return (
    <PlaceholderScreen
      title="Caută"
      description={`${judet.localitati.length} localități încărcate din județul ${judet.nume}`}
    />
  );
}
