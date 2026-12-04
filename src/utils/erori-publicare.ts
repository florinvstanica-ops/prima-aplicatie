// Transformă erorile de la salvarea unui anunț în mesaje clare, în română.
export function mesajEroarePublicare(eroare: unknown): string {
  const cod = (eroare as { code?: string } | null)?.code;

  if (cod === '42501') {
    // Permisiune refuzată de regulile de securitate (RLS).
    return 'Nu ai voie să publici acest anunț. Ieși din cont și intră din nou, apoi încearcă iar.';
  }
  if (cod === '23514' || cod === '22P02') {
    // O regulă de corectitudine din baza de date n-a fost respectată.
    return 'Unele date nu sunt valide. Verifică formularul și încearcă din nou.';
  }
  if (cod === 'PGRST301' || cod === 'PGRST303') {
    return 'Sesiunea a expirat. Ieși din cont și intră din nou.';
  }
  return 'Anunțul nu a putut fi publicat. Verifică conexiunea la internet și încearcă din nou.';
}
