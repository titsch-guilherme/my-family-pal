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
| CARDAPIO-008 C02 | Uma conta nova não tem semana passada com cardápio | Feito: `nao-coberto`, motivo `tempo` |
| ALIMENTO-004 C02, DIARIO-003 C04 | O app não fazia o que o caso pede | Corrigido no PR 720; os casos estão nas jornadas 01 e 20 da branch `claude/jornadas-dos-alimentos-02`, a rodar depois do deploy |
| RECEITA-009 C01, MACRO-009 C02, MACRO-011 C02 | Falta no protótipo aprovado e no app (`DIV-198`, `DIV-200`, `DIV-1950`) | Próxima rodada do 02 |
| ALIMENTO-004 C01 e C03, ALIMENTO-016 C02 e C03, RESTRICAO-006 C01, MACRO-003 C02, MACRO-009 C01 | O protótipo aprovado difere do cenário | Próxima rodada do 02: mudar o cenário ou a tela |
| DIARIO-015 C03 | O app abre Treinos, e o caso pede o registro rápido na data do diário (`DIV-1953`) | Decidir o lado e corrigir; a jornada 20 já faz o toque |
| RECEITA-012, CARDAPIO-014 | Ingrediente flexível | Jornada 18, na thread do ingrediente flexível |
| ALIMENTO-020 | Produtos de marca | Feito: jornada 19 (PR 712) |

A proposta de texto dos onze casos que esperam a rodada está nos arquivos do projeto, em `alimentacao-fechamento/proxima-rodada/proposta-r28-do-02.md`.
