// Verificação do motor (sem DOM). Rodar: node js/teste-regras.js
import assert from 'node:assert/strict';
import { criarBaralho } from './baralho.js';
import {
  pontosCarta, vencedorVaza, pontuarRodada, novaPartida, novaRodada, jogarCarta, fecharVaza,
  cartasJogaveis, podeTrocarTrunfo, trocarTrunfo,
} from './regras.js';
import { jogarBot, escolherCarta } from './ia.js';

// RNG com semente (mulberry32) para o teste ser reprodutível.
const semente = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const c = (txt) => ({ valor: txt[0], naipe: txt.slice(1) });
const vaza = (...cartas) => cartas.map((txt, i) => ({ jogador: ['voce', 'adv1', 'parceiro', 'adv2'][i], carta: c(txt) }));

// Baralho: 40 cartas, 120 pontos.
const baralho = criarBaralho();
assert.equal(baralho.length, 40);
assert.equal(baralho.reduce((s, c) => s + pontosCarta(c), 0), 120);

// Vaza sem trunfo: vence a mais forte do naipe de saída; Ás de outro naipe não leva.
assert.equal(vencedorVaza(vaza('6copas', 'Apaus', 'Kcopas', '2copas'), 'ouros').jogador, 'parceiro');
assert.equal(vencedorVaza(vaza('Kcopas', '7copas', 'Jcopas', 'Qcopas'), 'ouros').jogador, 'adv1'); // 7 > Rei
// Com trunfo: o 2 de trunfo vence o Ás de saída; entre trunfos vence o mais forte.
assert.equal(vencedorVaza(vaza('Acopas', '2ouros', '7copas', 'Kespadas'), 'ouros').jogador, 'adv1');
assert.equal(vencedorVaza(vaza('Acopas', '2ouros', '7copas', '3ouros'), 'ouros').jogador, 'adv2');
assert.equal(vencedorVaza(vaza('5ouros', 'Acopas', '4ouros', '7espadas'), 'ouros').jogador, 'voce');

// Faixas de pontuação.
assert.deepEqual(pontuarRodada({ nos: 60, eles: 60 }), { nos: 0, eles: 0 });
assert.deepEqual(pontuarRodada({ nos: 61, eles: 59 }), { nos: 1, eles: 0 });
assert.deepEqual(pontuarRodada({ nos: 30, eles: 90 }), { nos: 0, eles: 1 });
assert.deepEqual(pontuarRodada({ nos: 91, eles: 29 }), { nos: 2, eles: 0 });
assert.deepEqual(pontuarRodada({ nos: 0, eles: 120 }), { nos: 0, eles: 2 });

// Jogada fora da vez é recusada.
assert.throws(() => jogarCarta(novaPartida(semente(0)), 'adv1', 0));

// Obrigação com o monte vazio: seguir o naipe (sem precisar superar), senão cortar, senão livre.
const fim = novaPartida(semente(0));
Object.assign(fim, { monte: [], trunfo: c('4ouros'), vez: 'adv1', vaza: vaza('6copas') });
fim.maos.adv1 = [c('Kpaus'), c('2copas'), c('3ouros')];
assert.deepEqual(cartasJogaveis(fim, 'adv1'), [1]);
assert.throws(() => jogarCarta(fim, 'adv1', 0)); // não seguiu o naipe tendo
assert.throws(() => jogarCarta(fim, 'adv1', 2)); // cortou tendo o naipe
jogarCarta(fim, 'adv1', 1); // 2 de copas não supera o 6, e vale
fim.maos.parceiro = [c('Apaus'), c('5ouros')];
assert.throws(() => jogarCarta(fim, 'parceiro', 0)); // não cortou tendo trunfo e não tendo o naipe
jogarCarta(fim, 'parceiro', 1);
fim.maos.adv2 = [c('Kpaus'), c('7espadas')];
assert.deepEqual(cartasJogaveis(fim, 'adv2'), [0, 1]); // sem naipe nem trunfo: livre

// Com monte: jogada livre.
const livre = novaPartida(semente(0));
Object.assign(livre, { trunfo: livre.monte[0], vez: 'adv1', vaza: vaza('6copas') });
livre.maos.adv1 = [c('Kpaus'), c('2copas'), c('3ouros')];
assert.deepEqual(cartasJogaveis(livre, 'adv1'), [0, 1, 2]);
jogarCarta(livre, 'adv1', 0);

