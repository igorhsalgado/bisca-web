# Bisca

Jogo de cartas Bisca para o navegador, em duplas: você e seu parceiro contra dois adversários controlados pelo computador. Feito em HTML, CSS e JavaScript puro.

## Jogar online

https://igorhsalgado.github.io/bisca-web/

## Regras resumidas

- 4 jogadores em duplas: **Você** (baixo) e **Parceiro** (topo) contra **Adversário 1** (direita) e **Adversário 2** (esquerda).
- Baralho de 40 cartas (sem 8, 9 e 10).
- Cada jogador tem 3 cartas na mão; a carta virada embaixo do monte define o naipe do trunfo.
- Enquanto houver monte, não é obrigatório seguir o naipe da primeira carta da vaza. Sem monte, é obrigatório seguir o naipe; sem ele, cortar com trunfo.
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
  - 61 a 90 pontos: a dupla marca 1 ponto;
  - 91 ou mais: a dupla marca 2 pontos;
  - 60 x 60: ninguém marca.
- Vence a partida a dupla que chegar a 4 pontos primeiro.

### Detalhes adotados no jogo

- Ordem de jogo anti-horário: Você → Adversário 1 → Parceiro → Adversário 2.
- Força das cartas, da maior para a menor: Ás, 7, Rei, Valete, Dama, 6, 5, 4, 3, 2.
- Distribuição: 3 cartas para cada um; a carta virada fica embaixo do monte e é a última a ser comprada. Depois de cada vaza, cada jogador compra uma carta, começando por quem levou a vaza.
- Quem abre: você abre a primeira rodada; nas seguintes, abre o próximo jogador na ordem. Dentro da rodada, quem leva a vaza abre a seguinte.
- Enquanto houver monte, não há obrigação de seguir o naipe. Com o monte vazio (últimas 3 vazas), é obrigatório seguir o naipe de saída (sem precisar superar a carta); sem o naipe, é obrigatório cortar com trunfo; sem nenhum dos dois, joga-se qualquer carta.
- Troca pelo 2: quem tiver o 2 de trunfo pode trocá-lo pela carta virada, na sua vez e antes de jogar, enquanto o monte tiver mais de uma carta (não vale quando só resta a virada).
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
