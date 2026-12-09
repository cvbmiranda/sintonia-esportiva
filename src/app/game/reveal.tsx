import { Redirect, router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Dial } from '../../components/game/Dial';
import { Scoreboard } from '../../components/game/Scoreboard';
import { SpectrumCard } from '../../components/game/SpectrumCard';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Screen } from '../../components/ui/Screen';
import { ehRodadaFinal } from '../../engine/match';
import { useGameStore } from '../../store/useGameStore';
import { colors, faixaColors, radii, spacing, typography } from '../../theme/tokens';
import type { FaixaPontuacao } from '../../types/game';
import { tocarResultadoFaixa } from '../../utils/haptics';
import { obterRotaPorFase } from '../../utils/navigation';

const FRASE_POR_FAIXA: Record<FaixaPontuacao, string> = {
  em_cheio: 'NA GAVETA!',
  perto: 'QUASE NA VEIA!',
  mais_ou_menos: 'BATEU NA TRAVE!',
  longe: 'ISOLOU NA ARQUIBANCADA!',
};

export default function RevealScreen() {
  const partida = useGameStore((state) => state.partida);
  const avancarRodada = useGameStore((state) => state.avancarRodada);
  const [revelado, setRevelado] = useState(false);

  const opacidadeResultado = useSharedValue(0);
  const deslocamentoResultado = useSharedValue(12);

  useEffect(() => {
    if (revelado) {
      opacidadeResultado.value = withTiming(1, {
        duration: 320,
        easing: Easing.out(Easing.cubic),
      });
      deslocamentoResultado.value = withTiming(0, {
        duration: 320,
        easing: Easing.out(Easing.cubic),
      });
    } else {
      opacidadeResultado.value = 0;
      deslocamentoResultado.value = 12;
    }
  }, [revelado, opacidadeResultado, deslocamentoResultado]);

  const estiloCardResultado = useAnimatedStyle(() => ({
    opacity: opacidadeResultado.value,
    transform: [{ translateY: deslocamentoResultado.value }],
  }));

  if (!partida || !partida.rodadaAtual) {
    return <Redirect href={'/' as Href} />;
  }

  const rodada = partida.rodadaAtual;
  const psiquico = partida.jogadores[partida.indicePsiquicoAtual];
  const faixa: FaixaPontuacao = rodada.faixa ?? 'longe';
  const pontos = rodada.pontosGanhos ?? 0;
  const corFaixa = faixaColors[faixa];
  const rodadaFinal = ehRodadaFinal(partida);

  const labelRodada =
    partida.config.modoFim === 'rodadas'
      ? `Rodada ${rodada.numero} de ${partida.config.totalRodadas}`
      : `Rodada ${rodada.numero}`;

  const handleAvancar = () => {
    avancarRodada();
    const proxima = useGameStore.getState().partida;
    if (!proxima) {
      router.replace('/' as Href);
      return;
    }
    router.replace(obterRotaPorFase(proxima.fase) as Href);
  };

  return (
    <Screen
      scroll
      footer={
        <Button
          label={rodadaFinal ? 'Ver placar final' : 'Próxima rodada'}
          variant="primary"
          fullWidth
          onPress={handleAvancar}
        />
      }
    >
      {/* Cabeçalho */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Badge label={labelRodada} color={colors.primary} />
          <View style={styles.psychicPill}>
            <View style={[styles.psychicDot, { backgroundColor: psiquico.cor }]} />
            <Text style={styles.psychicName} numberOfLines={1}>
              {psiquico.nome}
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
        <SpectrumCard carta={rodada.carta} compacto />

        <Card style={styles.dialCard}>
          <Dial
            modo="revelacao"
            alvo={rodada.alvo}
            valorPalpite={rodada.palpite ?? 50}
            largura={250}
            animarRevelacao
            onRevelacaoConcluida={() => {
              setRevelado(true);
              tocarResultadoFaixa(faixa);
            }}
          />
        </Card>

        {/* Card de resultado com entrada suave após a cortina abrir */}
        <Animated.View style={estiloCardResultado}>
          <Card
            elevated
            style={[
              styles.resultCard,
              {
                borderColor: corFaixa,
                backgroundColor: `${corFaixa}18`,
              },
            ]}
          >
            <View style={styles.resultTopRow}>
              <Badge
                label={pontos === 1 ? '+1 ponto' : `+${pontos} pontos`}
                color={corFaixa}
              />
              <Text style={styles.resultStatus}>
                {revelado ? 'Alvo revelado' : 'Revelando...'}
              </Text>
            </View>

            <Text style={[styles.resultHeadline, { color: corFaixa }]}>
              {FRASE_POR_FAIXA[faixa]}
            </Text>

            <View style={styles.scorerRow}>
              <View style={[styles.scorerDot, { backgroundColor: psiquico.cor }]} />
              <Text style={styles.scorerText}>
                {pontos > 0
                  ? `+${pontos} pts para ${psiquico.nome}`
                  : `0 pts para ${psiquico.nome} nesta rodada`}
              </Text>
            </View>
          </Card>
        </Animated.View>

        <Scoreboard
          jogadores={partida.jogadores}
          config={partida.config}
          rodadaAtualNumero={rodada.numero}
          destaqueJogadorId={psiquico.id}
          pontosDestaque={pontos}
          compacto
        />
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
    marginBottom: spacing.sm + 2,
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
    maxWidth: 160,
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
    gap: spacing.sm + 2,
  },
  dialCard: {
    alignItems: 'center',
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.sm,
  },
  resultCard: {
    gap: spacing.xs + 2,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
  resultTopRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultStatus: {
    fontSize: typography.label.fontSize,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  resultHeadline: {
    fontSize: typography.title.fontSize - 2,
    lineHeight: 26,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  scorerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  scorerDot: {
    width: 10,
    height: 10,
    borderRadius: radii.full,
  },
  scorerText: {
    fontSize: typography.body.fontSize - 1,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});
