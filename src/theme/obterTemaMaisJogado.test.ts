import { describe, expect, it } from 'vitest';
import type { CategoriaCarta, Partida, Rodada } from '../types/game';
import { obterTemaMaisJogado } from './obterTemaMaisJogado';

function criarRodadaMock(numero: number, categoria: CategoriaCarta): Rodada {
  return {
    numero,
    psiquicoId: 'jog-1',
    carta: {
      id: `${categoria}-${numero}`,
      categoria,
      esquerda: 'Esq',
      direita: 'Dir',
    },
    alvo: 50,
    palpite: 50,
    pontosGanhos: 4,
    faixa: 'em_cheio',
  };
}

function criarPartidaMock(historicoRodadas: Rodada[], rodadaAtual: Rodada | null = null): Partida {
  return {
    id: 'par-1',
    criadaEm: '2026-01-01T00:00:00.000Z',
    config: {
      modoFim: 'rodadas',
      pontuacaoAlvo: 12,
      totalRodadas: 4,
      categoriasAtivas: ['futebol', 'basquete', 'geral'],
    },
    jogadores: [
      { id: 'jog-1', nome: 'Time 1', pontuacao: 8, cor: '#E63946' },
      { id: 'jog-2', nome: 'Time 2', pontuacao: 4, cor: '#1D4ED8' },
    ],
    indicePsiquicoAtual: 0,
    fase: 'fim_de_jogo',
    rodadaAtual,
    historicoRodadas,
    cartasUsadasIds: [],
    vencedorIds: ['jog-1'],
  };
}

describe('obterTemaMaisJogado', () => {
  it('retorna futebol quando futebol é a categoria com mais rodadas', () => {
    const partida = criarPartidaMock([
      criarRodadaMock(1, 'futebol'),
      criarRodadaMock(2, 'basquete'),
      criarRodadaMock(3, 'futebol'),
    ]);
    expect(obterTemaMaisJogado(partida)).toBe('futebol');
  });

  it('retorna basquete quando basquete é a categoria com mais rodadas', () => {
    const partida = criarPartidaMock([
      criarRodadaMock(1, 'basquete'),
      criarRodadaMock(2, 'basquete'),
      criarRodadaMock(3, 'geral'),
    ]);
    expect(obterTemaMaisJogado(partida)).toBe('basquete');
  });

  it('retorna geral em caso de empate entre duas ou mais categorias líderes', () => {
    const empateDuplo = criarPartidaMock([
      criarRodadaMock(1, 'futebol'),
      criarRodadaMock(2, 'basquete'),
    ]);
    expect(obterTemaMaisJogado(empateDuplo)).toBe('geral');

    const empateTriplo = criarPartidaMock([
      criarRodadaMock(1, 'futebol'),
      criarRodadaMock(2, 'basquete'),
      criarRodadaMock(3, 'geral'),
    ]);
    expect(obterTemaMaisJogado(empateTriplo)).toBe('geral');
  });

  it('retorna geral quando o histórico está vazio ou partida é nula', () => {
    expect(obterTemaMaisJogado(criarPartidaMock([]))).toBe('geral');
    expect(obterTemaMaisJogado(null)).toBe('geral');
  });

  it('considera rodadaAtual sem duplicá-la caso já esteja no histórico', () => {
    const r1 = criarRodadaMock(1, 'futebol');
    const r2 = criarRodadaMock(2, 'basquete');
    const r3 = criarRodadaMock(3, 'basquete');

    expect(obterTemaMaisJogado(criarPartidaMock([r1, r2], r3))).toBe('basquete');
    expect(obterTemaMaisJogado(criarPartidaMock([r1, r2], r2))).toBe('geral');
  });
});
