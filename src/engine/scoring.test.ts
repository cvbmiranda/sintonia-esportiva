import { describe, expect, it } from 'vitest';
import {
  ALVO_MAX,
  ALVO_MIN,
  calcularPontuacao,
  LIMITES_FAIXA,
  PONTOS_POR_FAIXA,
  sortearAlvo,
} from './scoring';

describe('scoring.ts', () => {
  it('classifica corretamente todos os limites exatos de distância', () => {
    expect(calcularPontuacao(50, 50)).toEqual({
      distancia: 0,
      faixa: 'em_cheio',
      pontos: PONTOS_POR_FAIXA.em_cheio,
    });

    expect(calcularPontuacao(50, 54)).toEqual({
      distancia: LIMITES_FAIXA.em_cheio,
      faixa: 'em_cheio',
      pontos: 4,
    });

    expect(calcularPontuacao(50, 55)).toEqual({
      distancia: 5,
      faixa: 'perto',
      pontos: 3,
    });

    expect(calcularPontuacao(50, 40)).toEqual({
      distancia: LIMITES_FAIXA.perto,
      faixa: 'perto',
      pontos: 3,
    });

    expect(calcularPontuacao(50, 61)).toEqual({
      distancia: 11,
      faixa: 'mais_ou_menos',
      pontos: 2,
    });

    expect(calcularPontuacao(50, 34)).toEqual({
      distancia: LIMITES_FAIXA.mais_ou_menos,
      faixa: 'mais_ou_menos',
      pontos: 2,
    });

    expect(calcularPontuacao(50, 67)).toEqual({
      distancia: 17,
      faixa: 'longe',
      pontos: 0,
    });

    expect(calcularPontuacao(0, 100)).toEqual({
      distancia: 100,
      faixa: 'longe',
      pontos: 0,
    });
  });

  it('aplica clamp na escala [0, 100] para valores fora da faixa', () => {
    expect(calcularPontuacao(-20, 2)).toEqual({
      distancia: 2,
      faixa: 'em_cheio',
      pontos: 4,
    });

    expect(calcularPontuacao(150, 110)).toEqual({
      distancia: 0,
      faixa: 'em_cheio',
      pontos: 4,
    });

    expect(calcularPontuacao(-10, 120)).toEqual({
      distancia: 100,
      faixa: 'longe',
      pontos: 0,
    });
  });

  it('sorteia o alvo sempre dentro de [ALVO_MIN, ALVO_MAX]', () => {
    expect(sortearAlvo(() => 0)).toBe(ALVO_MIN);
    expect(sortearAlvo(() => 0.999999)).toBe(ALVO_MAX);
    expect(sortearAlvo(() => 0.5)).toBeGreaterThanOrEqual(ALVO_MIN);
    expect(sortearAlvo(() => 0.5)).toBeLessThanOrEqual(ALVO_MAX);
  });
});
