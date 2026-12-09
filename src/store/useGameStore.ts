import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import cardsJson from '../data/cards.json';
import {
  avancarAposRevelacao,
  criarPartida,
  iniciarFasePalpite,
  registrarPalpiteERevelar,
  revelarAlvoParaPsiquico,
} from '../engine/match';
import type { Carta, ConfiguracaoPartida, Partida } from '../types/game';

const BARALHO_LOCAL = cardsJson as Carta[];

export const GAME_STORE_STORAGE_KEY = '@sintonia-esportiva:game-store';

export const CONFIG_PADRAO: ConfiguracaoPartida = {
  modoFim: 'pontuacao',
  pontuacaoAlvo: 12,
  totalRodadas: 8,
  categoriasAtivas: ['futebol', 'basquete', 'geral'],
};

export const JOGADORES_PADRAO: string[] = ['Time 1', 'Time 2'];

/**
 * Proteção anti-spoiler ao reidratar uma partida salva:
 * caso o app tenha sido fechado enquanto o psíquico via o alvo secreto,
 * retorna a fase para `'aguardando_psiquico'` preservando carta e alvo.
 */
export function sanitizarPartidaHidratada(partida: Partida | null): Partida | null {
  if (!partida) {
    return null;
  }

  if (partida.fase === 'psiquico_vendo_alvo') {
    return {
      ...partida,
      fase: 'aguardando_psiquico',
    };
  }

  return partida;
}

export interface GameStoreState {
  partida: Partida | null;
  ultimaConfig: ConfiguracaoPartida;
  ultimosJogadores: string[];
  _hidratado: boolean;
  iniciarNovaPartida: (nomesJogadores: string[], config: ConfiguracaoPartida) => void;
  revelarAlvo: () => void;
  irParaPalpite: () => void;
  confirmarPalpite: (palpite: number) => void;
  avancarRodada: () => void;
  encerrarPartidaAtual: () => void;
  atualizarUltimaConfig: (config: ConfiguracaoPartida) => void;
  marcarHidratado: () => void;
}

export const useGameStore = create<GameStoreState>()(
  persist(
    (set, get) => ({
      partida: null,
      ultimaConfig: {
        ...CONFIG_PADRAO,
        categoriasAtivas: [...CONFIG_PADRAO.categoriasAtivas],
      },
      ultimosJogadores: [...JOGADORES_PADRAO],
      _hidratado: false,

      iniciarNovaPartida: (nomesJogadores, config) => {
        const novaPartida = criarPartida(nomesJogadores, config, BARALHO_LOCAL);
        set({
          partida: novaPartida,
          ultimaConfig: {
            ...config,
            categoriasAtivas: [...config.categoriasAtivas],
          },
          ultimosJogadores: novaPartida.jogadores.map((jogador) => jogador.nome),
        });
      },

      revelarAlvo: () => {
        const { partida } = get();
        if (!partida) return;
        set({ partida: revelarAlvoParaPsiquico(partida) });
      },

      irParaPalpite: () => {
        const { partida } = get();
        if (!partida) return;
        set({ partida: iniciarFasePalpite(partida) });
      },

      confirmarPalpite: (palpite) => {
        const { partida } = get();
        if (!partida) return;
        set({ partida: registrarPalpiteERevelar(partida, palpite) });
      },

      avancarRodada: () => {
        const { partida } = get();
        if (!partida) return;
        set({ partida: avancarAposRevelacao(partida, BARALHO_LOCAL) });
      },

      encerrarPartidaAtual: () => {
        set({ partida: null });
      },

      atualizarUltimaConfig: (config) => {
        set({
          ultimaConfig: {
            ...config,
            categoriasAtivas: [...config.categoriasAtivas],
          },
        });
      },

      marcarHidratado: () => {
        set({ _hidratado: true });
      },
    }),
    {
      name: GAME_STORE_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        partida: state.partida,
        ultimaConfig: state.ultimaConfig,
        ultimosJogadores: state.ultimosJogadores,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) {
          useGameStore.getState().marcarHidratado();
          return;
        }

        if (state.partida?.fase === 'psiquico_vendo_alvo') {
          useGameStore.setState({
            partida: sanitizarPartidaHidratada(state.partida),
          });
        }

        state.marcarHidratado();
      },
    }
  )
);
