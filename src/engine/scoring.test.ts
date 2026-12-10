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

  describe('fronteiras exatas das faixas de pontuação (4, 10, 16)', () => {
    it('respeita a fronteira da faixa em_cheio (limite 4) para esquerda e direita', () => {
      expect(calcularPontuacao(50, 50)).toEqual({
        distancia: 0,
        faixa: 'em_cheio',
        pontos: 4,
      });
      expect(calcularPontuacao(50, 46)).toEqual({
        distancia: 4,
        faixa: 'em_cheio',
        pontos: 4,
      });
      expect(calcularPontuacao(50, 54)).toEqual({
        distancia: 4,
        faixa: 'em_cheio',
        pontos: 4,
      });
      expect(calcularPontuacao(50, 45)).toEqual({
        distancia: 5,
        faixa: 'perto',
        pontos: 3,
      });
      expect(calcularPontuacao(50, 55)).toEqual({
        distancia: 5,
        faixa: 'perto',
        pontos: 3,
      });
    });

    it('respeita a fronteira da faixa perto (limite 10) para esquerda e direita', () => {
      expect(calcularPontuacao(50, 40)).toEqual({
        distancia: 10,
        faixa: 'perto',
        pontos: 3,
      });
      expect(calcularPontuacao(50, 60)).toEqual({
        distancia: 10,
        faixa: 'perto',
        pontos: 3,
      });
      expect(calcularPontuacao(50, 39)).toEqual({
        distancia: 11,
        faixa: 'mais_ou_menos',
        pontos: 2,
      });
      expect(calcularPontuacao(50, 61)).toEqual({
        distancia: 11,
        faixa: 'mais_ou_menos',
        pontos: 2,
      });
    });

    it('respeita a fronteira da faixa mais_ou_menos (limite 16) para esquerda e direita', () => {
      expect(calcularPontuacao(50, 34)).toEqual({
        distancia: 16,
        faixa: 'mais_ou_menos',
        pontos: 2,
      });
      expect(calcularPontuacao(50, 66)).toEqual({
        distancia: 16,
        faixa: 'mais_ou_menos',
        pontos: 2,
      });
      expect(calcularPontuacao(50, 33)).toEqual({
        distancia: 17,
        faixa: 'longe',
        pontos: 0,
      });
      expect(calcularPontuacao(50, 67)).toEqual({
        distancia: 17,
        faixa: 'longe',
        pontos: 0,
      });
    });

    it('respeita as fronteiras nos extremos do dial (alvo = 8 e alvo = 92)', () => {
      expect(calcularPontuacao(8, 0)).toEqual({
        distancia: 8,
        faixa: 'perto',
        pontos: 3,
      });
      expect(calcularPontuacao(8, 24)).toEqual({
        distancia: 16,
        faixa: 'mais_ou_menos',
        pontos: 2,
      });
      expect(calcularPontuacao(8, 25)).toEqual({
        distancia: 17,
        faixa: 'longe',
        pontos: 0,
      });

      expect(calcularPontuacao(92, 100)).toEqual({
        distancia: 8,
        faixa: 'perto',
        pontos: 3,
      });
      expect(calcularPontuacao(92, 76)).toEqual({
        distancia: 16,
        faixa: 'mais_ou_menos',
        pontos: 2,
      });
      expect(calcularPontuacao(92, 75)).toEqual({
        distancia: 17,
        faixa: 'longe',
        pontos: 0,
      });
    });

    it('trata valores fracionários logo acima do limite sem arredondamento implícito', () => {
      const d41 = calcularPontuacao(50, 54.1);
      expect(d41.distancia).toBeCloseTo(4.1, 6);
      expect(d41.faixa).toBe('perto');
      expect(d41.pontos).toBe(3);

      const d101 = calcularPontuacao(50, 60.1);
      expect(d101.distancia).toBeCloseTo(10.1, 6);
      expect(d101.faixa).toBe('mais_ou_menos');
      expect(d101.pontos).toBe(2);

      const d161 = calcularPontuacao(50, 66.1);
      expect(d161.distancia).toBeCloseTo(16.1, 6);
      expect(d161.faixa).toBe('longe');
      expect(d161.pontos).toBe(0);
    });
  });
});
