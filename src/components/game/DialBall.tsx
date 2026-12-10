import Svg, { Circle, Line, Path, Polygon } from 'react-native-svg';
import type { TemaId } from '../../theme/tokens';

export interface DialBallProps {
  temaId: TemaId;
  tamanho?: number;
}

/**
 * Bola/marcador geométrico sólido em SVG posicionado na ponta do ponteiro do dial.
 */
export function DialBall({ temaId, tamanho = 22 }: DialBallProps) {
  if (temaId === 'futebol') {
    return (
      <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
        <Circle
          cx={12}
          cy={12}
          r={10}
          fill="#F8FAF7"
          stroke="#111812"
          strokeWidth={2.5}
        />
        {/* Linhas radiais simples até a borda */}
        <Line x1={12} y1={7.2} x2={12} y2={2.5} stroke="#111812" strokeWidth={1.6} />
        <Line x1={16.5} y1={10.5} x2={21} y2={8.8} stroke="#111812" strokeWidth={1.6} />
        <Line x1={14.8} y1={15.8} x2={17.8} y2={20} stroke="#111812" strokeWidth={1.6} />
        <Line x1={9.2} y1={15.8} x2={6.2} y2={20} stroke="#111812" strokeWidth={1.6} />
        <Line x1={7.5} y1={10.5} x2={3} y2={8.8} stroke="#111812" strokeWidth={1.6} />
        {/* Pentágono central */}
        <Polygon
          points="12,7.2 16.5,10.5 14.8,15.8 9.2,15.8 7.5,10.5"
          fill="#111812"
        />
      </Svg>
    );
  }

  if (temaId === 'basquete') {
    return (
      <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
        <Circle
          cx={12}
          cy={12}
          r={10}
          fill="#D9480F"
          stroke="#1E1610"
          strokeWidth={2.5}
        />
        {/* Costura vertical e horizontal */}
        <Line x1={12} y1={2.5} x2={12} y2={21.5} stroke="#1E1610" strokeWidth={1.6} />
        <Line x1={2.5} y1={12} x2={21.5} y2={12} stroke="#1E1610" strokeWidth={1.6} />
        {/* Arcos laterais */}
        <Path
          d="M 5.6 5.2 C 9.2 8.2 9.2 15.8 5.6 18.8"
          fill="none"
          stroke="#1E1610"
          strokeWidth={1.6}
        />
        <Path
          d="M 18.4 5.2 C 14.8 8.2 14.8 15.8 18.4 18.8"
          fill="none"
          stroke="#1E1610"
          strokeWidth={1.6}
        />
      </Svg>
    );
  }

  // Tema 'geral': esfera de placar esportivo
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Circle
        cx={12}
        cy={12}
        r={10}
        fill="#F59E0B"
        stroke="#111111"
        strokeWidth={2.5}
      />
      <Circle
        cx={12}
        cy={12}
        r={4.6}
        fill="#F7F6F0"
        stroke="#111111"
        strokeWidth={1.8}
      />
    </Svg>
  );
}
