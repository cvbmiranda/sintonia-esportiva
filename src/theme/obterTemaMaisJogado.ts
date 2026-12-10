import type { CategoriaCarta, Partida } from '../types/game';
import type { TemaId } from './tokens';

/**
 * Determina qual tema esportivo teve mais rodadas jogadas na partida.
 * Em caso de empate entre duas ou mais categorias líderes, ou se não houver
 * rodadas registradas, retorna `'geral'`.
 */
export function obterTemaMaisJogado(partida: Partida | null | undefined): TemaId {
  if (!partida) {
    return 'geral';
  }

  const rodadas = [...partida.historicoRodadas];
  if (
    partida.rodadaAtual &&
    !rodadas.some((rodada) => rodada.numero === partida.rodadaAtual?.numero)
  ) {
    rodadas.push(partida.rodadaAtual);
  }

  if (rodadas.length === 0) {
    return 'geral';
  }

  const contagem: Record<CategoriaCarta, number> = {
    futebol: 0,
    basquete: 0,
    geral: 0,
  };

  for (const rodada of rodadas) {
    contagem[rodada.carta.categoria] += 1;
  }

  const entradas: [TemaId, number][] = [
    ['futebol', contagem.futebol],
    ['basquete', contagem.basquete],
    ['geral', contagem.geral],
  ];

  entradas.sort((a, b) => b[1] - a[1]);

  // Empate no topo ou nenhuma rodada válida -> fallback 'geral'
  if (entradas[0][1] === 0 || entradas[0][1] === entradas[1][1]) {
    return 'geral';
  }

  return entradas[0][0];
}
