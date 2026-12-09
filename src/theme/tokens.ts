import type { CategoriaCarta, FaixaPontuacao } from '../types/game';

/**
 * Paleta principal da identidade visual "Placar de Arena" (tema escuro esportivo).
 */
export const colors = {
  // Fundos e superfícies
  background: '#0B1120',
  surface: '#151F32',
  surfaceElevated: '#1E293B',
  border: '#2B3B55',

  // Textos
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  textOnAccent: '#07130B',

  // Destaques e feedback
  primary: '#22C55E',
  primaryPressed: '#16A34A',
  secondary: '#F97316',
  danger: '#EF4444',
  warning: '#FACC15',
} as const;

/**
 * Cores associadas às faixas de pontuação no dial e na revelação.
 */
export const faixaColors: Record<FaixaPontuacao, string> = {
  em_cheio: '#FACC15',
  perto: '#F97316',
  mais_ou_menos: '#38BDF8',
  longe: '#334155',
};

/**
 * Cores de destaque por categoria esportiva.
 */
export const categoriaColors: Record<CategoriaCarta, string> = {
  futebol: '#22C55E',
  basquete: '#F97316',
  geral: '#38BDF8',
};

/**
 * Escala de espaçamentos em pixels.
 */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

/**
 * Escala de raios de borda em pixels.
 */
export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

/**
 * Escala tipográfica base para títulos, placares e rótulos.
 */
export const typography = {
  display: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800' as const,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700' as const,
  },
  subtitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500' as const,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700' as const,
  },
} as const;
