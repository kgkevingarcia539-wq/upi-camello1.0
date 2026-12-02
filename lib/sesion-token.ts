import { SignJWT, jwtVerify } from 'jose';

/**
 * Firma y verificación del token de sesión (JWT HS256).
 * No importa nada de next/headers, así que lo puede usar también proxy.ts.
 */

export const COOKIE_SESION = 'upi_sesion';
export const DURACION_SESION_SEGUNDOS = 60 * 60 * 24 * 7; // 7 días

export interface UsuarioSesion {
  id: string;
  nombre: string;
  cedula: string;
}

function clave() {
  const secreto = process.env.SESSION_SECRET;
  if (!secreto || secreto.length < 32) {
    throw new Error('Falta SESSION_SECRET (mínimo 32 caracteres) en .env.local');
  }
  return new TextEncoder().encode(secreto);
}

export async function firmarSesion(usuario: UsuarioSesion) {
  return new SignJWT({ nombre: usuario.nombre, cedula: usuario.cedula })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(usuario.id)
    .setIssuedAt()
    .setExpirationTime(`${DURACION_SESION_SEGUNDOS}s`)
    .sign(clave());
}

/** Devuelve el usuario si el token es válido y no ha expirado; si no, null. */
export async function verificarSesion(
  token: string | undefined
): Promise<UsuarioSesion | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, clave(), {
      algorithms: ['HS256'],
    });
    if (!payload.sub) return null;

    return {
      id: payload.sub,
      nombre: String(payload.nombre ?? ''),
      cedula: String(payload.cedula ?? ''),
    };
  } catch {
    return null;
  }
}
