# Bisca

Jogo de cartas Bisca para o navegador, em duplas: você e seu parceiro contra dois adversários controlados pelo computador. Feito em HTML, CSS e JavaScript puro.

## Jogar online

https://igorhsalgado.github.io/bisca-web/

## Regras resumidas

- 4 jogadores em duplas: **Você** (baixo) e **Parceiro** (topo) contra **Adversário 1** (direita) e **Adversário 2** (esquerda).
- Baralho de 40 cartas (sem 8, 9 e 10).
- Cada jogador tem 3 cartas na mão; a carta virada embaixo do monte define o naipe do trunfo.
- Se a virada for 7 ou Ás, o trunfo é o outro naipe da mesma cor (ouros ↔ copas, paus ↔ espadas).
- Nunca é obrigatório seguir o naipe.
- O Ás de trunfo só pode ser jogado depois que o 7 de trunfo sair.
- Quem joga a 4ª carta da vaza não pode jogar o 7 de trunfo, exceto na última rodada da partida.
- Quem tem o 2 de trunfo pode trocá-lo pela carta virada, na sua vez, enquanto houver monte.
- Valores das cartas:

| Carta  | Pontos |
|--------|--------|
| Ás     | 11     |
| 7      | 10     |
| Rei    | 4      |
| Valete | 3      |
| Dama   | 2      |
| Demais | 0      |

- Total de pontos em jogo por rodada: 120.
- Pontuação da rodada:
  - exatamente 61 pontos: a dupla marca 2 pontos;
  - 62 a 90 pontos: a dupla marca 1 ponto;
  - 91 ou mais: a dupla marca 2 pontos;
  - 60 x 60: ninguém marca.
- Vence a partida a dupla que chegar a 4 pontos primeiro.

### Detalhes adotados no jogo

- Ordem de jogo anti-horário: Você → Adversário 1 → Parceiro → Adversário 2.
- Força das cartas, da maior para a menor: Ás, 7, Rei, Valete, Dama, 6, 5, 4, 3, 2.
- Distribuição: 3 cartas para cada um; a carta virada fica embaixo do monte e é a última a ser comprada. Depois de cada vaza, cada jogador compra uma carta, começando por quem levou a vaza.
- Quem abre: você abre a primeira rodada; nas seguintes, abre o próximo jogador na ordem. Dentro da rodada, quem leva a vaza abre a seguinte.
- Não há obrigação de naipe em momento nenhum, nem com o monte vazio.
- O naipe do trunfo é definido uma vez, na distribuição, e não muda na rodada.
- Ás de trunfo: bloqueado até o 7 de trunfo ser jogado numa vaza da rodada (mesmo que o 7 seja a virada e fique no monte).
- 7 de trunfo: o 4º a jogar na vaza não pode usá-lo, salvo na última rodada da partida (alguma dupla com 2+ pontos no início da rodada).
- Se a carta bloqueada for a única jogável, pode ser jogada.
- Troca pelo 2: quem tiver o 2 do naipe do trunfo pode trocá-lo pela carta virada, na sua vez e antes de jogar, enquanto o monte tiver mais de uma carta (não vale quando só resta a virada). O 2 vira a nova carta virada, mas o naipe do trunfo não muda.
- 60 x 60: nenhuma dupla marca.
- A partida termina quando uma dupla chega a 4 ou mais pontos (com 3 pontos e uma rodada de 2, fica com 5).

## Como jogar

1. Clique em **Jogar**.
2. Na sua vez, clique em uma das cartas da sua mão para jogá-la na vaza.
3. Quem jogar a carta mais forte leva a vaza; depois, cada jogador compra uma carta do monte.
4. Ao fim da partida, clique em **Jogar novamente** para recomeçar sem recarregar a página.

## Como rodar localmente

O projeto usa ES modules, então precisa ser servido por um servidor local (abrir o `index.html` direto pelo arquivo não funciona).

- **VS Code:** abra a pasta e use a extensão **Live Server**.
- **Python:**

  ```bash
  python -m http.server
  ```

  Depois acesse http://localhost:8000.

## Tecnologias

- HTML
- CSS
- JavaScript puro (sem bibliotecas ou frameworks)

## Autor

Igor Hermann Salgado
