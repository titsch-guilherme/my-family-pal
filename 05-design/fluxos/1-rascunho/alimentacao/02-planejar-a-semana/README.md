---
id: FLUXO-ALI-02
status: rascunho
modulo: alimentacao
telas: [alimentacao/Cardapio, alimentacao/Receitas, alimentacao/Diario]
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/fluxos, 01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/fluxos, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
---

# Fluxo 02. Planejar a semana da família

| | |
|---|---|
| Módulo | Alimentação (cardápio e receitas) |
| Telas | [Cardapio](../../../../telas/1-rascunho/alimentacao/Cardapio/README.md) (`semana`, `vazio`, `gerar`, `gerando`, `rascunho`, `avisos`, `aprovar`, `aprovado`, `refeicao`, `duplicarRefeicao`, `duplicarSemana`, `semanaPassada`, `hoje`), [Receitas](../../../../telas/1-rascunho/alimentacao/Receitas/README.md) (`lista`, `vazio`, `detalhe`, `acoes`, `criar`, `ingrediente`, `editar`, `excluir`, `excluida`) |
| Requisitos | FL-ALI-CARDAPIO-01 a FL-ALI-CARDAPIO-04, FL-ALI-RECEITA-01 a FL-ALI-RECEITA-03; RF-ALI-CARDAPIO-001 a -012; RF-ALI-RECEITA-001 a -009; RF-ALI-RESTRICAO-004, -005; RF-ALI-MACRO-007 |

```
Alimentação > Cardápio (abre aqui)   ‹ semana ›
   ├─ semana com cardápio ──▶ [Cardapio `semana`] cobertura das metas por pessoa + refeições do dia (MealCard com porções)
   │        ├─ "…" na refeição ──▶ [`refeicao`] porções por membro, aviso de restrição de quem come
   │        │        ├─ Trocar a receita ──▶ [Receitas `lista`] ──▶ escolhe ──▶ volta
   │        │        └─ Repetir em outros dias ──▶ [`duplicarRefeicao`]
   │        └─ ‹ ──▶ [`semanaPassada`] só consulta ──▶ "Repetir esta semana"
   └─ semana vazia ──▶ [`vazio`] "Gerar cardápio" | "Repetir uma semana" [`duplicarSemana`]
            ▼
       [`gerar`] lanche da noite, pedidos pontuais ("sem peixe"), substituir rascunho
            ▼
       [`gerando`] ──▶ [`rascunho`] ──▶ metas não fecham ──▶ [`avisos`] (Receitas | meta do membro)
            ▼
       [`aprovar`] ──▶ [`aprovado`]  ──▶ no dia, o Diário oferece "Comi o planejado" (Fluxo 01)
Receitas
   [Receitas `lista`] ──▶ [`detalhe`] ingredientes com valores, nutrientes por porção ──▶ "Registrar no diário"
        ├─ Fab "Nova receita" ──▶ [`criar`] foto, porções, ingredientes [`ingrediente`] na medida do alimento
        └─ "…" ──▶ [`acoes`] Editar [`editar`] | Excluir [`excluir`] (avisa o uso no cardápio) ──▶ [`excluida`]
```

## Desvios e erros

- Poucas receitas ou metas incompatíveis: o rascunho é gerado mesmo assim, com o Banner de avisos (`RF-ALI-CARDAPIO-009`).
- Mudar um cardápio aprovado o devolve a rascunho (RN-ALI-CARDAPIO).
- Excluir uma receita usada no cardápio deixa a refeição vazia; os registros do diário não mudam.

## Telas grandes

A partir de `expanded`, a cobertura das metas fica à esquerda e as refeições à direita; nas receitas, os cartões vão a duas e três colunas.

## Critério para aprovar

Todas as telas em `3-aprovado` e as sugestões `ALI-P-04`, `ALI-P-10`, `ALI-P-20`, `ALI-P-26`, `ALI-P-28` e `ALI-P-35` decididas.
