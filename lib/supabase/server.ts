import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/**
 * Cliente de Supabase para Server Components, Server Actions y Route Handlers.
 * Lee y escribe la sesión del usuario en las cookies de la petición.
 */
export async function crearClienteServidor() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Desde un Server Component no se pueden escribir cookies.
            // No pasa nada: proxy.ts se encarga de refrescar la sesión.
          }
        },
      },
    }
  );
}

/**
 * Devuelve el usuario con sesión iniciada, o null si no hay sesión.
 * getClaims() valida el token, así que es seguro usarlo para autorizar.
 */
export async function obtenerUsuario() {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) return null;

  const metadatos = (data.claims.user_metadata ?? {}) as {
    cedula?: string;
    nombre?: string;
  };

  return {
    id: data.claims.sub,
    cedula: metadatos.cedula ?? '',
    nombre: metadatos.nombre ?? '',
  };
}
