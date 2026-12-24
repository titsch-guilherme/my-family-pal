---
id: DS-COMP-TASKITEM
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/08-tarefas-e-calendario]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# TaskItem

Uma ocorrência de tarefa no quadro (`RF-TAR-QUADRO-001`, `-005`). Dois alvos: o círculo marca com um toque, o texto abre as opções. Aprovado em 2026-12-24, com as telas do módulo 08.

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../../mfp-components.css`](../../mfp-components.css). Nas telas: [QuadroTarefas](../../../../telas/3-aprovado/tarefas-e-calendario/QuadroTarefas/README.md).

## Anatomia

```
(○)  [ícone]  Lição de casa                 (cronômetro)
              30 min · ★ 2
```

1. **Marcar** (`__check` com `__circle`): caixa de 48 px de toque, com círculo de 26 px à vista.
2. **Ícone** (`__icon`): 36 px, no tom do membro; é decoração. Em coluna com menos de 210 px, some.
3. **Texto** (`__text`): link para as opções, com `__title` e `__meta` (desde quando, hora, duração, revezamento).
4. **Estrelas** (`__stars`): estrela e número no acento rosé, só quando a tarefa vale estrelas.
5. **Fim da linha** (`__trailing`): cronômetro, quando a tarefa tem duração.

## Variantes

| Variante | Classe | Uso | Tokens |
|---|---|---|---|
| Por fazer | `mfp-task-item` | Padrão | `border-control`, `bg-surface`, `text-primary` |
| Tom do membro | `--tone-1` a `--tone-4` | Mesmo tom do avatar; tarefa livre fica sem tom | `avatar-N-bg`, `avatar-N-fg` |
| Feita | `--done` | Círculo cheio com check, título riscado | `action-primary-bg`, `action-primary-fg`, `text-secondary` |
| Pulada | `--skipped` | Círculo tracejado com traço e "Pulada" escrito | `border-control`, `bg-subtle`, `text-secondary` |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Como na anatomia | — |
| Hover | Camada no círculo | `:hover` |
| Foco | Anel de 2 px em cada um dos dois alvos | `:focus-visible` |
| Marcando | O círculo já aparece marcado; se falhar, volta e um aviso explica | — |
| Sem marcar | Dia que ainda não chegou: círculo sem ação | `aria-disabled="true"` |
| Pendente | "Desde seg., 7 de dez." em texto neutro; nunca vermelho nem âmbar (`DEC-1242`) | — |

## Tokens usados

`avatar-1..4-bg`, `avatar-1..4-fg`, `action-primary-bg`, `action-primary-fg`, `accent-bg`, `accent-fg`, `bg-surface`, `bg-subtle`, `border-control`, `border-focus`, `text-primary`, `text-secondary`, `state-hover`, `radius-md`, `radius-full`, `duration-base`, `easing-standard`.

## Acessibilidade

- O círculo é uma caixa de marcar com nome próprio ("Marcar Levar o lixo como feita") e estado; o texto é outro elemento focável.
- O check e o risco acompanham a cor: feito não depende só dela. "Pulada" vem escrito.
- As estrelas são lidas como "2 estrelas".
- Com fonte grande, título e apoio quebram linha e a linha cresce.
- Com movimento reduzido, a troca do círculo é imediata.

## Tema escuro e telas grandes

- No escuro, todos os tokens trocam pelo tema; nenhuma cor é própria do componente.
- Nas colunas estreitas de `expanded`, o ícone some e o título ganha o espaço.

## Mapeamento por plataforma

| Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|
| `ListItem` com `Checkbox` próprio em `leadingContent` (círculo desenhado, `toggleable`) e o texto `clickable` separado | `HStack` com `Toggle` de estilo próprio (`ToggleStyle` circular) e `Button` no texto | `<TaskItem occurrence={...} onToggle onOpen />` → `li.mfp-task-item` |
