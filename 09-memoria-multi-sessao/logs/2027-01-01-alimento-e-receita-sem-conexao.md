---
status: ativo
data: 2027-01-01
resumo: "Web: as telas de alimento e de receita dizem que não há conexão em vez de ficar carregando, e o código de barras diz que não carregou (DIV-2803)"
pedido: 98-prompt/2027-01-01-alimento-e-receita-sem-conexao.md
atualizado: 2027-01-01
---
# 2027-01-01 — Alimentos e receitas sem conexão no web

- **Agente:** Claude Code (nuvem)
- **Objetivo:** fechar os dois casos que ficaram da `DIV-2802`.

## O que foi feito

- `Loading` de alimentos e de receitas: sem conexão, diz "Sem conexão. Tente quando estiver online" no lugar do esqueleto. A tela abre sozinha quando a conexão volta.
- "Digitar o código" aberto pelo endereço com a leitura da família falhando: diz que não carregou, com "Tentar de novo". Antes, "Buscar" não fazia nem dizia nada.
- O texto já existia no catálogo; ganhou o destino `web:recipes`.

## O que fica

As telas do cardápio, pela leitura do código, ainda ficam no esqueleto sem conexão e sem nada guardado.
