import { describe, expect, it } from 'vitest';
import type { ConfiguracaoPartida } from '../types/game';
import { formatarRotuloRodada } from './format';

const configBase: ConfiguracaoPartida = {
  modoFim: 'rodadas',
  pontuacaoAlvo: 12,
  totalRodadas: 8,
  categoriasAtivas: ['futebol', 'basquete', 'geral'],
};

describe('format.ts — formatarRotuloRodada', () => {
  it('divide corretamente 1º TEMPO e 2º TEMPO em número par de rodadas', () => {
    expect(formatarRotuloRodada(1, configBase)).toBe('1º TEMPO • RODADA 1/8');
    expect(formatarRotuloRodada(4, configBase)).toBe('1º TEMPO • RODADA 4/8');
    expect(formatarRotuloRodada(5, configBase)).toBe('2º TEMPO • RODADA 5/8');
    expect(formatarRotuloRodada(8, configBase)).toBe('2º TEMPO • RODADA 8/8');
  });

  it('divide corretamente 1º TEMPO e 2º TEMPO em número ímpar de rodadas', () => {
    const impar: ConfiguracaoPartida = { ...configBase, totalRodadas: 5 };
    expect(formatarRotuloRodada(3, impar)).toBe('1º TEMPO • RODADA 3/5');
    expect(formatarRotuloRodada(4, impar)).toBe('2º TEMPO • RODADA 4/5');
  });

  it('exibe apenas RODADA X no modo por pontuação', () => {
    const porPontos: ConfiguracaoPartida = { ...configBase, modoFim: 'pontuacao' };
    expect(formatarRotuloRodada(1, porPontos)).toBe('RODADA 1');
    expect(formatarRotuloRodada(7, porPontos)).toBe('RODADA 7');
  });
});
