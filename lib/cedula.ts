/** Quita puntos, espacios y guiones: "1.234.567" -> "1234567". */
export function limpiarCedula(valor: string) {
  return valor.replace(/[.\s-]/g, '');
}

/** Cédula colombiana: solo números, entre 5 y 10 dígitos (igual que el CHECK de la tabla). */
export function esCedulaValida(cedula: string) {
  return /^\d{5,10}$/.test(cedula);
}
