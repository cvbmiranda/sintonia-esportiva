import type { Carta, CategoriaCarta } from '../types/game';
import { sortearInteiro } from '../utils/random';

export interface ResultadoSorteioCarta {
  carta: Carta;
  cartasUsadasIds: string[];
  baralhoReiniciado: boolean;
}

/**
 * Retorna apenas as cartas pertencentes às categorias informadas.
 */
export function filtrarCartasPorCategorias(
  cartas: readonly Carta[],
  categorias: readonly CategoriaCarta[]
): Carta[] {
  const conjuntoCategorias = new Set<CategoriaCarta>(categorias);
  return cartas.filter((carta) => conjuntoCategorias.has(carta.categoria));
}

/**
 * Sorteia a próxima carta disponível dentro das categorias ativas, ignorando cartas já usadas.
 * Caso todas as cartas elegíveis já tenham sido utilizadas, reinicia o ciclo apenas com o
 * pool elegível e sinaliza `baralhoReiniciado: true`.
 */
export function sortearProximaCarta(
  cartas: readonly Carta[],
  categoriasAtivas: readonly CategoriaCarta[],
  cartasUsadasIds: readonly string[],
  rng: () => number = Math.random
): ResultadoSorteioCarta {
  const elegiveis = filtrarCartasPorCategorias(cartas, categoriasAtivas);

  if (elegiveis.length === 0) {
    throw new Error(
      'Nenhuma carta elegível encontrada para as categorias ativas informadas.'
    );
  }

  const usadasSet = new Set(cartasUsadasIds);
  const disponiveis = elegiveis.filter((carta) => !usadasSet.has(carta.id));

  if (disponiveis.length > 0) {
    const indice = sortearInteiro(0, disponiveis.length - 1, rng);
    const carta = disponiveis[indice];

    return {
      carta,
      cartasUsadasIds: [...cartasUsadasIds, carta.id],
      baralhoReiniciado: false,
    };
  }

  // Todas as cartas elegíveis já foram usadas: reinicia o ciclo apenas do pool elegível.
  const idsElegiveis = new Set(elegiveis.map((carta) => carta.id));
  const usadasForaDoPool = cartasUsadasIds.filter((id) => !idsElegiveis.has(id));
  const indice = sortearInteiro(0, elegiveis.length - 1, rng);
  const carta = elegiveis[indice];

  return {
    carta,
    cartasUsadasIds: [...usadasForaDoPool, carta.id],
    baralhoReiniciado: true,
  };
}
