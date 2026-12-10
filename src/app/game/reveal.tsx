import { Redirect, router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Dial } from '../../components/game/Dial';
import { RoundHeader } from '../../components/game/RoundHeader';
import { Scoreboard } from '../../components/game/Scoreboard';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Screen } from '../../components/ui/Screen';
import { ehRodadaFinal } from '../../engine/match';
import { useGameStore } from '../../store/useGameStore';
import {
  borders,
  fonts,
  obterTemaPorCategoria,
  spacing,
  sportRadii,
  sportTypography,
  type TemaId,
} from '../../theme/tokens';
import type { CategoriaCarta, FaixaPontuacao } from '../../types/game';
import { tocarResultadoFaixa } from '../../utils/haptics';
import { obterRotaPorFase } from '../../utils/navigation';

const ROTULO_CATEGORIA: Record<CategoriaCarta, string> = {
  futebol: 'FUTEBOL',
  basquete: 'BASQUETE',
  geral: 'GERAL ESPORTIVO',
};

const FRASE_POR_FAIXA: Record<FaixaPontuacao, string> = {
  em_cheio: 'NA GAVETA!',
  perto: 'QUASE NA VEIA!',
  mais_ou_menos: 'BATEU NA TRAVE!',
  longe: 'ISOLOU NA ARQUIBANCADA!',
};

const COR_TEXTO_BADGE_FAIXA: Record<
  TemaId,
  { em_cheio: string; perto: string; mais_ou_menos: string }
> = {
  futebol: {
    em_cheio: '#111812',
    perto: '#111812',
    mais_ou_menos: '#111812',
  },
  basquete: {
    em_cheio: '#FFFDF9',
    perto: '#1E1610',
    mais_ou_menos: '#1E1610',
  },
  geral: {
    em_cheio: '#111111',
    perto: '#F7F6F0',
    mais_ou_menos: '#F7F6F0',
  },
};

export default function RevealScreen() {
  const { width: larguraJanela } = useWindowDimensions();
  const partida = useGameStore((state) => state.partida);
  const avancarRodada = useGameStore((state) => state.avancarRodada);
  const [revelado, setRevelado] = useState(false);

  const opacidadeResultado = useSharedValue(0);
  const deslocamentoResultado = useSharedValue(10);

  useEffect(() => {
    if (revelado) {
      opacidadeResultado.value = withTiming(1, {
        duration: 300,
        easing: Easing.out(Easing.cubic),
      });
      deslocamentoResultado.value = withTiming(0, {
        duration: 300,
        easing: Easing.out(Easing.cubic),
      });
    } else {
      opacidadeResultado.value = 0;
      deslocamentoResultado.value = 10;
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
  const pontuou = pontos > 0 && faixa !== 'longe';
  const rodadaFinal = ehRodadaFinal(partida);
  const tema = obterTemaPorCategoria(rodada.carta.categoria);

  const larguraDial = Math.min(Math.max(larguraJanela - spacing.md * 2, 260), 340);

  const corFundoPill = pontuou ? tema.faixas[faixa] : tema.surfaceAlt;
  const corBordaPill = pontuou ? tema.border : tema.borderMuted;
  const corTextoPill =
    faixa === 'longe' ? tema.textPrimary : COR_TEXTO_BADGE_FAIXA[tema.id][faixa];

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
      tema={rodada.carta.categoria}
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
      <RoundHeader
        numeroRodada={rodada.numero}
        config={partida.config}
        jogador={psiquico}
      />

      <View style={styles.content}>
        <View style={styles.contextBar}>
          <Badge
            label={ROTULO_CATEGORIA[rodada.carta.categoria]}
            color={tema.accent}
          />
          <View
            style={[
              styles.stagePlaque,
              {
                backgroundColor: tema.surface,
                borderColor: tema.border,
              },
            ]}
          >
            <Text style={[styles.stageText, { color: tema.textPrimary }]}>
              {revelado ? 'ALVO REVELADO' : 'REVELANDO...'}
            </Text>
          </View>
        </View>

        <Dial
          modo="revelacao"
          alvo={rodada.alvo}
          valorPalpite={rodada.palpite ?? 50}
          largura={larguraDial}
          rotuloEsquerda={rodada.carta.esquerda}
          rotuloDireita={rodada.carta.direita}
          animarRevelacao
          onRevelacaoConcluida={() => {
            setRevelado(true);
            tocarResultadoFaixa(faixa);
          }}
        />

        {/* Card de resultado 100% sólido com alto contraste em todos os temas */}
        <Animated.View style={estiloCardResultado}>
          <Card
            style={[
              styles.resultCard,
              {
                backgroundColor: tema.surface,
                borderColor: pontuou ? tema.accent : tema.border,
              },
            ]}
          >
            <View style={styles.resultTopRow}>
              <View
                style={[
                  styles.pointsPill,
                  {
                    backgroundColor: corFundoPill,
                    borderColor: corBordaPill,
                  },
                ]}
              >
                {tema.id === 'geral' ? (
                  <View style={styles.pointsPillRow}>
                    <Text style={[styles.pointsPillDigital, { color: corTextoPill }]}>
                      {pontos > 0 ? `+${pontos}` : '0'}
                    </Text>
                    <Text style={[styles.pointsPillText, { color: corTextoPill }]}>
                      PONTOS
                    </Text>
                  </View>
                ) : (
                  <Text style={[styles.pointsPillText, { color: corTextoPill }]}>
                    {pontos > 0 ? `+${pontos} PONTOS` : '0 PONTOS'}
                  </Text>
                )}
              </View>

              <View style={styles.scorerRow}>
                <View
                  style={[
                    styles.scorerSquare,
                    {
                      backgroundColor: psiquico.cor,
                      borderColor: tema.border,
                    },
                  ]}
                />
                <Text style={[styles.scorerText, { color: tema.textPrimary }]}>
                  {pontos > 0
                    ? `+${pontos} pts para ${psiquico.nome}`
                    : `0 pts para ${psiquico.nome}`}
                </Text>
              </View>
            </View>

            <Text
              style={[
                styles.resultHeadline,
                { color: pontuou ? tema.accent : tema.textPrimary },
              ]}
            >
              {FRASE_POR_FAIXA[faixa]}
            </Text>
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
  content: {
    gap: spacing.sm + 4,
  },
  contextBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  stagePlaque: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
  },
  stageText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.8,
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
    gap: spacing.sm,
  },
  pointsPill: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
  },
  pointsPillRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
  },
  pointsPillDigital: {
    ...sportTypography.digitalDigit,
    fontSize: 11,
    lineHeight: 16,
  },
  pointsPillText: {
    fontFamily: fonts.extraBold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.8,
  },
  resultHeadline: {
    ...sportTypography.title,
    textAlign: 'center',
  },
  scorerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    flexShrink: 1,
  },
  scorerSquare: {
    width: 12,
    height: 12,
    borderRadius: sportRadii.none,
    borderWidth: borders.regular,
  },
  scorerText: {
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '700',
  },
});
