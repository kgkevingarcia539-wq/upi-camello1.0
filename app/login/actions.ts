'use server';

import { redirect } from 'next/navigation';
import { crearClienteAdmin } from '@/lib/supabase-admin';
import { urlSupabase } from '@/lib/supabase-url';
import { borrarSesion, crearSesion } from '@/lib/sesion';
import { esCedulaValida, limpiarCedula } from '@/lib/cedula';

export interface EstadoFormulario {
  error?: string;
}

const INICIO_APP = '/veredas';

// Evita redirecciones a otros sitios (open redirect).
function destinoSeguro(valor: FormDataEntryValue | null) {
  const destino = typeof valor === 'string' ? valor : '';
  return destino.startsWith('/') && !destino.startsWith('//')
    ? destino
    : INICIO_APP;
}

// Llama una función de Postgres; si el servidor no está configurado
// devuelve un error legible en vez de romper la página.
async function llamarRpc(nombre: string, args: Record<string, string>) {
  try {
    const resultado = await crearClienteAdmin().rpc(nombre, args);
    if (resultado.error) {
      // Datos para diagnosticar (no son secretos): versión desplegada y
      // dominio de Supabase al que se está llamando.
      console.error(
        `[${nombre}] commit=${process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'local'} supabase=${urlSupabase() ?? 'sin URL'}`
      );
    }
    return resultado;
  } catch (e) {
    console.error(e);
    return {
      data: null,
      error: { message: 'Servidor sin configurar: falta SUPABASE_SERVICE_ROLE_KEY.' },
    };
  }
}

function leerDatos(formData: FormData) {
  return {
    cedula: limpiarCedula(String(formData.get('cedula') ?? '')),
    password: String(formData.get('password') ?? ''),
    nombre: String(formData.get('nombre') ?? '').trim(),
  };
}

export async function iniciarSesion(
  _estado: EstadoFormulario,
  formData: FormData
): Promise<EstadoFormulario> {
  const { cedula, password } = leerDatos(formData);

  if (!esCedulaValida(cedula)) {
    return { error: 'Escribe una cédula válida (solo números).' };
  }
  if (!password) {
    return { error: 'Escribe tu contraseña.' };
  }

  // verificar_usuario compara la contraseña con el hash bcrypt en Postgres.
  const { data, error } = await llamarRpc('verificar_usuario', {
    p_cedula: cedula,
    p_password: password,
  });

  if (error) {
    console.error('verificar_usuario:', error.message);
    return { error: 'No se pudo iniciar sesión. Inténtalo de nuevo.' };
  }

  const usuario = (data as { id: string; nombre: string; cedula: string }[])?.[0];
  if (!usuario) {
    return { error: 'Cédula o contraseña incorrectas.' };
  }

  await crearSesion(usuario);
  redirect(destinoSeguro(formData.get('next')));
}

export async function registrarse(
  _estado: EstadoFormulario,
  formData: FormData
): Promise<EstadoFormulario> {
  const { cedula, password, nombre } = leerDatos(formData);

  if (!nombre) {
    return { error: 'Escribe tu nombre completo.' };
  }
  if (!esCedulaValida(cedula)) {
    return { error: 'Escribe una cédula válida (solo números).' };
  }
  if (password.length < 6) {
    return { error: 'La contraseña debe tener al menos 6 caracteres.' };
  }

  // registrar_usuario guarda la contraseña cifrada con bcrypt.
  const { data: id, error } = await llamarRpc('registrar_usuario', {
    p_nombre: nombre,
    p_cedula: cedula,
    p_password: password,
  });

  if (error) {
    if (error.message.includes('Ya existe')) {
      return { error: 'Ya existe una cuenta con esa cédula.' };
    }
    console.error('registrar_usuario:', error.message);
    return { error: 'No se pudo crear la cuenta. Inténtalo de nuevo.' };
  }

  await crearSesion({ id: String(id), nombre, cedula });
  redirect(destinoSeguro(formData.get('next')));
}

export async function cerrarSesion() {
  await borrarSesion();
  redirect('/');
}
