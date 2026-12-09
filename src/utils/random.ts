/**
 * Limita um valor numérico ao intervalo fechado `[min, max]`.
 */
export function clamp(valor: number, min: number, max: number): number {
  if (min > max) {
    throw new Error(`Intervalo inválido em clamp: min (${min}) é maior que max (${max}).`);
  }
  return Math.min(Math.max(valor, min), max);
}

/**
 * Retorna uma nova cópia embaralhada do array usando o algoritmo Fisher-Yates,
 * sem mutar o array original.
 */
export function embaralhar<T>(itens: readonly T[], rng: () => number = Math.random): T[] {
  const copia = [...itens];

  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const temp = copia[i];
    copia[i] = copia[j];
    copia[j] = temp;
  }

  return copia;
}

/**
 * Sorteia um número inteiro no intervalo fechado `[min, max]`.
 */
export function sortearInteiro(
  min: number,
  max: number,
  rng: () => number = Math.random
): number {
  const minimo = Math.ceil(min);
  const maximo = Math.floor(max);

  if (minimo > maximo) {
    throw new Error(
      `Intervalo inválido em sortearInteiro: min (${min}) é maior que max (${max}).`
    );
  }

  const valorAleatorio = clamp(rng(), 0, 1 - Number.EPSILON);
  return Math.floor(valorAleatorio * (maximo - minimo + 1)) + minimo;
}

/**
 * Gera um identificador único simples com prefixo opcional.
 */
export function gerarId(prefixo = 'id'): string {
  const timestamp = Date.now().toString(36);
  const aleatorio = Math.random().toString(36).slice(2, 10);
  return `${prefixo}-${timestamp}-${aleatorio}`;
}
