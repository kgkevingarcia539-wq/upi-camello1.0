/**
 * URL base del proyecto de Supabase (solo el dominio).
 * Tolera que la variable venga con rutas de más, como ".../rest/v1/",
 * que harían fallar todas las consultas con "Invalid path specified".
 */
export function urlSupabase() {
  const valor = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!valor) return undefined;

  try {
    return new URL(valor).origin;
  } catch {
    return undefined;
  }
}
