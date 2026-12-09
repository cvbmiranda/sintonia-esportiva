import { ESCALA_MAX, ESCALA_MIN, LIMITES_FAIXA } from '../../engine/scoring';
import { clamp } from '../../utils/random';

export interface IntervaloFaixa {
  inicio: number;
  fim: number;
}

export interface FaixasAlvo {
  mais_ou_menos: IntervaloFaixa;
  perto: IntervaloFaixa;
  em_cheio: IntervaloFaixa;
}

/**
 * Converte um valor na escala [0, 100] para radianos no semicírculo superior:
 * 0 -> Math.PI (extremo esquerdo)
 * 50 -> Math.PI / 2 (topo)
 * 100 -> 0 (extremo direito)
 */
export function valorParaAnguloRad(valor: number): number {
  const normalizado = clamp(valor, ESCALA_MIN, ESCALA_MAX);
  return Math.PI * (1 - normalizado / ESCALA_MAX);
}

/**
 * Converte um valor na escala [0, 100] para ângulo de rotação em graus do ponteiro vertical:
 * 0 -> -90° (esquerda)
 * 50 -> 0° (topo)
 * 100 -> +90° (direita)
 */
export function valorParaRotacaoGraus(valor: number): number {
  const normalizado = clamp(valor, ESCALA_MIN, ESCALA_MAX);
  return (normalizado / ESCALA_MAX) * 180 - 90;
}

/**
 * Converte uma coordenada de toque (x, y) relativa ao centro (cx, cy) do semicírculo
 * em um valor na escala [0, 100].
 * Se o toque ocorrer abaixo da linha de base (y > cy), trava em 0 (esquerda) ou 100 (direita).
 */
export function coordenadaParaValor(
  x: number,
  y: number,
  cx: number,
  cy: number
): number {
  const dx = x - cx;
  const dy = cy - y; // positivo para cima do pivô

  if (dy < 0) {
    return dx < 0 ? ESCALA_MIN : ESCALA_MAX;
  }

  const anguloRad = Math.atan2(dy, dx); // [0, Math.PI]
  const valor = (1 - anguloRad / Math.PI) * ESCALA_MAX;
  return clamp(valor, ESCALA_MIN, ESCALA_MAX);
}

/**
 * Calcula um ponto (x, y) sobre o arco superior a partir do centro, raio e valor [0, 100].
 */
export function pontoNoArco(
  cx: number,
  cy: number,
  raio: number,
  valor: number
): { x: number; y: number } {
  const angulo = valorParaAnguloRad(valor);
  return {
    x: cx + raio * Math.cos(angulo),
    y: cy - raio * Math.sin(angulo),
  };
}

/**
 * Gera o path SVG (`M ... A ... L ... A ... Z`) de uma fatia/setor anelar do semicírculo
 * entre `valorInicio` e `valorFim` (na escala 0..100).
 */
export function criarCaminhoSetorArco(
  cx: number,
  cy: number,
  raioExterno: number,
  raioInterno: number,
  valorInicio: number,
  valorFim: number
): string {
  const inicio = clamp(Math.min(valorInicio, valorFim), ESCALA_MIN, ESCALA_MAX);
  const fim = clamp(Math.max(valorInicio, valorFim), ESCALA_MIN, ESCALA_MAX);

  if (fim <= inicio) {
    return '';
  }

  const pExtInicio = pontoNoArco(cx, cy, raioExterno, inicio);
  const pExtFim = pontoNoArco(cx, cy, raioExterno, fim);
  const pIntFim = pontoNoArco(cx, cy, raioInterno, fim);
  const pIntInicio = pontoNoArco(cx, cy, raioInterno, inicio);

  // Como o semicírculo completo tem 180°, qualquer setor tem arco <= 180° (largeArcFlag = 0).
  const largeArcFlag = 0;

  return [
    `M ${pExtInicio.x.toFixed(2)} ${pExtInicio.y.toFixed(2)}`,
    `A ${raioExterno} ${raioExterno} 0 ${largeArcFlag} 1 ${pExtFim.x.toFixed(2)} ${pExtFim.y.toFixed(2)}`,
    `L ${pIntFim.x.toFixed(2)} ${pIntFim.y.toFixed(2)}`,
    `A ${raioInterno} ${raioInterno} 0 ${largeArcFlag} 0 ${pIntInicio.x.toFixed(2)} ${pIntInicio.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

/**
 * Retorna os intervalos [inicio, fim] clampados em [0, 100] para as três faixas pontuáveis
 * em torno do alvo secreto.
 */
export function calcularFaixasAlvo(alvo: number): FaixasAlvo {
  const centro = clamp(alvo, ESCALA_MIN, ESCALA_MAX);

  return {
    mais_ou_menos: {
      inicio: clamp(centro - LIMITES_FAIXA.mais_ou_menos, ESCALA_MIN, ESCALA_MAX),
      fim: clamp(centro + LIMITES_FAIXA.mais_ou_menos, ESCALA_MIN, ESCALA_MAX),
    },
    perto: {
      inicio: clamp(centro - LIMITES_FAIXA.perto, ESCALA_MIN, ESCALA_MAX),
      fim: clamp(centro + LIMITES_FAIXA.perto, ESCALA_MIN, ESCALA_MAX),
    },
    em_cheio: {
      inicio: clamp(centro - LIMITES_FAIXA.em_cheio, ESCALA_MIN, ESCALA_MAX),
      fim: clamp(centro + LIMITES_FAIXA.em_cheio, ESCALA_MIN, ESCALA_MAX),
    },
  };
}
