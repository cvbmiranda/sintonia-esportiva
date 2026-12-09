import { describe, expect, it } from 'vitest';
import type { Carta, ConfiguracaoPartida } from '../types/game';
import {
  avancarAposRevelacao,
  calcularResumoPartida,
  CORES_JOGADORES,
  criarPartida,
  ehRodadaFinal,
  iniciarFasePalpite,
  registrarPalpiteERevelar,
  revelarAlvoParaPsiquico,
} from './match';

const cartasTeste: Carta[] = [
  { id: 'fut-01', categoria: 'futebol', esquerda: 'Bagre', direita: 'Craque' },
  { id: 'fut-02', categoria: 'futebol', esquerda: 'Retranca', direita: 'Futebol arte' },
  { id: 'bas-01', categoria: 'basquete', esquerda: 'Tijolo', direita: 'Bola limpa' },
  { id: 'ger-01', categoria: 'geral', esquerda: 'Sorte', direita: 'Técnica' },
];

const configPadrao: ConfiguracaoPartida = {
  modoFim: 'pontuacao',
  pontuacaoAlvo: 8,
  totalRodadas: 4,
  categoriasAtivas: ['futebol', 'basquete', 'geral'],
};

describe('match.ts', () => {
  it('valida parâmetros obrigatórios ao criar partida', () => {
    expect(() => criarPartida(['Ana'], configPadrao, cartasTeste)).toThrow(
      /pelo menos 2 jogadores/i
    );
    expect(() =>
      criarPartida(
        ['Ana', 'Beto'],
        { ...configPadrao, categoriasAtivas: [] },
        cartasTeste
      )
    ).toThrow(/pelo menos 1 categoria ativa/i);
  });

  it('cria partida com primeira rodada pronta, cores distintas e sem mutação nas transições', () => {
    const rngFixo = () => 0.5;
    const inicial = criarPartida(['Ana', 'Beto', 'Caio'], configPadrao, cartasTeste, rngFixo);

    expect(inicial.fase).toBe('aguardando_psiquico');
    expect(inicial.jogadores).toHaveLength(3);
    expect(inicial.jogadores.map((j) => j.cor)).toEqual(CORES_JOGADORES.slice(0, 3));
    expect(inicial.rodadaAtual).not.toBeNull();
    expect(inicial.rodadaAtual?.numero).toBe(1);
    expect(inicial.rodadaAtual?.psiquicoId).toBe(inicial.jogadores[0].id);

    const vendoAlvo = revelarAlvoParaPsiquico(inicial);
    expect(vendoAlvo.fase).toBe('psiquico_vendo_alvo');
    expect(inicial.fase).toBe('aguardando_psiquico'); // imutabilidade

    const palpite = iniciarFasePalpite(vendoAlvo);
    expect(palpite.fase).toBe('palpite');

    const alvo = palpite.rodadaAtual!.alvo;
    const revelacao = registrarPalpiteERevelar(palpite, alvo);
    expect(revelacao.fase).toBe('revelacao');
    expect(revelacao.rodadaAtual?.pontosGanhos).toBe(4);
    expect(revelacao.rodadaAtual?.faixa).toBe('em_cheio');
    expect(revelacao.jogadores[0].pontuacao).toBe(4);
    expect(palpite.jogadores[0].pontuacao).toBe(0); // imutabilidade

    const rodada2 = avancarAposRevelacao(revelacao, cartasTeste, rngFixo);
    expect(rodada2.fase).toBe('aguardando_psiquico');
    expect(rodada2.indicePsiquicoAtual).toBe(1);
    expect(rodada2.historicoRodadas).toHaveLength(1);
    expect(rodada2.rodadaAtual?.numero).toBe(2);
    expect(rodada2.rodadaAtual?.psiquicoId).toBe(rodada2.jogadores[1].id);
  });

  it('bloqueia transições de fase inválidas', () => {
    const partida = criarPartida(['Ana', 'Beto'], configPadrao, cartasTeste, () => 0);

    expect(() => iniciarFasePalpite(partida)).toThrow(/Transição inválida/i);
    expect(() => registrarPalpiteERevelar(partida, 50)).toThrow(/Transição inválida/i);
    expect(() => avancarAposRevelacao(partida, cartasTeste)).toThrow(/Transição inválida/i);

    const vendo = revelarAlvoParaPsiquico(partida);
    expect(() => revelarAlvoParaPsiquico(vendo)).toThrow(/Transição inválida/i);
    expect(() => registrarPalpiteERevelar(vendo, 50)).toThrow(/Transição inválida/i);
  });

  it('encerra corretamente no modo de pontuação ao atingir pontuacaoAlvo', () => {
    const rngFixo = () => 0;
    let partida = criarPartida(
      ['Ana', 'Beto'],
      { ...configPadrao, modoFim: 'pontuacao', pontuacaoAlvo: 4 },
      cartasTeste,
      rngFixo
    );

    partida = revelarAlvoParaPsiquico(partida);
    partida = iniciarFasePalpite(partida);
    partida = registrarPalpiteERevelar(partida, partida.rodadaAtual!.alvo); // +4 pts para Ana
    partida = avancarAposRevelacao(partida, cartasTeste, rngFixo);

    expect(partida.fase).toBe('fim_de_jogo');
    expect(partida.rodadaAtual).toBeNull();
    expect(partida.historicoRodadas).toHaveLength(1);
    expect(partida.vencedorIds).toEqual([partida.jogadores[0].id]);
  });

  it('encerra corretamente no modo de rodadas e identifica empate em vencedorIds', () => {
    const rngFixo = () => 0.25;
    let partida = criarPartida(
      ['Ana', 'Beto'],
      { ...configPadrao, modoFim: 'rodadas', totalRodadas: 2 },
      cartasTeste,
      rngFixo
    );

    // Rodada 1: Ana faz 4 pontos (em cheio)
    partida = revelarAlvoParaPsiquico(partida);
    partida = iniciarFasePalpite(partida);
    partida = registrarPalpiteERevelar(partida, partida.rodadaAtual!.alvo);
    partida = avancarAposRevelacao(partida, cartasTeste, rngFixo);
    expect(partida.fase).toBe('aguardando_psiquico');

    // Rodada 2: Beto também faz 4 pontos (empate)
    partida = revelarAlvoParaPsiquico(partida);
    partida = iniciarFasePalpite(partida);
    partida = registrarPalpiteERevelar(partida, partida.rodadaAtual!.alvo);
    partida = avancarAposRevelacao(partida, cartasTeste, rngFixo);

    expect(partida.fase).toBe('fim_de_jogo');
    expect(partida.rodadaAtual).toBeNull();
    expect(partida.historicoRodadas).toHaveLength(2);
    expect(partida.jogadores[0].pontuacao).toBe(4);
    expect(partida.jogadores[1].pontuacao).toBe(4);
    expect(partida.vencedorIds).toEqual([
      partida.jogadores[0].id,
      partida.jogadores[1].id,
    ]);
  });

  it('ehRodadaFinal identifica corretamente o fim tanto por pontuação quanto por rodadas', () => {
    const rngFixo = () => 0;

    // Modo pontuação (meta 8)
    let pPontos = criarPartida(
      ['Ana', 'Beto'],
      { ...configPadrao, modoFim: 'pontuacao', pontuacaoAlvo: 8 },
      cartasTeste,
      rngFixo
    );
    pPontos = revelarAlvoParaPsiquico(pPontos);
    pPontos = iniciarFasePalpite(pPontos);
    pPontos = registrarPalpiteERevelar(pPontos, pPontos.rodadaAtual!.alvo); // 4 pts
    expect(ehRodadaFinal(pPontos)).toBe(false);

    // Simula pontuação atingida
    const pPontosAtingida = {
      ...pPontos,
      jogadores: pPontos.jogadores.map((j, idx) =>
        idx === 0 ? { ...j, pontuacao: 8 } : j
      ),
    };
    expect(ehRodadaFinal(pPontosAtingida)).toBe(true);

    // Modo rodadas (total 2)
    let pRodadas = criarPartida(
      ['Ana', 'Beto'],
      { ...configPadrao, modoFim: 'rodadas', totalRodadas: 2 },
      cartasTeste,
      rngFixo
    );
    pRodadas = revelarAlvoParaPsiquico(pRodadas);
    pRodadas = iniciarFasePalpite(pRodadas);
    pRodadas = registrarPalpiteERevelar(pRodadas, pRodadas.rodadaAtual!.alvo);
    expect(ehRodadaFinal(pRodadas)).toBe(false);

    pRodadas = avancarAposRevelacao(pRodadas, cartasTeste, rngFixo);
    pRodadas = revelarAlvoParaPsiquico(pRodadas);
    pRodadas = iniciarFasePalpite(pRodadas);
    pRodadas = registrarPalpiteERevelar(pRodadas, pRodadas.rodadaAtual!.alvo);
    expect(ehRodadaFinal(pRodadas)).toBe(true);
  });

  it('calcularResumoPartida consolida acertos por faixa e total de pontos', () => {
    const rngFixo = () => 0.5;
    let partida = criarPartida(
      ['Ana', 'Beto'],
      { ...configPadrao, modoFim: 'rodadas', totalRodadas: 4 },
      cartasTeste,
      rngFixo
    );

    const offsets = [0, 7, 13, 30]; // em_cheio (+4), perto (+3), mais_ou_menos (+2), longe (0)
    for (const offset of offsets) {
      partida = revelarAlvoParaPsiquico(partida);
      partida = iniciarFasePalpite(partida);
      const alvo = partida.rodadaAtual!.alvo;
      const palpite = alvo + offset <= 100 ? alvo + offset : alvo - offset;
      partida = registrarPalpiteERevelar(partida, palpite);
      partida = avancarAposRevelacao(partida, cartasTeste, rngFixo);
    }

    expect(partida.fase).toBe('fim_de_jogo');
    expect(calcularResumoPartida(partida)).toEqual({
      totalRodadas: 4,
      acertosEmCheio: 1,
      acertosPerto: 1,
      acertosMaisOuMenos: 1,
      errosLonge: 1,
      totalPontos: 9,
    });
  });
});
