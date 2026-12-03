/** Las fechas se guardan como texto "yyyy-mm-dd" para evitar problemas de zona horaria. */
export function hoy(): string {
  return new Date().toLocaleDateString('en-CA');
}

export function fechaValida(texto: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(texto) && !isNaN(new Date(texto + 'T00:00:00').getTime());
}
