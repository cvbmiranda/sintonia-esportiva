import { Redirect, router, type Href } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { Dial } from '../../components/game/Dial';
import { DialBall } from '../../components/game/DialBall';
import { RoundHeader } from '../../components/game/RoundHeader';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Screen } from '../../components/ui/Screen';
import { useGameStore } from '../../store/useGameStore';
import {
  borders,
  fonts,
  obterTemaPorCategoria,
  spacing,
  sportRadii,
  sportTypography,
  type TemaEsportivo,
} from '../../theme/tokens';
import type { CategoriaCarta } from '../../types/game';
import { tocarConfirmacao } from '../../utils/haptics';

const ROTULO_CATEGORIA: Record<CategoriaCarta, string> = {
  futebol: 'FUTEBOL',
  basquete: 'BASQUETE',
  geral: 'GERAL ESPORTIVO',
};

function EmblemaPasseBola({ tema }: { tema: TemaEsportivo }) {
  return (
    <View style={styles.emblemBox}>
      <Svg width={78} height={78} viewBox="0 0 78 78">
        <Polygon
          points="16,6 66,6 76,16 76,66 66,76 16,76 6,66 6,16"
          fill={tema.shadow}
        />
        <Polygon
          points="12,2 62,2 72,12 72,62 62,72 12,72 2,62 2,12"
          fill={tema.surfaceAlt}
          stroke={tema.border}
          strokeWidth={3}
        />
      </Svg>
      <View style={styles.emblemBallOverlay}>
        <DialBall temaId={tema.id} tamanho={34} />
      </View>
    </View>
  );
}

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
  const tema = obterTemaPorCategoria(rodada.carta.categoria);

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
      tema={rodada.carta.categoria}
      scroll={vendoAlvo}
      contentContainerStyle={vendoAlvo ? styles.scrollCenterContent : undefined}
      footer={
        vendoAlvo ? (
          <Button
            label="Esconder alvo e passar a bola"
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
      <RoundHeader
        numeroRodada={rodada.numero}
        config={partida.config}
        jogador={psiquico}
      />

      {!vendoAlvo ? (
        /* Estado A: Proteção anti-espiada */
        <View style={styles.lockContainer}>
          <Card style={styles.lockCard}>
            <EmblemaPasseBola tema={tema} />
            <Badge label="Narrador da vez" color={tema.accent} />

            <View style={styles.passTitleGroup}>
              <Text style={[styles.passKicker, { color: tema.textSecondary }]}>
                PASSE A BOLA PARA
              </Text>
              <View
                style={[
                  styles.narratorPlaque,
                  {
                    backgroundColor: tema.surfaceAlt,
                    borderColor: tema.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.narratorSquare,
                    {
                      backgroundColor: psiquico.cor,
                      borderColor: tema.border,
                    },
                  ]}
                />
                <Text
                  style={[styles.narratorName, { color: tema.textPrimary }]}
                  numberOfLines={1}
                >
                  {psiquico.nome}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.warningBox,
                {
                  backgroundColor: tema.surfaceAlt,
                  borderColor: tema.accent,
                },
              ]}
            >
              <Text style={[styles.warningText, { color: tema.textPrimary }]}>
                Garanta que ninguém mais esteja olhando a tela antes de revelar o alvo secreto.
              </Text>
            </View>
          </Card>
        </View>
      ) : (
        /* Estado B: Narrador vendo o alvo secreto em largura total */
        <View style={styles.revealContent}>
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
                ALVO SECRETO • 4-3-2
              </Text>
            </View>
          </View>

          <Dial
            modo="alvo"
            alvo={rodada.alvo}
            rotuloEsquerda={rodada.carta.esquerda}
            rotuloDireita={rodada.carta.direita}
          />

          <View
            style={[
              styles.instructionBar,
              {
                backgroundColor: tema.surface,
                borderColor: tema.borderMuted,
              },
            ]}
          >
            <Text style={[styles.instructionText, { color: tema.textPrimary }]}>
              Fale em voz alta uma dica esportiva que represente exatamente esse ponto.
            </Text>
          </View>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  lockContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  lockCard: {
    alignItems: 'center',
    gap: spacing.md + 4,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  emblemBox: {
    width: 78,
    height: 78,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemBallOverlay: {
    position: 'absolute',
    left: 20,
    top: 20,
  },
  passTitleGroup: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.sm,
  },
  passKicker: {
    fontFamily: fonts.extraBold,
    fontSize: 22,
    lineHeight: 24,
    letterSpacing: 1.2,
    textAlign: 'center',
  },
  narratorPlaque: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: sportRadii.xs,
    borderWidth: borders.thick,
    maxWidth: '100%',
  },
  narratorSquare: {
    width: 18,
    height: 18,
    borderRadius: sportRadii.none,
    borderWidth: borders.regular,
  },
  narratorName: {
    ...sportTypography.display,
    fontSize: 32,
    lineHeight: 36,
    flexShrink: 1,
  },
  warningBox: {
    width: '100%',
    padding: spacing.md,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
  },
  warningText: {
    ...sportTypography.caption,
    fontWeight: '600',
    textAlign: 'center',
  },
  scrollCenterContent: {
    flexGrow: 1,
    paddingBottom: spacing.md,
  },
  revealContent: {
    flex: 1,
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.md,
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
  instructionBar: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
  },
  instructionText: {
    ...sportTypography.body,
    textAlign: 'center',
    fontWeight: '600',
  },
});
