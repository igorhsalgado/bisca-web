// Baralho: criação das 40 cartas, embaralhamento e compra do monte.

export const NAIPES = ['paus', 'copas', 'espadas', 'ouros'];
// Sem 8, 9 e 10. Ordem de força, da mais forte para a mais fraca.
export const VALORES = ['A', '7', 'K', 'J', 'Q', '6', '5', '4', '3', '2'];

export function criarBaralho() {
  return NAIPES.flatMap((naipe) => VALORES.map((valor) => ({ naipe, valor })));
}

// Fisher-Yates. `rng` injetável para testes reprodutíveis.
export function embaralhar(cartas, rng = Math.random) {
  for (let i = cartas.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cartas[i], cartas[j]] = [cartas[j], cartas[i]];
  }
  return cartas;
}
