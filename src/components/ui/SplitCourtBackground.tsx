import { useId, useState } from 'react';
import {
  StyleSheet,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  Line,
  Polygon,
  Rect,
} from 'react-native-svg';
import { TEMAS } from '../../theme/tokens';

/**
 * Fundo geométrico dividido na diagonal (topo-direito para base-esquerda):
 * - Metade superior esquerda: gramado de futebol (TEMAS.futebol)
 * - Metade inferior direita: parquet de basquete (TEMAS.basquete)
 * - Faixa divisória diagonal sólida (TEMAS.geral)
 */
export function SplitCourtBackground() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const clipFutebolId = `clipFutebol-${uid}`;
  const clipBasqueteId = `clipBasquete-${uid}`;

  const janela = useWindowDimensions();
  const [tamanho, setTamanho] = useState({
    width: janela.width,
    height: janela.height,
  });

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setTamanho({ width, height });
    }
  };

  const w = Math.max(tamanho.width, 1);
  const h = Math.max(tamanho.height, 1);

  const fut = TEMAS.futebol;
  const bas = TEMAS.basquete;
  const ger = TEMAS.geral;

  // Gramado (listras horizontais)
  const alturaFaixa = 64;
  const qtdFaixas = Math.ceil(h / alturaFaixa) + 1;

  // Parquet (tábuas verticais alternadas)
  const larguraColuna = 46;
  const alturaTabua = 96;
  const colunas = Math.ceil(w / larguraColuna) + 1;
  const linhas = Math.ceil(h / alturaTabua) + 2;

  const tabuas: { x: number; y: number; alt: boolean }[] = [];
  for (let col = 0; col < colunas; col += 1) {
    const offsetY = col % 2 === 0 ? 0 : -(alturaTabua / 2);
    for (let row = 0; row < linhas; row += 1) {
      tabuas.push({
        x: col * larguraColuna,
        y: row * alturaTabua + offsetY,
        alt: (col + row) % 2 === 1,
      });
    }
  }

  return (
    <View
      pointerEvents="none"
      onLayout={handleLayout}
      style={[StyleSheet.absoluteFill, { backgroundColor: ger.bg }]}
    >
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <Defs>
          <ClipPath id={clipFutebolId}>
            <Polygon points={`0,0 ${w},0 0,${h}`} />
          </ClipPath>
          <ClipPath id={clipBasqueteId}>
            <Polygon points={`${w},0 ${w},${h} 0,${h}`} />
          </ClipPath>
        </Defs>

        {/* Lado superior esquerdo: Futebol */}
        <G clipPath={`url(#${clipFutebolId})`}>
          {Array.from({ length: qtdFaixas }).map((_, idx) => (
            <Rect
              key={`fut-${idx}`}
              x={0}
              y={idx * alturaFaixa}
              width={w}
              height={alturaFaixa}
              fill={idx % 2 === 0 ? fut.bg : fut.bgPattern}
            />
          ))}

          {/* Marcações secas de campo */}
          <Rect
            x={16}
            y={16}
            width={w - 32}
            height={h - 32}
            fill="none"
            stroke={fut.borderMuted}
            strokeWidth={2}
          />
          <Line
            x1={16}
            y1={h * 0.32}
            x2={w - 16}
            y2={h * 0.32}
            stroke={fut.borderMuted}
            strokeWidth={2}
          />
          <Circle
            cx={w * 0.34}
            cy={h * 0.32}
            r={52}
            fill="none"
            stroke={fut.borderMuted}
            strokeWidth={2}
          />
        </G>

        {/* Lado inferior direito: Basquete */}
        <G clipPath={`url(#${clipBasqueteId})`}>
          <Rect x={0} y={0} width={w} height={h} fill={bas.bg} />
          {tabuas.map((tabua, idx) => (
            <Rect
              key={`bas-${idx}`}
              x={tabua.x}
              y={tabua.y}
              width={larguraColuna}
              height={alturaTabua}
              fill={tabua.alt ? bas.bgPattern : bas.bg}
              stroke={bas.borderMuted}
              strokeWidth={1}
            />
          ))}
          <Circle
            cx={w * 0.72}
            cy={h * 0.72}
            r={56}
            fill="none"
            stroke={bas.courtLine}
            strokeWidth={2}
          />
        </G>

        {/* Faixa divisória diagonal sólida (borda clara + miolo escuro) */}
        <Line
          x1={w + 20}
          y1={-20}
          x2={-20}
          y2={h + 20}
          stroke={ger.border}
          strokeWidth={14}
        />
        <Line
          x1={w + 20}
          y1={-20}
          x2={-20}
          y2={h + 20}
          stroke={ger.bg}
          strokeWidth={6}
        />
      </Svg>
    </View>
  );
}
