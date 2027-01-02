---
status: ativo
data: 2027-01-02
resumo: "A primeira busca de alimento de cada instância registra em log quanto cada etapa demora (DIV-2935)"
pedido: 98-prompt/2027-01-02-etapas-da-primeira-busca-de-alimento.md
---

# 2027-01-02: quanto demora cada etapa da primeira busca de alimento

- **Por que log:** o rastreio em dev mostra só a função e a partida, não o S3 nem o DynamoDB.
- **Onde ler:** nos logs da leitura de alimentação, as linhas com `msg` igual a `catalog search stage`; `stage` é `branded index` (`downloadMs`, `openMs`), `base index` (`openMs`) ou `first search` (`changesMs`, `indexMs`, `itemsMs`). Uma de cada por instância.
- **A primeira busca pesa também numa instância já ligada**, quando os pedidos de antes não eram buscas: contar só as partidas a frio esconde isso.
- **`indexMs` já inclui** o download e a abertura dos dois índices, mais a busca em si. Se o backoffice mudou algum alimento depois da carga, o índice geral abre antes, para receber a mudança, e o tempo dele fica em `changesMs`.
