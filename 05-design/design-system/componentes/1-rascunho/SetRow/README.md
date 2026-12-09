---
id: DS-COMP-SETROW
status: rascunho
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-09
---

# SetRow (e SetTable)

Linha da **tabela de séries**, usada para editar o **alvo** de cada série no treino (`RF-SAU-TREINO-011`) e para **registrar** a série na execução guiada (`RF-SAU-EXECUCAO-002`). As colunas seguem o tipo de registro do exercício (`RN-SAU-EXERCICIO-002`): carga e repetições, só repetições, duração. **Rascunho.**

Prévia: [`preview.html`](preview.html). Classes `mfp-set-table` (`--reps` para uma coluna de valor), `__head`, `__add`; `mfp-set-row` (`--current`, `--done`, `--skipped`), `__index`, `__value`, `__input`, `__hint`, `__check`, `__record`.

## Anatomia

```
Série   kg            Repetições        ✓
 1      14            14  ☆ Recorde     (✓)   feita: valores em text-primary, check em success
▌2     [ 14 ]        [ 12 ]             ( ✓ )  atual: fundo action-secondary-bg, barra de 4 px em abeto
        por halter
 3      14            12                ( ✓ )  pendente: valores sugeridos em text-secondary
 + Adicionar série
```

Altura mínima de 56 px; números em `tabular-nums` para alinhar.

## Estados

| Estado | Como aparece |
|---|---|
| Pendente | Valores sugeridos (`RN-SAU-EXECUCAO-003`) em `text-secondary`; check com contorno |
| Atual | Campos editáveis (teclado numérico), fundo `action-secondary-bg`, barra lateral `action-primary-bg` |
| Feita | Valores em `text-primary`; check em `success-bg`/`success-fg`; tocar reabre para corrigir |
| Recorde | Selo "Recorde" em `accent-bg`/`accent-fg` (rosé: conquista, nunca botão) |
| Pulada | Valores riscados em `text-disabled` |
| Erro | Valor fora do limite: o campo usa o estado de erro do [Field](../../3-aprovado/Field/README.md) com a mensagem da regra |

## Acessibilidade

- Tabela com `role="table"`/`row`/`cell` (ou `<table>` na web); cada campo com rótulo "Carga da série 2", e a unidade ("por halter", "kg"/"lb") anunciada.
- O registro é feito pelo botão principal da tela ("Registrar série"), não só pelo check: o check é indicador, para não exigir alvo de toque pequeno.
- Remover série: ação com rótulo ("Remover série 3") e "Desfazer" no [Snackbar](../../3-aprovado/Snackbar/README.md).

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | `LazyColumn` de linhas em Compose; `OutlinedTextField` numérico |
| iOS | `Grid`/`LazyVStack` em SwiftUI; `TextField` com `.keyboardType(.decimalPad)` |
| Web | `<table>` ou `div` com papéis ARIA; classes acima |
