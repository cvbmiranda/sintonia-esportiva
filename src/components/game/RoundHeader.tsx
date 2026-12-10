import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTema } from '../../theme/ThemeContext';
import { borders, fonts, spacing, sportRadii } from '../../theme/tokens';
import type { ConfiguracaoPartida, Jogador } from '../../types/game';
import { formatarRotuloRodada } from '../../utils/format';
import { Badge } from '../ui/Badge';

export interface RoundHeaderProps {
  numeroRodada: number;
  config: ConfiguracaoPartida;
  jogador: Jogador;
  prefixoJogador?: string;
}

/**
 * Barra superior padronizada das telas de rodada.
 * Ancora `< INÍCIO` à esquerda para manter a quina superior direita livre.
 */
export function RoundHeader({
  numeroRodada,
  config,
  jogador,
  prefixoJogador,
}: RoundHeaderProps) {
  const tema = useTema();
  const rotuloRodada = formatarRotuloRodada(numeroRodada, config);
  const textoJogador = prefixoJogador
    ? `${prefixoJogador} ${jogador.nome}`
    : jogador.nome;

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.replace('/' as Href)}
        style={({ pressed }) => [
          styles.homeButton,
          {
            backgroundColor: pressed ? tema.surfaceAlt : tema.surface,
            borderColor: tema.border,
          },
        ]}
      >
        <Text style={[styles.homeButtonText, { color: tema.textPrimary }]}>
          {'< INÍCIO'}
        </Text>
      </Pressable>

      <View style={styles.infoGroup}>
        <Badge label={rotuloRodada} color={tema.accent} style={styles.roundBadge} />

        <View
          style={[
            styles.playerPlaque,
            {
              backgroundColor: tema.surface,
              borderColor: tema.border,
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
            style={[styles.playerName, { color: tema.textPrimary }]}
            numberOfLines={1}
          >
            {textoJogador}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm + 4,
  },
  homeButton: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 3,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
  },
  homeButtonText: {
    fontFamily: fonts.extraBold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.8,
  },
  infoGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs + 2,
    flexWrap: 'wrap',
  },
  roundBadge: {
    paddingVertical: 3,
    paddingHorizontal: spacing.sm,
  },
  playerPlaque: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
    maxWidth: 150,
  },
  playerSquare: {
    width: 10,
    height: 10,
    borderRadius: sportRadii.none,
    borderWidth: 1.5,
  },
  playerName: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    flexShrink: 1,
  },
});
