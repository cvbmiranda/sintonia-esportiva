import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../../theme/tokens';
import type { ConfiguracaoPartida, Jogador } from '../../types/game';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

export interface ScoreboardProps {
  jogadores: Jogador[];
  config: ConfiguracaoPartida;
  rodadaAtualNumero?: number;
  destaqueJogadorId?: string;
  pontosDestaque?: number | null;
  vencedorIds?: string[];
  compacto?: boolean;
}

export function Scoreboard({
  jogadores,
  config,
  rodadaAtualNumero,
  destaqueJogadorId,
  pontosDestaque,
  vencedorIds = [],
  compacto = false,
}: ScoreboardProps) {
  const vencedoresSet = useMemo(() => new Set(vencedorIds), [vencedorIds]);

  const ordenados = useMemo(() => {
    return jogadores
      .map((jogador, indiceOriginal) => ({ jogador, indiceOriginal }))
      .sort((a, b) => {
        if (b.jogador.pontuacao !== a.jogador.pontuacao) {
          return b.jogador.pontuacao - a.jogador.pontuacao;
        }
        return a.indiceOriginal - b.indiceOriginal;
      });
  }, [jogadores]);

  const subtituloMeta =
    config.modoFim === 'pontuacao'
      ? `Meta: ${config.pontuacaoAlvo} pts`
      : rodadaAtualNumero
        ? `Rodada ${rodadaAtualNumero} de ${config.totalRodadas}`
        : `${config.totalRodadas} rodadas`;

  return (
    <Card style={[styles.card, compacto && styles.cardCompact]}>
      <View style={styles.header}>
        <Text style={styles.title}>Placar</Text>
        <Text style={styles.meta}>{subtituloMeta}</Text>
      </View>

      <View style={[styles.list, compacto && styles.listCompact]}>
        {ordenados.map(({ jogador }, idx) => {
          const posicao =
            idx > 0 && ordenados[idx - 1].jogador.pontuacao === jogador.pontuacao
              ? ordenados.findIndex((item) => item.jogador.pontuacao === jogador.pontuacao) + 1
              : idx + 1;

          const ehDestaque = jogador.id === destaqueJogadorId;
          const ehVencedor = vencedoresSet.has(jogador.id);
          const progresso =
            config.modoFim === 'pontuacao' && config.pontuacaoAlvo > 0
              ? Math.min(100, Math.round((jogador.pontuacao / config.pontuacaoAlvo) * 100))
              : 0;

          return (
            <View
              key={jogador.id}
              style={[
                styles.rowContainer,
                compacto && styles.rowContainerCompact,
                ehDestaque && styles.rowHighlight,
                ehVencedor && styles.rowWinner,
              ]}
            >
              <View style={styles.rowTop}>
                <View style={styles.leftGroup}>
                  <Text
                    style={[
                      styles.rank,
                      ehVencedor && { color: colors.warning },
                    ]}
                  >
                    {posicao}º
                  </Text>
                  <View style={[styles.dot, { backgroundColor: jogador.cor }]} />
                  <Text style={styles.name} numberOfLines={1}>
                    {jogador.nome}
                  </Text>
                  {ehVencedor ? (
                    <Badge
                      label={vencedorIds.length > 1 ? 'Empate' : 'Campeão'}
                      color={colors.warning}
                      style={styles.inlineBadge}
                    />
                  ) : null}
                </View>

                <View style={styles.rightGroup}>
                  {ehDestaque && typeof pontosDestaque === 'number' && pontosDestaque > 0 ? (
                    <View style={styles.deltaPill}>
                      <Text style={styles.deltaPillText}>+{pontosDestaque}</Text>
                    </View>
                  ) : null}
                  <Text style={styles.score}>
                    {jogador.pontuacao}
                    {config.modoFim === 'pontuacao' ? (
                      <Text style={styles.scoreTarget}>/{config.pontuacaoAlvo}</Text>
                    ) : (
                      <Text style={styles.scoreTarget}> pts</Text>
                    )}
                  </Text>
                </View>
              </View>

              {config.modoFim === 'pontuacao' ? (
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${progresso}%`,
                        backgroundColor: jogador.cor,
                      },
                    ]}
                  />
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm + 4,
  },
  cardCompact: {
    padding: spacing.sm + 4,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: typography.subtitle.fontSize,
    lineHeight: typography.subtitle.lineHeight,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  meta: {
    fontSize: typography.caption.fontSize,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  list: {
    gap: spacing.sm,
  },
  listCompact: {
    gap: spacing.xs + 2,
  },
  rowContainer: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs + 2,
  },
  rowContainerCompact: {
    paddingVertical: spacing.sm,
  },
  rowHighlight: {
    borderColor: `${colors.primary}99`,
  },
  rowWinner: {
    borderColor: colors.warning,
    backgroundColor: `${colors.warning}14`,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  rank: {
    width: 24,
    fontSize: typography.caption.fontSize + 1,
    fontWeight: '800',
    color: colors.textMuted,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radii.full,
  },
  name: {
    flexShrink: 1,
    fontSize: typography.body.fontSize - 1,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  inlineBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  deltaPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.full,
    backgroundColor: `${colors.primary}26`,
    borderWidth: 1,
    borderColor: `${colors.primary}88`,
  },
  deltaPillText: {
    fontSize: typography.label.fontSize,
    fontWeight: '800',
    color: colors.primary,
  },
  score: {
    fontSize: typography.subtitle.fontSize,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  scoreTarget: {
    fontSize: typography.caption.fontSize,
    fontWeight: '600',
    color: colors.textMuted,
  },
  progressTrack: {
    height: 5,
    width: '100%',
    borderRadius: radii.full,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.full,
  },
});
