import type { FaixaPontuacao } from '../types/game';
import { clamp, sortearInteiro } from '../utils/random';

/** Limite mínimo da escala numérica do espectro. */
export const ESCALA_MIN = 0;

/** Limite máximo da escala numérica do espectro. */
export const ESCALA_MAX = 100;

/** Posição mínima permitida para o alvo secreto (evita extremos colados na borda). */
export const ALVO_MIN = 8;

/** Posição máxima permitida para o alvo secreto (evita extremos colados na borda). */
export const ALVO_MAX = 92;

/** Distâncias máximas (inclusive) em relação ao alvo para cada faixa de pontuação. */
export const LIMITES_FAIXA = {
  em_cheio: 4,
  perto: 10,
  mais_ou_menos: 16,
} as const;

/** Pontos atribuídos a cada faixa de acerto. */
export const PONTOS_POR_FAIXA = {
  em_cheio: 4,
  perto: 3,
  mais_ou_menos: 2,
  longe: 0,
} as const;

export interface ResultadoPontuacao {
  distancia: number;
  faixa: FaixaPontuacao;
  pontos: number;
}

/**
 * Calcula a distância absoluta entre o palpite e o alvo (ambos limitados à escala [0, 100])
 * e retorna a faixa de acerto e os pontos correspondentes.
 */
export function calcularPontuacao(alvo: number, palpite: number): ResultadoPontuacao {
  const alvoNormalizado = clamp(alvo, ESCALA_MIN, ESCALA_MAX);
  const palpiteNormalizado = clamp(palpite, ESCALA_MIN, ESCALA_MAX);
  const distancia = Math.abs(palpiteNormalizado - alvoNormalizado);

  let faixa: FaixaPontuacao;
  if (distancia <= LIMITES_FAIXA.em_cheio) {
    faixa = 'em_cheio';
  } else if (distancia <= LIMITES_FAIXA.perto) {
    faixa = 'perto';
  } else if (distancia <= LIMITES_FAIXA.mais_ou_menos) {
    faixa = 'mais_ou_menos';
  } else {
    faixa = 'longe';
  }

  return {
    distancia,
    faixa,
    pontos: PONTOS_POR_FAIXA[faixa],
  };
}

/**
 * Sorteia a posição secreta do alvo dentro do intervalo seguro `[ALVO_MIN, ALVO_MAX]`.
 */
export function sortearAlvo(rng: () => number = Math.random): number {
  return sortearInteiro(ALVO_MIN, ALVO_MAX, rng);
}
