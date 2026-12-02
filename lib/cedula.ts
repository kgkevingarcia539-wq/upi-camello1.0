/**
 * Supabase Auth solo acepta correo o teléfono como identificador.
 * Para entrar con cédula, cada cédula se convierte en un correo interno
 * que nunca recibe mensajes (por eso "Confirm email" debe estar desactivado).
 */
export const DOMINIO_CEDULA = 'cedula.upicamello.local';

/** Quita puntos, espacios y guiones: "1.234.567" -> "1234567". */
export function limpiarCedula(valor: string) {
  return valor.replace(/[.\s-]/g, '');
}

/** Cédula colombiana: solo números, entre 5 y 10 dígitos. */
export function esCedulaValida(cedula: string) {
  return /^\d{5,10}$/.test(cedula);
}

export function cedulaACorreo(cedula: string) {
  return `${cedula}@${DOMINIO_CEDULA}`;
}
