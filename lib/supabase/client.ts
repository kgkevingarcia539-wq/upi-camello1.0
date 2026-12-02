import { createBrowserClient } from '@supabase/ssr';

/**
 * Cliente de Supabase para Client Components ('use client').
 * Comparte la misma sesión (cookies) que el servidor.
 */
export function crearClienteNavegador() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
