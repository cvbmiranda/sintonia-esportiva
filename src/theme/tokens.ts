import type { CategoriaCarta, FaixaPontuacao } from '../types/game';

// ============================================================================
// NOVA ARQUITETURA DE TEMAS ESPORTIVOS (REDESIGN VISUAL)
// ============================================================================

export type TemaId = CategoriaCarta;

export interface TemaEsportivo {
  id: TemaId;
  nome: string;
  statusBarStyle: 'light' | 'dark';
  bg: string;
  bgPattern: string;
  courtLine: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  borderMuted: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  textOnAccent: string;
  shadow: string;
  danger: string;
  pointer: string;
  faixas: Record<FaixaPontuacao, string>;
}

/**
 * Paletas sólidas (sem alpha/translucidez) dos 3 temas esportivos.
 */
export const TEMAS: Record<TemaId, TemaEsportivo> = {
  futebol: {
    id: 'futebol',
    nome: 'Futebol',
    statusBarStyle: 'light',
    bg: '#19592E',
    bgPattern: '#144C26',
    courtLine: '#EEF2EC',
    surface: '#103B1E',
    surfaceAlt: '#0B2B15',
    border: '#EEF2EC',
    borderMuted: '#2F7A47',
    textPrimary: '#F8FAF7',
    textSecondary: '#BBD2C1',
    accent: '#EAB308',
    textOnAccent: '#111812',
    shadow: '#071D0E',
    danger: '#DC2626',
    pointer: '#F8FAF7',
    faixas: {
      em_cheio: '#FACC15',
      perto: '#CA8A04',
      mais_ou_menos: '#854D0E',
      longe: '#0B2B15',
    },
  },
  basquete: {
    id: 'basquete',
    nome: 'Basquete',
    statusBarStyle: 'dark',
    bg: '#C99355',
    bgPattern: '#BA8244',
    courtLine: '#F5EDE0',
    surface: '#F5EDE0',
    surfaceAlt: '#E8DAC4',
    border: '#1E1610',
    borderMuted: '#8C6843',
    textPrimary: '#1E1610',
    textSecondary: '#5C4938',
    accent: '#D9480F',
    textOnAccent: '#FFFDF9',
    shadow: '#1E1610',
    danger: '#DC2626',
    pointer: '#1E1610',
    faixas: {
      em_cheio: '#D9480F',
      perto: '#EA7B47',
      mais_ou_menos: '#F2B08A',
      longe: '#E8DAC4',
    },
  },
  geral: {
    id: 'geral',
    nome: 'Geral Esportivo',
    statusBarStyle: 'light',
    bg: '#111111',
    bgPattern: '#1B1B1B',
    courtLine: '#2E2E2E',
    surface: '#1D1D1D',
    surfaceAlt: '#282828',
    border: '#E8E6DF',
    borderMuted: '#3D3D3D',
    textPrimary: '#F7F6F0',
    textSecondary: '#A8A59B',
    accent: '#F59E0B',
    textOnAccent: '#111111',
    shadow: '#000000',
    danger: '#DC2626',
    pointer: '#F7F6F0',
    faixas: {
      em_cheio: '#F59E0B',
      perto: '#B45309',
      mais_ou_menos: '#78350F',
      longe: '#282828',
    },
  },
};

/**
 * Retorna o tema esportivo correspondente à categoria informada,
 * usando `TEMAS.geral` como padrão quando indefinida.
 */
export function obterTemaPorCategoria(categoria?: CategoriaCarta): TemaEsportivo {
  if (!categoria) {
    return TEMAS.geral;
  }
  return TEMAS[categoria] ?? TEMAS.geral;
}

/**
 * Famílias de fonte Barlow Condensed carregadas no root layout.
 */
export const fonts = {
  semiBold: 'BarlowCondensed-SemiBold',
  bold: 'BarlowCondensed-Bold',
  extraBold: 'BarlowCondensed-ExtraBold',
} as const;

/**
 * Espessuras de borda do sistema gráfico esportivo.
 */
export const borders = {
  regular: 2,
  thick: 3,
} as const;

/**
 * Deslocamentos de sombra dura (hard offset shadow) sem blur.
 */
export const hardShadow = {
  sm: { x: 2, y: 2 },
  md: { x: 4, y: 4 },
} as const;

/**
 * Raios de canto retos/esportivos.
 */
export const sportRadii = {
  none: 0,
  xs: 2,
  sm: 4,
} as const;

/**
 * Escala tipográfica esportiva: Barlow Condensed em placar/títulos/botões/cartas
 * e fonte do sistema em corpo e legendas.
 */
export const sportTypography = {
  scoreboard: {
    fontFamily: fonts.extraBold,
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: 0.5,
    fontVariant: ['tabular-nums'] as ['tabular-nums'],
  },
  display: {
    fontFamily: fonts.extraBold,
    fontSize: 34,
    lineHeight: 36,
    letterSpacing: 1.2,
    textTransform: 'uppercase' as const,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: 0.6,
    textTransform: 'uppercase' as const,
  },
  cardExtreme: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 0.3,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.8,
    textTransform: 'uppercase' as const,
  },
  body: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '400' as const,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500' as const,
  },
} as const;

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

// ============================================================================
// EXPORTS LEGADOS (MANTIDOS TEMPORARIAMENTE ATÉ A REFATORAÇÃO DO PASSO 2+)
// ============================================================================

/**
 * @deprecated Substituído por `TEMAS` e `useTema()` na nova arquitetura de temas esportivos.
 */
export const colors = {
  background: '#0B1120',
  surface: '#151F32',
  surfaceElevated: '#1E293B',
  border: '#2B3B55',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  textOnAccent: '#07130B',
  primary: '#22C55E',
  primaryPressed: '#16A34A',
  secondary: '#F97316',
  danger: '#EF4444',
  warning: '#FACC15',
} as const;

/**
 * @deprecated Substituído por `tema.faixas` em `TEMAS` / `useTema()`.
 */
export const faixaColors: Record<FaixaPontuacao, string> = {
  em_cheio: '#FACC15',
  perto: '#F97316',
  mais_ou_menos: '#38BDF8',
  longe: '#334155',
};

/**
 * @deprecated Substituído por `TEMAS[categoria]` / `obterTemaPorCategoria()`.
 */
export const categoriaColors: Record<CategoriaCarta, string> = {
  futebol: '#22C55E',
  basquete: '#F97316',
  geral: '#38BDF8',
};

/**
 * @deprecated Substituído por `sportRadii`.
 */
export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

/**
 * @deprecated Substituído por `sportTypography`.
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
