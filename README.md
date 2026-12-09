# Sintonia Esportiva

Jogo mobile **100% offline** de mesa/resenha esportiva desenvolvido com **React Native**, **Expo** e **TypeScript**, inspirado na dinâmica de espectro de adivinhação em grupo — com baralho próprio de 75 cartas sobre Futebol, Basquete e Esportes em Geral.

## Telas

| Início | Palpite no Dial | Revelação | Fim de Jogo |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/inicio.png" width="180" /> | <img src="docs/screenshots/palpite.png" width="180" /> | <img src="docs/screenshots/revelacao.png" width="180" /> | <img src="docs/screenshots/fim.png" width="180" /> |

## Como funciona

1. **Configuração:** reúna de **2 a 8 jogadores ou times**, selecione as categorias ativas e escolha o critério de encerramento (**por pontuação alvo** ou **por número de rodadas**).
2. **Alvo secreto:** a cada rodada, o **Psíquico** da vez recebe o celular com proteção anti-espiada e vê onde o alvo caiu em um espectro de dois extremos opostos (ex.: *Bagre ↔ Craque*, *Tijolo no aro ↔ Bola limpa de três*).
3. **Dica:** o Psíquico fala em voz alta uma dica esportiva que represente exatamente aquela posição do espectro.
4. **Palpite:** o celular passa para o grupo, que debate e arrasta o ponteiro no dial semicircular até o ponto escolhido.
5. **Revelação e placar:** a cortina do dial gira abrindo o alvo secreto e soma pontos conforme a proximidade:
   - **Na gaveta** (`≤ 4`): `+4 pontos`
   - **Quase na veia** (`≤ 10`): `+3 pontos`
   - **Bateu na trave** (`≤ 16`): `+2 pontos`
   - **Isolou na arquibancada** (`> 16`): `0 pontos`

---

## Stack e decisões técnicas

- **Expo SDK 58 + Expo Router + TypeScript (strict):** navegação em pilha baseada em arquivos (`src/app/`), com `gestureEnabled: false` nas telas de rodada para evitar conflitos entre o swipe-back do iOS e o arraste do dial.
- **Motor puro desacoplado (`src/engine/`):** toda a regra de pontuação, sorteio sem repetição com reinício automático de baralho e máquina de estados imutável vive em TypeScript puro (zero imports de React/RN), permitindo testes rápidos no **Vitest**.
- **Escala normalizada `0..100`:** toda a matemática de pontuação (`scoring.ts`) e geometria do dial (`dialMath.ts`) opera sobre a mesma escala numérica (`ALVO_MIN = 8`, `ALVO_MAX = 92`), garantindo consistência exata entre o que é desenhado no SVG e o que é pontuado.
- **Persistência local com proteção anti-spoiler (`src/store/`):** estado gerenciado com **Zustand v5** + middleware `persist` em `AsyncStorage`. Ao reidratar uma partida salva, caso o app tenha sido fechado enquanto o Psíquico via o alvo (`psiquico_vendo_alvo`), a fase retorna automaticamente para `aguardando_psiquico` sem alterar a carta nem o alvo.
- **Dial a 60fps (`react-native-svg` + `Reanimated 4` + `Worklets` + `Gesture Handler`):** o arraste do ponteiro roda diretamente na UI thread via `Gesture.Pan()`, comunicando alterações ao JS com `scheduleOnRN` (`react-native-worklets`) e acionando feedback tátil discreto (`expo-haptics`) a cada passo de 5 unidades. A revelação usa uma cortina semicircular rotativa com recorte (`overflow: 'hidden'`) que desliza sob a linha de base mantendo o ponteiro visível à frente.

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
│   ├── game/           # Dial.tsx, dialMath.ts, SpectrumCard.tsx, Scoreboard.tsx
│   └── ui/             # Screen.tsx, Button.tsx, Card.tsx, Badge.tsx
├── data/               # cards.json (75 cartas originais) + testes de integridade
├── engine/             # scoring.ts, deck.ts, match.ts + testes unitários
├── store/              # useGameStore.ts (Zustand + AsyncStorage) + testes
├── theme/              # tokens.ts (identidade visual "Placar de Arena")
├── types/              # game.ts (contratos TypeScript)
└── utils/              # random.ts, navigation.ts, haptics.ts
```

---

## Como rodar localmente

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar o servidor de desenvolvimento Expo
npx expo start

# 3. Executar a suíte de testes unitários (Vitest)
npm test

# 4. Validar tipagem TypeScript
npx tsc --noEmit
```

---

## Próximos passos / ideias futuras

- **Pacotes extras de cartas** (ex.: Fórmula 1, Tênis, UFC, Jogos Olímpicos) e criação de cartas personalizadas pelo grupo.
- **Modo equipes com ponto de bônus** (palpite esquerda/direita do time adversário após a jogada principal).
- **Histórico de partidas concluídas** e estatísticas por jogador salvas localmente.
- **Efeitos sonoros opcionais** com chave de mudo rápida na tela de jogo.
