import type { ConfiguracaoPartida } from '../types/game';

/**
 * Formata o rótulo esportivo da rodada atual conforme o modo de encerramento da partida.
 */
export function formatarRotuloRodada(
  numeroRodada: number,
  config: ConfiguracaoPartida
): string {
  if (config.modoFim === 'rodadas') {
    const metade = Math.ceil(config.totalRodadas / 2);
    const tempo = numeroRodada <= metade ? '1º TEMPO' : '2º TEMPO';
    return `${tempo} • RODADA ${numeroRodada}/${config.totalRodadas}`;
  }

  return `RODADA ${numeroRodada}`;
}
