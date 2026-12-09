import { Redirect, router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Dial } from '../../components/game/Dial';
import { SpectrumCard } from '../../components/game/SpectrumCard';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Screen } from '../../components/ui/Screen';
import { useGameStore } from '../../store/useGameStore';
import { colors, radii, spacing, typography } from '../../theme/tokens';
import { tocarConfirmacao } from '../../utils/haptics';

export default function GuessScreen() {
  const partida = useGameStore((state) => state.partida);
  const confirmarPalpite = useGameStore((state) => state.confirmarPalpite);
  const [palpite, setPalpite] = useState<number>(50);

  if (!partida || !partida.rodadaAtual) {
    return <Redirect href={'/' as Href} />;
  }

  const rodada = partida.rodadaAtual;
  const psiquico = partida.jogadores[partida.indicePsiquicoAtual];

  const handleConfirmar = () => {
    tocarConfirmacao();
    confirmarPalpite(Math.round(palpite));
    router.replace('/game/reveal' as Href);
  };

  return (
    <Screen
      scroll
      footer={
        <Button
          label="Confirmar palpite"
          variant="primary"
          fullWidth
          onPress={handleConfirmar}
        />
      }
    >
      {/* Cabeçalho */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Badge label={`Rodada ${rodada.numero}`} color={colors.secondary} />
          <View style={styles.psychicPill}>
            <View style={[styles.psychicDot, { backgroundColor: psiquico.cor }]} />
            <Text style={styles.psychicName} numberOfLines={1}>
              Dica de {psiquico.nome}
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/' as Href)}
          style={({ pressed }) => [styles.homeButton, pressed && styles.homeButtonPressed]}
        >
          <Text style={styles.homeButtonText}>Início</Text>
        </Pressable>
      </View>

      <View style={styles.content}>
        <SpectrumCard carta={rodada.carta} />

        <Card style={styles.dialCard}>
          <View style={styles.dialHeader}>
            <Badge label="Palpite do grupo" color={colors.primary} />
            <Text style={styles.dragHint}>Arraste o ponteiro</Text>
          </View>
          <Dial
            modo="palpite"
            valorPalpite={palpite}
            onChangePalpite={setPalpite}
          />
        </Card>

        <Text style={styles.instructionText}>
          Debatam a dica e arrastem o ponteiro até o ponto escolhido.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  psychicPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: 200,
  },
  psychicDot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
  psychicName: {
    fontSize: typography.caption.fontSize,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  homeButton: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  homeButtonPressed: {
    backgroundColor: colors.surfaceElevated,
  },
  homeButtonText: {
    fontSize: typography.caption.fontSize,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  content: {
    gap: spacing.md,
  },
  dialCard: {
    gap: spacing.sm,
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  dialHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dragHint: {
    fontSize: typography.label.fontSize,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  instructionText: {
    fontSize: typography.body.fontSize,
    lineHeight: 22,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: spacing.sm,
  },
});
