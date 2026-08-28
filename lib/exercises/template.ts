export function renderEnunciado(texto: string, contexto: Record<string, string>): string {
  return texto.replace(/\{(\w+)\}/g, (match, key) => contexto[key] ?? match);
}
