import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Modal,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Dial } from '../components/game/Dial';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CourtBackground } from '../components/ui/CourtBackground';
import { Screen } from '../components/ui/Screen';
import cardsJson from '../data/cards.json';
import { useGameStore } from '../store/useGameStore';
import {
  borders,
  fonts,
  hardShadow,
  spacing,
  sportRadii,
  sportTypography,
  TEMAS,
} from '../theme/tokens';
import { obterRotaPorFase } from '../utils/navigation';

const TOTAL_CARTAS = cardsJson.length;

const PASSOS_COMO_JOGAR = [
  'Monte os times ou jogadores (de 2 a 8), escolha as categorias esportivas e o critério de fim de jogo.',
  'Em cada rodada, o Narrador da vez recebe o celular em segredo e vê onde está o alvo no mostrador.',
  'O Narrador fala uma única dica esportiva que represente exatamente aquela posição entre os dois extremos.',
  'Depois é hora de passar a bola: o grupo debate a dica e posiciona o ponteiro no ponto escolhido.',
  'Quanto mais perto o grupo chegar do alvo, mais pontos o time do Narrador da vez marca na rodada (4 na gaveta, 3 perto, 2 na trave). Ganha quem liderar o placar!',
] as const;

export default function HomeScreen() {
  const tema = TEMAS.geral;
  const partida = useGameStore((state) => state.partida);
  const hidratado = useGameStore((state) => state._hidratado);
  const [modalRegrasVisivel, setModalRegrasVisivel] = useState(false);
  const [telaFocada, setTelaFocada] = useState(true);
  const [appAtivo, setAppAtivo] = useState(AppState.currentState === 'active');

  useFocusEffect(
    useCallback(() => {
      setTelaFocada(true);
      return () => {
        setTelaFocada(false);
      };
    }, [])
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      setAppAtivo(nextState === 'active');
    });
    return () => {
      subscription.remove();
    };
  }, []);

  const temPartidaAtiva = Boolean(partida && partida.fase !== 'fim_de_jogo');
  const animacaoPausada = !telaFocada || !appAtivo || modalRegrasVisivel;

  const handleContinuar = () => {
    if (!partida) return;
    router.push(obterRotaPorFase(partida.fase) as Href);
  };

  const handleNovaPartida = () => {
    router.push('/setup' as Href);
  };

  return (
    <Screen
      tema="geral"
      fundo="duplo"
      scroll={temPartidaAtiva}
      contentContainerStyle={styles.container}
    >
      {/* Placa de título hero com alto contraste sobre o fundo dividido */}
      <View style={styles.heroWrap}>
        <View
          pointerEvents="none"
          style={[styles.heroShadow, { backgroundColor: tema.shadow }]}
        />
        <View
          style={[
            styles.heroPlaque,
            {
              backgroundColor: tema.bg,
              borderColor: tema.border,
            },
          ]}
        >
          <Text style={[styles.heroLine, { color: tema.textPrimary }]}>
            SINTONIA
          </Text>
          <Text style={[styles.heroLine, { color: tema.accent }]}>
            ESPORTIVA
          </Text>
          <Text style={[styles.subtitle, { color: tema.textPrimary }]}>
            O termômetro esportivo da resenha
          </Text>
        </View>
      </View>

      {/* Dial vivo em modo demo centralizado */}
      <Card style={styles.dialCard}>
        <Dial
          modo="demo"
          alvo={50}
          largura={temPartidaAtiva ? 230 : 284}
          animacaoPausada={animacaoPausada}
        />
      </Card>

      {/* Ações e partida em andamento */}
      <View style={styles.actionsSection}>
        {!hidratado ? (
          <Card style={styles.loadingCard}>
            <ActivityIndicator size="small" color={tema.accent} />
            <Text style={[styles.loadingText, { color: tema.textSecondary }]}>
              Carregando partida...
            </Text>
          </Card>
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
          variant="secondary"
          fullWidth
          onPress={() => setModalRegrasVisivel(true)}
        />

        {/* Rodapé discreto com contagem real de cartas */}
        <View
          style={[
            styles.offlinePlaque,
            {
              backgroundColor: tema.bg,
              borderColor: tema.borderMuted,
            },
          ]}
        >
          <Text style={[styles.offlineText, { color: tema.textSecondary }]}>
            {TOTAL_CARTAS} CARTAS • 100% OFFLINE
          </Text>
        </View>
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
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  heroWrap: {
    position: 'relative',
    paddingRight: hardShadow.md.x,
    paddingBottom: hardShadow.md.y,
  },
  heroShadow: {
    position: 'absolute',
    top: hardShadow.md.y,
    left: hardShadow.md.x,
    right: 0,
    bottom: 0,
    borderRadius: sportRadii.sm,
  },
  heroPlaque: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: sportRadii.sm,
    borderWidth: borders.thick,
  },
  heroLine: {
    ...sportTypography.hero,
    textAlign: 'center',
  },
  subtitle: {
    ...sportTypography.body,
    marginTop: spacing.xs + 2,
    textAlign: 'center',
    fontWeight: '600',
  },
  dialCard: {
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.sm,
  },
  actionsSection: {
    gap: spacing.sm + 2,
  },
  loadingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  loadingText: {
    ...sportTypography.caption,
  },
  activeCard: {
    gap: spacing.sm + 4,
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
  offlinePlaque: {
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
    marginTop: spacing.xs,
  },
  offlineText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 1,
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
