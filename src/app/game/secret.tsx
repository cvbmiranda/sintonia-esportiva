import { Redirect, router, type Href } from 'expo-router';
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

export default function SecretScreen() {
  const partida = useGameStore((state) => state.partida);
  const revelarAlvo = useGameStore((state) => state.revelarAlvo);
  const irParaPalpite = useGameStore((state) => state.irParaPalpite);

  if (!partida || !partida.rodadaAtual) {
    return <Redirect href={'/' as Href} />;
  }

  const rodada = partida.rodadaAtual;
  const psiquico = partida.jogadores[partida.indicePsiquicoAtual];
  const vendoAlvo = partida.fase === 'psiquico_vendo_alvo';

  const handleIrParaInicio = () => {
    router.replace('/' as Href);
  };

  const handleRevelarAlvo = () => {
    tocarConfirmacao();
    revelarAlvo();
  };

  const handleEsconderEPassar = () => {
    tocarConfirmacao();
    irParaPalpite();
    router.replace('/game/guess' as Href);
  };

  return (
    <Screen
      scroll={vendoAlvo}
      footer={
        vendoAlvo ? (
          <Button
            label="Esconder alvo e passar pro grupo"
            variant="primary"
            fullWidth
            onPress={handleEsconderEPassar}
          />
        ) : (
          <Button
            label={`Sou ${psiquico.nome} — Ver alvo secreto`}
            variant="primary"
            fullWidth
            onPress={handleRevelarAlvo}
          />
        )
      }
    >
      {/* Cabeçalho discreto */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Badge label={`Rodada ${rodada.numero}`} color={colors.primary} />
          <View style={styles.psychicPill}>
            <View style={[styles.psychicDot, { backgroundColor: psiquico.cor }]} />
            <Text style={styles.psychicHeaderName} numberOfLines={1}>
              {psiquico.nome}
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={handleIrParaInicio}
          style={({ pressed }) => [styles.homeButton, pressed && styles.homeButtonPressed]}
        >
          <Text style={styles.homeButtonText}>Início</Text>
        </Pressable>
      </View>

      {!vendoAlvo ? (
        /* Estado A: Proteção anti-espiada */
        <View style={styles.lockContainer}>
          <Card elevated style={styles.lockCard}>
            <View style={styles.lockAvatarWrap}>
              <View style={[styles.lockRing, { borderColor: psiquico.cor }]}>
                <View style={[styles.lockCore, { backgroundColor: psiquico.cor }]} />
              </View>
              <Badge label="Psíquico da vez" color={psiquico.cor} />
            </View>

            <Text style={styles.passTitle}>
              Passe o celular para{'\n'}
              <Text style={{ color: psiquico.cor }}>{psiquico.nome}</Text>
            </Text>

            <View style={styles.warningBox}>
              <Text style={styles.warningText}>
                Garanta que ninguém mais esteja olhando a tela antes de revelar o alvo secreto.
              </Text>
            </View>
          </Card>
        </View>
      ) : (
        /* Estado B: Psíquico vendo o alvo */
        <View style={styles.revealContent}>
          <SpectrumCard carta={rodada.carta} />

          <Card style={styles.dialCard}>
            <View style={styles.dialHeader}>
              <Badge label="Alvo secreto" color={colors.warning} />
              <Text style={styles.legendText}>4 pts · 3 pts · 2 pts</Text>
            </View>
            <Dial modo="alvo" alvo={rodada.alvo} />
          </Card>

          <Text style={styles.instructionText}>
            Fale em voz alta uma dica esportiva que represente exatamente esse ponto.
          </Text>
        </View>
      )}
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
    maxWidth: 180,
  },
  psychicDot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
  psychicHeaderName: {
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
  lockContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  lockCard: {
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  lockAvatarWrap: {
    alignItems: 'center',
    gap: spacing.sm + 4,
  },
  lockRing: {
    width: 72,
    height: 72,
    borderRadius: radii.full,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  lockCore: {
    width: 30,
    height: 30,
    borderRadius: radii.full,
  },
  passTitle: {
    fontSize: typography.title.fontSize + 2,
    lineHeight: 34,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  warningBox: {
    width: '100%',
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: `${colors.warning}16`,
    borderWidth: 1,
    borderColor: `${colors.warning}55`,
  },
  warningText: {
    fontSize: typography.caption.fontSize + 1,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.warning,
    textAlign: 'center',
  },
  revealContent: {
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
  legendText: {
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
