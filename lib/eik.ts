// Bulgarian EIK / BULSTAT check (9 or 13 digits with check digits).
// Mirrors public.is_valid_eik() in supabase/schema.sql.

const digitsOf = (s: string) => [...s].map(Number);

function check(d: number[], w1: number[], w2: number[]): number {
  let c = w1.reduce((sum, w, i) => sum + d[i] * w, 0) % 11;
  if (c === 10) {
    c = w2.reduce((sum, w, i) => sum + d[i] * w, 0) % 11;
    if (c === 10) c = 0;
  }
  return c;
}

export function isValidEik(value: string): boolean {
  const eik = value.trim();
  if (!/^\d{9}(\d{4})?$/.test(eik)) return false;
  const d = digitsOf(eik);
  if (check(d, [1, 2, 3, 4, 5, 6, 7, 8], [3, 4, 5, 6, 7, 8, 9, 10]) !== d[8]) return false;
  if (eik.length === 9) return true;
  return check(d.slice(8), [2, 7, 3, 5], [4, 9, 5, 7]) === d[12];
}
