import { useCallback, useEffect, useMemo, useRef } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Polygon, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import { ESCALA_MAX, ESCALA_MIN, LIMITES_FAIXA } from '../../engine/scoring';
import { useTema } from '../../theme/ThemeContext';
import {
  borders,
  fonts,
  obterTemaPorCategoria,
  sportRadii,
  type TemaId,
} from '../../theme/tokens';
import { tocarTickDial } from '../../utils/haptics';
import { DialBall } from './DialBall';
import {
  calcularFaixasAlvo,
  criarCaminhoSetorArco,
  pontoNoArco,
} from './dialMath';

export type ModoDial = 'alvo' | 'palpite' | 'revelacao' | 'demo';

export interface DialProps {
  modo: ModoDial;
  alvo?: number;
  valorPalpite?: number;
  onChangePalpite?: (valor: number) => void;
  largura?: number;
  animarRevelacao?: boolean;
  onRevelacaoConcluida?: () => void;
  temaOverride?: TemaId;
  animacaoPausada?: boolean;
}

const MARCAS_GERAL = [0, 12.5, 25, 37.5, 50, 62.5, 75, 87.5, 100] as const;

const COR_TEXTO_FAIXA: Record<TemaId, { em_cheio: string; perto: string; mais_ou_menos: string }> =
  {
    futebol: {
      em_cheio: '#111812',
      perto: '#111812',
      mais_ou_menos: '#F8FAF7',
    },
    basquete: {
      em_cheio: '#FFFDF9',
      perto: '#1E1610',
      mais_ou_menos: '#1E1610',
    },
    geral: {
      em_cheio: '#111111',
      perto: '#F7F6F0',
      mais_ou_menos: '#F7F6F0',
    },
  };

