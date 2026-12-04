import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { incarcaAnunt, incarcaAnunturi } from '@/lib/anunturi';
import type { Anunt } from '@/types/anunt';

export const MESAJ_EROARE_INTERNET =
  'Nu s-au putut încărca anunțurile. Verifică conexiunea la internet.';

// Încarcă lista de anunțuri de pe server și ține minte starea încărcării.
// Cu `idUtilizator`: doar anunțurile acelui cont (pentru „Anunțurile mele”).
export function useAnunturi(idUtilizator?: string) {
  const [anunturi, setAnunturi] = useState<Anunt[]>([]);
  const [seIncarca, setSeIncarca] = useState(true); // prima încărcare
  const [seReimprospateaza, setSeReimprospateaza] = useState(false); // „trage în jos”
  const [eroare, setEroare] = useState<string | null>(null);
  // Un contor: de fiecare dată când crește, efectul de mai jos încarcă din nou datele.
  const [incercare, setIncercare] = useState(0);

  useEffect(() => {
    let anulat = false; // devine true dacă ecranul se închide înainte să vină răspunsul

    incarcaAnunturi(idUtilizator)
      .then((date) => {
        if (anulat) return;
        setAnunturi(date);
        setEroare(null);
      })
      .catch(() => {
        if (anulat) return;
        setEroare(MESAJ_EROARE_INTERNET);
      })
      .finally(() => {
        if (anulat) return;
        setSeIncarca(false);
        setSeReimprospateaza(false);
      });

    return () => {
      anulat = true;
    };
  }, [incercare, idUtilizator]);

  // Când revii pe ecran (ex. după ce ai publicat un anunț), reîncărcăm lista în fundal,
  // fără rotiță. Prima dată nu, pentru că efectul de mai sus tocmai a încărcat-o.
  const primaAfisare = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (primaAfisare.current) {
        primaAfisare.current = false;
        return;
      }
      setIncercare((n) => n + 1);
    }, []),
  );

  // „Încearcă din nou”, după o eroare.
  function reincarca() {
    setSeIncarca(true);
    setEroare(null);
    setIncercare((n) => n + 1);
  }

  // „Trage în jos” pe listă.
  function reimprospateaza() {
    setSeReimprospateaza(true);
    setIncercare((n) => n + 1);
  }

  return { anunturi, seIncarca, seReimprospateaza, eroare, reincarca, reimprospateaza };
}

// Încarcă un singur anunț, după id (pentru pagina anunțului).
export function useAnunt(id: string) {
  const [anunt, setAnunt] = useState<Anunt | null>(null);
  const [seIncarca, setSeIncarca] = useState(true);
  const [eroare, setEroare] = useState<string | null>(null);
  const [incercare, setIncercare] = useState(0);

  useEffect(() => {
    let anulat = false;

    incarcaAnunt(id)
      .then((date) => {
        if (anulat) return;
        setAnunt(date);
        setEroare(null);
      })
      .catch(() => {
        if (anulat) return;
        setEroare('Nu s-a putut încărca anunțul. Verifică conexiunea la internet.');
      })
      .finally(() => {
        if (anulat) return;
        setSeIncarca(false);
      });

    return () => {
      anulat = true;
    };
  }, [id, incercare]);

  // La revenirea pe pagină (ex. după „Modifică”), reîncărcăm anunțul în fundal.
  const primaAfisare = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (primaAfisare.current) {
        primaAfisare.current = false;
        return;
      }
      setIncercare((n) => n + 1);
    }, []),
  );

  function reincarca() {
    setSeIncarca(true);
    setEroare(null);
    setIncercare((n) => n + 1);
  }

  return { anunt, seIncarca, eroare, reincarca };
}
