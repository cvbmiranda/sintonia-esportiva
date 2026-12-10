import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { useTema } from '../../theme/ThemeContext';
import type { TemaEsportivo } from '../../theme/tokens';

export interface CourtBackgroundProps {
  tema?: TemaEsportivo;
}

const VIEW_W = 400;
const VIEW_H = 880;

function CampoFutebol({ tema }: { tema: TemaEsportivo }) {
  const alturaFaixa = 80;
  const qtdFaixas = Math.ceil(VIEW_H / alturaFaixa);

  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Listras horizontais alternadas de gramado */}
      {Array.from({ length: qtdFaixas }).map((_, idx) => (
        <Rect
          key={idx}
          x={0}
          y={idx * alturaFaixa}
          width={VIEW_W}
          height={alturaFaixa}
          fill={idx % 2 === 0 ? tema.bg : tema.bgPattern}
        />
      ))}

      {/* Linhas secas discretas de campo */}
      <Rect
        x={18}
        y={18}
        width={VIEW_W - 36}
        height={VIEW_H - 36}
        fill="none"
        stroke={tema.borderMuted}
        strokeWidth={2}
      />
      <Line
        x1={18}
        y1={VIEW_H / 2}
        x2={VIEW_W - 18}
        y2={VIEW_H / 2}
        stroke={tema.borderMuted}
        strokeWidth={2}
      />
      <Circle
        cx={VIEW_W / 2}
        cy={VIEW_H / 2}
        r={58}
        fill="none"
        stroke={tema.borderMuted}
        strokeWidth={2}
      />
      <Circle cx={VIEW_W / 2} cy={VIEW_H / 2} r={4} fill={tema.borderMuted} />
    </Svg>
  );
}

function QuadraBasquete({ tema }: { tema: TemaEsportivo }) {
  const larguraColuna = 50;
  const alturaTabua = 110;
  const colunas = Math.ceil(VIEW_W / larguraColuna);
  const linhas = Math.ceil(VIEW_H / alturaTabua) + 1;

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
    <Svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <Rect x={0} y={0} width={VIEW_W} height={VIEW_H} fill={tema.bg} />

      {/* Tábuas alternadas de parquet com filetes finos */}
      {tabuas.map((tabua, idx) => (
        <Rect
          key={idx}
          x={tabua.x}
          y={tabua.y}
          width={larguraColuna}
          height={alturaTabua}
          fill={tabua.alt ? tema.bgPattern : tema.bg}
          stroke={tema.borderMuted}
          strokeWidth={1}
        />
      ))}

      {/* Traço discreto de meia-quadra */}
      <Line
        x1={16}
        y1={VIEW_H / 2}
        x2={VIEW_W - 16}
        y2={VIEW_H / 2}
        stroke={tema.courtLine}
        strokeWidth={2}
      />
      <Circle
        cx={VIEW_W / 2}
        cy={VIEW_H / 2}
        r={54}
        fill="none"
        stroke={tema.courtLine}
        strokeWidth={2}
      />
    </Svg>
  );
}

function PainelEstadio({ tema }: { tema: TemaEsportivo }) {
  const celula = 40;
  const colunas = Math.ceil(VIEW_W / celula);
  const linhas = Math.ceil(VIEW_H / celula);

  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <Rect x={0} y={0} width={VIEW_W} height={VIEW_H} fill={tema.bg} />

      {/* Blocos alternados sutis de painel */}
      {Array.from({ length: linhas }).map((_, row) =>
        row % 2 === 0 ? (
          <Rect
            key={`band-${row}`}
            x={0}
            y={row * celula}
            width={VIEW_W}
            height={celula}
            fill={tema.bgPattern}
          />
        ) : null
      )}

      {/* Grade geométrica regular */}
      {Array.from({ length: colunas + 1 }).map((_, col) => (
        <Line
          key={`v-${col}`}
          x1={col * celula}
          y1={0}
          x2={col * celula}
          y2={VIEW_H}
          stroke={tema.courtLine}
          strokeWidth={1}
        />
      ))}
      {Array.from({ length: linhas + 1 }).map((_, row) => (
        <Line
          key={`h-${row}`}
          x1={0}
          y1={row * celula}
          x2={VIEW_W}
          y2={row * celula}
          stroke={tema.courtLine}
          strokeWidth={1}
        />
      ))}
    </Svg>
  );
}

/**
 * Fundo geométrico temático 100% sólido (sem translucidez ou gradientes)
 * adaptado ao esporte da tela atual.
 */
export function CourtBackground({ tema: temaProp }: CourtBackgroundProps) {
  const temaContexto = useTema();
  const tema = temaProp ?? temaContexto;

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: tema.bg }]}
    >
      {tema.id === 'futebol' ? (
        <CampoFutebol tema={tema} />
      ) : tema.id === 'basquete' ? (
        <QuadraBasquete tema={tema} />
      ) : (
        <PainelEstadio tema={tema} />
      )}
    </View>
  );
}
