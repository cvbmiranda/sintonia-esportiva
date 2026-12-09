import type {
  Carta,
  ConfiguracaoPartida,
  Jogador,
  Partida,
  Rodada,
} from '../types/game';
import { clamp, gerarId } from '../utils/random';
import { sortearProximaCarta } from './deck';
import { calcularPontuacao, ESCALA_MAX, ESCALA_MIN, sortearAlvo } from './scoring';

/**
 * Paleta fixa de 8 cores distintas para identificação visual dos jogadores.
 */
export const CORES_JOGADORES = [
  '#E63946', // Vermelho
  '#1D4ED8', // Azul
  '#16A34A', // Verde
  '#F59E0B', // Amarelo / Âmbar
  '#9333EA', // Roxo
  '#EA580C', // Laranja
  '#0891B2', // Ciano
  '#DB2777', // Rosa
] as const;

/**
 * Cria uma nova partida validada, já com a primeira rodada sorteada e na fase
 * `'aguardando_psiquico'`.
 */
export function criarPartida(
  nomesJogadores: string[],
  config: ConfiguracaoPartida,
  cartas: readonly Carta[],
  rng: () => number = Math.random
): Partida {
  const nomesNormalizados = nomesJogadores
    .map((nome) => nome.trim())
    .filter((nome) => nome.length > 0);

  if (nomesNormalizados.length < 2) {
    throw new Error('É necessário informar pelo menos 2 jogadores para iniciar a partida.');
  }

  if (config.categoriasAtivas.length === 0) {
    throw new Error('Selecione pelo menos 1 categoria ativa para iniciar a partida.');
  }

  if (config.modoFim === 'pontuacao' && config.pontuacaoAlvo <= 0) {
    throw new Error('A pontuação alvo deve ser maior que zero.');
  }

  if (config.modoFim === 'rodadas' && config.totalRodadas <= 0) {
    throw new Error('O total de rodadas deve ser maior que zero.');
  }

  const jogadores: Jogador[] = nomesNormalizados.map((nome, indice) => ({
    id: gerarId('jog'),
    nome,
    pontuacao: 0,
    cor: CORES_JOGADORES[indice % CORES_JOGADORES.length],
  }));

  const sorteio = sortearProximaCarta(cartas, config.categoriasAtivas, [], rng);
  const alvo = sortearAlvo(rng);

  const primeiraRodada: Rodada = {
    numero: 1,
    psiquicoId: jogadores[0].id,
    carta: sorteio.carta,
    alvo,
    palpite: null,
    pontosGanhos: null,
    faixa: null,
  };

  return {
    id: gerarId('par'),
    criadaEm: new Date().toISOString(),
    config: {
      ...config,
      categoriasAtivas: [...config.categoriasAtivas],
    },
    jogadores,
    indicePsiquicoAtual: 0,
    fase: 'aguardando_psiquico',
    rodadaAtual: primeiraRodada,
    historicoRodadas: [],
    cartasUsadasIds: sorteio.cartasUsadasIds,
    vencedorIds: [],
  };
}

/**
 * Transiciona a partida de `'aguardando_psiquico'` para `'psiquico_vendo_alvo'`.
 */
export function revelarAlvoParaPsiquico(partida: Partida): Partida {
  if (partida.fase !== 'aguardando_psiquico') {
    throw new Error(
      `Transição inválida: não é possível revelar o alvo na fase "${partida.fase}".`
    );
  }

  return {
    ...partida,
    fase: 'psiquico_vendo_alvo',
  };
}

/**
 * Transiciona a partida de `'psiquico_vendo_alvo'` para `'palpite'`.
 */
export function iniciarFasePalpite(partida: Partida): Partida {
  if (partida.fase !== 'psiquico_vendo_alvo') {
    throw new Error(
      `Transição inválida: não é possível iniciar o palpite na fase "${partida.fase}".`
    );
  }

  return {
    ...partida,
    fase: 'palpite',
  };
}

/**
 * Registra o palpite da rodada atual, calcula a pontuação, soma os pontos ao jogador
 * psíquico atual e transiciona a partida para `'revelacao'`.
 */
export function registrarPalpiteERevelar(partida: Partida, palpite: number): Partida {
  if (partida.fase !== 'palpite') {
    throw new Error(
      `Transição inválida: não é possível registrar palpite na fase "${partida.fase}".`
    );
  }

  if (!partida.rodadaAtual) {
    throw new Error('Estado inválido: não há rodada atual para registrar o palpite.');
  }

  const palpiteNormalizado = clamp(palpite, ESCALA_MIN, ESCALA_MAX);
  const resultado = calcularPontuacao(partida.rodadaAtual.alvo, palpiteNormalizado);

  const rodadaAtualizada: Rodada = {
    ...partida.rodadaAtual,
    palpite: palpiteNormalizado,
    pontosGanhos: resultado.pontos,
    faixa: resultado.faixa,
  };

  const jogadoresAtualizados = partida.jogadores.map((jogador, indice) =>
    indice === partida.indicePsiquicoAtual
      ? { ...jogador, pontuacao: jogador.pontuacao + resultado.pontos }
      : jogador
  );

  return {
    ...partida,
    jogadores: jogadoresAtualizados,
    rodadaAtual: rodadaAtualizada,
    fase: 'revelacao',
  };
}

