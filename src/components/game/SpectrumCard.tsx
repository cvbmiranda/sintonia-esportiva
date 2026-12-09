import { StyleSheet, Text, View } from 'react-native';
import { categoriaColors, colors, radii, spacing, typography } from '../../theme/tokens';
import type { Carta, CategoriaCarta } from '../../types/game';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

const ROTULO_CATEGORIA: Record<CategoriaCarta, string> = {
  futebol: 'Futebol',
  basquete: 'Basquete',
  geral: 'Geral Esportivo',
};

export interface SpectrumCardProps {
  carta: Carta;
  compacto?: boolean;
}

export function SpectrumCard({ carta, compacto = false }: SpectrumCardProps) {
  const corCategoria = categoriaColors[carta.categoria];

  return (
    <Card elevated style={[styles.card, compacto && styles.cardCompact]}>
      <View style={styles.topRow}>
        <Badge
          label={ROTULO_CATEGORIA[carta.categoria]}
          color={corCategoria}
          style={compacto ? styles.badgeCompact : undefined}
        />
      </View>

      <View style={[styles.polesRow, compacto && styles.polesRowCompact]}>
        <View style={[styles.poleBoxLeft, compacto && styles.poleBoxCompact]}>
          <Text style={styles.arrowLabel}>← ESQUERDA</Text>
          <Text style={[styles.poleTextLeft, compacto && styles.poleTextCompact]}>
            {carta.esquerda}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={[styles.poleBoxRight, compacto && styles.poleBoxCompact]}>
          <Text style={styles.arrowLabel}>DIREITA →</Text>
          <Text style={[styles.poleTextRight, compacto && styles.poleTextCompact]}>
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
    gap: spacing.sm + 4,
  },
  polesRowCompact: {
    gap: spacing.sm,
  },
  poleBoxLeft: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm + 4,
  },
  poleBoxRight: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm + 4,
  },
  poleBoxCompact: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    gap: 2,
  },
  divider: {
    width: 2,
    borderRadius: radii.full,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  arrowLabel: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: colors.textMuted,
  },
  poleTextLeft: {
    fontSize: typography.body.fontSize,
    lineHeight: 21,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'left',
  },
  poleTextRight: {
    fontSize: typography.body.fontSize,
    lineHeight: 21,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'right',
  },
  poleTextCompact: {
    fontSize: typography.body.fontSize - 1,
    lineHeight: 19,
  },
});
