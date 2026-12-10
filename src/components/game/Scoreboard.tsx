import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTema } from '../../theme/ThemeContext';
import {
  borders,
  fonts,
  spacing,
  sportRadii,
  sportTypography,
} from '../../theme/tokens';
import type { ConfiguracaoPartida, Jogador } from '../../types/game';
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
  const tema = useTema();
  const usarDigital = tema.id === 'geral';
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
      ? `META: ${config.pontuacaoAlvo} PTS`
      : rodadaAtualNumero
        ? `RODADA ${rodadaAtualNumero} DE ${config.totalRodadas}`
        : `${config.totalRodadas} RODADAS`;

  return (
    <Card style={[styles.card, compacto && styles.cardCompact]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: tema.textPrimary }]}>PLACAR</Text>
        <Text style={[styles.meta, { color: tema.textSecondary }]}>{subtituloMeta}</Text>
      </View>

      <View style={compacto ? styles.compactGrid : styles.list}>
        {ordenados.map(({ jogador }, idx) => {
          const posicao =
            idx > 0 && ordenados[idx - 1].jogador.pontuacao === jogador.pontuacao
              ? ordenados.findIndex((item) => item.jogador.pontuacao === jogador.pontuacao) + 1
              : idx + 1;

          const ehDestaque = jogador.id === destaqueJogadorId;
          const ganhouPontos = ehDestaque && typeof pontosDestaque === 'number' && pontosDestaque > 0;
          const ehVencedor = vencedoresSet.has(jogador.id);

          if (compacto) {
            return (
              <View
                key={jogador.id}
                style={[
                  styles.compactChip,
                  {
                    backgroundColor: tema.surfaceAlt,
                    borderColor: ganhouPontos
                      ? tema.accent
                      : ehDestaque
                        ? tema.border
                        : tema.borderMuted,
                  },
                ]}
              >
                <View style={styles.compactLeft}>
                  <Text
                    style={[
                      styles.compactRank,
                      { color: ganhouPontos ? tema.accent : tema.textSecondary },
                    ]}
                  >
                    {posicao}º
                  </Text>
                  <View
                    style={[
                      styles.compactSquare,
                      {
                        backgroundColor: jogador.cor,
                        borderColor: tema.border,
                      },
                    ]}
                  />
                  <Text
                    style={[styles.compactName, { color: tema.textPrimary }]}
                    numberOfLines={1}
                  >
                    {jogador.nome}
                  </Text>
                </View>

                <View style={styles.compactRight}>
                  {ganhouPontos ? (
                    <View
                      style={[
                        styles.compactDeltaPill,
                        { backgroundColor: tema.accent, borderColor: tema.border },
                      ]}
                    >
                      <Text
                        style={[
                          styles.compactDeltaText,
                          usarDigital && styles.compactDeltaDigital,
                          { color: tema.textOnAccent },
                        ]}
                      >
                        +{pontosDestaque}
                      </Text>
                    </View>
                  ) : null}
                  <Text
                    style={[
                      styles.compactScore,
                      usarDigital && styles.compactScoreDigital,
                      { color: tema.textPrimary },
                    ]}
                  >
                    {jogador.pontuacao}
                    {config.modoFim === 'pontuacao' ? (
                      <Text
                        style={[
                          styles.compactScoreTarget,
                          usarDigital && styles.compactScoreTargetDigital,
                          { color: tema.textSecondary },
                        ]}
                      >
                        /{config.pontuacaoAlvo}
                      </Text>
                    ) : null}
                  </Text>
                </View>
              </View>
            );
          }

          const progresso =
            config.modoFim === 'pontuacao' && config.pontuacaoAlvo > 0
              ? Math.min(100, Math.round((jogador.pontuacao / config.pontuacaoAlvo) * 100))
              : 0;

          return (
            <View
              key={jogador.id}
              style={[
                styles.rowContainer,
                {
                  backgroundColor: tema.surfaceAlt,
                  borderColor: ehVencedor
                    ? tema.accent
                    : ehDestaque
                      ? tema.border
                      : tema.borderMuted,
                },
              ]}
            >
              <View style={styles.rowTop}>
                <View style={styles.leftGroup}>
                  <Text
                    style={[
                      styles.rank,
                      { color: ehVencedor ? tema.accent : tema.textSecondary },
                    ]}
                  >
                    {posicao}º
                  </Text>

                  {/* Plaquinha quadrada de identificação do participante */}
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
                    style={[styles.name, { color: tema.textPrimary }]}
                    numberOfLines={1}
                  >
                    {jogador.nome}
                  </Text>

                  {ehVencedor ? (
                    <View
                      style={[
                        styles.solidPill,
                        { backgroundColor: tema.accent, borderColor: tema.border },
                      ]}
                    >
                      <Text style={[styles.solidPillText, { color: tema.textOnAccent }]}>
                        {vencedorIds.length > 1 ? 'EMPATE' : 'CAMPEÃO'}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.rightGroup}>
                  {ganhouPontos ? (
                    <View
                      style={[
                        styles.solidPill,
                        { backgroundColor: tema.accent, borderColor: tema.border },
                      ]}
                    >
                      <Text
                        style={[
                          styles.solidPillText,
                          usarDigital && styles.solidPillDigital,
                          { color: tema.textOnAccent },
                        ]}
                      >
                        +{pontosDestaque}
                      </Text>
                    </View>
                  ) : null}

                  <View style={styles.scoreRow}>
                    <Text
                      style={[
                        styles.score,
                        usarDigital && styles.scoreDigital,
                        { color: tema.textPrimary },
                      ]}
                    >
                      {jogador.pontuacao}
                      {config.modoFim === 'pontuacao' ? (
                        <Text
                          style={[
                            styles.scoreTarget,
                            usarDigital && styles.scoreTargetDigital,
                            { color: tema.textSecondary },
                          ]}
                        >
                          /{config.pontuacaoAlvo}
                        </Text>
                      ) : null}
                    </Text>
                    {config.modoFim === 'rodadas' ? (
                      <Text style={[styles.scoreUnit, { color: tema.textSecondary }]}>
                        PTS
                      </Text>
                    ) : null}
                  </View>
                </View>
              </View>

              {config.modoFim === 'pontuacao' ? (
                <View
                  style={[
                    styles.progressTrack,
                    {
                      backgroundColor: tema.surface,
                      borderColor: tema.borderMuted,
                    },
                  ]}
                >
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
    fontFamily: fonts.extraBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  meta: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  list: {
    gap: spacing.sm,
  },
  compactGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
  },
  compactChip: {
    flexBasis: '48%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 3,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
  },
  compactLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    flex: 1,
    minWidth: 0,
  },
  compactRank: {
    fontFamily: fonts.extraBold,
    fontSize: 13,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
  },
  compactSquare: {
    width: 10,
    height: 10,
    borderRadius: sportRadii.none,
    borderWidth: 1.5,
  },
  compactName: {
    flex: 1,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
  compactRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  compactDeltaPill: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: sportRadii.xs,
    borderWidth: 1.5,
  },
  compactDeltaText: {
    fontFamily: fonts.extraBold,
    fontSize: 11,
    lineHeight: 13,
  },
  compactDeltaDigital: {
    ...sportTypography.digitalDigit,
    fontSize: 9,
    lineHeight: 13,
  },
  compactScore: {
    fontFamily: fonts.extraBold,
    fontSize: 17,
    lineHeight: 20,
    fontVariant: ['tabular-nums'],
  },
  compactScoreDigital: {
    ...sportTypography.digitalDigit,
    fontSize: 13,
    lineHeight: 18,
  },
  compactScoreTarget: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    lineHeight: 15,
  },
  compactScoreTargetDigital: {
    ...sportTypography.digitalDigit,
    fontSize: 10,
    lineHeight: 15,
  },
  rowContainer: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm + 2,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
    gap: spacing.xs + 2,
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
    fontFamily: fonts.extraBold,
    fontSize: 16,
    lineHeight: 20,
    fontVariant: ['tabular-nums'],
  },
  playerSquare: {
    width: 14,
    height: 14,
    borderRadius: sportRadii.none,
    borderWidth: borders.regular,
  },
  name: {
    flexShrink: 1,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
  },
  solidPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
  },
  solidPillText: {
    fontFamily: fonts.extraBold,
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  solidPillDigital: {
    ...sportTypography.digitalDigit,
    fontSize: 10,
    lineHeight: 15,
    letterSpacing: 0,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  score: {
    fontFamily: fonts.extraBold,
    fontSize: 22,
    lineHeight: 24,
    fontVariant: ['tabular-nums'],
  },
  scoreDigital: {
    ...sportTypography.digitalDigit,
    fontSize: 17,
    lineHeight: 22,
  },
  scoreTarget: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 18,
  },
  scoreTargetDigital: {
    ...sportTypography.digitalDigit,
    fontSize: 11,
    lineHeight: 17,
  },
  scoreUnit: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 17,
    letterSpacing: 0.6,
  },
  progressTrack: {
    height: 8,
    width: '100%',
    borderRadius: sportRadii.none,
    borderWidth: borders.regular,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: sportRadii.none,
  },
});
