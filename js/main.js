// Próximas etapas: importar baralho.js, regras.js, ia.js e ui.js aqui.

export const CONFIG = {
  PONTOS_PARA_VENCER_PARTIDA: 4,
  PONTOS_VITORIA_SIMPLES: 61,
  PONTOS_VITORIA_DUPLA: 91,
  CARTAS_NA_MAO: 3,
};

const TELAS = ['tela-inicio', 'tela-jogo', 'tela-fim'];

export function mostrarTela(id) {
  TELAS.forEach((tela) => {
    document.getElementById(tela).classList.toggle('oculta', tela !== id);
  });
}

function iniciarPartida() {
  // Próximas etapas: criar baralho, distribuir cartas e zerar placares.
  mostrarTela('tela-jogo');
}

document.getElementById('btn-jogar').addEventListener('click', iniciarPartida);
document.getElementById('btn-jogar-novamente').addEventListener('click', iniciarPartida);
