import type { FasePartida } from '../types/game';

/**
 * Mapeia a fase atual da partida para a rota correspondente no Expo Router.
 */
export function obterRotaPorFase(fase: FasePartida): string {
  switch (fase) {
    case 'configuracao':
      return '/setup';
    case 'aguardando_psiquico':
    case 'psiquico_vendo_alvo':
      return '/game/secret';
    case 'palpite':
      return '/game/guess';
    case 'revelacao':
      return '/game/reveal';
    case 'fim_de_jogo':
      return '/game/summary';
  }
}