export function Dial({
  modo,
  alvo,
  valorPalpite = 50,
  onChangePalpite,
  largura: larguraProp,
  animarRevelacao = false,
  onRevelacaoConcluida,
  temaOverride,
  animacaoPausada = false,
}: DialProps) {
  const temaContexto = useTema();
  const tema = temaOverride ? obterTemaPorCategoria(temaOverride) : temaContexto;

  const { width: larguraJanela } = useWindowDimensions();
  const largura = larguraProp ?? Math.min(Math.max(larguraJanela - 48, 260), 340);

  const tamanhoBola = 22;
  const paddingHorizontal = 16;
  const paddingTop = 18;
  const paddingBottom = 22;

  const cx = largura / 2;
  const raioExterno = largura / 2 - paddingHorizontal;
  const raioInterno = raioExterno * 0.34;
  const cy = raioExterno + paddingTop;
  const altura = cy + paddingBottom;

  // O centro da bola fica alinhado exatamente em `raioExterno`, correndo sobre o arco
  const alturaPonteiroHalf = raioExterno + tamanhoBola / 2;
  const larguraContainerPonteiro = tamanhoBola;
  const larguraHaste = 6;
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
    if (modo === 'demo') {
      return;
    }
    valorShared.value = valorPalpite;
    ultimoInteiroNotificado.value = Math.round(valorPalpite);
    ultimoPassoHaptico.value = Math.floor(valorPalpite / 5);
  }, [modo, valorPalpite, valorShared, ultimoInteiroNotificado, ultimoPassoHaptico]);

  useEffect(() => {
    if (modo !== 'demo') {
      return;
    }

    if (animacaoPausada) {
      cancelAnimation(valorShared);
      return;
    }

    const atual = valorShared.value;
    const destinoInicial = atual <= 50 ? 82 : 18;
    const outroExtremo = destinoInicial === 82 ? 18 : 82;
    const distanciaTotal = 82 - 18;
    const distanciaInicial = Math.abs(destinoInicial - atual);
    const duracaoInicial = Math.max(
      300,
      Math.round((distanciaInicial / distanciaTotal) * 3800)
    );

    valorShared.value = withSequence(
      withTiming(destinoInicial, {
        duration: duracaoInicial,
        easing: Easing.inOut(Easing.sin),
      }),
      withRepeat(
        withSequence(
          withTiming(outroExtremo, {
            duration: 3800,
            easing: Easing.inOut(Easing.sin),
          }),
          withTiming(destinoInicial, {
            duration: 3800,
            easing: Easing.inOut(Easing.sin),
          })
        ),
        -1,
        false
      )
    );

    return () => {
      cancelAnimation(valorShared);
    };
  }, [modo, animacaoPausada, valorShared]);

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
  const alvoEfetivo = modo === 'demo' ? (alvo ?? 50) : alvo;
  const mostrarAlvo =
    (modo === 'alvo' || modo === 'revelacao' || modo === 'demo') &&
    typeof alvoEfetivo === 'number';
  const mostrarPonteiro =
    modo === 'palpite' || modo === 'revelacao' || modo === 'demo';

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
    return {
      transform: [{ rotate: `${graus}deg` }],
    };
  });

  const trilhaFundo = useMemo(
    () => criarCaminhoSetorArco(cx, cy, raioExterno, raioInterno, 0, 100),
    [cx, cy, raioExterno, raioInterno]
  );

  const arcoSecundarioRaio = raioExterno * 0.68;
  const arcoSecundarioPath = useMemo(() => {
    const esq = pontoNoArco(cx, cy, arcoSecundarioRaio, 0);
    const dir = pontoNoArco(cx, cy, arcoSecundarioRaio, 100);
    return `M ${esq.x.toFixed(2)} ${esq.y.toFixed(2)} A ${arcoSecundarioRaio} ${arcoSecundarioRaio} 0 0 1 ${dir.x.toFixed(2)} ${dir.y.toFixed(2)}`;
  }, [cx, cy, arcoSecundarioRaio]);

  const arcoExternoPath = useMemo(() => {
    const esq = pontoNoArco(cx, cy, raioExterno, 0);
    const dir = pontoNoArco(cx, cy, raioExterno, 100);
    return `M ${esq.x.toFixed(2)} ${esq.y.toFixed(2)} A ${raioExterno} ${raioExterno} 0 0 1 ${dir.x.toFixed(2)} ${dir.y.toFixed(2)}`;
  }, [cx, cy, raioExterno]);

  // Garrafão trapezoidal para o tema basquete
  const pontosGarrafao = useMemo(() => {
    const baseMeia = raioExterno * 0.34;
    const topoMeia = raioExterno * 0.22;
    const alturaGarrafao = raioExterno * 0.44;
    return [
      `${(cx - baseMeia).toFixed(1)},${cy.toFixed(1)}`,
      `${(cx - topoMeia).toFixed(1)},${(cy - alturaGarrafao).toFixed(1)}`,
      `${(cx + topoMeia).toFixed(1)},${(cy - alturaGarrafao).toFixed(1)}`,
      `${(cx + baseMeia).toFixed(1)},${cy.toFixed(1)}`,
    ].join(' ');
  }, [cx, cy, raioExterno]);

  // Cortina semicircular centrada no seu próprio box
  const tamanhoBoxCortina = raioExterno * 2 + 6;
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
    if (!mostrarAlvo || typeof alvoEfetivo !== 'number') {
      return null;
    }

    const faixas = calcularFaixasAlvo(alvoEfetivo);
    const raioRotulo = (raioExterno + raioInterno) * 0.54;
    const coresTexto = COR_TEXTO_FAIXA[tema.id];

    const rotulos: { x: number; y: number; texto: string; corTexto: string }[] = [];

    const ponto4 = pontoNoArco(cx, cy, raioRotulo, alvoEfetivo);
    rotulos.push({
      x: ponto4.x,
      y: ponto4.y,
      texto: '4',
      corTexto: coresTexto.em_cheio,
    });

    const offset3 = (LIMITES_FAIXA.em_cheio + LIMITES_FAIXA.perto) / 2;
    if (alvoEfetivo - offset3 >= 2) {
      const p3Esq = pontoNoArco(cx, cy, raioRotulo, alvoEfetivo - offset3);
      rotulos.push({ x: p3Esq.x, y: p3Esq.y, texto: '3', corTexto: coresTexto.perto });
    }
    if (alvoEfetivo + offset3 <= 98) {
      const p3Dir = pontoNoArco(cx, cy, raioRotulo, alvoEfetivo + offset3);
      rotulos.push({ x: p3Dir.x, y: p3Dir.y, texto: '3', corTexto: coresTexto.perto });
    }

    const offset2 = (LIMITES_FAIXA.perto + LIMITES_FAIXA.mais_ou_menos) / 2;
    if (alvoEfetivo - offset2 >= 2) {
      const p2Esq = pontoNoArco(cx, cy, raioRotulo, alvoEfetivo - offset2);
      rotulos.push({
        x: p2Esq.x,
        y: p2Esq.y,
        texto: '2',
        corTexto: coresTexto.mais_ou_menos,
      });
    }
    if (alvoEfetivo + offset2 <= 98) {
      const p2Dir = pontoNoArco(cx, cy, raioRotulo, alvoEfetivo + offset2);
      rotulos.push({
        x: p2Dir.x,
        y: p2Dir.y,
        texto: '2',
        corTexto: coresTexto.mais_ou_menos,
      });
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
  }, [mostrarAlvo, alvoEfetivo, cx, cy, raioExterno, raioInterno, tema.id]);

  const corArcoExterno = tema.border;

  const conteudoDial = (
    <View style={[styles.container, { width: largura, height: altura }]}>
      <Svg width={largura} height={altura} viewBox={`0 0 ${largura} ${altura}`}>
        {/* Semicírculo base sólido */}
        <Path d={trilhaFundo} fill={tema.surfaceAlt} />

        {/* Marcações geométricas temáticas (atrás das faixas) */}
        {tema.id === 'futebol' ? (
          <>
            <Path
              d={arcoSecundarioPath}
              fill="none"
              stroke={tema.borderMuted}
              strokeWidth={1.5}
            />
            <Line
              x1={cx}
              y1={cy - raioExterno}
              x2={cx}
              y2={cy - raioInterno}
              stroke={tema.courtLine}
              strokeWidth={1.5}
            />
            <Circle
              cx={cx}
              cy={cy - (raioExterno + raioInterno) * 0.5}
              r={3}
              fill={tema.courtLine}
            />
          </>
        ) : tema.id === 'basquete' ? (
          <>
            <Path
              d={arcoSecundarioPath}
              fill="none"
              stroke={tema.borderMuted}
              strokeWidth={1.8}
            />
            <Polygon
              points={pontosGarrafao}
              fill="none"
              stroke={tema.borderMuted}
              strokeWidth={1.5}
            />
          </>
        ) : (
          <>
            <Path
              d={arcoSecundarioPath}
              fill="none"
              stroke={tema.borderMuted}
              strokeWidth={1.5}
            />
            {MARCAS_GERAL.map((marca) => {
              const ehDestaque = marca === 0 || marca === 50 || marca === 100;
              const pFora = pontoNoArco(cx, cy, raioExterno - 2, marca);
              const pDentro = pontoNoArco(
                cx,
                cy,
                raioExterno - (ehDestaque ? 14 : 8),
                marca
              );

              return (
                <Line
                  key={marca}
                  x1={pFora.x}
                  y1={pFora.y}
                  x2={pDentro.x}
                  y2={pDentro.y}
                  stroke={marca === 50 ? tema.accent : ehDestaque ? tema.border : tema.borderMuted}
                  strokeWidth={ehDestaque ? 2.5 : 1.5}
                />
              );
            })}
          </>
        )}

        {/* Faixas monocromáticas de pontuação (visíveis em 'alvo' e 'revelacao') */}
        {dadosFaixas ? (
          <>
            {dadosFaixas.pathMaisOuMenos ? (
              <Path
                d={dadosFaixas.pathMaisOuMenos}
                fill={tema.faixas.mais_ou_menos}
                stroke={tema.border}
                strokeWidth={1.5}
              />
            ) : null}
            {dadosFaixas.pathPerto ? (
              <Path
                d={dadosFaixas.pathPerto}
                fill={tema.faixas.perto}
                stroke={tema.border}
                strokeWidth={1.5}
              />
            ) : null}
            {dadosFaixas.pathEmCheio ? (
              <Path
                d={dadosFaixas.pathEmCheio}
                fill={tema.faixas.em_cheio}
                stroke={tema.border}
                strokeWidth={1.5}
              />
            ) : null}

            {dadosFaixas.rotulos.map((rotulo, indice) => (
              <SvgText
                key={indice}
                x={rotulo.x}
                y={rotulo.y + 5}
                fill={rotulo.corTexto}
                fontFamily={fonts.extraBold}
                fontSize={14}
                textAnchor="middle"
              >
                {rotulo.texto}
              </SvgText>
            ))}
          </>
        ) : null}

        {/* Contorno externo bem marcado e linha de base sólida */}
        <Path
          d={arcoExternoPath}
          fill="none"
          stroke={corArcoExterno}
          strokeWidth={borders.thick}
        />
        <Line
          x1={cx - raioExterno}
          y1={cy}
          x2={cx + raioExterno}
          y2={cy}
          stroke={tema.border}
          strokeWidth={borders.thick}
        />
      </Svg>

      {/* Cortina semicircular rotativa entre o alvo e o ponteiro (100% sólida) */}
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
                fill={tema.surfaceAlt}
                stroke={tema.border}
                strokeWidth={borders.regular}
              />
            </Svg>
          </Animated.View>
        </View>
      ) : null}

      {/* Ponteiro com bola temática girando em torno de (cx, cy) */}
      {mostrarPonteiro ? (
        <>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.needleWrapper,
              {
                width: larguraContainerPonteiro,
                height: alturaPonteiroHalf * 2,
                left: cx - larguraContainerPonteiro / 2,
                top: cy - alturaPonteiroHalf,
              },
              estiloPonteiro,
            ]}
          >
            {/* Haste reta firme */}
            <View
              style={[
                styles.needleShaft,
                {
                  width: larguraHaste,
                  height: raioExterno,
                  top: tamanhoBola / 2,
                  backgroundColor: tema.pointer,
                  borderColor: tema.shadow,
                },
              ]}
            />
            {/* Bola esportiva na ponta alinhada ao arco */}
            <View style={styles.ballTip}>
              <DialBall temaId={tema.id} tamanho={tamanhoBola} />
            </View>
          </Animated.View>

          {/* Pivô central sólido */}
          <View
            pointerEvents="none"
            style={[
              styles.pivotOuter,
              {
                width: tamanhoPivo,
                height: tamanhoPivo,
                borderRadius: tamanhoPivo / 2,
                left: cx - tamanhoPivo / 2,
                top: cy - tamanhoPivo / 2,
                backgroundColor: tema.surface,
                borderColor: tema.border,
              },
            ]}
          >
            <View
              style={[
                styles.pivotInner,
                { backgroundColor: tema.accent },
              ]}
            />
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
  needleShaft: {
    position: 'absolute',
    borderWidth: 1.5,
    borderRadius: sportRadii.xs,
  },
  ballTip: {
    position: 'absolute',
    top: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pivotOuter: {
    position: 'absolute',
    borderWidth: borders.thick,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pivotInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
