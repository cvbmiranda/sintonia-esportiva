import { router, type Href } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Screen } from '../components/ui/Screen';
import { useGameStore } from '../store/useGameStore';
import { colors, radii, spacing, typography } from '../theme/tokens';
import { obterRotaPorFase } from '../utils/navigation';

const PASSOS_COMO_JOGAR = [
  'Monte os times ou jogadores (de 2 a 8), escolha as categorias esportivas e o critério de fim de jogo.',
  'Em cada rodada, um participante é o Psíquico da vez e vê secretamente onde está o alvo no espectro.',
  'O Psíquico fala uma única dica esportiva que represente aquela posição entre os dois extremos da carta.',
  'Os demais debatem na resenha e posicionam o ponteiro no termômetro onde acham que está o alvo.',
  'Quanto mais perto do centro, mais pontos (4 em cheio, 3 perto, 2 mais ou menos). Ganha quem liderar no fim!',
] as const;

function EmblemaSintonia() {
  return (
    <View style={styles.emblemContainer}>
      <Svg width={132} height={82} viewBox="0 0 132 82">
        {/* Arco base do dial */}
        <Path
          d="M 16 70 A 50 50 0 0 1 116 70"
          stroke={colors.border}
          strokeWidth={10}
          strokeLinecap="round"
          fill="none"
        />
        {/* Arco verde (lado esquerdo/principal) */}
        <Path
          d="M 16 70 A 50 50 0 0 1 66 20"
          stroke={colors.primary}
          strokeWidth={10}
          strokeLinecap="round"
          fill="none"
        />
        {/* Arco laranja (zona de sintonia) */}
        <Path
          d="M 66 20 A 50 50 0 0 1 106 40"
          stroke={colors.secondary}
          strokeWidth={10}
          strokeLinecap="round"
          fill="none"
        />
        {/* Ponteiro apontando para a zona quente */}
        <Line
          x1={66}
          y1={70}
          x2={86}
          y2={30}
          stroke={colors.warning}
          strokeWidth={4}
          strokeLinecap="round"
        />
        {/* Pivô central */}
        <Circle cx={66} cy={70} r={7} fill={colors.textPrimary} />
        <Circle cx={66} cy={70} r={3} fill={colors.background} />
      </Svg>
    </View>
  );
}

export default function HomeScreen() {
  const partida = useGameStore((state) => state.partida);
  const hidratado = useGameStore((state) => state._hidratado);
  const [modalRegrasVisivel, setModalRegrasVisivel] = useState(false);

  const temPartidaAtiva = Boolean(partida && partida.fase !== 'fim_de_jogo');

  const handleContinuar = () => {
    if (!partida) return;
    router.push(obterRotaPorFase(partida.fase) as Href);
  };

  const handleNovaPartida = () => {
    router.push('/setup' as Href);
  };

  return (
    <Screen contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <EmblemaSintonia />
        <Badge label="Jogo de Mesa Offline" color={colors.primary} style={styles.heroBadge} />
        <Text style={styles.title}>SINTONIA ESPORTIVA</Text>
        <Text style={styles.subtitle}>O termômetro esportivo da resenha</Text>
      </View>

      <View style={styles.actionsSection}>
        {!hidratado ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.loadingText}>Carregando partida...</Text>
          </View>
        ) : temPartidaAtiva && partida ? (
          <>
            <Card elevated style={styles.activeCard}>
              <View style={styles.activeCardHeader}>
                <Badge label="Partida em andamento" color={colors.secondary} />
                <Text style={styles.roundText}>
                  Rodada {partida.rodadaAtual?.numero ?? partida.historicoRodadas.length}
                </Text>
              </View>

              <View style={styles.playersWrap}>
                {partida.jogadores.map((jogador) => (
                  <View key={jogador.id} style={styles.playerChip}>
                    <View
                      style={[styles.playerDot, { backgroundColor: jogador.cor }]}
                    />
                    <Text style={styles.playerChipText} numberOfLines={1}>
                      {jogador.nome} ({jogador.pontuacao})
                    </Text>
                  </View>
                ))}
              </View>

              <Button
                label="Continuar partida"
                variant="primary"
                fullWidth
                onPress={handleContinuar}
              />
            </Card>

            <Button
              label="Nova partida"
              variant="secondary"
              fullWidth
              onPress={handleNovaPartida}
            />
          </>
        ) : (
          <Button
            label="Nova partida"
            variant="primary"
            fullWidth
            onPress={handleNovaPartida}
          />
        )}

        <Button
          label="Como jogar"
          variant="ghost"
          fullWidth
          onPress={() => setModalRegrasVisivel(true)}
        />
      </View>

      <Modal
        visible={modalRegrasVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => setModalRegrasVisivel(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setModalRegrasVisivel(false)}
          />
          <Card elevated style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Como jogar</Text>
              <Badge label="5 passos" color={colors.primary} />
            </View>

            <View style={styles.stepsList}>
              {PASSOS_COMO_JOGAR.map((passo, indice) => (
                <View key={indice} style={styles.stepRow}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{indice + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{passo}</Text>
                </View>
              ))}
            </View>

            <Button
              label="Entendi"
              variant="primary"
              fullWidth
              onPress={() => setModalRegrasVisivel(false)}
            />
          </Card>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'space-between',
    paddingVertical: spacing.xl,
  },
  hero: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  emblemContainer: {
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroBadge: {
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.display.fontSize,
    lineHeight: typography.display.lineHeight,
    fontWeight: typography.display.fontWeight,
    color: colors.textPrimary,
    textAlign: 'center',
    letterSpacing: 1,
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  actionsSection: {
    gap: spacing.sm + 4,
    marginBottom: spacing.sm,
  },
  loadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
  loadingText: {
    fontSize: typography.caption.fontSize,
    color: colors.textSecondary,
  },
  activeCard: {
    gap: spacing.md,
  },
  activeCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  roundText: {
    fontSize: typography.caption.fontSize,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  playersWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  playerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: '100%',
  },
  playerDot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
  playerChipText: {
    fontSize: typography.caption.fontSize,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    gap: spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: typography.title.fontSize,
    lineHeight: typography.title.lineHeight,
    fontWeight: typography.title.fontWeight,
    color: colors.textPrimary,
  },
  stepsList: {
    gap: spacing.sm + 4,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm + 4,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: radii.full,
    backgroundColor: `${colors.primary}22`,
    borderWidth: 1,
    borderColor: `${colors.primary}66`,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumberText: {
    fontSize: typography.label.fontSize,
    fontWeight: '700',
    color: colors.primary,
  },
  stepText: {
    flex: 1,
    fontSize: typography.caption.fontSize + 1,
    lineHeight: 20,
    color: colors.textSecondary,
  },
});
