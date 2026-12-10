# Sintonia Esportiva

Jogo mobile de mesa e resenha esportiva desenvolvido com **React Native**, **Expo** e **TypeScript**, inspirado na dinâmica de espectro de adivinhação em grupo — com baralho próprio de 75 cartas sobre **Futebol**, **Basquete** e **Geral Esportivo**.

> **Jogue agora na Web:** [sintonia-esportiva.vercel.app](https://sintonia-esportiva.vercel.app)
>
> O aplicativo mobile (**iOS e Android**) roda **100% offline** sem depender de internet. A **versão Web** é uma demonstração jogável publicada na Vercel que precisa de conexão apenas para o carregamento inicial.

## Demonstração e Telas

### Fluxo geral

| Início | Configuração | Súmula da Partida |
| :---: | :---: | :---: |
| <img src="docs/screenshots/inicio.png" width="200" /> | <img src="docs/screenshots/configuracao.png" width="200" /> | <img src="docs/screenshots/sumula.png" width="200" /> |

### Palpite e revelação nos 3 temas

| Futebol — Palpite | Futebol — Revelação | Basquete — Palpite |
| :---: | :---: | :---: |
| <img src="docs/screenshots/futebol-palpite.png" width="200" /> | <img src="docs/screenshots/futebol-revelacao.png" width="200" /> | <img src="docs/screenshots/basquete-palpite.png" width="200" /> |

| Basquete — Revelação | Geral — Palpite | Geral — Revelação |
| :---: | :---: | :---: |
| <img src="docs/screenshots/basquete-revelacao.png" width="200" /> | <img src="docs/screenshots/geral-palpite.png" width="200" /> | <img src="docs/screenshots/geral-revelacao.png" width="200" /> |

---

## Como funciona

1. **Configuração:** reúna de **2 a 8 jogadores ou times**, ative as categorias desejadas (`ATIVA` / `OFF`) e escolha o critério de fim de jogo (**por pontuação alvo** ou **por número de rodadas**, dividido em **1º e 2º tempo**).
2. **Alvo secreto:** a cada rodada, o **Narrador da vez** recebe o celular com tela de proteção anti-espiada (*"Passe a bola para..."*) e vê onde o alvo caiu entre os dois extremos da carta (ex.: *Frango histórico ↔ Defesa milagrosa*, *Contra-ataque desperdiçado ↔ Ponte aérea cinematográfica*).
3. **Dica:** o Narrador da vez fala em voz alta uma única dica esportiva que represente exatamente aquela posição do espectro.
4. **Palpite:** o Narrador esconde o alvo e **passa a bola** para o grupo, que debate a dica e posiciona a bola no dial semicircular.
5. **Revelação e súmula:** a cortina do dial gira revelando o alvo secreto; quanto mais perto o grupo chegar, mais pontos o **time/jogador do Narrador da vez** marca na rodada:
   - **Na gaveta** (`≤ 4`): `+4 pontos`
   - **Quase na veia** (`≤ 10`): `+3 pontos`
   - **Bateu na trave** (`≤ 16`): `+2 pontos`
   - **Isolou na arquibancada** (`> 16`): `0 pontos`

Ao encerrar a partida, a **Súmula da partida** consolida o campeão (ou empate técnico), o placar completo e as estatísticas de rodadas, acertos *Na gaveta* e total de pontos.

---

## Identidade visual e temas dinâmicos

A interface utiliza **cores 100% sólidas** (sem translucidez, glow ou gradientes), **cantos secos**, **sombras duras deslocadas** e tipografia esportiva condensada:

- **Tela inicial dividida:** fundo diagonal em SVG combinando gramado de futebol e parquet de basquete (`SplitCourtBackground`), placa de título hero de alto contraste e dial em modo `demo` com loop suave na UI thread (pausado automaticamente quando a tela perde foco, o app vai para segundo plano ou o modal *Como jogar* abre).
- **Futebol:** gramado listrado com marcações secas de campo, faixas de pontuação em escala ouro → branco-giz (`#FACC15` / `#FDE68A` / `#EEF2EC`) e ponteiro com bola de futebol.
- **Basquete:** parquet claro de madeira, cards off-white com texto escuro de alto contraste, arco de três pontos com garrafão, contorno preto nítido no dial e ponteiro com bola de basquete.
- **Geral Esportivo:** painel escuro de placar de estádio com grade geométrica, régua de marcação, destaque âmbar e dígitos LED de 7 segmentos (`DSEG7 Classic Bold`) aplicados nos números de destaque do tema Geral (contador da configuração e indicadores da Súmula).
- **Súmula temática automática:** ao fim da partida, a Súmula adota automaticamente o tema da categoria mais jogada no histórico da partida (caindo para **Geral Esportivo** em caso de empate).
- **Ergonomia de rodada:** dial em largura total com os extremos da carta ancorados nas pontas do arco, dígitos `2`/`3`/`4` renderizados acima da haste do ponteiro somente após a cortina abrir (sem spoiler), placar compacto em grade de fichas para 2 a 8 times na tela de revelação e modal de confirmação ao tocar em `< INÍCIO` preservando a partida salva.

---

## Stack e decisões técnicas

- **Expo SDK 58 + Expo Router + TypeScript (strict):** navegação em pilha baseada em arquivos (`src/app/`), com `gestureEnabled: false` nas rotas de rodada para evitar conflitos entre o *swipe-back* do iOS e o arraste do dial.
- **Motor puro desacoplado (`src/engine/`):** pontuação, sorteio sem repetição com reinício automático de baralho e máquina de estados imutável vivem em TypeScript puro (zero imports de React/RN), cobertos por **9 arquivos / 42 testes unitários no Vitest** (incluindo testes de fronteira exata nas faixas `4`, `10` e `16` e seleção do tema da categoria mais jogada).
- **Escala normalizada `0..100`:** toda a matemática de pontuação (`scoring.ts`) e geometria do dial (`dialMath.ts`) opera sobre a mesma escala (`ALVO_MIN = 8`, `ALVO_MAX = 92`), com recorte `<ClipPath>` no semicírculo garantindo correspondência exata entre o SVG desenhado e a pontuação calculada.
- **Sistema de temas via Context (`src/theme/`):** `ThemeProvider` integrado à `Screen` permite trocar toda a paleta, o fundo SVG (`CourtBackground` / `SplitCourtBackground`) e o estilo do dial por rodada sem *prop-drilling* nem acoplamento com o motor.
- **Persistência local com proteção anti-spoiler (`src/store/`):** **Zustand v5** + middleware `persist` em `AsyncStorage`. Se o app for fechado enquanto o Narrador da vez vê o alvo secreto, a reidratação retorna automaticamente para a tela de proteção mantendo a mesma carta e o mesmo alvo.
- **Dial a 60fps (`react-native-svg` + `Reanimated 4` + `Worklets` + `Gesture Handler`):** o arraste do ponteiro roda na UI thread via `Gesture.Pan()` e `SharedValue`, sincronizando estado e feedback tátil (`expo-haptics` a cada 5 unidades) na JS thread via `scheduleOnRN`. A revelação usa cortina semicircular sólida com `overflow: 'hidden'` que gira mantendo o ponteiro sempre visível à frente.

---

## Estrutura de pastas

```text
assets/
├── fonts/              # DSEG7Classic-Bold.ttf (dígitos LED do tema Geral)
└── images/             # Ícones e splash screen originais
src/
├── app/                # Rotas Expo Router (início, configuração e fluxo da rodada)
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── setup.tsx
│   └── game/           # secret.tsx, guess.tsx, reveal.tsx, summary.tsx
├── components/
│   ├── game/           # Dial.tsx, DialBall.tsx, dialMath.ts, SpectrumCard.tsx, Scoreboard.tsx, RoundHeader.tsx
│   └── ui/             # Screen.tsx, CourtBackground.tsx, SplitCourtBackground.tsx, Button.tsx, Card.tsx, Badge.tsx
├── data/               # cards.json (75 cartas originais) + testes de integridade
├── engine/             # scoring.ts, deck.ts, match.ts + testes unitários e de fronteira
├── store/              # useGameStore.ts (Zustand + AsyncStorage) + testes
├── theme/              # tokens.ts, ThemeContext.tsx, obterTemaMaisJogado.ts + testes
├── types/              # game.ts (contratos TypeScript)
└── utils/              # random.ts, navigation.ts, haptics.ts, format.ts + testes
```

---

## Como rodar localmente

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar o servidor de desenvolvimento Expo
npx expo start

# 3. Testar no celular
# Escaneie o QR Code com o aplicativo Expo Go (iOS ou Android)

# 4. Executar a suíte de testes unitários (9 arquivos / 42 testes)
npm test

# 5. Validar tipagem TypeScript
npx tsc --noEmit
```

---

## Fontes e créditos

- **Barlow Condensed** (`SemiBold`, `Bold`, `ExtraBold`) — carregada via `@expo-google-fonts/barlow-condensed` (licença SIL Open Font License 1.1).
- **DSEG7 Classic Bold** (`assets/fonts/DSEG7Classic-Bold.ttf`) — projeto [keshikan/DSEG](https://github.com/keshikan/DSEG) v0.46 (licença SIL Open Font License 1.1).

---

## O que aprendi construindo o projeto

- **Separar regra de negócio da UI acelera iterações visuais:** duas rodadas completas de redesign (3 temas dinâmicos, dial em largura total, fundo dividido e dígitos LED) exigiram zero mudanças em `src/engine/` e `src/store/`, mantendo todos os testes de regra verdes durante todo o processo.
- **Gestos e animações fluidas exigem disciplina entre UI thread e JS thread:** manter a matemática do arraste e o loop do modo `demo` na UI thread com `Gesture.Pan()`, `SharedValue` e `cancelAnimation`, cruzando para a JS thread via `scheduleOnRN` apenas em passos discretos, manteve o ponteiro responsivo a 60fps.
- **Testar no aparelho real revela problemas que o código esconde:** detalhes como o conflito do *swipe-back* no iOS, o esticamento vertical de itens dentro de `ScrollView`, o contraste no tema claro de basquete, a altura da revelação e o vazamento visual de faixas nos extremos do dial só ficaram claros no uso real.

---

## Próximos passos

- **Playtest com grupos reais** para calibrar as faixas de pontuação (`4 / 10 / 16`) e refinar cartas que gerem pouco debate.
- **Build instalável (EAS Build)** para testes fora do Expo Go.
- **Pacotes extras de cartas** (ex.: Fórmula 1, Tênis, UFC, Jogos Olímpicos) e baralho customizado pelo grupo.
- **Histórico de súmulas** e estatísticas por jogador salvas localmente.
