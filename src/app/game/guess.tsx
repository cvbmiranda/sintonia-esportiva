import { Redirect, router, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Dial } from '../../components/game/Dial';
import { RoundHeader } from '../../components/game/RoundHeader';
import { SpectrumCard } from '../../components/game/SpectrumCard';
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
} from '../../theme/tokens';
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
        <SpectrumCard carta={rodada.carta} />

        <Card style={styles.dialCard}>
          <View style={styles.dialHeader}>
            <Badge label="Palpite do grupo" color={tema.accent} />
            <Text style={[styles.dragHint, { color: tema.textSecondary }]}>
              ARRASTE A BOLA
            </Text>
          </View>
          <Dial
            modo="palpite"
            valorPalpite={palpite}
            onChangePalpite={setPalpite}
          />
        </Card>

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
