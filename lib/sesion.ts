import 'server-only';
import { cookies } from 'next/headers';
import {
  COOKIE_SESION,
  DURACION_SESION_SEGUNDOS,
  firmarSesion,
  verificarSesion,
  type UsuarioSesion,
} from './sesion-token';

export type { UsuarioSesion };

/** Inicia la sesión guardando un token firmado en una cookie httpOnly. */
export async function crearSesion(usuario: UsuarioSesion) {
  const token = await firmarSesion(usuario);

  (await cookies()).set(COOKIE_SESION, token, {
    httpOnly: true, // JavaScript del navegador no puede leerla
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: DURACION_SESION_SEGUNDOS,
  });
}

/** Usuario con sesión iniciada, o null. Debe ir dentro de un <Suspense>. */
export async function obtenerUsuario() {
  const token = (await cookies()).get(COOKIE_SESION)?.value;
  return verificarSesion(token);
}

export async function borrarSesion() {
  (await cookies()).delete(COOKIE_SESION);
}
