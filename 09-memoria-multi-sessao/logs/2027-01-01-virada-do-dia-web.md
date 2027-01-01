---
status: ativo
data: 2027-01-01
resumo: "Virada do dia no web: Diário, Cardápio e Hoje passam sozinhos para o novo dia (RN-ALI-CARDAPIO-028)"
pedido: 98-prompt/2026-12-31-refeicao-com-varios-alimentos.md
atualizado: 2027-01-01
---
# 2027-01-01 — Virada do dia no Diário e no Cardápio (web)

- **Agente:** Claude Code (nuvem)
- **Objetivo:** levar a `RN-ALI-CARDAPIO-028` (r38) ao web: com o app aberto à meia-noite, as telas com "hoje" passam sozinhas para o novo dia.

## O que foi feito

- `use-today.ts` em `modules/foods` e `modules/menu` (a mesma função, como o cliente HTTP da alimentação): passa o dia à meia-noite do aparelho, ao voltar a aba e ao voltar o foco.
- Diário, página da refeição, nutrientes, Cardápio e "Hoje" acompanham o dia. Com um painel aberto ou algo a gravar, esperam.
- Adicionar alimento, editar registro, metas, "Ajustar refeição" e o passo a passo ficam no dia em que a pessoa começou.
- Endereço com o dia que era hoje também passa; outro dia, escolhido pela pessoa, continua.
- A caminho de registrar (Adicionar, Calorias rápidas, código de barras, cadastrar alimento ou receita, alterar um registro), o endereço sempre leva o dia, também o de hoje: a virada no meio do caminho não muda o dia do registro. Achado da revisão do PR 1148: sem o dia no endereço, a tela seguinte abria no domingo.
- "Ajustar refeição" de hoje volta para `/menu`, sem o dia no endereço: a mesma tela, e já no dia novo se ele virou.

## Limites

- Quem salva numa tela de registro aberta depois da virada, com o dia de sábado no endereço, volta ao sábado no Diário.
- O Início (módulo 07) não faz parte da regra.
- Android e iPhone: no PR de cada app.
- PR 1148. O PR também traz os exemplos de resposta que faltavam nos dados do módulo (`DIV-2702`) e encerra a `DEC-2702`.