/**
 * Finaliza a rodada atual após a revelação, avalia condições de encerramento e,
 * caso a partida continue, prepara a próxima rodada com o próximo psíquico.
 */
export function avancarAposRevelacao(
  partida: Partida,
  cartas: readonly Carta[],
  rng: () => number = Math.random
): Partida {
  if (partida.fase !== 'revelacao') {
    throw new Error(
      `Transição inválida: não é possível avançar após revelação na fase "${partida.fase}".`
    );
  }

  if (!partida.rodadaAtual) {
    throw new Error('Estado inválido: não há rodada atual para mover ao histórico.');
  }

  const historicoAtualizado = [...partida.historicoRodadas, partida.rodadaAtual];

  const encerrouPorPontuacao =
    partida.config.modoFim === 'pontuacao' &&
    partida.jogadores.some((jogador) => jogador.pontuacao >= partida.config.pontuacaoAlvo);

  const encerrouPorRodadas =
    partida.config.modoFim === 'rodadas' &&
    historicoAtualizado.length >= partida.config.totalRodadas;

  if (encerrouPorPontuacao || encerrouPorRodadas) {
    const maiorPontuacao = Math.max(...partida.jogadores.map((j) => j.pontuacao));
    const vencedorIds = partida.jogadores
      .filter((jogador) => jogador.pontuacao === maiorPontuacao)
      .map((jogador) => jogador.id);

    return {
      ...partida,
      historicoRodadas: historicoAtualizado,
      rodadaAtual: null,
      vencedorIds,
      fase: 'fim_de_jogo',
    };
  }

  const proximoIndice = (partida.indicePsiquicoAtual + 1) % partida.jogadores.length;
  const sorteio = sortearProximaCarta(
    cartas,
    partida.config.categoriasAtivas,
    partida.cartasUsadasIds,
    rng
  );
  const proximoAlvo = sortearAlvo(rng);

  const proximaRodada: Rodada = {
    numero: historicoAtualizado.length + 1,
    psiquicoId: partida.jogadores[proximoIndice].id,
    carta: sorteio.carta,
    alvo: proximoAlvo,
    palpite: null,
    pontosGanhos: null,
    faixa: null,
  };

  return {
    ...partida,
    indicePsiquicoAtual: proximoIndice,
    fase: 'aguardando_psiquico',
    rodadaAtual: proximaRodada,
    historicoRodadas: historicoAtualizado,
    cartasUsadasIds: sorteio.cartasUsadasIds,
  };
}

export interface ResumoPartida {
  totalRodadas: number;
  acertosEmCheio: number;
  acertosPerto: number;
  acertosMaisOuMenos: number;
  errosLonge: number;
  totalPontos: number;
}

/**
 * Indica se a rodada atual (especialmente na fase `'revelacao'`) é a última da partida,
 * ou seja, se avançar levará ao encerramento (`'fim_de_jogo'`).
 */
export function ehRodadaFinal(partida: Partida): boolean {
  if (partida.config.modoFim === 'pontuacao') {
    return partida.jogadores.some(
      (jogador) => jogador.pontuacao >= partida.config.pontuacaoAlvo
    );
  }

  const rodadasContabilizadas =
    partida.historicoRodadas.length + (partida.rodadaAtual ? 1 : 0);
  return rodadasContabilizadas >= partida.config.totalRodadas;
}

/**
 * Calcula estatísticas consolidadas da partida a partir de `partida.historicoRodadas`.
 */
export function calcularResumoPartida(partida: Partida): ResumoPartida {
  let acertosEmCheio = 0;
  let acertosPerto = 0;
  let acertosMaisOuMenos = 0;
  let errosLonge = 0;
  let totalPontos = 0;

  for (const rodada of partida.historicoRodadas) {
    totalPontos += rodada.pontosGanhos ?? 0;

    switch (rodada.faixa) {
      case 'em_cheio':
        acertosEmCheio += 1;
        break;
      case 'perto':
        acertosPerto += 1;
        break;
      case 'mais_ou_menos':
        acertosMaisOuMenos += 1;
        break;
      case 'longe':
        errosLonge += 1;
        break;
      default:
        break;
    }
  }

  return {
    totalRodadas: partida.historicoRodadas.length,
    acertosEmCheio,
    acertosPerto,
    acertosMaisOuMenos,
    errosLonge,
    totalPontos,
  };
}
