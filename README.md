# Sintonia Esportiva

Jogo mobile **100% offline** de mesa e resenha esportiva desenvolvido com **React Native**, **Expo** e **TypeScript**, inspirado na dinâmica de espectro de adivinhação em grupo — com baralho próprio de 75 cartas sobre **Futebol**, **Basquete** e **Geral Esportivo**.

## Telas

<!-- Salve 4 prints limpos em docs/screenshots/ (ou edite este README direto no GitHub e arraste um vídeo .mp4 curto do dial) -->

| Início | Futebol (Gramado) | Basquete (Parquet) | Súmula da Partida |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/inicio.png" width="180" /> | <img src="docs/screenshots/futebol.png" width="180" /> | <img src="docs/screenshots/basquete.png" width="180" /> | <img src="docs/screenshots/sumula.png" width="180" /> |

## Como funciona

1. **Configuração:** reúna de **2 a 8 jogadores ou times**, selecione as categorias ativas e escolha o critério de fim de jogo (**por pontuação alvo** ou **por número de rodadas**, dividido em **1º e 2º tempo**).
2. **Alvo secreto:** a cada rodada, o **Narrador da vez** recebe o celular com tela de proteção anti-espiada (*"Passe a bola para..."*) e vê onde o alvo caiu em um espectro de dois extremos (ex.: *Frango histórico ↔ Defesa milagrosa*, *Contra-ataque desperdiçado ↔ Ponte aérea cinematográfica*).
3. **Dica:** o Narrador fala em voz alta uma dica esportiva que represente exatamente aquela posição do espectro.
4. **Palpite:** a bola passa para o grupo, que debate a dica e arrasta o ponteiro no dial semicircular até o ponto escolhido.
5. **Revelação e súmula:** a cortina do dial gira revelando o alvo secreto e soma pontos pela proximidade:
   - **Na gaveta** (`≤ 4`): `+4 pontos`
   - **Quase na veia** (`≤ 10`): `+3 pontos`
   - **Bateu na trave** (`≤ 16`): `+2 pontos`
   - **Isolou na arquibancada** (`> 16`): `0 pontos`

---

## Identidade visual e temas dinâmicos

A interface abandona o visual genérico escuro e adapta toda a tela automaticamente conforme a categoria da carta sorteada na rodada, usando **cores 100% sólidas**, **cantos secos**, **sombras duras deslocadas** e tipografia **Barlow Condensed**:

- **Futebol:** gramado listrado em SVG, marcações de meio-campo, faixas em tons de amarelo-cartão e ponteiro com bola de futebol.
- **Basquete:** parquet de madeira claro, cards off-white com alto contraste, arco de três pontos com garrafão e ponteiro com bola de basquete.
- **Geral Esportivo:** painel escuro de placar de estádio com grade geométrica, régua de marcação e destaque âmbar (também usado no Início, Configuração e Súmula da partida).

---

## Stack e decisões técnicas

- **Expo SDK 58 + Expo Router + TypeScript (strict):** navegação em pilha baseada em arquivos (`src/app/`), com `gestureEnabled: false` nas rotas de rodada para evitar conflitos entre o *swipe-back* do iOS e o arraste do dial.
- **Motor puro desacoplado (`src/engine/`):** pontuação, sorteio sem repetição com reinício automático de baralho e máquina de estados imutável vivem em TypeScript puro (zero imports de React/RN), cobertos por **32 testes unitários no Vitest**.
- **Escala normalizada `0..100`:** toda a matemática de pontuação (`scoring.ts`) e geometria do dial (`dialMath.ts`) opera sobre a mesma escala (`ALVO_MIN = 8`, `ALVO_MAX = 92`), garantindo correspondência exata entre o SVG desenhado e a pontuação calculada.
- **Sistema de temas via Context (`src/theme/`):** `ThemeProvider` aninhado na `Screen` permite trocar toda a paleta, fundo SVG (`CourtBackground`) e estilo do dial por rodada sem *prop-drilling* nem acoplamento com o motor.
- **Persistência local com proteção anti-spoiler (`src/store/`):** **Zustand v5** + middleware `persist` em `AsyncStorage`. Se o app for fechado enquanto o Narrador vê o alvo (`psiquico_vendo_alvo`), a reidratação volta automaticamente para `aguardando_psiquico` preservando a mesma carta e o mesmo alvo.
- **Dial a 60fps (`react-native-svg` + `Reanimated 4` + `Worklets` + `Gesture Handler`):** o arraste do ponteiro com bola roda na UI thread via `Gesture.Pan()` e `SharedValue`, sincronizando estado e feedback tátil (`expo-haptics` a cada 5 unidades) na JS thread via `scheduleOnRN`. A revelação usa cortina semicircular sólida com `overflow: 'hidden'` que gira mantendo o ponteiro sempre à frente.

---

## Estrutura de pastas

```text
src/
├── app/                # Rotas Expo Router (início, setup e fluxo da rodada)
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── setup.tsx
│   └── game/           # secret.tsx, guess.tsx, reveal.tsx, summary.tsx
├── components/
│   ├── game/           # Dial.tsx, DialBall.tsx, dialMath.ts, SpectrumCard.tsx, Scoreboard.tsx, RoundHeader.tsx
│   └── ui/             # Screen.tsx, CourtBackground.tsx, Button.tsx, Card.tsx, Badge.tsx
├── data/               # cards.json (75 cartas originais) + testes de integridade
├── engine/             # scoring.ts, deck.ts, match.ts + testes unitários
├── store/              # useGameStore.ts (Zustand + AsyncStorage) + testes
├── theme/              # tokens.ts, ThemeContext.tsx + testes de validação dos temas
├── types/              # game.ts (contratos TypeScript)
└── utils/              # random.ts, navigation.ts, haptics.ts, format.ts + testes
```

---

## Como rodar localmente

```bash
# 1. Clonar e instalar dependências
npm install

# 2. Iniciar o servidor de desenvolvimento Expo
npx expo start

# 3. Testar no celular
# Escaneie o QR Code com o aplicativo Expo Go (iOS ou Android)

# 4. Executar a suíte de testes unitários (8 arquivos / 32 testes)
npm test

# 5. Validar tipagem TypeScript
npx tsc --noEmit
```

---

## O que aprendi construindo o projeto

- **Separar regra de negócio da UI paga o investimento rápido:** refatorar toda a identidade visual para 3 temas dinâmicos exigiu zero mudanças em `src/engine/` e `src/store/`, mantendo todos os testes de regra verdes durante toda a migração.
- **Gestos fluidos no mobile exigem pensar nas duas threads:** manter a matemática do arraste na UI thread com `Gesture.Pan()` + `SharedValue` e cruzar para a JS thread via `scheduleOnRN` apenas em mudanças discretas evitou engasgos no ponteiro.
- **Testar no aparelho real pega o que o código esconde:** detalhes como o conflito do *swipe-back* no iOS, o `KeyboardAvoidingView` nos inputs, o esticamento vertical dentro de `ScrollView` e o contraste do tema claro só ficaram evidentes rodando no iPhone.

---

## Próximos passos

- **Playtest com grupos reais** para calibrar as faixas de pontuação (`4 / 10 / 16`) e refinar cartas que gerem pouco debate.
- **Build instalável (EAS Build)** para testes fora do Expo Go.
- **Pacotes extras de cartas** (ex.: Fórmula 1, Tênis, UFC, Jogos Olímpicos) e baralho customizado pelo grupo.
- **Histórico de súmulas** e estatísticas por jogador salvas localmente.