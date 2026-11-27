// Verificação do motor (sem DOM). Rodar: node js/teste-regras.js
import assert from 'node:assert/strict';
import { criarBaralho } from './baralho.js';
import {
  pontosCarta, vencedorVaza, pontuarRodada, novaPartida, novaRodada, jogarCarta, fecharVaza,
  cartasJogaveis, podeTrocarTrunfo, trocarTrunfo, naipeDoTrunfo, motivoBloqueio,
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
assert.deepEqual(pontuarRodada({ nos: 61, eles: 59 }), { nos: 2, eles: 0 }); // exatamente 61 = 2
assert.deepEqual(pontuarRodada({ nos: 62, eles: 58 }), { nos: 1, eles: 0 });
assert.deepEqual(pontuarRodada({ nos: 30, eles: 90 }), { nos: 0, eles: 1 });
assert.deepEqual(pontuarRodada({ nos: 91, eles: 29 }), { nos: 2, eles: 0 });
assert.deepEqual(pontuarRodada({ nos: 0, eles: 120 }), { nos: 0, eles: 2 });

// Jogada fora da vez é recusada.
assert.throws(() => jogarCarta(novaPartida(semente(0)), 'adv1', 0));

// Trunfo de cor oposta: 7 ou Ás virados trocam para o outro naipe da mesma cor.
const pares = { ouros: 'copas', copas: 'ouros', paus: 'espadas', espadas: 'paus' };
for (const [n, oposto] of Object.entries(pares)) {
  assert.equal(naipeDoTrunfo(c('7' + n)), oposto);
  assert.equal(naipeDoTrunfo(c('A' + n)), oposto);
  assert.equal(naipeDoTrunfo(c('K' + n)), n);
  assert.equal(naipeDoTrunfo(c('2' + n)), n);
}
const ini = novaPartida(semente(0));
assert.equal(ini.trunfo, ini.monte[0]);
assert.equal(ini.naipeTrunfo, naipeDoTrunfo(ini.trunfo));
assert.equal(ini.seteTrunfoSaiu, false);

// Sem obrigação de naipe, nem com o monte vazio.
const fim = novaPartida(semente(0));
Object.assign(fim, { monte: [], trunfo: c('4ouros'), naipeTrunfo: 'ouros', vez: 'adv1', vaza: vaza('6copas') });
fim.maos.adv1 = [c('Kpaus'), c('2copas'), c('3ouros')];
assert.deepEqual(cartasJogaveis(fim, 'adv1'), [0, 1, 2]);
jogarCarta(fim, 'adv1', 0);

// Ás de trunfo bloqueado antes do 7 e liberado depois; exceção de única carta.
const as = novaPartida(semente(0));
Object.assign(as, { naipeTrunfo: 'ouros', vez: 'voce', vaza: [] });
as.maos.voce = [c('Aouros'), c('Kpaus')];
assert.deepEqual(cartasJogaveis(as, 'voce'), [1]);
assert.match(motivoBloqueio(as, 'voce', 0), /Ás de trunfo/);
assert.throws(() => jogarCarta(as, 'voce', 0));
as.maos.voce = [c('Aouros')];
assert.deepEqual(cartasJogaveis(as, 'voce'), [0]); // única carta
as.maos.voce = [c('7ouros'), c('Aouros'), c('Kpaus')];
jogarCarta(as, 'voce', 0);
assert.equal(as.seteTrunfoSaiu, true);
as.maos.adv1 = [c('Aouros'), c('Kpaus')];
assert.deepEqual(cartasJogaveis(as, 'adv1'), [0, 1]);

// 4º jogador não joga o 7 de trunfo fora da rodada decisiva.
const q = novaPartida(semente(0));
Object.assign(q, { naipeTrunfo: 'ouros', vez: 'adv2', vaza: vaza('6copas', '2paus', '3paus') });
q.maos.adv2 = [c('7ouros'), c('Kpaus')];
assert.deepEqual(cartasJogaveis(q, 'adv2'), [1]);
assert.match(motivoBloqueio(q, 'adv2', 0), /4º a jogar/);
assert.throws(() => jogarCarta(q, 'adv2', 0));
q.maos.adv2 = [c('7ouros')];
assert.deepEqual(cartasJogaveis(q, 'adv2'), [0]); // única carta
q.maos.adv2 = [c('7ouros'), c('Kpaus')];
q.pontosPartida = { nos: 0, eles: 2 }; // rodada decisiva
assert.deepEqual(cartasJogaveis(q, 'adv2'), [0, 1]);
jogarCarta(q, 'adv2', 0);
assert.equal(q.seteTrunfoSaiu, true);

// Com monte: jogada livre.
const livre = novaPartida(semente(0));
Object.assign(livre, { naipeTrunfo: 'ouros', vez: 'adv1', vaza: vaza('6copas') });
livre.maos.adv1 = [c('Kpaus'), c('2copas'), c('3ouros')];
assert.deepEqual(cartasJogaveis(livre, 'adv1'), [0, 1, 2]);
jogarCarta(livre, 'adv1', 0);

// Troca do trunfo pelo 2 (do naipe efetivo).
const tr = novaPartida(semente(0)); // vez de 'voce', monte com 28
tr.monte[0] = tr.trunfo = c('Kouros'); tr.naipeTrunfo = 'ouros';
tr.maos.voce = [c('5paus'), c('6copas'), c('Kcopas')];
tr.maos.adv1 = [c('3paus'), c('2ouros'), c('Jcopas')];
assert.equal(podeTrocarTrunfo(tr, 'voce'), false); // sem o 2
assert.throws(() => trocarTrunfo(tr, 'voce'));
assert.equal(podeTrocarTrunfo(tr, 'adv1'), false); // fora da vez
assert.throws(() => trocarTrunfo(tr, 'adv1'));
tr.vez = 'adv1';
assert.deepEqual(trocarTrunfo(tr, 'adv1'), c('Kouros'));
assert.deepEqual(tr.maos.adv1[1], c('Kouros'));
assert.deepEqual(tr.trunfo, c('2ouros'));
assert.equal(tr.monte[0], tr.trunfo);
tr.monte = [c('Kouros')]; tr.trunfo = tr.monte[0]; tr.maos.adv1[1] = c('2ouros');
assert.equal(podeTrocarTrunfo(tr, 'adv1'), false); // monte acabando: só a virada
assert.throws(() => trocarTrunfo(tr, 'adv1'));
// Virada 7 de ouros: trunfo copas; quem troca é o dono do 2 de copas, e o naipe não muda.
const op = novaPartida(semente(0));
op.monte[0] = op.trunfo = c('7ouros'); op.naipeTrunfo = naipeDoTrunfo(op.trunfo);
op.maos.voce = [c('2ouros'), c('2copas'), c('Kpaus')];
assert.equal(op.naipeTrunfo, 'copas');
assert.deepEqual(trocarTrunfo(op, 'voce'), c('7ouros'));
assert.deepEqual(op.maos.voce[1], c('7ouros'));
assert.deepEqual(op.trunfo, c('2copas'));
assert.equal(op.naipeTrunfo, 'copas');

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

