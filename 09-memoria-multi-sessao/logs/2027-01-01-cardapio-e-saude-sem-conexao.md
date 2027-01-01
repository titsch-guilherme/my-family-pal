---
status: ativo
data: 2027-01-01
resumo: "Web: as telas do cardápio, dos objetivos, das medidas e dos treinos dizem que não há conexão em vez de ficar carregando (DIV-2804); a falta parecida no Android e no iPhone fica na DIV-2805"
pedido: 98-prompt/2027-01-01-cardapio-e-saude-sem-conexao.md
atualizado: 2027-01-01
---
# 2027-01-01 — Cardápio e Saúde sem conexão no web

- **Agente:** Claude Code (nuvem)
- **Objetivo:** levar ao cardápio e à Saúde o aviso que o PR 1222 pôs em alimentos e receitas.

## O que foi feito

- `Loading` do cardápio e `LoadState` dos objetivos e dos treinos: sem conexão, dizem "Sem conexão. Tente quando estiver online" no lugar do esqueleto. A tela abre sozinha quando a conexão volta.
- O detalhe do treino tinha o mesmo defeito: usa o mesmo `LoadState` da lista de treinos.
- O texto já existia no catálogo; ganhou os destinos `web:menu`, `web:goals` e `web:workouts`.

## O que fica

- Execução do treino no web: não usa esse carregamento. Aberta sem conexão, diz que não carregou e não relê sozinha (só leitura do código; está na `DIV-2804`).
- Android e iPhone: `DIV-2805`.
