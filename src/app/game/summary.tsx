import { Redirect, router, type Href } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Polygon, Rect } from 'react-native-svg';
import { Scoreboard } from '../../components/game/Scoreboard';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Screen } from '../../components/ui/Screen';
import { calcularResumoPartida } from '../../engine/match';
import { useGameStore } from '../../store/useGameStore';
import { obterTemaMaisJogado } from '../../theme/obterTemaMaisJogado';
import {
  borders,
  fonts,
  obterTemaPorCategoria,
  spacing,
  sportRadii,
  sportTypography,
  type TemaEsportivo,
} from '../../theme/tokens';

function EmblemaTrofeu({ tema }: { tema: TemaEsportivo }) {
  return (
    <View style={styles.trophyBox}>
      <Svg width={56} height={56} viewBox="0 0 76 76">
        {/* Sombra dura da placa chanfrada */}
        <Polygon
          points="16,8 64,8 72,16 72,64 64,72 16,72 8,64 8,16"
          fill={tema.shadow}
        />
        {/* Placa chanfrada sólida */}
        <Polygon
          points="12,4 60,4 68,12 68,60 60,68 12,68 4,60 4,12"
          fill={tema.surfaceAlt}
          stroke={tema.border}
          strokeWidth={3}
        />
        {/* Alças laterais */}
        <Path
          d="M 22 22 H 15 C 15 31 19 36 25 36"
          stroke={tema.accent}
          strokeWidth={3}
          fill="none"
        />
        <Path
          d="M 50 22 H 57 C 57 31 53 36 47 36"
          stroke={tema.accent}
          strokeWidth={3}
          fill="none"
        />
        {/* Taça */}
        <Path
          d="M 22 18 H 50 V 30 C 50 39 44 45 36 45 C 28 45 22 39 22 30 Z"
          fill={tema.accent}
          stroke={tema.shadow}
          strokeWidth={2}
        />
        {/* Haste e base */}
        <Rect x={32} y={45} width={8} height={7} fill={tema.border} />
        <Rect
          x={24}
          y={51}
          width={24}
          height={5}
          fill={tema.accent}
          stroke={tema.shadow}
          strokeWidth={1.5}
        />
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

  const temaFinal = obterTemaMaisJogado(partida);
  const tema = obterTemaPorCategoria(temaFinal);
  const usarDigital = tema.id === 'geral';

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
      tema={temaFinal}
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
        {/* Cabeçalho celebrando campeão ou empate */}
        <Card style={styles.heroCard}>
          <EmblemaTrofeu tema={tema} />
          <Badge
            label={ehEmpate ? 'Fim de jogo • Empate' : 'Fim de jogo'}
            color={tema.accent}
          />

          <Text style={[styles.headline, { color: tema.textPrimary }]}>
            {ehEmpate ? 'EMPATE TÉCNICO!' : 'CAMPEÃO DA RESENHA'}
          </Text>

          <View style={styles.winnersWrap}>
            {vencedores.map((vencedor) => (
              <View
                key={vencedor.id}
                style={[
                  styles.winnerPlaque,
                  {
                    backgroundColor: tema.surfaceAlt,
                    borderColor: tema.accent,
                  },
                ]}
              >
                <View
                  style={[
                    styles.winnerSquare,
                    {
                      backgroundColor: vencedor.cor,
                      borderColor: tema.border,
                    },
                  ]}
                />
                <Text style={[styles.winnerName, { color: tema.textPrimary }]}>
                  {vencedor.nome}
                </Text>
                <View style={styles.winnerScoreRow}>
                  <Text
                    style={[
                      styles.winnerScore,
                      usarDigital && styles.winnerScoreDigital,
                      { color: tema.accent },
                    ]}
                  >
                    {vencedor.pontuacao}
                  </Text>
                  <Text style={[styles.winnerScoreUnit, { color: tema.accent }]}>
                    PTS
                  </Text>
                </View>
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

        {/* Súmula da partida */}
        <Card style={styles.statsCard}>
          <Text style={[styles.statsTitle, { color: tema.textPrimary }]}>
            SÚMULA DA PARTIDA
          </Text>

          <View style={styles.statsGrid}>
            <View
              style={[
                styles.statBox,
                {
                  backgroundColor: tema.surfaceAlt,
                  borderColor: tema.borderMuted,
                },
              ]}
            >
              <Text
                style={[
                  styles.statValue,
                  usarDigital && styles.statValueDigital,
                  { color: tema.textPrimary },
                ]}
              >
                {resumo.totalRodadas}
              </Text>
              <Text style={[styles.statLabel, { color: tema.textSecondary }]}>
                RODADAS
              </Text>
            </View>

            <View
              style={[
                styles.statBox,
                {
                  backgroundColor: tema.surfaceAlt,
                  borderColor: tema.borderMuted,
                },
              ]}
            >
              <Text
                style={[
                  styles.statValue,
                  usarDigital && styles.statValueDigital,
                  { color: tema.accent },
                ]}
              >
                {resumo.acertosEmCheio}
              </Text>
              <Text style={[styles.statLabel, { color: tema.textSecondary }]}>
                NA GAVETA
              </Text>
            </View>

            <View
              style={[
                styles.statBox,
                {
                  backgroundColor: tema.surfaceAlt,
                  borderColor: tema.borderMuted,
                },
              ]}
            >
              <Text
                style={[
                  styles.statValue,
                  usarDigital && styles.statValueDigital,
                  { color: tema.textPrimary },
                ]}
              >
                {resumo.totalPontos}
              </Text>
              <Text style={[styles.statLabel, { color: tema.textSecondary }]}>
                TOTAL PTS
              </Text>
            </View>
          </View>
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.sm + 2,
  },
  heroCard: {
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
  },
  trophyBox: {
    marginBottom: 0,
  },
  headline: {
    ...sportTypography.display,
    fontSize: 30,
    lineHeight: 34,
    textAlign: 'center',
  },
  winnersWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: 2,
  },
  winnerPlaque: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 4,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
  },
  winnerSquare: {
    width: 14,
    height: 14,
    borderRadius: sportRadii.none,
    borderWidth: borders.regular,
  },
  winnerName: {
    fontFamily: fonts.extraBold,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  winnerScoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  winnerScore: {
    fontFamily: fonts.extraBold,
    fontSize: 16,
    lineHeight: 20,
    fontVariant: ['tabular-nums'],
  },
  winnerScoreDigital: {
    ...sportTypography.digitalDigit,
    fontSize: 13,
    lineHeight: 19,
  },
  winnerScoreUnit: {
    fontFamily: fonts.extraBold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0.4,
  },
  statsCard: {
    gap: spacing.sm + 2,
    padding: spacing.sm + 4,
  },
  statsTitle: {
    fontFamily: fonts.extraBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 0.8,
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
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
    gap: 4,
  },
  statValue: {
    fontFamily: fonts.extraBold,
    fontSize: 28,
    lineHeight: 32,
    fontVariant: ['tabular-nums'],
  },
  statValueDigital: {
    ...sportTypography.digitalDigit,
    fontSize: 22,
    lineHeight: 28,
  },
  statLabel: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 0.8,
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
