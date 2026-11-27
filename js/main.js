// Liga o motor (regras.js, ia.js) à interface: renderiza o estado e agenda as jogadas dos bots.
import { JOGADORES, novaPartida, novaRodada, jogarCarta, fecharVaza, cartasJogaveis, motivoBloqueio, podeTrocarTrunfo, trocarTrunfo } from './regras.js';
import { jogarBot } from './ia.js';

const TELAS = ['tela-inicio', 'tela-jogo', 'tela-fim'];
const NOMES = { voce: 'Você', adv1: 'Adversário 1', parceiro: 'Parceiro', adv2: 'Adversário 2' };
const SIMBOLOS = { paus: '♣', copas: '♥', espadas: '♠', ouros: '♦' };
const ATRASO_BOT = 600;
const ATRASO_VAZA = 1000;

const $ = (id) => document.getElementById(id);
const mensagem = (texto) => { $('mensagem').textContent = texto; };
let estado;

export function mostrarTela(id) {
  TELAS.forEach((tela) => {
    document.getElementById(tela).classList.toggle('oculta', tela !== id);
  });
}

// Sem `carta`, desenha o verso.
function criarCarta(carta, tag = 'div') {
  const el = document.createElement(tag);
  el.className = 'carta';
  if (!carta) {
    el.classList.add('verso');
    return el;
  }
  const simbolo = SIMBOLOS[carta.naipe];
  el.dataset.valor = carta.valor;
  el.dataset.naipe = simbolo;
  el.textContent = simbolo;
  el.setAttribute('aria-label', `${carta.valor} de ${carta.naipe}`);
  if (carta.naipe === 'copas' || carta.naipe === 'ouros') el.classList.add('vermelha');
  return el;
}

function render() {
  const minhaVez = estado.vez === 'voce';
  const jogaveis = minhaVez ? cartasJogaveis(estado, 'voce') : [];

  for (const j of JOGADORES) {
    const cartas = estado.maos[j].map((carta, i) => {
      if (j !== 'voce') return criarCarta(null);
      const el = criarCarta(carta, 'button');
      el.type = 'button';
      if (minhaVez) el.classList.add(jogaveis.includes(i) ? 'jogavel' : 'desabilitada');
      el.setAttribute('aria-disabled', String(!jogaveis.includes(i)));
      el.addEventListener('click', () => jogarHumano(i));
      return el;
    });
    $(`mao-${j}`).replaceChildren(...cartas);
    $(`mao-${j}`).closest('.jogador').classList.toggle('da-vez', estado.vez === j);
  }

  // O trunfo é monte[0] enquanto houver monte.
  $('monte-contador').textContent = estado.monte.length;
  $('monte').classList.toggle('oculta', !estado.monte.length);
  $('trunfo').replaceChildren(...(estado.monte.length ? [criarCarta(estado.trunfo)] : []));
  $('naipe-trunfo').textContent = `${SIMBOLOS[estado.naipeTrunfo]} ${estado.naipeTrunfo}`;

  document.querySelectorAll('#vaza .posicao').forEach((pos) => {
    const jogada = estado.vaza.find((v) => v.jogador === pos.dataset.jogador);
    pos.replaceChildren(...(jogada ? [criarCarta(jogada.carta)] : []));
  });

  $('rodada-nos').textContent = estado.pontosRodada.nos;
  $('rodada-eles').textContent = estado.pontosRodada.eles;
  $('partida-nos').textContent = estado.pontosPartida.nos;
  $('partida-eles').textContent = estado.pontosPartida.eles;

  $('btn-trocar').classList.toggle('oculta', !podeTrocarTrunfo(estado, 'voce'));

  const fimRodada = estado.fase === 'fimRodada';
  $('painel-rodada').classList.toggle('oculta', !fimRodada);
  if (fimRodada) {
    const { pontosRodada: p, resultadoRodada: r } = estado;
    $('resultado-rodada').textContent = `Cartas: Nós ${p.nos} x ${p.eles} Eles. Partida: Nós +${r.nos}, Eles +${r.eles}.`;
  }
}

// Renderiza e agenda o próximo passo: fechar a vaza cheia, jogada do bot ou fim de partida.
function avancar() {
  render();
  if (estado.fase === 'fimPartida') {
    $('mensagem-vencedor').textContent = estado.vencedorPartida === 'nos' ? 'Vocês venceram!' : 'Os adversários venceram.';
    $('final-nos').textContent = estado.pontosPartida.nos;
    $('final-eles').textContent = estado.pontosPartida.eles;
    setTimeout(() => mostrarTela('tela-fim'), ATRASO_VAZA);
    return;
  }
  if (estado.fase !== 'jogando') return;
  if (estado.vez === null) {
    setTimeout(() => {
      const { vencedor, pontos } = fecharVaza(estado);
      mensagem(`${NOMES[vencedor]} levou a vaza (${pontos} pontos).`);
      avancar();
    }, ATRASO_VAZA);
  } else if (estado.vez !== 'voce') {
    setTimeout(() => {
      const jogador = estado.vez;
      if (jogarBot(estado, jogador).trocou) mensagem(`${NOMES[jogador]} trocou o trunfo.`);
      avancar();
    }, ATRASO_BOT);
  }
}

function jogarHumano(indice) {
  if (estado.vez !== 'voce') return;
  try {
    jogarCarta(estado, 'voce', indice);
  } catch {
    mensagem(motivoBloqueio(estado, 'voce', indice) ?? 'Jogada inválida.');
    return;
  }
  avancar();
}

function iniciarPartida() {
  estado = novaPartida();
  mensagem('');
  mostrarTela('tela-jogo');
  avancar();
}

$('btn-jogar').addEventListener('click', iniciarPartida);
$('btn-jogar-novamente').addEventListener('click', iniciarPartida);
$('btn-proxima').addEventListener('click', () => {
  novaRodada(estado);
  mensagem('');
  avancar();
});
$('btn-trocar').addEventListener('click', () => {
  try {
    trocarTrunfo(estado, 'voce');
    mensagem('Você trocou o trunfo.');
  } catch {
    mensagem('Não é possível trocar o trunfo agora.');
  }
  render();
});
