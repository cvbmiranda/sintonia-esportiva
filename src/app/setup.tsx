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
import { categoriaColors, colors, radii, spacing, typography } from '../theme/tokens';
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
const RODADAS_RAPIDAS = [4, 8, 12, 16] as const;

const CATEGORIAS_META: { id: CategoriaCarta; label: string }[] = [
  { id: 'futebol', label: 'Futebol' },
  { id: 'basquete', label: 'Basquete' },
  { id: 'geral', label: 'Geral Esportivo' },
];

const BARALHO = cardsJson as Carta[];

export default function SetupScreen() {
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
      {/* Cabeçalho */}
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={handleVoltar}
          style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
        >
          <Text style={styles.backButtonText}>‹ Voltar</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Configurar Partida</Text>
      </View>

      {/* Seção: Jogadores / Times */}
      <Card style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Jogadores / Times</Text>
          <Badge
            label={`${jogadores.length}/${MAX_JOGADORES}`}
            color={colors.primary}
          />
        </View>

        <View style={styles.playersList}>
          {jogadores.map((nome, indice) => {
            const cor = CORES_JOGADORES[indice % CORES_JOGADORES.length];
            const podeRemover = jogadores.length > MIN_JOGADORES;

            return (
              <View key={indice} style={styles.playerRow}>
                <View style={[styles.playerColorDot, { backgroundColor: cor }]} />
                <TextInput
                  value={nome}
                  onChangeText={(texto) => handleAlterarNome(indice, texto)}
                  placeholder={`Time ${indice + 1}`}
                  placeholderTextColor={colors.textMuted}
                  maxLength={24}
                  returnKeyType="done"
                  style={styles.playerInput}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remover participante ${indice + 1}`}
                  disabled={!podeRemover}
                  onPress={() => handleRemoverJogador(indice)}
                  style={({ pressed }) => [
                    styles.removeButton,
                    !podeRemover && styles.removeButtonDisabled,
                    pressed && podeRemover && styles.removeButtonPressed,
                  ]}
                >
                  <Text style={styles.removeButtonText}>✕</Text>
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
          <Text style={styles.sectionTitle}>Categorias</Text>
          <Badge
            label={`${totalCartasSelecionadas} cartas`}
            color={colors.secondary}
          />
        </View>

        <View style={styles.categoriesGrid}>
          {CATEGORIAS_META.map((cat) => {
            const selecionada = categoriasAtivas.includes(cat.id);
            const corCategoria = categoriaColors[cat.id];
            const qtd = contagemPorCategoria[cat.id];

            return (
              <Pressable
                key={cat.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selecionada }}
                onPress={() => handleAlternarCategoria(cat.id)}
                style={({ pressed }) => [
                  styles.categoryChip,
                  selecionada && {
                    backgroundColor: `${corCategoria}22`,
                    borderColor: corCategoria,
                  },
                  pressed && styles.chipPressed,
                ]}
              >
                <View style={styles.categoryChipLeft}>
                  <View
                    style={[
                      styles.categoryDot,
                      {
                        backgroundColor: selecionada ? corCategoria : colors.textMuted,
                      },
                    ]}
                  />
                  <Text
                    style={[
                      styles.categoryLabel,
                      selecionada && { color: colors.textPrimary },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.categoryCount,
                    selecionada && { color: corCategoria },
                  ]}
                >
                  {qtd} cartas
                </Text>
              </Pressable>
            );
          })}
        </View>

        {avisoCategoria ? (
          <Text style={styles.warningText}>{avisoCategoria}</Text>
        ) : null}
      </Card>

      {/* Seção: Fim de Jogo */}
      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Fim de Jogo</Text>

        <View style={styles.segmentedControl}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setModoFim('pontuacao')}
            style={[
              styles.segmentButton,
              modoFim === 'pontuacao' && styles.segmentButtonActive,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                modoFim === 'pontuacao' && styles.segmentTextActive,
              ]}
            >
              Por pontos
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => setModoFim('rodadas')}
            style={[
              styles.segmentButton,
              modoFim === 'rodadas' && styles.segmentButtonActive,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                modoFim === 'rodadas' && styles.segmentTextActive,
              ]}
            >
              Por rodadas
            </Text>
          </Pressable>
        </View>

        <View style={styles.stepperRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Diminuir meta"
            disabled={valorMetaAtual <= minMeta}
            onPress={() => handleAjustarMeta(-1)}
            style={({ pressed }) => [
              styles.stepperButton,
              valorMetaAtual <= minMeta && styles.stepperButtonDisabled,
              pressed && valorMetaAtual > minMeta && styles.chipPressed,
            ]}
          >
            <Text style={styles.stepperButtonText}>−</Text>
          </Pressable>

          <View style={styles.stepperValueBox}>
            <Text style={styles.stepperValue}>{valorMetaAtual}</Text>
            <Text style={styles.stepperUnit}>
              {modoFim === 'pontuacao' ? 'pontos para vencer' : 'rodadas no total'}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Aumentar meta"
            disabled={valorMetaAtual >= maxMeta}
            onPress={() => handleAjustarMeta(1)}
            style={({ pressed }) => [
              styles.stepperButton,
              valorMetaAtual >= maxMeta && styles.stepperButtonDisabled,
              pressed && valorMetaAtual < maxMeta && styles.chipPressed,
            ]}
          >
            <Text style={styles.stepperButtonText}>+</Text>
          </Pressable>
        </View>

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
                style={({ pressed }) => [
                  styles.quickChip,
                  ativo && styles.quickChipActive,
                  pressed && styles.chipPressed,
                ]}
              >
                <Text
                  style={[styles.quickChipText, ativo && styles.quickChipTextActive]}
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
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backButtonPressed: {
    backgroundColor: colors.surfaceElevated,
  },
  backButtonText: {
    fontSize: typography.caption.fontSize + 1,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  headerTitle: {
    fontSize: typography.title.fontSize,
    lineHeight: typography.title.lineHeight,
    fontWeight: typography.title.fontWeight,
    color: colors.textPrimary,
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
    fontSize: typography.subtitle.fontSize,
    lineHeight: typography.subtitle.lineHeight,
    fontWeight: typography.subtitle.fontWeight,
    color: colors.textPrimary,
  },
  playersList: {
    gap: spacing.sm,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  playerColorDot: {
    width: 14,
    height: 14,
    borderRadius: radii.full,
  },
  playerInput: {
    flex: 1,
    height: 44,
    paddingHorizontal: spacing.sm + 4,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textPrimary,
    fontSize: typography.body.fontSize,
  },
  removeButton: {
    width: 40,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  removeButtonDisabled: {
    opacity: 0.3,
  },
  removeButtonPressed: {
    backgroundColor: `${colors.danger}33`,
    borderColor: colors.danger,
  },
  removeButtonText: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '700',
  },
  categoriesGrid: {
    gap: spacing.sm,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryChipLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  categoryDot: {
    width: 10,
    height: 10,
    borderRadius: radii.full,
  },
  categoryLabel: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  categoryCount: {
    fontSize: typography.caption.fontSize,
    fontWeight: '700',
    color: colors.textMuted,
  },
  warningText: {
    fontSize: typography.caption.fontSize,
    color: colors.warning,
    fontWeight: '600',
  },
  segmentedControl: {
    flexDirection: 'row',
    padding: spacing.xs,
    borderRadius: radii.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentButtonActive: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  segmentText: {
    fontSize: typography.caption.fontSize + 1,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  stepperButton: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperButtonDisabled: {
    opacity: 0.35,
  },
  stepperButtonText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 28,
  },
  stepperValueBox: {
    flex: 1,
    alignItems: 'center',
  },
  stepperValue: {
    fontSize: typography.display.fontSize,
    lineHeight: typography.display.lineHeight,
    fontWeight: typography.display.fontWeight,
    color: colors.textPrimary,
  },
  stepperUnit: {
    fontSize: typography.caption.fontSize,
    color: colors.textSecondary,
  },
  quickValuesRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  quickChip: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  quickChipActive: {
    backgroundColor: `${colors.primary}22`,
    borderColor: colors.primary,
  },
  quickChipText: {
    fontSize: typography.caption.fontSize + 1,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  quickChipTextActive: {
    color: colors.primary,
  },
  chipPressed: {
    opacity: 0.85,
  },
});
