import { Redirect, router, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Dial } from '../../components/game/Dial';
import { RoundHeader } from '../../components/game/RoundHeader';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Screen } from '../../components/ui/Screen';
import { useGameStore } from '../../store/useGameStore';
import {
  borders,
  fonts,
  obterTemaPorCategoria,
  spacing,
  sportRadii,
  sportTypography,
} from '../../theme/tokens';
import type { CategoriaCarta } from '../../types/game';
import { tocarConfirmacao } from '../../utils/haptics';

const ROTULO_CATEGORIA: Record<CategoriaCarta, string> = {
  futebol: 'FUTEBOL',
  basquete: 'BASQUETE',
  geral: 'GERAL ESPORTIVO',
};

export default function GuessScreen() {
  const partida = useGameStore((state) => state.partida);
  const confirmarPalpite = useGameStore((state) => state.confirmarPalpite);
  const [palpite, setPalpite] = useState<number>(50);

  if (!partida || !partida.rodadaAtual) {
    return <Redirect href={'/' as Href} />;
  }

  const rodada = partida.rodadaAtual;
  const psiquico = partida.jogadores[partida.indicePsiquicoAtual];
  const tema = obterTemaPorCategoria(rodada.carta.categoria);

  const handleConfirmar = () => {
    tocarConfirmacao();
    confirmarPalpite(Math.round(palpite));
    router.replace('/game/reveal' as Href);
  };

  return (
    <Screen
      tema={rodada.carta.categoria}
      scroll
      contentContainerStyle={styles.scrollCenterContent}
      footer={
        <Button
          label="Confirmar palpite"
          variant="primary"
          fullWidth
          onPress={handleConfirmar}
        />
      }
    >
      <RoundHeader
        numeroRodada={rodada.numero}
        config={partida.config}
        jogador={psiquico}
        prefixoJogador="DICA DE"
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
              ARRASTE A BOLA
            </Text>
          </View>
        </View>

        <Dial
          modo="palpite"
          valorPalpite={palpite}
          onChangePalpite={setPalpite}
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
            Debatam a dica e posicionem a bola no ponto escolhido.
          </Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollCenterContent: {
    flexGrow: 1,
    paddingBottom: spacing.md,
  },
  content: {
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
