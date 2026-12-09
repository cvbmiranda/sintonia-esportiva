import { Redirect, router, type Href } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Scoreboard } from '../../components/game/Scoreboard';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Screen } from '../../components/ui/Screen';
import { calcularResumoPartida } from '../../engine/match';
import { useGameStore } from '../../store/useGameStore';
import { colors, radii, spacing, typography } from '../../theme/tokens';

function EmblemaTrofeu() {
  return (
    <View style={styles.trophyBox}>
      <Svg width={58} height={58} viewBox="0 0 76 76">
        {/* Halo de destaque */}
        <Circle cx={38} cy={38} r={34} fill={`${colors.warning}1A`} stroke={`${colors.warning}55`} strokeWidth={1.5} />
        {/* Alças laterais */}
        <Path
          d="M 22 24 H 15 C 15 34 20 39 26 39"
          stroke={colors.warning}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M 54 24 H 61 C 61 34 56 39 50 39"
          stroke={colors.warning}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />
        {/* Taça */}
        <Path
          d="M 22 20 H 54 V 33 C 54 43 47 49 38 49 C 29 49 22 43 22 33 Z"
          fill={colors.warning}
        />
        {/* Haste e base */}
        <Rect x={34} y={49} width={8} height={8} rx={2} fill={colors.secondary} />
        <Rect x={26} y={56} width={24} height={5} rx={2.5} fill={colors.warning} />
      </Svg>
    </View>
  );
}

export default function SummaryScreen() {
  const partida = useGameStore((state) => state.partida);
  const iniciarNovaPartida = useGameStore((state) => state.iniciarNovaPartida);
  const encerrarPartidaAtual = useGameStore((state) => state.encerrarPartidaAtual);

  if (!partida) {
    return <Redirect href={'/' as Href} />;
  }

  const vencedores = partida.jogadores.filter((jogador) =>
    partida.vencedorIds.includes(jogador.id)
  );
  const ehEmpate = vencedores.length > 1;
  const resumo = calcularResumoPartida(partida);

  const handleRevanche = () => {
    const nomes = partida.jogadores.map((j) => j.nome);
    iniciarNovaPartida(nomes, partida.config);
    router.replace('/game/secret' as Href);
  };

  const handleConfigurarNova = () => {
    encerrarPartidaAtual();
    router.replace('/setup' as Href);
  };

  const handleVoltarInicio = () => {
    encerrarPartidaAtual();
    router.replace('/' as Href);
  };

  return (
    <Screen
      scroll
      footer={
        <View style={styles.footerActions}>
          <Button
            label="Revanche (mesma galera)"
            variant="primary"
            fullWidth
            onPress={handleRevanche}
          />
          <View style={styles.footerSecondaryRow}>
            <Button
              label="Configurar"
              variant="secondary"
              style={styles.footerSecondaryButton}
              onPress={handleConfigurarNova}
            />
            <Button
              label="Início"
              variant="ghost"
              style={styles.footerSecondaryButton}
              onPress={handleVoltarInicio}
            />
          </View>
        </View>
      }
    >
      <View style={styles.content}>
        {/* Celebração do vencedor / empate */}
        <Card elevated style={styles.heroCard}>
          <EmblemaTrofeu />
          <Badge
            label={ehEmpate ? 'Fim de jogo · Empate' : 'Fim de jogo'}
            color={colors.warning}
          />

          <Text style={styles.headline}>
            {ehEmpate ? 'EMPATE TÉCNICO!' : 'CAMPEÃO DA RESENHA'}
          </Text>

          <View style={styles.winnersWrap}>
            {vencedores.map((vencedor) => (
              <View
                key={vencedor.id}
                style={[
                  styles.winnerPill,
                  {
                    borderColor: vencedor.cor,
                    backgroundColor: `${vencedor.cor}22`,
                  },
                ]}
              >
                <View style={[styles.winnerDot, { backgroundColor: vencedor.cor }]} />
                <Text style={styles.winnerName}>{vencedor.nome}</Text>
                <Text style={styles.winnerScore}>{vencedor.pontuacao} pts</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Placar completo */}
        <Scoreboard
          jogadores={partida.jogadores}
          config={partida.config}
          vencedorIds={partida.vencedorIds}
        />

        {/* Resumo estatístico da partida */}
        <Card style={styles.statsCard}>
          <Text style={styles.statsTitle}>Resumo da partida</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{resumo.totalRodadas}</Text>
              <Text style={styles.statLabel}>Rodadas</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.warning }]}>
                {resumo.acertosEmCheio}
              </Text>
              <Text style={styles.statLabel}>Na gaveta</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {resumo.totalPontos}
              </Text>
              <Text style={styles.statLabel}>Total pts</Text>
            </View>
          </View>
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.sm + 4,
  },
  heroCard: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  trophyBox: {
    marginBottom: 0,
  },
  headline: {
    fontSize: typography.title.fontSize - 1,
    lineHeight: 28,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  winnersWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: 2,
  },
  winnerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.full,
    borderWidth: 1.5,
  },
  winnerDot: {
    width: 10,
    height: 10,
    borderRadius: radii.full,
  },
  winnerName: {
    fontSize: typography.body.fontSize,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  winnerScore: {
    fontSize: typography.caption.fontSize + 1,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  statsCard: {
    gap: spacing.sm + 2,
    padding: spacing.sm + 4,
  },
  statsTitle: {
    fontSize: typography.subtitle.fontSize,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 2,
  },
  statValue: {
    fontSize: typography.title.fontSize,
    lineHeight: 28,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  statLabel: {
    fontSize: typography.caption.fontSize,
    fontWeight: '600',
    color: colors.textSecondary,
    textAlign: 'center',
  },
  footerActions: {
    gap: spacing.sm,
  },
  footerSecondaryRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  footerSecondaryButton: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
