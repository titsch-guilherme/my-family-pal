---
status: ativo
data: 2027-01-01
resumo: "Web: telas de alimento e receita que ficavam carregando para sempre quando a família não abria passam a dizer e a oferecer 'Tentar de novo' (DIV-2802)"
pedido: 98-prompt/2027-01-01-alimento-e-receita-carregando-para-sempre.md
atualizado: 2027-01-01
---
# 2027-01-01 — Telas de alimento e receita que carregavam para sempre

- **Agente:** Claude Code (nuvem)
- **Objetivo:** corrigir a `DIV-2802` nos módulos `foods` e `recipes` do web.

## O que foi feito

- `firstRead` (`use-foods.ts` e `use-recipes.ts`): o item só conta como carregando quando a família existe, e "Tentar de novo" lê o que falta.
- Usado no detalhe, nos formulários e nas telas do alimento (`family-food.tsx`), no detalhe, no formulário e na receita do app.
- Os formulários e as telas do alimento não tinham "Tentar de novo". Agora têm, menos quando o item não existe ou não pode ser mudado.

## Testes

15 casos novos em `rf-app-dados-003-familia.test.tsx` (8 em `foods`, 7 em `recipes`). 11 falham sem a correção; os outros 4 guardam o que já funcionava.

## O que fica fora

Hoje e Ajustar refeição, do cardápio, são corrigidas no PR da r43.
