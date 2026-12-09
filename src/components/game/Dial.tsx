import { useCallback, useEffect, useMemo, useRef } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Line, Path, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import { ESCALA_MAX, ESCALA_MIN, LIMITES_FAIXA } from '../../engine/scoring';
import { colors, faixaColors, radii } from '../../theme/tokens';
import { tocarTickDial } from '../../utils/haptics';
import {
  calcularFaixasAlvo,
  criarCaminhoSetorArco,
  pontoNoArco,
} from './dialMath';

export type ModoDial = 'alvo' | 'palpite' | 'revelacao';

export interface DialProps {
  modo: ModoDial;
  alvo?: number;
  valorPalpite?: number;
  onChangePalpite?: (valor: number) => void;
  largura?: number;
  animarRevelacao?: boolean;
  onRevelacaoConcluida?: () => void;
}

const MARCAS_ESCALA = [0, 25, 50, 75, 100] as const;

export function Dial({
  modo,
  alvo,
  valorPalpite = 50,
  onChangePalpite,
  largura: larguraProp,
  animarRevelacao = false,
  onRevelacaoConcluida,
}: DialProps) {
  const { width: larguraJanela } = useWindowDimensions();
  const largura = larguraProp ?? Math.min(Math.max(larguraJanela - 48, 260), 340);

  const paddingHorizontal = 12;
  const paddingTop = 14;
  const paddingBottom = 22;

  const cx = largura / 2;
  const raioExterno = largura / 2 - paddingHorizontal;
  const raioInterno = raioExterno * 0.36;
  const cy = raioExterno + paddingTop;
  const altura = cy + paddingBottom;

  const comprimentoPonteiro = raioExterno - 4;
  const larguraPonteiro = 6;
  const tamanhoPivo = 24;

  const valorShared = useSharedValue(valorPalpite);
  const ultimoInteiroNotificado = useSharedValue(Math.round(valorPalpite));
  const ultimoPassoHaptico = useSharedValue(Math.floor(valorPalpite / 5));

  const deveAnimarCortina = modo === 'revelacao' && animarRevelacao;
  const progressoCortina = useSharedValue(deveAnimarCortina ? 0 : 1);

  const onRevelacaoRef = useRef(onRevelacaoConcluida);
  onRevelacaoRef.current = onRevelacaoConcluida;

  const notificarRevelacaoConcluida = useCallback(() => {
    onRevelacaoRef.current?.();
  }, []);

  useEffect(() => {
    valorShared.value = valorPalpite;
    ultimoInteiroNotificado.value = Math.round(valorPalpite);
    ultimoPassoHaptico.value = Math.floor(valorPalpite / 5);
  }, [valorPalpite, valorShared, ultimoInteiroNotificado, ultimoPassoHaptico]);

  useEffect(() => {
    if (!deveAnimarCortina) {
      progressoCortina.value = 1;
      return;
    }

    progressoCortina.value = 0;
    progressoCortina.value = withDelay(
      250,
      withTiming(
        1,
        {
          duration: 750,
          easing: Easing.out(Easing.cubic),
        },
        (finalizou) => {
          'worklet';
          if (finalizou) {
            scheduleOnRN(notificarRevelacaoConcluida);
          }
        }
      )
    );
  }, [deveAnimarCortina, alvo, progressoCortina, notificarRevelacaoConcluida]);

  const notificarJs = useCallback(
    (valor: number) => {
      onChangePalpite?.(valor);
    },
    [onChangePalpite]
  );

  const interativo = modo === 'palpite';
  const mostrarAlvo = (modo === 'alvo' || modo === 'revelacao') && typeof alvo === 'number';
  const mostrarPonteiro = modo === 'palpite' || modo === 'revelacao';

  const gestoPan = useMemo(() => {
    return Gesture.Pan()
      .enabled(interativo)
      .minDistance(0)
      .onBegin((event) => {
        'worklet';
        const dx = event.x - cx;
        const dy = cy - event.y;
        const novoValor =
          dy < 0
            ? dx < 0
              ? ESCALA_MIN
              : ESCALA_MAX
            : Math.min(
                ESCALA_MAX,
                Math.max(ESCALA_MIN, (1 - Math.atan2(dy, dx) / Math.PI) * ESCALA_MAX)
              );

        valorShared.value = novoValor;
        const arredondado = Math.round(novoValor);
        if (arredondado !== ultimoInteiroNotificado.value) {
          ultimoInteiroNotificado.value = arredondado;
          scheduleOnRN(notificarJs, arredondado);
        }
        const passo = Math.floor(arredondado / 5);
        if (passo !== ultimoPassoHaptico.value) {
          ultimoPassoHaptico.value = passo;
          scheduleOnRN(tocarTickDial);
        }
      })
      .onUpdate((event) => {
        'worklet';
        const dx = event.x - cx;
        const dy = cy - event.y;
        const novoValor =
          dy < 0
            ? dx < 0
              ? ESCALA_MIN
              : ESCALA_MAX
            : Math.min(
                ESCALA_MAX,
                Math.max(ESCALA_MIN, (1 - Math.atan2(dy, dx) / Math.PI) * ESCALA_MAX)
              );

        valorShared.value = novoValor;
        const arredondado = Math.round(novoValor);
        if (arredondado !== ultimoInteiroNotificado.value) {
          ultimoInteiroNotificado.value = arredondado;
          scheduleOnRN(notificarJs, arredondado);
        }
        const passo = Math.floor(arredondado / 5);
        if (passo !== ultimoPassoHaptico.value) {
          ultimoPassoHaptico.value = passo;
          scheduleOnRN(tocarTickDial);
        }
      })
      .onFinalize(() => {
        'worklet';
        const arredondado = Math.round(valorShared.value);
        ultimoInteiroNotificado.value = arredondado;
        scheduleOnRN(notificarJs, arredondado);
      });
  }, [interativo, cx, cy, valorShared, ultimoInteiroNotificado, ultimoPassoHaptico, notificarJs]);

  const estiloPonteiro = useAnimatedStyle(() => {
    const graus = (valorShared.value / ESCALA_MAX) * 180 - 90;
    return {
      transform: [{ rotate: `${graus}deg` }],
    };
  });

  const estiloCortina = useAnimatedStyle(() => {
    const graus = interpolate(progressoCortina.value, [0, 1], [0, 180]);
    const opacidade = interpolate(progressoCortina.value, [0, 0.92, 1], [1, 1, 0]);
    return {
      opacity: opacidade,
      transform: [{ rotate: `${graus}deg` }],
    };
  });

  const trilhaFundo = useMemo(
    () => criarCaminhoSetorArco(cx, cy, raioExterno, raioInterno, 0, 100),
    [cx, cy, raioExterno, raioInterno]
  );

  // Path semicircular da cortina centralizado no seu próprio box (raioExterno, raioExterno)
  const tamanhoBoxCortina = raioExterno * 2 + 4;
  const centroCortina = tamanhoBoxCortina / 2;
  const caminhoCortina = useMemo(
    () =>
      criarCaminhoSetorArco(
        centroCortina,
        centroCortina,
        raioExterno + 1,
        raioInterno - 1,
        0,
        100
      ),
    [centroCortina, raioExterno, raioInterno]
  );

  const dadosFaixas = useMemo(() => {
    if (!mostrarAlvo || typeof alvo !== 'number') {
      return null;
    }

    const faixas = calcularFaixasAlvo(alvo);
    const raioRotulo = (raioExterno + raioInterno) * 0.54;

    const rotulos: { x: number; y: number; texto: string; corTexto: string }[] = [];

    const ponto4 = pontoNoArco(cx, cy, raioRotulo, alvo);
    rotulos.push({
      x: ponto4.x,
      y: ponto4.y,
      texto: '4',
      corTexto: colors.background,
    });

    const offset3 = (LIMITES_FAIXA.em_cheio + LIMITES_FAIXA.perto) / 2;
    if (alvo - offset3 >= 2) {
      const p3Esq = pontoNoArco(cx, cy, raioRotulo, alvo - offset3);
      rotulos.push({ x: p3Esq.x, y: p3Esq.y, texto: '3', corTexto: colors.background });
    }
    if (alvo + offset3 <= 98) {
      const p3Dir = pontoNoArco(cx, cy, raioRotulo, alvo + offset3);
      rotulos.push({ x: p3Dir.x, y: p3Dir.y, texto: '3', corTexto: colors.background });
    }

    const offset2 = (LIMITES_FAIXA.perto + LIMITES_FAIXA.mais_ou_menos) / 2;
    if (alvo - offset2 >= 2) {
      const p2Esq = pontoNoArco(cx, cy, raioRotulo, alvo - offset2);
      rotulos.push({ x: p2Esq.x, y: p2Esq.y, texto: '2', corTexto: colors.background });
    }
    if (alvo + offset2 <= 98) {
      const p2Dir = pontoNoArco(cx, cy, raioRotulo, alvo + offset2);
      rotulos.push({ x: p2Dir.x, y: p2Dir.y, texto: '2', corTexto: colors.background });
    }

    return {
      pathMaisOuMenos: criarCaminhoSetorArco(
        cx,
        cy,
        raioExterno,
        raioInterno,
        faixas.mais_ou_menos.inicio,
        faixas.mais_ou_menos.fim
      ),
      pathPerto: criarCaminhoSetorArco(
        cx,
        cy,
        raioExterno,
        raioInterno,
        faixas.perto.inicio,
        faixas.perto.fim
      ),
      pathEmCheio: criarCaminhoSetorArco(
        cx,
        cy,
        raioExterno,
        raioInterno,
        faixas.em_cheio.inicio,
        faixas.em_cheio.fim
      ),
      rotulos,
    };
  }, [mostrarAlvo, alvo, cx, cy, raioExterno, raioInterno]);

  const conteudoDial = (
    <View style={[styles.container, { width: largura, height: altura }]}>
      <Svg width={largura} height={altura} viewBox={`0 0 ${largura} ${altura}`}>
        {/* Semicírculo de fundo */}
        <Path
          d={trilhaFundo}
          fill={colors.surfaceElevated}
          stroke={colors.border}
          strokeWidth={2}
        />

        {/* Faixas de pontuação (visíveis em 'alvo' e 'revelacao') */}
        {dadosFaixas ? (
          <>
            {dadosFaixas.pathMaisOuMenos ? (
              <Path d={dadosFaixas.pathMaisOuMenos} fill={faixaColors.mais_ou_menos} />
            ) : null}
            {dadosFaixas.pathPerto ? (
              <Path d={dadosFaixas.pathPerto} fill={faixaColors.perto} />
            ) : null}
            {dadosFaixas.pathEmCheio ? (
              <Path d={dadosFaixas.pathEmCheio} fill={faixaColors.em_cheio} />
            ) : null}

            {dadosFaixas.rotulos.map((rotulo, indice) => (
              <SvgText
                key={indice}
                x={rotulo.x}
                y={rotulo.y + 4}
                fill={rotulo.corTexto}
                fontSize={12}
                fontWeight="800"
                textAnchor="middle"
              >
                {rotulo.texto}
              </SvgText>
            ))}
          </>
        ) : null}

        {/* Marcações sutis de escala nas bordas e no centro */}
        {MARCAS_ESCALA.map((marca) => {
          const ehCentro = marca === 50;
          const pFora = pontoNoArco(cx, cy, raioExterno + 1, marca);
          const pDentro = pontoNoArco(
            cx,
            cy,
            raioExterno - (ehCentro ? 12 : 7),
            marca
          );

          return (
            <Line
              key={marca}
              x1={pFora.x}
              y1={pFora.y}
              x2={pDentro.x}
              y2={pDentro.y}
              stroke={ehCentro ? colors.textSecondary : colors.border}
              strokeWidth={ehCentro ? 2.5 : 1.5}
              strokeLinecap="round"
            />
          );
        })}

        {/* Linha de base do semicírculo */}
        <Line
          x1={cx - raioExterno}
          y1={cy}
          x2={cx + raioExterno}
          y2={cy}
          stroke={colors.border}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </Svg>

      {/* Camada de cortina/tampa semicircular entre o alvo e o ponteiro */}
      {deveAnimarCortina ? (
        <View
          pointerEvents="none"
          style={[
            styles.curtainClip,
            {
              width: largura,
              height: cy,
            },
          ]}
        >
          <Animated.View
            style={[
              styles.curtainRotor,
              {
                width: tamanhoBoxCortina,
                height: tamanhoBoxCortina,
                left: cx - centroCortina,
                top: cy - centroCortina,
              },
              estiloCortina,
            ]}
          >
            <Svg
              width={tamanhoBoxCortina}
              height={tamanhoBoxCortina}
              viewBox={`0 0 ${tamanhoBoxCortina} ${tamanhoBoxCortina}`}
            >
              <Path
                d={caminhoCortina}
                fill={colors.surfaceElevated}
                stroke={colors.border}
                strokeWidth={2}
              />
            </Svg>
          </Animated.View>
        </View>
      ) : null}

      {/* Ponteiro animado girando exatamente em torno de (cx, cy), sempre na frente da cortina */}
      {mostrarPonteiro ? (
        <>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.needleWrapper,
              {
                width: larguraPonteiro,
                height: comprimentoPonteiro * 2,
                left: cx - larguraPonteiro / 2,
                top: cy - comprimentoPonteiro,
              },
              estiloPonteiro,
            ]}
          >
            <View
              style={[
                styles.needleBar,
                {
                  width: larguraPonteiro,
                  height: comprimentoPonteiro,
                },
              ]}
            >
              <View style={styles.needleTip} />
            </View>
          </Animated.View>

          <View
            pointerEvents="none"
            style={[
              styles.pivotOuter,
              {
                width: tamanhoPivo,
                height: tamanhoPivo,
                left: cx - tamanhoPivo / 2,
                top: cy - tamanhoPivo / 2,
              },
            ]}
          >
            <View style={styles.pivotInner} />
          </View>
        </>
      ) : null}
    </View>
  );

  if (!interativo) {
    return conteudoDial;
  }

  return <GestureDetector gesture={gestoPan}>{conteudoDial}</GestureDetector>;
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    position: 'relative',
    userSelect: 'none',
  },
  curtainClip: {
    position: 'absolute',
    left: 0,
    top: 0,
    overflow: 'hidden',
  },
  curtainRotor: {
    position: 'absolute',
  },
  needleWrapper: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  needleBar: {
    backgroundColor: colors.danger,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderWidth: 1,
    borderColor: colors.textPrimary,
  },
  needleTip: {
    width: 10,
    height: 10,
    borderRadius: radii.full,
    backgroundColor: colors.textPrimary,
    marginTop: -3,
  },
  pivotOuter: {
    position: 'absolute',
    borderRadius: radii.full,
    backgroundColor: colors.textPrimary,
    borderWidth: 3,
    borderColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pivotInner: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.background,
  },
});
