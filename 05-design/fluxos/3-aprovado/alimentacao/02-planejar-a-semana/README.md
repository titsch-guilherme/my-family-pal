---
id: FLUXO-ALI-02
status: aprovado
modulo: alimentacao
telas: [alimentacao/Cardapio, alimentacao/Receitas, alimentacao/Diario]
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/fluxos, 01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/fluxos, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-31
aprovado_em: 2026-12-12
---

# Fluxo 02. Planejar a semana da família

| | |
|---|---|
| Módulo | Alimentação (cardápio e receitas) |
| Telas | [Cardapio](../../../../telas/3-aprovado/alimentacao/Cardapio/README.md) (`semana`, `vazio`, `montarInicio`, `montarDia`, `montarVarios`, `montarCopiar`, `montarRepetir`, `montarResumo`, `montarSubstituir`, `montarContinuar`, `gerar`, `gerando`, `rascunho`, `avisos`, `aprovar`, `aprovado`, `refeicao`, `duplicarRefeicao`, `duplicarSemana`, `semanaPassada`, `hoje`, `maisAcoes`, `limparDia`, `diaLimpo`, `descartar`, `descartado`, `semanaVarios`, `refeicaoVarios`), [AdicionarAlimento](../../../../telas/3-aprovado/alimentacao/AdicionarAlimento/README.md) (`cardapioBusca`, `cardapioDetalhe`, `cardapioEscolhidos`, `cardapioAviso`), [Receitas](../../../../telas/3-aprovado/alimentacao/Receitas/README.md) (`lista`, `vazio`, `detalhe`, `acoes`, `criar`, `ingrediente`, `editar`, `excluir`, `excluida`) |
| Requisitos | FL-ALI-CARDAPIO-01 a FL-ALI-CARDAPIO-06, FL-ALI-RECEITA-01 a FL-ALI-RECEITA-03; RF-ALI-CARDAPIO-001 a -021; RF-ALI-RECEITA-001 a -009; RF-ALI-RESTRICAO-004, -005; RF-ALI-MACRO-007 |

```
Alimentação > Cardápio (abre aqui)   ‹ semana ›
   ├─ semana com cardápio ──▶ [Cardapio `semana`] cobertura das metas por pessoa + refeições do dia (MealCard com porções)
   │        ├─ "…" na refeição ──▶ [`refeicao`] uma pessoa por vez: barra da porção e dos flexíveis, impacto no dia dela, aviso de restrição
   │        │        ├─ Trocar | Adicionar item ──▶ [AdicionarAlimento `cardapioBusca`] ──▶ escolhe ──▶ volta
   │        │        └─ Repetir em outros dias ──▶ [`duplicarRefeicao`]
   │        ├─ Mais ações ──▶ [`maisAcoes`]
   │        │        ├─ Limpar o dia ──▶ [`limparDia`] confirma ──▶ [`diaLimpo`] ──▶ "Escolher" em cada refeição ──▶ [AdicionarAlimento `cardapioBusca`]
   │        │        └─ Descartar o cardápio ──▶ [`descartar`] confirma ──▶ [`descartado`] semana sem cardápio
   │        └─ ‹ ──▶ [`semanaPassada`] só consulta ──▶ "Repetir esta semana"
   └─ semana vazia ──▶ [`vazio`] "Montar passo a passo" | "Gerar cardápio" (atalho) | "Repetir uma semana" [`duplicarSemana`]
            │                 └─ montagem parada ──▶ [`montarContinuar`] Continuar | Descartar
            ├─ Montar passo a passo ──▶ [`montarInicio`] ──▶ [`montarDia`] segunda a domingo ──▶ [`montarResumo`] ──▶ "Criar cardápio" ──▶ [`rascunho`] (já tem cardápio ──▶ [`montarSubstituir`])
            │                 │              ├─ Buscar alimento ou receita | Adicionar item ──▶ [AdicionarAlimento `cardapioBusca`] ──▶ [`montarVarios`]
            │                 │              ├─ Copiar do dia anterior ──▶ [`montarCopiar`]
            │                 │              └─ Repetir em outros dias ──▶ [`montarRepetir`]
            │                 └─ em qualquer dia, "Completar com o app" ──▶ [`montarCompletando`] ──▶ [`montarResumo`]
            ▼ Gerar cardápio
       [`gerar`] lanche da noite, substituir rascunho
            ▼
       [`gerando`] ──▶ [`rascunho`] ──▶ metas não fecham ──▶ [`avisos`] (Receitas | meta do membro)
            ▼
       [`aprovar`] ──▶ [`aprovado`]  ──▶ no dia, o Diário oferece "Comi o planejado" (Fluxo 01)
Receitas
   [Receitas `lista`] ──▶ [`detalhe`] ingredientes com valores, nutrientes por porção ──▶ "Registrar no diário"
        ├─ Fab "Nova receita" ──▶ [`criar`] refeições em que entra, porções, ingredientes [`ingrediente`] na medida do alimento
        └─ "…" ──▶ [`acoes`] Editar [`editar`] | Excluir [`excluir`] (avisa o uso no cardápio) ──▶ [`excluida`]
```

## Desvios e erros

- Poucas receitas ou metas incompatíveis: o rascunho é gerado mesmo assim, com o Banner de avisos (`RF-ALI-CARDAPIO-009`).
- Mudar um cardápio aprovado o mantém aprovado, com a alteração registrada (`RN-ALI-CARDAPIO-002`).
- Limpar o dia ou descartar o cardápio não muda o diário; a lista de compras é recalculada (`RN-ALI-CARDAPIO-024`, `-025`).
- Excluir uma receita usada no cardápio deixa a refeição vazia; os registros do diário não mudam.

## Telas grandes

A partir de `expanded`, a cobertura das metas fica à esquerda e as refeições à direita, também no passo a passo; nas receitas, os cartões vão a duas e três colunas.

## Critério para aprovar

Todas as telas em `3-aprovado` (as perguntas que o fluxo usa foram decididas na revisão r01 de 2026-12-12).
