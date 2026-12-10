import { StyleSheet, Text, View } from 'react-native';
import { useTema } from '../../theme/ThemeContext';
import {
  borders,
  fonts,
  spacing,
  sportRadii,
  sportTypography,
} from '../../theme/tokens';
import type { Carta, CategoriaCarta } from '../../types/game';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

const ROTULO_CATEGORIA: Record<CategoriaCarta, string> = {
  futebol: 'FUTEBOL',
  basquete: 'BASQUETE',
  geral: 'GERAL ESPORTIVO',
};

export interface SpectrumCardProps {
  carta: Carta;
  compacto?: boolean;
}

export function SpectrumCard({ carta, compacto = false }: SpectrumCardProps) {
  const tema = useTema();

  return (
    <Card style={[styles.card, compacto && styles.cardCompact]}>
      <View style={styles.topRow}>
        <Badge
          label={ROTULO_CATEGORIA[carta.categoria]}
          color={tema.accent}
          style={compacto ? styles.badgeCompact : undefined}
        />
      </View>

      <View style={[styles.polesRow, compacto && styles.polesRowCompact]}>
        <View
          style={[
            styles.poleBoxLeft,
            compacto && styles.poleBoxCompact,
            {
              backgroundColor: tema.surfaceAlt,
              borderColor: tema.borderMuted,
            },
          ]}
        >
          <Text style={[styles.arrowLabel, { color: tema.textSecondary }]}>
            ← ESQUERDA
          </Text>
          <Text
            numberOfLines={3}
            adjustsFontSizeToFit
            minimumFontScale={0.82}
            style={[
              styles.poleTextLeft,
              compacto && styles.poleTextCompact,
              { color: tema.textPrimary },
            ]}
          >
            {carta.esquerda}
          </Text>
        </View>

        <View style={[styles.divider, { backgroundColor: tema.border }]} />

        <View
          style={[
            styles.poleBoxRight,
            compacto && styles.poleBoxCompact,
            {
              backgroundColor: tema.surfaceAlt,
              borderColor: tema.borderMuted,
            },
          ]}
        >
          <Text style={[styles.arrowLabel, { color: tema.textSecondary }]}>
            DIREITA →
          </Text>
          <Text
            numberOfLines={3}
            adjustsFontSizeToFit
            minimumFontScale={0.82}
            style={[
              styles.poleTextRight,
              compacto && styles.poleTextCompact,
              { color: tema.textPrimary },
            ]}
          >
            {carta.direita}
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm + 4,
    padding: spacing.md,
  },
  cardCompact: {
    gap: spacing.sm,
    padding: spacing.sm + 2,
  },
  badgeCompact: {
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
  },
  topRow: {
    alignItems: 'center',
  },
  polesRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.sm + 2,
  },
  polesRowCompact: {
    gap: spacing.sm,
  },
  poleBoxLeft: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm + 4,
  },
  poleBoxRight: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm + 4,
  },
  poleBoxCompact: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    gap: 2,
  },
  divider: {
    width: borders.regular,
    marginVertical: spacing.xs,
  },
  arrowLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  poleTextLeft: {
    ...sportTypography.cardExtreme,
    textAlign: 'left',
  },
  poleTextRight: {
    ...sportTypography.cardExtreme,
    textAlign: 'right',
  },
  poleTextCompact: {
    fontSize: 18,
    lineHeight: 21,
  },
});
