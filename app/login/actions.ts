'use server';

import { redirect } from 'next/navigation';
import { crearClienteServidor } from '@/lib/supabase/server';
import {
  cedulaACorreo,
  esCedulaValida,
  limpiarCedula,
} from '@/lib/cedula';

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

function leerDatos(formData: FormData) {
  return {
    cedula: limpiarCedula(String(formData.get('cedula') ?? '')),
    password: String(formData.get('password') ?? ''),
    nombre: String(formData.get('nombre') ?? '').trim(),
  };
}

function traducirError(mensaje: string) {
  if (mensaje.includes('Invalid login credentials'))
    return 'Cédula o contraseña incorrectas.';
  if (mensaje.includes('User already registered'))
    return 'Ya existe una cuenta con esa cédula.';
  if (mensaje.includes('Email not confirmed'))
    return 'Esta cuenta aún no está activa. Contacta al administrador.';
  if (mensaje.toLowerCase().includes('rate limit'))
    return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.';
  if (mensaje.toLowerCase().includes('password'))
    return 'La contraseña debe tener al menos 6 caracteres.';
  return 'No se pudo completar la operación. Inténtalo de nuevo.';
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

  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({
    email: cedulaACorreo(cedula),
    password,
  });

  if (error) return { error: traducirError(error.message) };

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

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.signUp({
    email: cedulaACorreo(cedula),
    password,
    options: { data: { cedula, nombre } },
  });

  if (error) return { error: traducirError(error.message) };

  // Sin sesión significa que "Confirm email" sigue activo en Supabase.
  if (!data.session) {
    return {
      error:
        'La cuenta se creó pero no se pudo activar. El administrador debe desactivar "Confirm email" en Supabase.',
    };
  }

  redirect(destinoSeguro(formData.get('next')));
}

export async function cerrarSesion() {
  const supabase = await crearClienteServidor();
  await supabase.auth.signOut();
  redirect('/');
}
