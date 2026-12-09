import { describe, expect, it } from 'vitest';
import cardsJson from './cards.json';
import type { Carta, CategoriaCarta } from '../types/game';

const cards = cardsJson as Carta[];

describe('cards.json', () => {
  it('contém exatamente 75 cartas no total', () => {
    expect(cards).toHaveLength(75);
  });

  it('contém exatamente 25 cartas em cada categoria', () => {
    const contagem: Record<CategoriaCarta, number> = {
      futebol: 0,
      basquete: 0,
      geral: 0,
    };

    for (const carta of cards) {
      contagem[carta.categoria] += 1;
    }

    expect(contagem).toEqual({
      futebol: 25,
      basquete: 25,
      geral: 25,
    });
  });

  it('possui IDs únicos com prefixos correspondentes à categoria', () => {
    const ids = new Set(cards.map((carta) => carta.id));
    expect(ids.size).toBe(cards.length);

    const prefixoPorCategoria: Record<CategoriaCarta, string> = {
      futebol: 'fut-',
      basquete: 'bas-',
      geral: 'ger-',
    };

    for (const carta of cards) {
      expect(carta.id.startsWith(prefixoPorCategoria[carta.categoria])).toBe(true);
    }
  });

  it('possui textos não vazios, distintos entre extremos e sem pares duplicados', () => {
    const pares = new Set<string>();

    for (const carta of cards) {
      expect(carta.esquerda.trim().length).toBeGreaterThan(0);
      expect(carta.direita.trim().length).toBeGreaterThan(0);
      expect(carta.esquerda.trim().toLowerCase()).not.toBe(
        carta.direita.trim().toLowerCase()
      );

      const chavePar = `${carta.esquerda.trim().toLowerCase()}|${carta.direita.trim().toLowerCase()}`;
      expect(pares.has(chavePar)).toBe(false);
      pares.add(chavePar);
    }
  });
});
