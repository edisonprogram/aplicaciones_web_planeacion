/** Normaliza un texto para compararlo: sin tildes, en minúsculas y sin espacios sobrantes. */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}
