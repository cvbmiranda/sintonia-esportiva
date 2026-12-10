import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTema } from '../../theme/ThemeContext';
import {
  borders,
  fonts,
  spacing,
  sportRadii,
  sportTypography,
} from '../../theme/tokens';
import type { ConfiguracaoPartida, Jogador } from '../../types/game';
import { formatarRotuloRodada } from '../../utils/format';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { CourtBackground } from '../ui/CourtBackground';

export interface RoundHeaderProps {
  numeroRodada: number;
  config: ConfiguracaoPartida;
  jogador: Jogador;
  prefixoJogador?: string;
}

/**
 * Barra superior padronizada das telas de rodada.
 * Ancora `< INÍCIO` à esquerda para manter a quina superior direita livre
 * e solicita confirmação antes de sair da partida em andamento.
 */
export function RoundHeader({
  numeroRodada,
  config,
  jogador,
  prefixoJogador,
}: RoundHeaderProps) {
  const tema = useTema();
  const [confirmarSaidaAberto, setConfirmarSaidaAberto] = useState(false);

  const rotuloRodada = formatarRotuloRodada(numeroRodada, config);
  const textoJogador = prefixoJogador
    ? `${prefixoJogador} ${jogador.nome}`
    : jogador.nome;

  const handleConfirmarSaida = () => {
    setConfirmarSaidaAberto(false);
    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace('/' as Href);
  };

  return (
    <>
      <View style={styles.container}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setConfirmarSaidaAberto(true)}
          style={({ pressed }) => [
            styles.homeButton,
            {
              backgroundColor: pressed ? tema.surfaceAlt : tema.surface,
              borderColor: tema.border,
            },
          ]}
        >
          <Text style={[styles.homeButtonText, { color: tema.textPrimary }]}>
            {'< INÍCIO'}
          </Text>
        </Pressable>

        <View style={styles.infoGroup}>
          <Badge label={rotuloRodada} color={tema.accent} style={styles.roundBadge} />

          <View
            style={[
              styles.playerPlaque,
              {
                backgroundColor: tema.surface,
                borderColor: tema.border,
              },
            ]}
          >
            <View
              style={[
                styles.playerSquare,
                {
                  backgroundColor: jogador.cor,
                  borderColor: tema.border,
                },
              ]}
            />
            <Text
              style={[styles.playerName, { color: tema.textPrimary }]}
              numberOfLines={1}
            >
              {textoJogador}
            </Text>
          </View>
        </View>
      </View>

      <Modal
        visible={confirmarSaidaAberto}
        animationType="fade"
        onRequestClose={() => setConfirmarSaidaAberto(false)}
      >
        <View style={[styles.modalRoot, { backgroundColor: tema.bg }]}>
          <CourtBackground tema={tema} />
          <SafeAreaView
            style={styles.modalSafe}
            edges={['top', 'right', 'bottom', 'left']}
          >
            <View style={styles.modalFrame}>
              <Card style={styles.modalCard}>
                <Badge label="Pausa na partida" color={tema.accent} />

                <Text style={[styles.modalTitle, { color: tema.textPrimary }]}>
                  SAIR DA PARTIDA?
                </Text>

                <Text style={[styles.modalBody, { color: tema.textPrimary }]}>
                  Você poderá continuar depois pela tela inicial.
                </Text>

                <View style={styles.modalActions}>
                  <Button
                    label="Continuar jogando"
                    variant="primary"
                    fullWidth
                    onPress={() => setConfirmarSaidaAberto(false)}
                  />
                  <Button
                    label="Sair para o início"
                    variant="secondary"
                    fullWidth
                    onPress={handleConfirmarSaida}
                  />
                </View>
              </Card>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm + 4,
  },
  homeButton: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 3,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
  },
  homeButtonText: {
    fontFamily: fonts.extraBold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.8,
  },
  infoGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs + 2,
    flexWrap: 'wrap',
  },
  roundBadge: {
    paddingVertical: 3,
    paddingHorizontal: spacing.sm,
  },
  playerPlaque: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
    maxWidth: 150,
  },
  playerSquare: {
    width: 10,
    height: 10,
    borderRadius: sportRadii.none,
    borderWidth: 1.5,
  },
  playerName: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    flexShrink: 1,
  },
  modalRoot: {
    flex: 1,
  },
  modalSafe: {
    flex: 1,
  },
  modalFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  modalCard: {
    width: '100%',
    gap: spacing.md,
  },
  modalTitle: {
    ...sportTypography.title,
  },
  modalBody: {
    ...sportTypography.body,
  },
  modalActions: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
