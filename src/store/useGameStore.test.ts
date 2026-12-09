import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ConfiguracaoPartida, Partida } from '../types/game';

const storageEmMemoria = new Map<string, string>();

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: vi.fn(async (key: string) => storageEmMemoria.get(key) ?? null),
    setItem: vi.fn(async (key: string, value: string) => {
      storageEmMemoria.set(key, value);
    }),
    removeItem: vi.fn(async (key: string) => {
      storageEmMemoria.delete(key);
    }),
  },
}));

import {
  CONFIG_PADRAO,
  GAME_STORE_STORAGE_KEY,
  JOGADORES_PADRAO,
  sanitizarPartidaHidratada,
  useGameStore,
} from './useGameStore';

describe('useGameStore', () => {
  beforeEach(() => {
    storageEmMemoria.clear();
    useGameStore.setState({
      partida: null,
      ultimaConfig: {
        ...CONFIG_PADRAO,
        categoriasAtivas: [...CONFIG_PADRAO.categoriasAtivas],
      },
      ultimosJogadores: [...JOGADORES_PADRAO],
      _hidratado: true,
    });
  });

  it('executa o fluxo completo de uma rodada via store', () => {
    const config: ConfiguracaoPartida = {
      modoFim: 'pontuacao',
      pontuacaoAlvo: 12,
      totalRodadas: 8,
      categoriasAtivas: ['futebol'],
    };

    useGameStore.getState().iniciarNovaPartida(['Ana', 'Beto'], config);
    const aposInicio = useGameStore.getState();
    expect(aposInicio.partida).not.toBeNull();
    expect(aposInicio.partida?.fase).toBe('aguardando_psiquico');
    expect(aposInicio.partida?.rodadaAtual?.numero).toBe(1);

    useGameStore.getState().revelarAlvo();
    expect(useGameStore.getState().partida?.fase).toBe('psiquico_vendo_alvo');

    useGameStore.getState().irParaPalpite();
    expect(useGameStore.getState().partida?.fase).toBe('palpite');

    const alvo = useGameStore.getState().partida!.rodadaAtual!.alvo;
    useGameStore.getState().confirmarPalpite(alvo);

    const aposPalpite = useGameStore.getState();
    expect(aposPalpite.partida?.fase).toBe('revelacao');
    expect(aposPalpite.partida?.rodadaAtual?.pontosGanhos).toBe(4);
    expect(aposPalpite.partida?.jogadores[0].pontuacao).toBe(4);

    useGameStore.getState().avancarRodada();
    const aposAvancar = useGameStore.getState();
    expect(aposAvancar.partida?.fase).toBe('aguardando_psiquico');
    expect(aposAvancar.partida?.indicePsiquicoAtual).toBe(1);
    expect(aposAvancar.partida?.historicoRodadas).toHaveLength(1);
    expect(aposAvancar.partida?.rodadaAtual?.numero).toBe(2);
  });

  it('atualiza ultimaConfig e ultimosJogadores ao iniciar e preserva ao encerrar', () => {
    const configPersonalizada: ConfiguracaoPartida = {
      modoFim: 'rodadas',
      pontuacaoAlvo: 16,
      totalRodadas: 6,
      categoriasAtivas: ['basquete', 'geral'],
    };

    useGameStore
      .getState()
      .iniciarNovaPartida(['  Flamengo  ', 'Botafogo', 'Vasco'], configPersonalizada);

    expect(useGameStore.getState().ultimaConfig).toEqual(configPersonalizada);
    expect(useGameStore.getState().ultimosJogadores).toEqual([
      'Flamengo',
      'Botafogo',
      'Vasco',
    ]);

    useGameStore.getState().encerrarPartidaAtual();

    expect(useGameStore.getState().partida).toBeNull();
    expect(useGameStore.getState().ultimaConfig).toEqual(configPersonalizada);
    expect(useGameStore.getState().ultimosJogadores).toEqual([
      'Flamengo',
      'Botafogo',
      'Vasco',
    ]);
  });

  it('sanitizarPartidaHidratada protege contra spoiler apenas em psiquico_vendo_alvo', () => {
    expect(sanitizarPartidaHidratada(null)).toBeNull();

    useGameStore.getState().iniciarNovaPartida(['Ana', 'Beto'], CONFIG_PADRAO);
    useGameStore.getState().revelarAlvo();

    const partidaVendoAlvo = useGameStore.getState().partida as Partida;
    const sanitizada = sanitizarPartidaHidratada(partidaVendoAlvo);

    expect(sanitizada?.fase).toBe('aguardando_psiquico');
    expect(sanitizada?.rodadaAtual?.alvo).toBe(partidaVendoAlvo.rodadaAtual?.alvo);
    expect(sanitizada?.rodadaAtual?.carta).toEqual(partidaVendoAlvo.rodadaAtual?.carta);

    const partidaEmPalpite: Partida = { ...partidaVendoAlvo, fase: 'palpite' };
    expect(sanitizarPartidaHidratada(partidaEmPalpite)).toEqual(partidaEmPalpite);

    const partidaEmRevelacao: Partida = { ...partidaVendoAlvo, fase: 'revelacao' };
    expect(sanitizarPartidaHidratada(partidaEmRevelacao)).toEqual(partidaEmRevelacao);
  });

  it('persiste no AsyncStorage mockado sem incluir _hidratado', async () => {
    useGameStore.getState().iniciarNovaPartida(['Time A', 'Time B'], CONFIG_PADRAO);

    // Aguarda o flush assíncrono do middleware persist
    await Promise.resolve();

    const salvoRaw = storageEmMemoria.get(GAME_STORE_STORAGE_KEY);
    expect(salvoRaw).toBeDefined();

    const salvo = JSON.parse(salvoRaw as string) as {
      state: Record<string, unknown>;
      version: number;
    };

    expect(salvo.version).toBe(1);
    expect(salvo.state.partida).toBeTruthy();
    expect(salvo.state.ultimaConfig).toEqual(CONFIG_PADRAO);
    expect(salvo.state.ultimosJogadores).toEqual(['Time A', 'Time B']);
    expect('_hidratado' in salvo.state).toBe(false);
  });
});
