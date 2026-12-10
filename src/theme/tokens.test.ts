import { describe, expect, it } from 'vitest';
import { obterTemaPorCategoria, TEMAS, type TemaId } from './tokens';

const HEX_SOLIDO_REGEX = /^#[0-9A-Fa-f]{6}$/;

describe('tokens.ts — temas esportivos', () => {
  const ids: TemaId[] = ['futebol', 'basquete', 'geral'];

  it('define todas as cores dos 3 temas em hex sólido de 6 dígitos (sem rgba ou alpha)', () => {
    for (const id of ids) {
      const tema = TEMAS[id];
      expect(tema.id).toBe(id);

      const camposCor = [
        tema.bg,
        tema.bgPattern,
        tema.courtLine,
        tema.surface,
        tema.surfaceAlt,
        tema.border,
        tema.borderMuted,
        tema.textPrimary,
        tema.textSecondary,
        tema.textDisabled,
        tema.accent,
        tema.textOnAccent,
        tema.shadow,
        tema.danger,
        tema.pointer,
        tema.faixas.em_cheio,
        tema.faixas.perto,
        tema.faixas.mais_ou_menos,
        tema.faixas.longe,
      ];

      for (const cor of camposCor) {
        expect(cor).toMatch(HEX_SOLIDO_REGEX);
      }
    }
  });

  it('obterTemaPorCategoria retorna o tema correspondente e usa geral como fallback', () => {
    expect(obterTemaPorCategoria('futebol')).toBe(TEMAS.futebol);
    expect(obterTemaPorCategoria('basquete')).toBe(TEMAS.basquete);
    expect(obterTemaPorCategoria('geral')).toBe(TEMAS.geral);
    expect(obterTemaPorCategoria(undefined)).toBe(TEMAS.geral);
  });
});
