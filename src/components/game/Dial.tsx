import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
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
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  Line,
  Path,
  Polygon,
  Text as SvgText,
} from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import { ESCALA_MAX, ESCALA_MIN } from '../../engine/scoring';
import { useTema } from '../../theme/ThemeContext';
import {
  borders,
  fonts,
  hardShadow,
  obterTemaPorCategoria,
  spacing,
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
  rotuloEsquerda?: string;
  rotuloDireita?: string;
}

const MARCAS_GERAL = [0, 12.5, 25, 37.5, 50, 62.5, 75, 87.5, 100] as const;

const COR_TEXTO_FAIXA: Record<
  TemaId,
  { em_cheio: string; perto: string; mais_ou_menos: string }
> = {
  futebol: {
    em_cheio: '#111812',
    perto: '#111812',
    mais_ou_menos: '#111812',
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

interface RotuloSubfatia {
  x: number;
  y: number;
  texto: string;
  corTexto: string;
  corFundo: string;
}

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
  rotuloEsquerda,
  rotuloDireita,
}: DialProps) {
  const temaContexto = useTema();
  const tema = temaOverride ? obterTemaPorCategoria(temaOverride) : temaContexto;

  const { width: larguraJanela } = useWindowDimensions();
  const largura =
    larguraProp ?? Math.min(Math.max(larguraJanela - spacing.md * 2, 260), 420);

  const tamanhoBola = 22;
  const paddingHorizontal = 14;
  const paddingTop = 18;
  const paddingBottom = 18;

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
  const [revelacaoFinalizada, setRevelacaoFinalizada] = useState(!deveAnimarCortina);

  const onRevelacaoRef = useRef(onRevelacaoConcluida);
  onRevelacaoRef.current = onRevelacaoConcluida;

  const notificarRevelacaoConcluida = useCallback(() => {
    setRevelacaoFinalizada(true);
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
      setRevelacaoFinalizada(true);
      return;
    }

    setRevelacaoFinalizada(false);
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
  const mostrarDigitosAcima =
    mostrarAlvo &&
    (modo === 'alvo' ||
      modo === 'demo' ||
      (modo === 'revelacao' && revelacaoFinalizada));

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
  }, [
    interativo,
    cx,
    cy,
    valorShared,
    ultimoInteiroNotificado,
    ultimoPassoHaptico,
    notificarJs,
  ]);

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
    const rotulos: RotuloSubfatia[] = [];

    // Faixa central (4 pontos)
    if (faixas.em_cheio.fim - faixas.em_cheio.inicio >= 4) {
      const centro4 = (faixas.em_cheio.inicio + faixas.em_cheio.fim) / 2;
      const p4 = pontoNoArco(cx, cy, raioRotulo, centro4);
      rotulos.push({
        x: p4.x,
        y: p4.y,
        texto: '4',
        corTexto: coresTexto.em_cheio,
        corFundo: tema.faixas.em_cheio,
      });
    }

    // Asas de 3 pontos (só exibe quando largura efetiva >= 4 unidades)
    const larguraPertoEsq = faixas.em_cheio.inicio - faixas.perto.inicio;
    if (larguraPertoEsq >= 4) {
      const meio = (faixas.perto.inicio + faixas.em_cheio.inicio) / 2;
      const p = pontoNoArco(cx, cy, raioRotulo, meio);
      rotulos.push({
        x: p.x,
        y: p.y,
        texto: '3',
        corTexto: coresTexto.perto,
        corFundo: tema.faixas.perto,
      });
    }

    const larguraPertoDir = faixas.perto.fim - faixas.em_cheio.fim;
    if (larguraPertoDir >= 4) {
      const meio = (faixas.em_cheio.fim + faixas.perto.fim) / 2;
      const p = pontoNoArco(cx, cy, raioRotulo, meio);
      rotulos.push({
        x: p.x,
        y: p.y,
        texto: '3',
        corTexto: coresTexto.perto,
        corFundo: tema.faixas.perto,
      });
    }

    // Asas de 2 pontos (só exibe quando largura efetiva >= 4 unidades)
    const larguraMaisEsq = faixas.perto.inicio - faixas.mais_ou_menos.inicio;
    if (larguraMaisEsq >= 4) {
      const meio = (faixas.mais_ou_menos.inicio + faixas.perto.inicio) / 2;
      const p = pontoNoArco(cx, cy, raioRotulo, meio);
      rotulos.push({
        x: p.x,
        y: p.y,
        texto: '2',
        corTexto: coresTexto.mais_ou_menos,
        corFundo: tema.faixas.mais_ou_menos,
      });
    }

    const larguraMaisDir = faixas.mais_ou_menos.fim - faixas.perto.fim;
    if (larguraMaisDir >= 4) {
      const meio = (faixas.perto.fim + faixas.mais_ou_menos.fim) / 2;
      const p = pontoNoArco(cx, cy, raioRotulo, meio);
      rotulos.push({
        x: p.x,
        y: p.y,
        texto: '2',
        corTexto: coresTexto.mais_ou_menos,
        corFundo: tema.faixas.mais_ou_menos,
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
  }, [mostrarAlvo, alvoEfetivo, cx, cy, raioExterno, raioInterno, tema]);

  const clipId = `dial-clip-${tema.id}-${Math.round(largura)}`;

  const conteudoArco = (
    <View style={[styles.container, { width: largura, height: altura }]}>
      <Svg width={largura} height={altura} viewBox={`0 0 ${largura} ${altura}`}>
        <Defs>
          <ClipPath id={clipId}>
            <Path d={trilhaFundo} />
          </ClipPath>
        </Defs>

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
                  stroke={
                    marca === 50
                      ? tema.accent
                      : ehDestaque
                        ? tema.border
                        : tema.borderMuted
                  }
                  strokeWidth={ehDestaque ? 2.5 : 1.5}
                />
              );
            })}
          </>
        )}

        {/* Faixas monocromáticas recortadas exatamente dentro do semicírculo */}
        {dadosFaixas ? (
          <G clipPath={`url(#${clipId})`}>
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
          </G>
        ) : null}

        {/* Contorno externo e linha de base sempre POR CIMA das faixas */}
        <Path
          d={arcoExternoPath}
          fill="none"
          stroke={tema.border}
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
            <View style={[styles.pivotInner, { backgroundColor: tema.accent }]} />
          </View>
        </>
      ) : null}

      {/* Camada de dígitos 2/3/4 ACIMA da haste do ponteiro (sem spoiler antes da revelação) */}
      {mostrarDigitosAcima && dadosFaixas ? (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg width={largura} height={altura} viewBox={`0 0 ${largura} ${altura}`}>
            {dadosFaixas.rotulos.map((rotulo, indice) => (
              <G key={indice}>
                {/* Contorno sólido da cor da faixa atrás do dígito para manter leitura sobre a haste */}
                <SvgText
                  x={rotulo.x}
                  y={rotulo.y + 5}
                  fill={rotulo.corFundo}
                  stroke={rotulo.corFundo}
                  strokeWidth={4}
                  strokeLinejoin="round"
                  fontFamily={fonts.extraBold}
                  fontSize={15}
                  textAnchor="middle"
                >
                  {rotulo.texto}
                </SvgText>
                <SvgText
                  x={rotulo.x}
                  y={rotulo.y + 5}
                  fill={rotulo.corTexto}
                  fontFamily={fonts.extraBold}
                  fontSize={15}
                  textAnchor="middle"
                >
                  {rotulo.texto}
                </SvgText>
              </G>
            ))}
          </Svg>
        </View>
      ) : null}
    </View>
  );

  const arcoInterativo = interativo ? (
    <GestureDetector gesture={gestoPan}>{conteudoArco}</GestureDetector>
  ) : (
    conteudoArco
  );

  const temRotulos = Boolean(rotuloEsquerda || rotuloDireita);

  if (!temRotulos) {
    return arcoInterativo;
  }

  return (
    <View style={[styles.outerWrap, { width: largura }]}>
      {arcoInterativo}

      <View style={styles.endpointsRow}>
        <View style={styles.endpointShadowWrap}>
          <View
            pointerEvents="none"
            style={[styles.endpointShadow, { backgroundColor: tema.shadow }]}
          />
          <View
            style={[
              styles.endpointPlaqueLeft,
              {
                backgroundColor: tema.surface,
                borderColor: tema.border,
              },
            ]}
          >
            <Text style={[styles.endpointKicker, { color: tema.textSecondary }]}>
              ← ESQUERDA
            </Text>
            <Text
              numberOfLines={3}
              adjustsFontSizeToFit
              minimumFontScale={0.82}
              style={[styles.endpointTextLeft, { color: tema.textPrimary }]}
            >
              {rotuloEsquerda ?? ''}
            </Text>
          </View>
        </View>

        <View style={styles.endpointShadowWrap}>
          <View
            pointerEvents="none"
            style={[styles.endpointShadow, { backgroundColor: tema.shadow }]}
          />
          <View
            style={[
              styles.endpointPlaqueRight,
              {
                backgroundColor: tema.surface,
                borderColor: tema.border,
              },
            ]}
          >
            <Text style={[styles.endpointKicker, { color: tema.textSecondary }]}>
              DIREITA →
            </Text>
            <Text
              numberOfLines={3}
              adjustsFontSizeToFit
              minimumFontScale={0.82}
              style={[styles.endpointTextRight, { color: tema.textPrimary }]}
            >
              {rotuloDireita ?? ''}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    alignSelf: 'center',
    gap: spacing.xs + 2,
  },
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
  endpointsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.sm,
  },
  endpointShadowWrap: {
    flex: 1,
    position: 'relative',
    paddingRight: hardShadow.sm.x,
    paddingBottom: hardShadow.sm.y,
  },
  endpointShadow: {
    position: 'absolute',
    top: hardShadow.sm.y,
    left: hardShadow.sm.x,
    right: 0,
    bottom: 0,
    borderRadius: sportRadii.xs,
  },
  endpointPlaqueLeft: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
  },
  endpointPlaqueRight: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
  },
  endpointKicker: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  endpointTextLeft: {
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 21,
    letterSpacing: 0.2,
    textAlign: 'left',
  },
  endpointTextRight: {
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 21,
    letterSpacing: 0.2,
    textAlign: 'right',
  },
});
