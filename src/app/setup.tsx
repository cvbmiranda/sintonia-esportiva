import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Screen } from '../components/ui/Screen';
import cardsJson from '../data/cards.json';
import { CORES_JOGADORES } from '../engine/match';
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
import type { Carta, CategoriaCarta, ConfiguracaoPartida } from '../types/game';
import { tocarConfirmacao } from '../utils/haptics';

const MIN_JOGADORES = 2;
const MAX_JOGADORES = 8;

const PONTOS_MIN = 4;
const PONTOS_MAX = 30;
const PONTOS_PASSO = 2;
const PONTOS_RAPIDOS = [8, 12, 16, 20] as const;

const RODADAS_MIN = 2;
const RODADAS_MAX = 20;
const RODADAS_PASSO = 1;
const RODADAS_RAPIDAS = [4, 6, 8, 12] as const;

const CATEGORIAS_META: { id: CategoriaCarta; label: string }[] = [
  { id: 'futebol', label: 'Futebol' },
  { id: 'basquete', label: 'Basquete' },
  { id: 'geral', label: 'Geral Esportivo' },
];

const BARALHO = cardsJson as Carta[];

export default function SetupScreen() {
  const tema = TEMAS.geral;
  const ultimosJogadores = useGameStore((state) => state.ultimosJogadores);
  const ultimaConfig = useGameStore((state) => state.ultimaConfig);
  const iniciarNovaPartida = useGameStore((state) => state.iniciarNovaPartida);

  const [jogadores, setJogadores] = useState<string[]>(() =>
    ultimosJogadores.length >= MIN_JOGADORES
      ? [...ultimosJogadores]
      : ['Time 1', 'Time 2']
  );

  const [categoriasAtivas, setCategoriasAtivas] = useState<CategoriaCarta[]>(() =>
    ultimaConfig.categoriasAtivas.length > 0
      ? [...ultimaConfig.categoriasAtivas]
      : ['futebol', 'basquete', 'geral']
  );

  const [modoFim, setModoFim] = useState<'pontuacao' | 'rodadas'>(ultimaConfig.modoFim);
  const [pontuacaoAlvo, setPontuacaoAlvo] = useState<number>(ultimaConfig.pontuacaoAlvo);
  const [totalRodadas, setTotalRodadas] = useState<number>(ultimaConfig.totalRodadas);
  const [avisoCategoria, setAvisoCategoria] = useState<string | null>(null);
  const [indiceFocado, setIndiceFocado] = useState<number | null>(null);

  const contagemPorCategoria = useMemo(() => {
    const mapa: Record<CategoriaCarta, number> = {
      futebol: 0,
      basquete: 0,
      geral: 0,
    };
    for (const carta of BARALHO) {
      mapa[carta.categoria] += 1;
    }
    return mapa;
  }, []);

  const totalCartasSelecionadas = useMemo(
    () => categoriasAtivas.reduce((acc, cat) => acc + contagemPorCategoria[cat], 0),
    [categoriasAtivas, contagemPorCategoria]
  );

  const handleVoltar = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/' as Href);
    }
  };

  const handleAlterarNome = (indice: number, texto: string) => {
    setJogadores((atual) => atual.map((nome, i) => (i === indice ? texto : nome)));
  };

  const handleAdicionarJogador = () => {
    if (jogadores.length >= MAX_JOGADORES) return;
    setJogadores((atual) => [...atual, `Time ${atual.length + 1}`]);
  };

  const handleRemoverJogador = (indice: number) => {
    if (jogadores.length <= MIN_JOGADORES) return;
    setJogadores((atual) => atual.filter((_, i) => i !== indice));
  };

  const handleAlternarCategoria = (categoria: CategoriaCarta) => {
    const jaAtiva = categoriasAtivas.includes(categoria);

    if (jaAtiva) {
      if (categoriasAtivas.length <= 1) {
        setAvisoCategoria('Mantenha pelo menos 1 categoria ativa para jogar.');
        return;
      }
      setAvisoCategoria(null);
      setCategoriasAtivas((atual) => atual.filter((c) => c !== categoria));
    } else {
      setAvisoCategoria(null);
      setCategoriasAtivas((atual) => [...atual, categoria]);
    }
  };

  const handleAjustarMeta = (delta: number) => {
    if (modoFim === 'pontuacao') {
      setPontuacaoAlvo((atual) =>
        Math.min(PONTOS_MAX, Math.max(PONTOS_MIN, atual + delta * PONTOS_PASSO))
      );
    } else {
      setTotalRodadas((atual) =>
        Math.min(RODADAS_MAX, Math.max(RODADAS_MIN, atual + delta * RODADAS_PASSO))
      );
    }
  };

  const handleComecar = () => {
    const nomesFinais = jogadores.map(
      (nome, indice) => nome.trim() || `Time ${indice + 1}`
    );

    const configFinal: ConfiguracaoPartida = {
      modoFim,
      pontuacaoAlvo,
      totalRodadas,
      categoriasAtivas,
    };

    tocarConfirmacao();
    iniciarNovaPartida(nomesFinais, configFinal);
    router.replace('/game/secret' as Href);
  };

  const valorMetaAtual = modoFim === 'pontuacao' ? pontuacaoAlvo : totalRodadas;
  const minMeta = modoFim === 'pontuacao' ? PONTOS_MIN : RODADAS_MIN;
  const maxMeta = modoFim === 'pontuacao' ? PONTOS_MAX : RODADAS_MAX;
  const chipsRapidos = modoFim === 'pontuacao' ? PONTOS_RAPIDOS : RODADAS_RAPIDAS;

  return (
    <Screen
      tema="geral"
      scroll
      footer={
        <Button
          label="Começar partida"
          variant="primary"
          fullWidth
          onPress={handleComecar}
        />
      }
    >
      {/* Cabeçalho alinhado à esquerda */}
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={handleVoltar}
          style={({ pressed }) => [
            styles.backButton,
            {
              backgroundColor: pressed ? tema.surfaceAlt : tema.surface,
              borderColor: tema.border,
            },
          ]}
        >
          <Text style={[styles.backButtonText, { color: tema.textPrimary }]}>
            {'< VOLTAR'}
          </Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: tema.textPrimary }]}>
          CONFIGURAR PARTIDA
        </Text>
      </View>

      {/* Seção: Jogadores / Times */}
      <Card style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: tema.textPrimary }]}>
            JOGADORES / TIMES
          </Text>
          <Badge label={`${jogadores.length}/${MAX_JOGADORES}`} color={tema.accent} />
        </View>

        <View style={styles.playersList}>
          {jogadores.map((nome, indice) => {
            const cor = CORES_JOGADORES[indice % CORES_JOGADORES.length];
            const podeRemover = jogadores.length > MIN_JOGADORES;
            const focado = indiceFocado === indice;

            return (
              <View key={indice} style={styles.playerRow}>
                <View
                  style={[
                    styles.playerColorSquare,
                    {
                      backgroundColor: cor,
                      borderColor: tema.border,
                    },
                  ]}
                />
                <TextInput
                  value={nome}
                  onChangeText={(texto) => handleAlterarNome(indice, texto)}
                  onFocus={() => setIndiceFocado(indice)}
                  onBlur={() => setIndiceFocado(null)}
                  placeholder={`Time ${indice + 1}`}
                  placeholderTextColor={tema.textSecondary}
                  maxLength={24}
                  returnKeyType="done"
                  style={[
                    styles.playerInput,
                    {
                      backgroundColor: tema.surfaceAlt,
                      borderColor: focado ? tema.accent : tema.borderMuted,
                      color: tema.textPrimary,
                    },
                  ]}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remover participante ${indice + 1}`}
                  disabled={!podeRemover}
                  onPress={() => handleRemoverJogador(indice)}
                  style={({ pressed }) => [
                    styles.removeButton,
                    {
                      backgroundColor:
                        pressed && podeRemover ? tema.danger : tema.surfaceAlt,
                      borderColor: podeRemover ? tema.danger : tema.borderMuted,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.removeButtonText,
                      {
                        color: podeRemover ? tema.textPrimary : tema.textDisabled,
                      },
                    ]}
                  >
                    X
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>

        <Button
          label="+ Adicionar participante"
          variant="secondary"
          fullWidth
          disabled={jogadores.length >= MAX_JOGADORES}
          onPress={handleAdicionarJogador}
        />
      </Card>

      {/* Seção: Categorias */}
      <Card style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: tema.textPrimary }]}>
            CATEGORIAS
          </Text>
          <Badge label={`${totalCartasSelecionadas} cartas`} color={tema.accent} />
        </View>

        <View style={styles.categoriesGrid}>
          {CATEGORIAS_META.map((cat) => {
            const selecionada = categoriasAtivas.includes(cat.id);
            const temaCat = TEMAS[cat.id];
            const qtd = contagemPorCategoria[cat.id];

            return (
              <Pressable
                key={cat.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selecionada }}
                onPress={() => handleAlternarCategoria(cat.id)}
                style={[
                  styles.categoryBlock,
                  {
                    backgroundColor: selecionada ? tema.surface : tema.bg,
                    borderColor: selecionada ? tema.border : tema.borderMuted,
                    borderWidth: selecionada ? borders.thick : borders.regular,
                  },
                ]}
              >
                {/* Amostra lateral sólida: cores reais quando ativa, neutra quando desligada */}
                <View
                  style={[
                    styles.categorySwatch,
                    {
                      backgroundColor: selecionada ? temaCat.bg : tema.borderMuted,
                      borderRightColor: selecionada ? tema.border : tema.borderMuted,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.categorySwatchAccent,
                      {
                        backgroundColor: selecionada ? temaCat.accent : tema.borderMuted,
                      },
                    ]}
                  />
                </View>

                <View style={styles.categoryContent}>
                  <View style={styles.categoryTextCol}>
                    <Text
                      style={[
                        styles.categoryLabel,
                        { color: selecionada ? tema.textPrimary : tema.textDisabled },
                      ]}
                    >
                      {cat.label}
                    </Text>
                    <Text
                      style={[
                        styles.categoryCount,
                        { color: selecionada ? tema.textSecondary : tema.textDisabled },
                      ]}
                    >
                      {qtd} CARTAS
                    </Text>
                  </View>

                  {/* Selo explícito ATIVA / OFF */}
                  <View
                    style={[
                      styles.statusPill,
                      {
                        backgroundColor: selecionada ? tema.accent : tema.surfaceAlt,
                        borderColor: selecionada ? tema.border : tema.borderMuted,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusPillText,
                        { color: selecionada ? tema.textOnAccent : tema.textDisabled },
                      ]}
                    >
                      {selecionada ? 'ATIVA' : 'OFF'}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>

        {avisoCategoria ? (
          <Text style={[styles.warningText, { color: tema.accent }]}>
            {avisoCategoria}
          </Text>
        ) : null}
      </Card>

      {/* Seção: Fim de Jogo */}
      <Card style={styles.sectionCard}>
        <Text style={[styles.sectionTitle, { color: tema.textPrimary }]}>
          FIM DE JOGO
        </Text>

        {/* Seletor segmentado reto */}
        <View
          style={[
            styles.segmentedControl,
            {
              backgroundColor: tema.surfaceAlt,
              borderColor: tema.border,
            },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            onPress={() => setModoFim('pontuacao')}
            style={[
              styles.segmentButton,
              modoFim === 'pontuacao' && { backgroundColor: tema.accent },
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                {
                  color:
                    modoFim === 'pontuacao' ? tema.textOnAccent : tema.textPrimary,
                },
              ]}
            >
              POR PONTOS
            </Text>
          </Pressable>

          <View style={[styles.segmentDivider, { backgroundColor: tema.border }]} />

          <Pressable
            accessibilityRole="button"
            onPress={() => setModoFim('rodadas')}
            style={[
              styles.segmentButton,
              modoFim === 'rodadas' && { backgroundColor: tema.accent },
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                {
                  color:
                    modoFim === 'rodadas' ? tema.textOnAccent : tema.textPrimary,
                },
              ]}
            >
              POR RODADAS
            </Text>
          </Pressable>
        </View>

        {/* Stepper com botões quadrados e sombra dura leve */}
        <View style={styles.stepperRow}>
          <View style={styles.stepperBtnWrap}>
            {valorMetaAtual > minMeta ? (
              <View
                pointerEvents="none"
                style={[styles.stepperShadow, { backgroundColor: tema.shadow }]}
              />
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Diminuir meta"
              disabled={valorMetaAtual <= minMeta}
              onPress={() => handleAjustarMeta(-1)}
              style={({ pressed }) => [
                styles.stepperButton,
                {
                  backgroundColor:
                    valorMetaAtual <= minMeta ? tema.surfaceAlt : tema.surface,
                  borderColor:
                    valorMetaAtual <= minMeta ? tema.borderMuted : tema.border,
                },
                pressed && valorMetaAtual > minMeta && styles.stepperPressed,
              ]}
            >
              <Text
                style={[
                  styles.stepperButtonText,
                  {
                    color:
                      valorMetaAtual <= minMeta
                        ? tema.textSecondary
                        : tema.textPrimary,
                  },
                ]}
              >
                -
              </Text>
            </Pressable>
          </View>

          <View style={styles.stepperValueBox}>
            <Text style={[styles.stepperValue, { color: tema.textPrimary }]}>
              {valorMetaAtual}
            </Text>
            <Text style={[styles.stepperUnit, { color: tema.textSecondary }]}>
              {modoFim === 'pontuacao' ? 'PONTOS PARA VENCER' : 'RODADAS NO TOTAL'}
            </Text>
          </View>

          <View style={styles.stepperBtnWrap}>
            {valorMetaAtual < maxMeta ? (
              <View
                pointerEvents="none"
                style={[styles.stepperShadow, { backgroundColor: tema.shadow }]}
              />
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Aumentar meta"
              disabled={valorMetaAtual >= maxMeta}
              onPress={() => handleAjustarMeta(1)}
              style={({ pressed }) => [
                styles.stepperButton,
                {
                  backgroundColor:
                    valorMetaAtual >= maxMeta ? tema.surfaceAlt : tema.surface,
                  borderColor:
                    valorMetaAtual >= maxMeta ? tema.borderMuted : tema.border,
                },
                pressed && valorMetaAtual < maxMeta && styles.stepperPressed,
              ]}
            >
              <Text
                style={[
                  styles.stepperButtonText,
                  {
                    color:
                      valorMetaAtual >= maxMeta
                        ? tema.textSecondary
                        : tema.textPrimary,
                  },
                ]}
              >
                +
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Atalhos rápidos */}
        <View style={styles.quickValuesRow}>
          {chipsRapidos.map((valor) => {
            const ativo = valorMetaAtual === valor;
            return (
              <Pressable
                key={valor}
                accessibilityRole="button"
                onPress={() =>
                  modoFim === 'pontuacao'
                    ? setPontuacaoAlvo(valor)
                    : setTotalRodadas(valor)
                }
                style={[
                  styles.quickChip,
                  {
                    backgroundColor: ativo ? tema.accent : tema.surfaceAlt,
                    borderColor: ativo ? tema.border : tema.borderMuted,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.quickChipText,
                    { color: ativo ? tema.textOnAccent : tema.textPrimary },
                  ]}
                >
                  {valor}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    marginBottom: spacing.md,
  },
  backButton: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 4,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
  },
  backButtonText: {
    fontFamily: fonts.extraBold,
    fontSize: 14,
    lineHeight: 16,
    letterSpacing: 0.8,
  },
  headerTitle: {
    fontFamily: fonts.extraBold,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: 0.8,
  },
  sectionCard: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fonts.extraBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 0.8,
  },
  playersList: {
    gap: spacing.sm,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  playerColorSquare: {
    width: 16,
    height: 16,
    borderRadius: sportRadii.none,
    borderWidth: borders.regular,
  },
  playerInput: {
    flex: 1,
    height: 44,
    paddingHorizontal: spacing.sm + 4,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
    fontSize: 16,
    fontWeight: '600',
  },
  removeButton: {
    width: 42,
    height: 44,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonText: {
    fontFamily: fonts.extraBold,
    fontSize: 16,
    lineHeight: 18,
  },
  categoriesGrid: {
    gap: spacing.sm,
  },
  categoryBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 64,
    borderRadius: sportRadii.xs,
    overflow: 'hidden',
  },
  categorySwatch: {
    width: 18,
    height: 64,
    borderRightWidth: borders.regular,
    justifyContent: 'flex-end',
  },
  categorySwatchAccent: {
    height: 24,
    width: 18,
  },
  categoryContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
  },
  categoryTextCol: {
    gap: 2,
  },
  categoryLabel: {
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  categoryCount: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.8,
  },
  statusPill: {
    minWidth: 58,
    height: 28,
    paddingHorizontal: spacing.sm,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPillText: {
    fontFamily: fonts.extraBold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.8,
  },
  warningText: {
    ...sportTypography.caption,
    fontWeight: '700',
  },
  segmentedControl: {
    flexDirection: 'row',
    borderRadius: sportRadii.xs,
    borderWidth: borders.thick,
    overflow: 'hidden',
  },
  segmentButton: {
    flex: 1,
    paddingVertical: spacing.sm + 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentDivider: {
    width: borders.thick,
  },
  segmentText: {
    fontFamily: fonts.extraBold,
    fontSize: 15,
    lineHeight: 18,
    letterSpacing: 0.8,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  stepperBtnWrap: {
    position: 'relative',
    paddingRight: hardShadow.sm.x,
    paddingBottom: hardShadow.sm.y,
  },
  stepperShadow: {
    position: 'absolute',
    top: hardShadow.sm.y,
    left: hardShadow.sm.x,
    right: 0,
    bottom: 0,
    borderRadius: sportRadii.xs,
  },
  stepperButton: {
    width: 48,
    height: 48,
    borderRadius: sportRadii.xs,
    borderWidth: borders.thick,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperPressed: {
    transform: [{ translateX: hardShadow.sm.x }, { translateY: hardShadow.sm.y }],
  },
  stepperButtonText: {
    fontFamily: fonts.extraBold,
    fontSize: 26,
    lineHeight: 28,
  },
  stepperValueBox: {
    flex: 1,
    alignItems: 'center',
  },
  stepperValue: {
    ...sportTypography.digitalDigit,
    fontSize: 34,
    lineHeight: 42,
  },
  stepperUnit: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 17,
    letterSpacing: 0.8,
  },
  quickValuesRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  quickChip: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
    alignItems: 'center',
  },
  quickChipText: {
    fontFamily: fonts.extraBold,
    fontSize: 16,
    lineHeight: 20,
    fontVariant: ['tabular-nums'],
  },
});
