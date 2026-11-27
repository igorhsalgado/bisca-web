// Regras: valor das cartas, vencedor da vaza e pontuação da rodada/partida.
// Também guarda o estado do jogo. Sem DOM: a UI só lê o estado e chama estas funções.
import { VALORES, criarBaralho, embaralhar } from './baralho.js';

export const PONTOS_PARA_VENCER_PARTIDA = 4;
export const CARTAS_NA_MAO = 3;
// Ordem de jogo (anti-horário): Você (baixo), Adversário 1 (direita), Parceiro (topo), Adversário 2 (esquerda).
export const JOGADORES = ['voce', 'adv1', 'parceiro', 'adv2'];

const PONTOS = { A: 11, 7: 10, K: 4, J: 3, Q: 2 };

export const pontosCarta = (carta) => PONTOS[carta.valor] ?? 0;
// Quanto maior, mais forte (Ás = 10 ... 2 = 1).
export const forca = (carta) => VALORES.length - VALORES.indexOf(carta.valor);
export const equipe = (jogador) => (jogador === 'voce' || jogador === 'parceiro' ? 'nos' : 'eles');
export const proximo = (jogador) => JOGADORES[(JOGADORES.indexOf(jogador) + 1) % JOGADORES.length];

// vaza: [{ jogador, carta }] na ordem jogada (completa ou parcial). Retorna a jogada que está ganhando.
// Trunfo vence qualquer outro naipe; sem trunfo, vence a mais forte do naipe de saída.
export function vencedorVaza(vaza, naipeTrunfo) {
  return vaza.reduce((melhor, j) => {
    if (j.carta.naipe === melhor.carta.naipe) return forca(j.carta) > forca(melhor.carta) ? j : melhor;
    return j.carta.naipe === naipeTrunfo ? j : melhor;
  });
}

// Pontos de partida ganhos a partir dos pontos de cartas da rodada ({ nos, eles }, soma 120).
// Exatamente 61 marca 2, 62-90 marca 1, 91+ marca 2; 60 x 60 ninguém marca.
export function pontuarRodada(pontos) {
  const marca = (p) => (p >= 91 || p === 61 ? 2 : p >= 62 ? 1 : 0);
  return { nos: marca(pontos.nos), eles: marca(pontos.eles) };
}

export function novaPartida(rng) {
  return novaRodada({ pontosPartida: { nos: 0, eles: 0 }, primeiroDaRodada: null, vencedorPartida: null }, rng);
}

// Virada 7 ou Ás: o trunfo é o outro naipe da mesma cor. Senão, o naipe da virada.
const COR_OPOSTA = { ouros: 'copas', copas: 'ouros', paus: 'espadas', espadas: 'paus' };
export const naipeDoTrunfo = (virada) => (virada.valor === '7' || virada.valor === 'A' ? COR_OPOSTA[virada.naipe] : virada.naipe);

// Embaralha, dá 3 cartas a cada um e vira o trunfo (monte[0], a última carta a ser comprada).
// estado.trunfo é a carta virada; estado.naipeTrunfo é o naipe efetivo, fixo na rodada (a troca pelo 2 não muda).
// A 1ª rodada é aberta por 'voce'; a cada nova rodada abre o próximo jogador.
export function novaRodada(estado, rng = Math.random) {
  if (estado.fase === 'jogando' || estado.vencedorPartida) throw new Error('Rodada em andamento ou partida encerrada');
  const monte = embaralhar(criarBaralho(), rng);
  const primeiro = estado.primeiroDaRodada ? proximo(estado.primeiroDaRodada) : 'voce';
  Object.assign(estado, {
    monte,
    trunfo: monte[0],
    naipeTrunfo: naipeDoTrunfo(monte[0]),
    seteTrunfoSaiu: false,
    maos: { voce: [], adv1: [], parceiro: [], adv2: [] },
    vaza: [],
    vez: primeiro,
    primeiroDaRodada: primeiro,
    pontosRodada: { nos: 0, eles: 0 },
    ultimaVaza: null,
    resultadoRodada: null,
    fase: 'jogando',
  });
  for (let i = 0; i < CARTAS_NA_MAO; i++) comprarTodos(estado, primeiro);
  return estado;
}

// Cada jogador, a partir de `inicio`, compra a carta do topo do monte (fim do array).
function comprarTodos(estado, inicio) {
  let j = inicio;
  for (let i = 0; i < JOGADORES.length; i++, j = proximo(j)) estado.maos[j].push(estado.monte.pop());
}

// Rodada decisiva (última da partida): alguma dupla já tem 2+ pontos, então pode chegar a 4 nesta rodada.
export const rodadaDecisiva = (estado) => Math.max(estado.pontosPartida.nos, estado.pontosPartida.eles) >= 2;

