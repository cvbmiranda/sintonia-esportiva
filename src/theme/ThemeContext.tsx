import { createContext, useContext, type ReactNode } from 'react';
import { obterTemaPorCategoria, TEMAS, type TemaEsportivo, type TemaId } from './tokens';

const ThemeContext = createContext<TemaEsportivo>(TEMAS.geral);

export interface ThemeProviderProps {
  tema?: TemaId;
  temaInicial?: TemaId;
  children: ReactNode;
}

/**
 * Fornece o tema esportivo ativo via Context.
 * Pode ser aninhado em telas específicas (ex.: rodada de Futebol ou Basquete)
 * para sobrescrever o tema raiz sem afetar outras telas.
 */
export function ThemeProvider({ tema, temaInicial, children }: ThemeProviderProps) {
  const temaAtivo = obterTemaPorCategoria(tema ?? temaInicial ?? 'geral');

  return <ThemeContext.Provider value={temaAtivo}>{children}</ThemeContext.Provider>;
}

/**
 * Retorna o `TemaEsportivo` ativo no contexto atual (padrão `TEMAS.geral`).
 */
export function useTema(): TemaEsportivo {
  return useContext(ThemeContext);
}
