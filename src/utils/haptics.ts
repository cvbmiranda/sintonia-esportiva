import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import type { FaixaPontuacao } from '../types/game';

/**
 * Feedback tátil leve usado em passos discretos ao arrastar o ponteiro do dial.
 */
export function tocarTickDial(): void {
  if (Platform.OS === 'web') return;
  try {
    void Haptics.selectionAsync().catch(() => {});
  } catch {
    // Falha silenciosa em dispositivos sem suporte a haptics
  }
}

/**
 * Feedback tátil médio para confirmação de ações principais da partida.
 */
export function tocarConfirmacao(): void {
  if (Platform.OS === 'web') return;
  try {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  } catch {
    // Falha silenciosa em dispositivos sem suporte a haptics
  }
}

/**
 * Feedback tátil de notificação proporcional à faixa de acerto revelada.
 */
export function tocarResultadoFaixa(faixa: FaixaPontuacao): void {
  if (Platform.OS === 'web') return;
  try {
    const tipo =
      faixa === 'em_cheio' || faixa === 'perto'
        ? Haptics.NotificationFeedbackType.Success
        : faixa === 'mais_ou_menos'
          ? Haptics.NotificationFeedbackType.Warning
          : Haptics.NotificationFeedbackType.Error;

    void Haptics.notificationAsync(tipo).catch(() => {});
  } catch {
    // Falha silenciosa em dispositivos sem suporte a haptics
  }
}
