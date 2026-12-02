import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Rutas de la app: requieren haber iniciado sesión.
const RUTAS_PROTEGIDAS = ['/veredas', '/mapa', '/mi-finca'];

// Rutas públicas que no tiene sentido mostrar a quien ya entró.
const RUTAS_SOLO_VISITANTES = ['/', '/login'];
const INICIO_APP = '/veredas';

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
          Object.entries(headers ?? {}).forEach(([clave, valor]) =>
            response.headers.set(clave, valor)
          );
        },
      },
    }
  );

  // Refresca la sesión si el token expiró. No poner código entre
  // createServerClient y getClaims().
  const { data } = await supabase.auth.getClaims();
  const usuario = data?.claims;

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

  return response;
}

export const config = {
  matcher: [
    // Todo excepto archivos estáticos e imágenes.
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
