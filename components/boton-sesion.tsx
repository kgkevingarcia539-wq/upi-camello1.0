import Link from 'next/link';
import { obtenerUsuario } from '@/lib/supabase/server';
import { cerrarSesion } from '@/app/login/actions';

/**
 * Muestra "Entrar" o el correo del usuario con un botón para salir.
 * Lee la sesión, así que debe ir dentro de un <Suspense>.
 */
export async function BotonSesion() {
  const usuario = await obtenerUsuario();

  if (!usuario) {
    return (
      <Link
        href="/login"
        className="bg-white/15 hover:bg-white/25 rounded-xl px-4 py-2 text-sm font-bold"
      >
        Entrar
      </Link>
    );
  }

  return (
    <form action={cerrarSesion} className="flex items-center gap-3">
      <span className="hidden sm:inline text-xs text-blue-100 truncate max-w-48">
        {usuario.nombre || `C.C. ${usuario.cedula}`}
      </span>
      <button
        type="submit"
        className="bg-white/15 hover:bg-white/25 rounded-xl px-4 py-2 text-sm font-bold"
      >
        Salir
      </button>
    </form>
  );
}
