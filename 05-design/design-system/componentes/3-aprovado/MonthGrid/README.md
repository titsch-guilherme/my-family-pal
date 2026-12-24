---
id: DS-COMP-MONTHGRID
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/08-tarefas-e-calendario]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# MonthGrid

O mês em grade de sete colunas: com eventos no calendário (`RF-TAR-CALENDARIO-001`) ou com os dias de um hábito (`RF-TAR-HABITO-001`). Não substitui o [DatePicker](../DatePicker/README.md), que serve para escolher uma data num campo. Aprovado em 2026-12-24, com as telas do módulo 08.

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../../mfp-components.css`](../../mfp-components.css). Nas telas: [Calendario](../../../../telas/3-aprovado/tarefas-e-calendario/Calendario/README.md), [Habito](../../../../telas/3-aprovado/tarefas-e-calendario/Habito/README.md).

## Anatomia

```
 dom seg ter qua qui sex sáb
          1   2   3   4   5
          •   •           •
  6   7 (8)   9  10  11  12
          •••+1   •••+1   •
```

1. **Dias da semana** (`__weekdays`): abreviados, começando pelo primeiro dia da semana do idioma e da região.
2. **Dia** (`__day`): link, com `__number`; hoje tem o número em círculo cheio e o dia escolhido tem borda.
3. **Pontos** (`__dots`, `__dot`): até três, no tom do membro, e "+N".
4. **Títulos** (`__events`): até duas faixas de [EventItem](../EventItem/README.md) e `__more`.

## Variantes

| Variante | Classe | Uso | Tokens |
|---|---|---|---|
| Com pontos | `mfp-month-grid` com `__dots` | `compact` e `medium` | `bg-surface`, `border-default`, mistura dos tokens do avatar |
| Com títulos | `mfp-month-grid` com `__events` | `expanded` e `large` | os de EventItem |
| Hábito | `--habit` | Histórico de uma rotina | `success-bg`, `success-fg`, `border-control` |
| Dia de outro mês | `__day--outside` | Completa a semana | `text-secondary` |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Hoje | Número em círculo cheio | `aria-current="date"` |
| Escolhido | Borda `action-primary-bg` | `aria-selected="true"` |
| Hábito feito | `__day--done`: círculo cheio e número em negrito | — |
| Hábito pulado | `__day--skipped`: borda tracejada | — |
| Hábito em branco | Só a borda, sem vermelho (`DEC-1241`) | — |
| Não previsto ou futuro | `__day--off`: sem borda | — |
| Hover e foco | Camada `state-hover` e anel `border-focus` | `:hover`, `:focus-visible` |

## Tokens usados

`bg-surface`, `bg-app`, `border-default`, `border-control`, `border-strong`, `border-focus`, `action-primary-bg`, `action-primary-fg`, `success-bg`, `success-fg`, `avatar-1..4-bg`, `avatar-1..4-fg`, `text-primary`, `text-secondary`, `state-hover`, `radius-md`, `radius-full`.

## Acessibilidade

- `role="grid"`; as setas andam por dia e por semana.
- Cada dia é lido por extenso com o que tem ("8 de dezembro, 4 eventos"; no hábito, "4 de dezembro, pulado"). Pontos são decoração.
- Feito, pulado e em branco diferem pela forma (cheio, tracejado, só borda), não só pela cor.
- Com fonte muito grande, o app abre o modo Agenda como alternativa em lista.

## Tema escuro e telas grandes

- No escuro, o dia usa `bg-surface` sobre `bg-app`.
- A partir de `expanded`, o dia cresce para 92 px e mostra títulos; o dia escolhido fica ao lado.

## Mapeamento por plataforma

| Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|
| Grade própria com `Column` e `Row` de sete pesos iguais; `semantics { selected; contentDescription }` por dia | `LazyVGrid` de sete colunas; `.accessibilityLabel` e `.isSelected` por dia | `<MonthGrid month events selected onSelect />` ou `<MonthGrid variant="habit" days />` → `div.mfp-month-grid[role=grid]` |
