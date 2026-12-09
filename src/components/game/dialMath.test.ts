import { describe, expect, it } from 'vitest';
import {
  calcularFaixasAlvo,
  coordenadaParaValor,
  criarCaminhoSetorArco,
  valorParaAnguloRad,
  valorParaRotacaoGraus,
} from './dialMath';

describe('dialMath.ts', () => {
  it('converte valores extremos e intermediários para radianos no semicírculo superior', () => {
    expect(valorParaAnguloRad(0)).toBeCloseTo(Math.PI, 6);
    expect(valorParaAnguloRad(50)).toBeCloseTo(Math.PI / 2, 6);
    expect(valorParaAnguloRad(100)).toBeCloseTo(0, 6);

    // Clamp fora da escala
    expect(valorParaAnguloRad(-20)).toBeCloseTo(Math.PI, 6);
    expect(valorParaAnguloRad(140)).toBeCloseTo(0, 6);
  });

  it('converte valores para rotação em graus do ponteiro vertical', () => {
    expect(valorParaRotacaoGraus(0)).toBe(-90);
    expect(valorParaRotacaoGraus(50)).toBe(0);
    expect(valorParaRotacaoGraus(100)).toBe(90);
    expect(valorParaRotacaoGraus(-10)).toBe(-90);
    expect(valorParaRotacaoGraus(150)).toBe(90);
  });

  it('converte coordenadas de toque corretamente e trava abaixo da linha de base', () => {
    const cx = 160;
    const cy = 160;

    // Extremo esquerdo (x < cx, y == cy)
    expect(coordenadaParaValor(20, cy, cx, cy)).toBeCloseTo(0, 4);
    // Topo (x == cx, y < cy)
    expect(coordenadaParaValor(cx, 20, cx, cy)).toBeCloseTo(50, 4);
    // Extremo direito (x > cx, y == cy)
    expect(coordenadaParaValor(300, cy, cx, cy)).toBeCloseTo(100, 4);

    // Abaixo da linha de base (y > cy): trava em 0 ou 100 sem pular de lado
    expect(coordenadaParaValor(100, cy + 40, cx, cy)).toBe(0);
    expect(coordenadaParaValor(220, cy + 40, cx, cy)).toBe(100);
    expect(coordenadaParaValor(cx, cy + 10, cx, cy)).toBe(100);
  });

  it('calcula faixas de alvo corretamente, inclusive próximas às bordas (8 e 92)', () => {
    expect(calcularFaixasAlvo(50)).toEqual({
      mais_ou_menos: { inicio: 34, fim: 66 },
      perto: { inicio: 40, fim: 60 },
      em_cheio: { inicio: 46, fim: 54 },
    });

    // Próximo à borda esquerda (alvo 8 -> 8 - 16 = -8 clampado para 0; 8 - 10 = -2 clampado para 0)
    expect(calcularFaixasAlvo(8)).toEqual({
      mais_ou_menos: { inicio: 0, fim: 24 },
      perto: { inicio: 0, fim: 18 },
      em_cheio: { inicio: 4, fim: 12 },
    });

    // Próximo à borda direita (alvo 92 -> 92 + 16 = 108 clampado para 100; 92 + 10 = 102 clampado para 100)
    expect(calcularFaixasAlvo(92)).toEqual({
      mais_ou_menos: { inicio: 76, fim: 100 },
      perto: { inicio: 82, fim: 100 },
      em_cheio: { inicio: 88, fim: 96 },
    });
  });

  it('gera caminho SVG válido para um setor de arco e vazio para intervalo degenerado', () => {
    const path = criarCaminhoSetorArco(160, 160, 140, 60, 25, 75);
    expect(path.startsWith('M ')).toBe(true);
    expect(path).toContain(' A 140 140 0 0 1 ');
    expect(path).toContain(' L ');
    expect(path).toContain(' A 60 60 0 0 0 ');
    expect(path.endsWith(' Z')).toBe(true);

    expect(criarCaminhoSetorArco(160, 160, 140, 60, 50, 50)).toBe('');
  });
});
