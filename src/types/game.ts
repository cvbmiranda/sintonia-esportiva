/**
 * Categorias disponíveis para as cartas de espectro do jogo Sintonia Esportiva.
 */
export type CategoriaCarta = 'futebol' | 'basquete' | 'geral';

/**
 * Representa uma carta com dois extremos opostos em um espectro esportivo.
 */
export interface Carta {
  /** Identificador único da carta. */
  id: string;
  /** Categoria esportiva à qual a carta pertence. */
  categoria: CategoriaCarta;
  /** Rótulo exibido no extremo esquerdo do espectro (posição 0). */
  esquerda: string;
  /** Rótulo exibido no extremo direito do espectro (posição máxima). */
  direita: string;
}

/**
 * Representa um jogador participante da partida.
 */
export interface Jogador {
  /** Identificador único do jogador na partida. */
  id: string;
  /** Nome de exibição do jogador. */
  nome: string;
  /** Pontuação acumulada na partida atual. */
  pontuacao: number;
  /** Cor hexadecimal associada ao jogador na interface. */
  cor: string;
}

/**
 * Classificação do quão próximo o palpite ficou do alvo secreto.
 */
export type FaixaPontuacao = 'em_cheio' | 'perto' | 'mais_ou_menos' | 'longe';

/**
 * Estados possíveis do fluxo de uma partida.
 */
export type FasePartida =
  | 'configuracao'
  | 'aguardando_psiquico'
  | 'psiquico_vendo_alvo'
  | 'palpite'
  | 'revelacao'
  | 'fim_de_jogo';

/**
 * Dados completos de uma rodada individual dentro da partida.
 */
export interface Rodada {
  /** Número sequencial da rodada (iniciando em 1). */
  numero: number;
  /** ID do jogador que atua como psíquico nesta rodada. */
  psiquicoId: string;
  /** Carta sorteada para a rodada. */
  carta: Carta;
  /** Posição numérica secreta do alvo no espectro. */
  alvo: number;
  /** Posição numérica escolhida no palpite, ou null enquanto não confirmado. */
  palpite: number | null;
  /** Quantidade de pontos obtidos na rodada, ou null antes da revelação. */
  pontosGanhos: number | null;
  /** Faixa de acerto alcançada na rodada, ou null antes da revelação. */
  faixa: FaixaPontuacao | null;
}

/**
 * Regras e preferências definidas antes do início de uma partida.
 */
export interface ConfiguracaoPartida {
  /** Critério de encerramento: atingir pontuação alvo ou completar número de rodadas. */
  modoFim: 'pontuacao' | 'rodadas';
  /** Pontuação necessária para vencer quando `modoFim` for `'pontuacao'`. */
  pontuacaoAlvo: number;
  /** Quantidade total de rodadas quando `modoFim` for `'rodadas'`. */
  totalRodadas: number;
  /** Lista de categorias de cartas habilitadas para sorteio. */
  categoriasAtivas: CategoriaCarta[];
}

/**
 * Estado completo de uma partida em andamento ou finalizada.
 */
export interface Partida {
  /** Identificador único da partida. */
  id: string;
  /** Data e hora de criação da partida em formato ISO 8601. */
  criadaEm: string;
  /** Configurações escolhidas para a partida. */
  config: ConfiguracaoPartida;
  /** Lista ordenada de jogadores participantes. */
  jogadores: Jogador[];
  /** Índice do jogador atual no array `jogadores` que atua como psíquico. */
  indicePsiquicoAtual: number;
  /** Fase atual do ciclo de vida da partida. */
  fase: FasePartida;
  /** Rodada em andamento, ou null quando ainda não iniciada. */
  rodadaAtual: Rodada | null;
  /** Histórico de todas as rodadas já concluídas na partida. */
  historicoRodadas: Rodada[];
  /** IDs das cartas já sorteadas nesta partida para evitar repetição. */
  cartasUsadasIds: string[];
  /** IDs dos jogadores vencedores ao término da partida (suporta empate). */
  vencedorIds: string[];
}
