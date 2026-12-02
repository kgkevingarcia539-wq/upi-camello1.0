import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE_SESION, verificarSesion } from '@/lib/sesion-token';

// Rutas de la app: requieren haber iniciado sesión.
const RUTAS_PROTEGIDAS = ['/veredas', '/mapa', '/mi-finca'];

// Rutas públicas que no tiene sentido mostrar a quien ya entró.
const RUTAS_SOLO_VISITANTES = ['/', '/login'];
const INICIO_APP = '/veredas';

export async function proxy(request: NextRequest) {
  const usuario = await verificarSesion(
    request.cookies.get(COOKIE_SESION)?.value
  );

  const { pathname, search } = request.nextUrl;
  const esProtegida = RUTAS_PROTEGIDAS.some(
    (ruta) => pathname === ruta || pathname.startsWith(`${ruta}/`)
  );

  if (!usuario && esProtegida) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  // Si ya tiene sesión, va directo a la app.
  if (usuario && RUTAS_SOLO_VISITANTES.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = INICIO_APP;
    url.search = '';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Todo excepto archivos estáticos e imágenes.
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
