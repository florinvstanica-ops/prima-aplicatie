import type { Session } from '@supabase/supabase-js';
import { createContext, type ReactNode, use, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

type StareAutentificare = {
  /** Sesiunea utilizatorului conectat, sau `null` dacă nu e nimeni conectat. */
  sesiune: Session | null;
  /** `true` cât timp aflăm, la pornire, dacă există o sesiune salvată pe telefon. */
  seIncarca: boolean;
};

// Un „context” e o informație pusă la dispoziția TUTUROR ecranelor din interiorul lui,
// fără s-o trimitem din ecran în ecran prin props. Aici: cine e conectat.
const ContextAutentificare = createContext<StareAutentificare>({
  sesiune: null,
  seIncarca: true,
});

export function AutentificareProvider({ children }: { children: ReactNode }) {
  const [sesiune, setSesiune] = useState<Session | null>(null);
  const [seIncarca, setSeIncarca] = useState(true);

  useEffect(() => {
    // 1. La pornire: există o sesiune salvată pe telefon de data trecută?
    supabase.auth.getSession().then(({ data }) => {
      setSesiune(data.session);
      setSeIncarca(false);
    });

    // 2. De acum încolo: anunță-ne la fiecare intrare sau ieșire din cont.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_eveniment, sesiuneNoua) => {
      setSesiune(sesiuneNoua);
    });

    // La închiderea aplicației, oprim „ascultarea”.
    return () => subscription.unsubscribe();
  }, []);

  return <ContextAutentificare value={{ sesiune, seIncarca }}>{children}</ContextAutentificare>;
}

// Folosit în orice ecran: `const { sesiune } = useAutentificare();`
export function useAutentificare() {
  return use(ContextAutentificare);
}