// Motivo de a carta estar bloqueada (sem contar a exceção de única carta), ou null.
// Não há obrigação de naipe. Ás de trunfo só depois do 7 de trunfo; o 4º da vaza não joga o 7 de trunfo, salvo na rodada decisiva.
export function motivoBloqueio(estado, jogador, indice) {
  const carta = estado.maos[jogador][indice];
  if (carta.naipe !== estado.naipeTrunfo) return null;
  if (carta.valor === 'A' && !estado.seteTrunfoSaiu) return 'O Ás de trunfo só sai depois do 7.';
  if (carta.valor === '7' && estado.vaza.length === 3 && !rodadaDecisiva(estado)) return 'O 4º a jogar não pode usar o 7 de trunfo.';
  return null;
}

// Índices da mão de `jogador` que podem ser jogados agora. Se todas estiverem bloqueadas, todas valem.
export function cartasJogaveis(estado, jogador) {
  const todas = estado.maos[jogador].map((_, i) => i);
  const livres = todas.filter((i) => !motivoBloqueio(estado, jogador, i));
  return livres.length ? livres : todas;
}

// Quem tem o 2 do naipe efetivo do trunfo pode trocá-lo pela carta virada (monte[0]), na sua vez, antes de jogar,
// enquanto o monte tiver mais de uma carta (sem troca quando a virada é a última a ser comprada).
const indiceDoDois = (estado, jogador) =>
  estado.maos[jogador].findIndex((c) => c.valor === '2' && c.naipe === estado.naipeTrunfo);

export function podeTrocarTrunfo(estado, jogador) {
  return estado.fase === 'jogando' && estado.vez === jogador && estado.monte.length > 1 && indiceDoDois(estado, jogador) >= 0;
}

// Faz a troca e devolve a carta recebida (a antiga virada). estado.trunfo passa a ser o 2; naipeTrunfo não muda.
export function trocarTrunfo(estado, jogador) {
  if (!podeTrocarTrunfo(estado, jogador)) throw new Error(`${jogador} não pode trocar o trunfo`);
  const mao = estado.maos[jogador];
  const i = indiceDoDois(estado, jogador);
  [mao[i], estado.monte[0]] = [estado.monte[0], mao[i]];
  estado.trunfo = estado.monte[0];
  return mao[i];
}

// Joga a carta `indice` da mão de `jogador` (jogada ilegal lança erro). Após a 4ª carta, `vez` fica null até fecharVaza().
export function jogarCarta(estado, jogador, indice) {
  if (estado.fase !== 'jogando' || estado.vez !== jogador) throw new Error(`Não é a vez de ${jogador}`);
  const mao = estado.maos[jogador];
  if (!cartasJogaveis(estado, jogador).includes(indice)) throw new Error(`Jogada inválida: ${indice}`);
  const [carta] = mao.splice(indice, 1);
  estado.vaza.push({ jogador, carta });
  if (carta.valor === '7' && carta.naipe === estado.naipeTrunfo) estado.seteTrunfoSaiu = true;
  estado.vez = estado.vaza.length === JOGADORES.length ? null : proximo(jogador);
  return carta;
}

// Recolhe a vaza completa: o vencedor leva os pontos, todos compram (vencedor primeiro)
// e ele abre a próxima vaza. Na última vaza, encerra a rodada (e talvez a partida).
export function fecharVaza(estado) {
  if (estado.fase !== 'jogando') throw new Error('Rodada não está em andamento');
  if (estado.vaza.length !== JOGADORES.length) throw new Error('Vaza incompleta');
  const { jogador: vencedor } = vencedorVaza(estado.vaza, estado.naipeTrunfo);
  const pontos = estado.vaza.reduce((s, j) => s + pontosCarta(j.carta), 0);
  estado.pontosRodada[equipe(vencedor)] += pontos;
  estado.ultimaVaza = { cartas: estado.vaza, vencedor, pontos };
  estado.vaza = [];
  if (estado.monte.length) comprarTodos(estado, vencedor);
  estado.vez = vencedor;
  if (estado.maos[vencedor].length === 0) encerrarRodada(estado);
  return estado.ultimaVaza;
}

function encerrarRodada(estado) {
  const ganhos = pontuarRodada(estado.pontosRodada);
  estado.pontosPartida.nos += ganhos.nos;
  estado.pontosPartida.eles += ganhos.eles;
  estado.resultadoRodada = ganhos;
  estado.vez = null;
  const { nos, eles } = estado.pontosPartida;
  estado.vencedorPartida = nos >= PONTOS_PARA_VENCER_PARTIDA ? 'nos' : eles >= PONTOS_PARA_VENCER_PARTIDA ? 'eles' : null;
  estado.fase = estado.vencedorPartida ? 'fimPartida' : 'fimRodada';
}
