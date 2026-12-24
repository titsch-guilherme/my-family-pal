---
id: DS-COMP-EVENTITEM
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/08-tarefas-e-calendario]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# EventItem

Um evento do calendário (`RF-TAR-CALENDARIO-001`), em lista, em coluna da semana e em faixa no mês. Aprovado em 2026-12-24, com as telas do módulo 08.

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../../mfp-components.css`](../../mfp-components.css). Nas telas: [Calendario](../../../../telas/3-aprovado/tarefas-e-calendario/Calendario/README.md).

## Anatomia

```
┃ 14h    Consulta da Lia                    (L)(M)
┃ 15h    Clínica Girassol
```

1. **Régua** de 5 px no tom do primeiro participante; neutra quando é da família toda.
2. **Hora** (`__time`): início em negrito e fim embaixo, com algarismos tabulares.
3. **Conteúdo** (`__content`): `__title` e `__meta` (local, agenda de origem, "Família toda").
4. **Quem** (`__who`): pilha de avatares; sem ela quando é da família toda.

## Variantes

| Variante | Classe | Uso | Tokens |
|---|---|---|---|
| Em lista | `mfp-event-item` + `--tone-1..4` | Agenda, semana no celular e dia escolhido | `bg-surface`, `border-default`, mistura de `avatar-N-fg` e `avatar-N-bg` na régua |
| Dia inteiro | `--all-day` | Fundo no tom, sem hora | `avatar-N-bg`, `avatar-N-fg` |
| Já passou | `--past` | Hoje, depois do fim | `bg-app`, `text-secondary` |
| Só ocupado | `--busy` | Agenda conectada sem detalhes: "Ocupado" e o dono | borda tracejada |
| Camada | `--layer` | Tarefa doméstica, refeição ou treino, com o tipo escrito e ícone | borda tracejada `border-strong`, sem régua nem fundo |
| Em coluna | `--stacked` | Semana em `expanded` e `large` | — |
| Faixa | `--chip` | Uma linha dentro do dia do mês | `avatar-N-bg`, `avatar-N-fg` |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Como na anatomia | — |
| Hover | Camada `state-hover` | `:hover` |
| Foco | Anel de 2 px `border-focus` | `:focus-visible` |
| Carregando | [Skeleton](../Skeleton/README.md) no lugar da lista | — |

## Tokens usados

`avatar-1..4-bg`, `avatar-1..4-fg`, `bg-surface`, `bg-app`, `bg-subtle`, `border-default`, `border-strong`, `border-focus`, `text-primary`, `text-secondary`, `state-hover`, `radius-md`, `radius-sm`.

## Acessibilidade

- Um elemento focável só, lido como "14h às 15h, Consulta da Lia, Clínica Girassol, Lia e Marina".
- A cor do membro nunca vem sozinha: há avatar com a inicial e o nome no texto acessível. Na faixa do mês, o rótulo do dia diz quantos eventos há, e o dia escolhido lista todos com os nomes.
- "Ocupado" nunca mostra nem lê o título original.
- Altura mínima de 56 px em lista; a faixa não é alvo de toque sozinha, o dia inteiro é.

## Tema escuro e telas grandes

- No escuro, a régua continua legível por ser mistura dos dois tokens do avatar.
- Em `expanded` e `large`, a semana usa `--stacked` e o mês usa `--chip`.

## Mapeamento por plataforma

| Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|
| `Surface(onClick)` com `Row`; régua por `drawBehind`; `semantics(mergeDescendants = true)` | `Button` com `HStack` e régua em `overlay(alignment: .leading)`; `.accessibilityElement(children: .combine)` | `<EventItem event={...} variant="list|stacked|chip" />` → `a.mfp-event-item` |
