---
status: ativo
data: 2027-01-01
resumo: "Jornadas web 02, 28 e 30 do 02 em dev depois dos PRs 1171 e 1179: 3 de 3"
pedido: 98-prompt/2026-12-31-refeicao-com-varios-alimentos.md
atualizado: 2027-01-01
---
# 2027-01-01 — Jornadas web do cardápio e da receita em dev

- **Agente:** Claude Code (nuvem)
- **Objetivo:** repetir em `dev` as jornadas que venceram com os PRs 1171 (ajustar refeição) e 1179 ("Saturada" na receita), já publicados.

## O que foi feito

- Entre 12:31 e 12:34 UTC, com o web publicado de `25a9976743`, passaram as jornadas web `02-receitas-da-familia`, `28-montar-o-cardapio-passo-a-passo` e `30-refeicao-com-varios-alimentos`, uma por vez.
- Execuções registradas: `RF-ALI-RECEITA-009` E4 e `RF-ALI-CARDAPIO-021` E10.

## Limites

- Nenhuma das três move a barra enquanto o serviço calcula (`DIV-2677`) nem confere a linha "Saturada" (`DIV-2771`). Quem prova os dois consertos são os testes de tela.
- **Falta registrar a jornada 28 no `RF-ALI-CARDAPIO-015`** (C01 a C06, web). Um PR só de documentos que mexe nesse registro cobra a revalidação do Android e do iPhone, que ainda falta (`DEC-2661` só separa por componente quando o PR muda código). Entra no próximo PR do web que tocar no RF.
- O C07 do `RF-ALI-CARDAPIO-015` (leitor de tela e teclado) não está na jornada 28.
