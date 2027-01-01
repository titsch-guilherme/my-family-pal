---
status: ativo
data: 2027-01-01
resumo: "Ajustar refeição no web: o que se muda durante o cálculo fica, item até 9.999 e total certo para quem entrou depois (DIV-2677, 2678 e 2679)"
pedido: 98-prompt/2026-12-31-refeicao-com-varios-alimentos.md
atualizado: 2027-01-01
---
# 2027-01-01 — "Ajustar refeição": três defeitos no web

- **Agente:** Claude Code (nuvem)
- **Objetivo:** corrigir no web o que a revisão do PR 1169 achou no cardápio com vários alimentos.

## O que foi feito

- **`DIV-2677`:** só o que mudou depois do pedido vai por cima da resposta do serviço (`rebased`, em `modules/menu`, `domain/adjust.ts`), a mesma regra do Android (`DEC-2770`). As barras não travam. Trocar o único prato recomeça. O que a pessoa mexeu é marcado na hora, e não deduzido pela diferença: a barra arredonda a cada passo, e a sobra parecia mudança dela (achado da revisão do PR 1171).
- **`DIV-2678`:** o campo, a barra e a conta da porção do prato param em 9.999 por item. O ingrediente flexível segue até 10.000.
- **`DIV-2679`:** quem entrou na família depois do cardápio só conta em "Preparar no total" quando a quantidade dele muda. O padrão é a quantidade da receita vezes a do item escolhida no prato.
- A captura `adicionar-alimento-cardapio-busca` do web passa a citar o `RF-ALI-CARDAPIO-016`.

## Limites

- iPhone: na thread dele. Android: `claude/registro-termina-sozinho-android-1798787663`.
