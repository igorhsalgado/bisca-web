# Bisca

Jogo de cartas Bisca para o navegador, em duplas: você e seu parceiro contra dois adversários controlados pelo computador. Feito em HTML, CSS e JavaScript puro.

## Jogar online

https://igorhsalgado.github.io/bisca-web/

## Regras resumidas

- 4 jogadores em duplas: **Você** (baixo) e **Parceiro** (topo) contra **Adversário 1** (direita) e **Adversário 2** (esquerda).
- Baralho de 40 cartas (sem 8, 9 e 10).
- Cada jogador tem 3 cartas na mão; a carta virada embaixo do monte define o naipe do trunfo.
- Não é obrigatório seguir o naipe da primeira carta da vaza.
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
