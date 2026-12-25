---
status: ativo
resumo: "Jornadas E2E da alimentação no web (módulo 02): 20 a 24 contra dev, o que falta cobrir e por quê"
---

# Jornadas da alimentação no web

Frente 2 do fechamento do módulo 02 (`alimentacao-fechamento/plano.md`, nos arquivos do projeto).

## Feito

- Cinco jornadas novas contra dev, com 49 casos de teste que não tinham E2E no web: 20 (código de barras, medidas e nutrientes), 21 (receita e alimento em uso), 22 (guia e cardápio com dois adultos), 23 (planejado no diário e metas) e 24 (dependente com conta e alergias).
- `support/nutrition.mjs` junta os passos comuns. Depois de salvar, espere o formulário sair, não o aviso: o aviso anterior ainda pode estar na tela.
- A jornada 23 confere em dev a correção do PR 701 (RF-ALI-MACRO-004 C01).

## Falta no web

| Caso | Por quê | Próximo passo |
|---|---|---|
| CARDAPIO-010 C01 | A folha só repetia na mesma refeição (`DIV-205`) | O PR 703 traz o campo "Refeição"; escrever o caso depois do deploy |
| CARDAPIO-008 C02 | Uma conta nova não tem semana passada com cardápio | Feito: `nao-coberto`, motivo `tempo` |
| ALIMENTO-004 C02, DIARIO-003 C04, RECEITA-009 C01, MACRO-009 C02, MACRO-011 C02 | O app ainda não faz o que o caso pede | Corrigir o app |
| ALIMENTO-004 C01 e C03, ALIMENTO-016 C02 e C03, RESTRICAO-006 C01, MACRO-003 C02, MACRO-009 C01, RECEITA-001 C03 | O protótipo aprovado difere do cenário | Registrar a decisão ou levar à próxima rodada |
| RECEITA-012, CARDAPIO-014 | Ingrediente flexível | Jornada 18, depois do deploy do PR 703 |
| ALIMENTO-020 | Produtos de marca | Jornada 19, em outra thread |
