// IA: escolha da carta a jogar pelos bots (parceiro e adversários).
import { pontosCarta, forca, equipe, vencedorVaza, cartasJogaveis, podeTrocarTrunfo, trocarTrunfo, jogarCarta } from './regras.js';

// Retorna o índice (em estado.maos[jogador]) da carta a jogar, entre as jogáveis. Determinístico, não altera o estado.
// ponytail: heurística gulosa de uma vaza, sem memória de cartas já saídas; melhorar contando cartas se ficar fraca.
export function escolherCarta(estado, jogador) {
  const mao = estado.maos[jogador];
  const naipeTrunfo = estado.trunfo.naipe;
  const vaza = estado.vaza;
  const ehTrunfo = (c) => c.naipe === naipeTrunfo;
  // Custo de gastar a carta: trunfo sempre por último; pontos já crescem junto com a força.
  const custo = (c) => (ehTrunfo(c) ? 100 : 0) + forca(c);
  const porCusto = cartasJogaveis(estado, jogador).sort((a, b) => custo(mao[a]) - custo(mao[b]));
  const menor = porCusto[0];

  if (vaza.length === 0) return menor;

  if (equipe(vencedorVaza(vaza, naipeTrunfo).jogador) === equipe(jogador)) {
    // Parceiro ganhando: sendo o último, carrega a carta de mais pontos (sem trunfo); senão descarta a menor.
    if (vaza.length === 3) return porCusto.filter((i) => !ehTrunfo(mao[i])).pop() ?? menor;
    return menor;
  }

  // Adversário ganhando: a carta mais barata que ganha; trunfo só se houver 10+ pontos na mesa.
  const ganha = porCusto.find((i) => vencedorVaza([...vaza, { jogador, carta: mao[i] }], naipeTrunfo).jogador === jogador);
  if (ganha === undefined) return menor;
  const pontosNaMesa = vaza.reduce((s, j) => s + pontosCarta(j.carta), 0);
  if (ehTrunfo(mao[ganha]) && pontosNaMesa < 10) return menor;
  return ganha;
}

// Vez completa do bot: troca o 2 de trunfo sempre que puder e joga. Devolve { carta, trocou }.
export function jogarBot(estado, jogador) {
  const trocou = podeTrocarTrunfo(estado, jogador);
  if (trocou) trocarTrunfo(estado, jogador);
  return { carta: jogarCarta(estado, jogador, escolherCarta(estado, jogador)), trocou };
}
