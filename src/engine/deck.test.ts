import { describe, expect, it } from 'vitest';
import type { Carta } from '../types/game';
import { filtrarCartasPorCategorias, sortearProximaCarta } from './deck';

const baralhoTeste: Carta[] = [
  { id: 'fut-01', categoria: 'futebol', esquerda: 'A', direita: 'B' },
  { id: 'fut-02', categoria: 'futebol', esquerda: 'C', direita: 'D' },
  { id: 'bas-01', categoria: 'basquete', esquerda: 'E', direita: 'F' },
  { id: 'ger-01', categoria: 'geral', esquerda: 'G', direita: 'H' },
];

describe('deck.ts', () => {
  it('filtra cartas pelas categorias ativas', () => {
    const filtradas = filtrarCartasPorCategorias(baralhoTeste, ['futebol', 'geral']);
    expect(filtradas.map((c) => c.id)).toEqual(['fut-01', 'fut-02', 'ger-01']);
  });

  it('sorteia sem repetição até esgotar as cartas da categoria ativa', () => {
    const r1 = sortearProximaCarta(baralhoTeste, ['futebol'], [], () => 0);
    expect(r1.carta.id).toBe('fut-01');
    expect(r1.baralhoReiniciado).toBe(false);
    expect(r1.cartasUsadasIds).toEqual(['fut-01']);

    const r2 = sortearProximaCarta(
      baralhoTeste,
      ['futebol'],
      r1.cartasUsadasIds,
      () => 0
    );
    expect(r2.carta.id).toBe('fut-02');
    expect(r2.baralhoReiniciado).toBe(false);
    expect(r2.cartasUsadasIds).toEqual(['fut-01', 'fut-02']);
  });

  it('reinicia o ciclo automaticamente quando todas as cartas elegíveis já foram usadas', () => {
    const resultado = sortearProximaCarta(
      baralhoTeste,
      ['futebol'],
      ['fut-01', 'fut-02', 'bas-01'],
      () => 0
    );

    expect(resultado.baralhoReiniciado).toBe(true);
    expect(resultado.carta.id).toBe('fut-01');
    // Mantém usadas fora do pool elegível e reinicia apenas o pool de futebol com a nova carta sorteada.
    expect(resultado.cartasUsadasIds).toEqual(['bas-01', 'fut-01']);
  });

  it('lança erro descritivo quando não há cartas elegíveis', () => {
    expect(() => sortearProximaCarta(baralhoTeste, [], [])).toThrow(
      /Nenhuma carta elegível/i
    );
    expect(() =>
      sortearProximaCarta(
        baralhoTeste.filter((c) => c.categoria === 'futebol'),
        ['basquete'],
        []
      )
    ).toThrow(/Nenhuma carta elegível/i);
  });
});
