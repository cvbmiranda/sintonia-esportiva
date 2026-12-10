import { router, type Href } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path, Polygon } from 'react-native-svg';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CourtBackground } from '../components/ui/CourtBackground';
import { Screen } from '../components/ui/Screen';
import { useGameStore } from '../store/useGameStore';
import {
  borders,
  fonts,
  spacing,
  sportRadii,
  sportTypography,
  TEMAS,
} from '../theme/tokens';
import { obterRotaPorFase } from '../utils/navigation';

const PASSOS_COMO_JOGAR = [
  'Monte os times ou jogadores (de 2 a 8), escolha as categorias esportivas e o critério de fim de jogo.',
  'Em cada rodada, o Narrador da vez recebe o celular em segredo e vê onde está o alvo no mostrador.',
  'O Narrador fala uma única dica esportiva que represente exatamente aquela posição entre os dois extremos.',
  'Depois é hora de passar a bola: o grupo debate a dica e posiciona o ponteiro no ponto escolhido.',
  'Quanto mais perto do centro, mais pontos (4 na gaveta, 3 perto, 2 na trave). Ganha quem liderar o placar!',
] as const;

function EmblemaSintonia() {
  const tema = TEMAS.geral;

  return (
    <View style={styles.emblemWrap}>
      <Svg width={136} height={96} viewBox="0 0 136 96">
        {/* Sombra dura da placa chanfrada */}
        <Polygon
          points="20,10 124,10 134,20 134,82 124,92 20,92 10,82 10,20"
          fill={tema.shadow}
        />
        {/* Placa octogonal/chanfrada sólida */}
        <Polygon
          points="16,6 120,6 130,16 130,78 120,88 16,88 6,78 6,16"
          fill={tema.surface}
          stroke={tema.border}
          strokeWidth={3}
        />
        {/* Arco base do mostrador */}
        <Path
          d="M 26 68 A 42 42 0 0 1 110 68"
          stroke={tema.borderMuted}
          strokeWidth={8}
          fill="none"
        />
        {/* Faixa de destaque âmbar */}
        <Path
          d="M 68 26 A 42 42 0 0 1 102 44"
          stroke={tema.accent}
          strokeWidth={8}
          fill="none"
        />
        {/* Linha de base do mostrador */}
        <Line
          x1={22}
          y1={68}
          x2={114}
          y2={68}
          stroke={tema.border}
          strokeWidth={2.5}
        />
        {/* Ponteiro apontando para a zona âmbar */}
        <Line
          x1={68}
          y1={68}
          x2={86}
          y2={32}
          stroke={tema.accent}
          strokeWidth={4}
        />
        {/* Pivô sólido */}
        <Circle
          cx={68}
          cy={68}
          r={7}
          fill={tema.textPrimary}
          stroke={tema.shadow}
          strokeWidth={2}
        />
        <Circle cx={68} cy={68} r={2.5} fill={tema.accent} />
      </Svg>
    </View>
  );
}

export default function HomeScreen() {
  const tema = TEMAS.geral;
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
    <Screen tema="geral" contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <EmblemaSintonia />
        <Badge label="Jogo de mesa offline" color={tema.accent} style={styles.heroBadge} />
        <Text style={[styles.title, { color: tema.textPrimary }]}>SINTONIA ESPORTIVA</Text>
        <Text style={[styles.subtitle, { color: tema.textSecondary }]}>
          O termômetro esportivo da resenha
        </Text>
      </View>

      <View style={styles.actionsSection}>
        {!hidratado ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color={tema.accent} />
            <Text style={[styles.loadingText, { color: tema.textSecondary }]}>
              Carregando partida...
            </Text>
          </View>
        ) : temPartidaAtiva && partida ? (
          <>
            <Card style={styles.activeCard}>
              <View style={styles.activeCardHeader}>
                <Badge label="Partida em andamento" color={tema.accent} />
                <Text style={[styles.roundText, { color: tema.textSecondary }]}>
                  RODADA {partida.rodadaAtual?.numero ?? partida.historicoRodadas.length}
                </Text>
              </View>

              <View style={styles.playersWrap}>
                {partida.jogadores.map((jogador) => (
                  <View
                    key={jogador.id}
                    style={[
                      styles.playerChip,
                      {
                        backgroundColor: tema.surfaceAlt,
                        borderColor: tema.borderMuted,
                      },
                    ]}
                  >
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
                      style={[styles.playerChipText, { color: tema.textPrimary }]}
                      numberOfLines={1}
                    >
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
        animationType="slide"
        onRequestClose={() => setModalRegrasVisivel(false)}
      >
        <View style={[styles.modalRoot, { backgroundColor: tema.bg }]}>
          <CourtBackground tema={tema} />
          <SafeAreaView style={styles.modalSafe} edges={['top', 'right', 'bottom', 'left']}>
            <View style={styles.modalFrame}>
              <Card style={styles.modalCard}>
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: tema.textPrimary }]}>
                    COMO JOGAR
                  </Text>
                  <Badge label="5 passos" color={tema.accent} />
                </View>

                <View style={styles.stepsList}>
                  {PASSOS_COMO_JOGAR.map((passo, indice) => (
                    <View key={indice} style={styles.stepRow}>
                      <View
                        style={[
                          styles.stepNumber,
                          {
                            backgroundColor: tema.accent,
                            borderColor: tema.border,
                          },
                        ]}
                      >
                        <Text style={[styles.stepNumberText, { color: tema.textOnAccent }]}>
                          {indice + 1}
                        </Text>
                      </View>
                      <Text style={[styles.stepText, { color: tema.textSecondary }]}>
                        {passo}
                      </Text>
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
          </SafeAreaView>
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
  emblemWrap: {
    marginBottom: spacing.md,
  },
  heroBadge: {
    alignSelf: 'center',
    marginBottom: spacing.sm + 4,
  },
  title: {
    ...sportTypography.display,
    fontSize: 38,
    lineHeight: 40,
    textAlign: 'center',
  },
  subtitle: {
    ...sportTypography.body,
    marginTop: spacing.xs + 2,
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
    ...sportTypography.caption,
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
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.8,
  },
  playersWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  playerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
    maxWidth: '100%',
  },
  playerSquare: {
    width: 12,
    height: 12,
    borderRadius: sportRadii.none,
    borderWidth: borders.regular,
  },
  playerChipText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  modalRoot: {
    flex: 1,
  },
  modalSafe: {
    flex: 1,
  },
  modalFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  modalCard: {
    gap: spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    ...sportTypography.title,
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
    width: 26,
    height: 26,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumberText: {
    fontFamily: fonts.extraBold,
    fontSize: 14,
    lineHeight: 16,
  },
  stepText: {
    flex: 1,
    ...sportTypography.body,
    fontSize: 14,
    lineHeight: 20,
  },
});
