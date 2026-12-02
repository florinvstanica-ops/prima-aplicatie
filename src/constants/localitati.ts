// Lista localităților (municipii, orașe, comune) pe județe.
// Sursa: INS, nomenclatorul SIRUTA, semestrul 1 2026 (data.gov.ro, setul „siruta_s1-2026”).
// Ca să adaugi un județ nou: adaugă încă un obiect în lista JUDETE.

export type TipLocalitate = 'municipiu' | 'oras' | 'comuna';

export type Localitate = {
  /** Codul SIRUTA oficial — unic în toată țara. */
  siruta: number;
  nume: string;
  tip: TipLocalitate;
};

export type Judet = {
  id: string;
  nume: string;
  localitati: Localitate[];
};

export const JUDETE: Judet[] = [
  {
    id: 'MH',
    nume: 'Mehedinți',
    localitati: [
      { siruta: 109773, nume: 'Drobeta-Turnu Severin', tip: 'municipiu' },
      { siruta: 110063, nume: 'Orșova', tip: 'municipiu' },
      { siruta: 109924, nume: 'Baia de Aramă', tip: 'oras' },
      { siruta: 110116, nume: 'Strehaia', tip: 'oras' },
      { siruta: 110232, nume: 'Vânju Mare', tip: 'oras' },
      { siruta: 110296, nume: 'Bala', tip: 'comuna' },
      { siruta: 110456, nume: 'Balta', tip: 'comuna' },
      { siruta: 110535, nume: 'Bălăcița', tip: 'comuna' },
      { siruta: 110571, nume: 'Bâcleș', tip: 'comuna' },
      { siruta: 110688, nume: 'Bâlvănești', tip: 'comuna' },
      { siruta: 114060, nume: 'Braniștea', tip: 'comuna' },
      { siruta: 110740, nume: 'Breznița-Motru', tip: 'comuna' },
      { siruta: 110820, nume: 'Breznița-Ocol', tip: 'comuna' },
      { siruta: 110875, nume: 'Broșteni', tip: 'comuna' },
      { siruta: 110946, nume: 'Burila Mare', tip: 'comuna' },
      { siruta: 111006, nume: 'Butoiești', tip: 'comuna' },
      { siruta: 111097, nume: 'Căzănești', tip: 'comuna' },
      { siruta: 111220, nume: 'Cireșu', tip: 'comuna' },
      { siruta: 111275, nume: 'Corcova', tip: 'comuna' },
      { siruta: 111417, nume: 'Corlățel', tip: 'comuna' },
      { siruta: 111444, nume: 'Cujmir', tip: 'comuna' },
      { siruta: 111550, nume: 'Dârvari', tip: 'comuna' },
      { siruta: 111480, nume: 'Devesel', tip: 'comuna' },
      { siruta: 112904, nume: 'Dubova', tip: 'comuna' },
      { siruta: 111587, nume: 'Dumbrava', tip: 'comuna' },
      { siruta: 112245, nume: 'Eșelnița', tip: 'comuna' },
      { siruta: 111685, nume: 'Florești', tip: 'comuna' },
      { siruta: 111783, nume: 'Gârla Mare', tip: 'comuna' },
      { siruta: 111818, nume: 'Godeanu', tip: 'comuna' },
      { siruta: 111863, nume: 'Gogoșu', tip: 'comuna' },
      { siruta: 111916, nume: 'Greci', tip: 'comuna' },
      { siruta: 111989, nume: 'Grozești', tip: 'comuna' },
      { siruta: 112030, nume: 'Gruia', tip: 'comuna' },
      { siruta: 112076, nume: 'Hinova', tip: 'comuna' },
      { siruta: 112129, nume: 'Husnicioara', tip: 'comuna' },
      { siruta: 112263, nume: 'Ilovăț', tip: 'comuna' },
      { siruta: 112334, nume: 'Ilovița', tip: 'comuna' },
      { siruta: 112370, nume: 'Isverna', tip: 'comuna' },
      { siruta: 112469, nume: 'Izvoru Bârzii', tip: 'comuna' },
      { siruta: 112548, nume: 'Jiana', tip: 'comuna' },
      { siruta: 112600, nume: 'Livezile', tip: 'comuna' },
      { siruta: 112664, nume: 'Malovăț', tip: 'comuna' },
      { siruta: 112744, nume: 'Obârșia de Câmp', tip: 'comuna' },
      { siruta: 110027, nume: 'Obârșia-Cloșani', tip: 'comuna' },
      { siruta: 112771, nume: 'Oprișor', tip: 'comuna' },
      { siruta: 112806, nume: 'Pădina', tip: 'comuna' },
      { siruta: 112879, nume: 'Pătulele', tip: 'comuna' },
      { siruta: 112959, nume: 'Podeni', tip: 'comuna' },
      { siruta: 112995, nume: 'Ponoarele', tip: 'comuna' },
      { siruta: 113153, nume: 'Poroina Mare', tip: 'comuna' },
      { siruta: 113206, nume: 'Pristol', tip: 'comuna' },
      { siruta: 113233, nume: 'Prunișor', tip: 'comuna' },
      { siruta: 113395, nume: 'Punghina', tip: 'comuna' },
      { siruta: 113466, nume: 'Rogova', tip: 'comuna' },
      { siruta: 113493, nume: 'Salcia', tip: 'comuna' },
      { siruta: 113518, nume: 'Stângăceaua', tip: 'comuna' },
      { siruta: 113607, nume: 'Svinița', tip: 'comuna' },
      { siruta: 109826, nume: 'Șimian', tip: 'comuna' },
      { siruta: 113625, nume: 'Șișești', tip: 'comuna' },
      { siruta: 113698, nume: 'Șovarna', tip: 'comuna' },
      { siruta: 113732, nume: 'Tâmna', tip: 'comuna' },
      { siruta: 113849, nume: 'Vânători', tip: 'comuna' },
      { siruta: 113894, nume: 'Vânjuleț', tip: 'comuna' },
      { siruta: 113929, nume: 'Vlădaia', tip: 'comuna' },
      { siruta: 113974, nume: 'Voloiac', tip: 'comuna' },
      { siruta: 114079, nume: 'Vrata', tip: 'comuna' },
    ],
  },
];