// Troca do trunfo pelo 2.
const tr = novaPartida(semente(0)); // vez de 'voce', monte com 28
tr.monte[0] = tr.trunfo = c('Aouros');
tr.maos.voce = [c('5paus'), c('6copas'), c('Kcopas')];
tr.maos.adv1 = [c('3paus'), c('2ouros'), c('Jcopas')];
assert.equal(podeTrocarTrunfo(tr, 'voce'), false); // sem o 2
assert.throws(() => trocarTrunfo(tr, 'voce'));
assert.equal(podeTrocarTrunfo(tr, 'adv1'), false); // fora da vez
assert.throws(() => trocarTrunfo(tr, 'adv1'));
tr.vez = 'adv1';
assert.deepEqual(trocarTrunfo(tr, 'adv1'), c('Aouros'));
assert.deepEqual(tr.maos.adv1[1], c('Aouros'));
assert.deepEqual(tr.trunfo, c('2ouros'));
assert.equal(tr.monte[0], tr.trunfo);
tr.monte = [c('Aouros')]; tr.trunfo = tr.monte[0]; tr.maos.adv1[1] = c('2ouros');
assert.equal(podeTrocarTrunfo(tr, 'adv1'), false); // monte acabando: só a virada
assert.throws(() => trocarTrunfo(tr, 'adv1'));

// Partidas completas com a IA nos 4 lugares.
let rodadas = 0;
let trocas = 0;
for (let s = 1; s <= 50; s++) {
  const rng = semente(s);
  const estado = novaPartida(rng);
  for (;;) {
    assert.equal(estado.monte.length, 28);
    assert.ok(Object.values(estado.maos).every((m) => m.length === 3));
    const antes = { ...estado.pontosPartida };
    let vazas = 0;
    while (estado.fase === 'jogando') {
      while (estado.vez) {
        const j = estado.vez;
        if (podeTrocarTrunfo(estado, j)) { trocarTrunfo(estado, j); trocas++; }
        assert.ok(cartasJogaveis(estado, j).includes(escolherCarta(estado, j))); // IA só escolhe carta jogável
        jogarBot(estado, j);
      }
      fecharVaza(estado);
      vazas++;
    }
    rodadas++;
    assert.equal(vazas, 10);
    assert.equal(estado.pontosRodada.nos + estado.pontosRodada.eles, 120);
    const ganhos = pontuarRodada(estado.pontosRodada);
    assert.deepEqual(estado.resultadoRodada, ganhos);
    assert.equal(estado.pontosPartida.nos, antes.nos + ganhos.nos);
    assert.equal(estado.pontosPartida.eles, antes.eles + ganhos.eles);
    if (estado.fase === 'fimPartida') break;
    assert.equal(estado.fase, 'fimRodada');
    assert.ok(estado.pontosPartida.nos < 4 && estado.pontosPartida.eles < 4);
    novaRodada(estado, rng);
  }
  const { nos, eles } = estado.pontosPartida;
  const perdedor = estado.vencedorPartida === 'nos' ? eles : nos;
  assert.ok(estado.pontosPartida[estado.vencedorPartida] >= 4 && perdedor < 4);
}

assert.ok(trocas > 0);

// Proteções de fase: novaRodada e fecharVaza.
const ps = semente(7);
const pf = novaPartida(ps);
assert.equal(pf.fase, 'jogando');
assert.throws(() => novaRodada(pf, ps), /Rodada em andamento/); // meio da rodada
while (pf.vez) jogarBot(pf, pf.vez);
fecharVaza(pf);
while (pf.fase === 'jogando') {
  while (pf.vez) jogarBot(pf, pf.vez);
  fecharVaza(pf);
}
assert.equal(pf.fase, 'fimRodada');
assert.throws(() => fecharVaza(pf), /não está em andamento/); // fora de 'jogando'
novaRodada(pf, ps); // em 'fimRodada' funciona
assert.equal(pf.fase, 'jogando');
assert.equal(pf.monte.length, 28);
Object.assign(pf, { fase: 'fimPartida', vencedorPartida: 'nos' });
assert.throws(() => novaRodada(pf, ps), /partida encerrada/); // depois do fim da partida
assert.throws(() => fecharVaza(pf), /não está em andamento/);
console.log(`OK: 50 partidas, ${rodadas} rodadas simuladas, ${trocas} trocas do 2, todas as verificações passaram.`);

