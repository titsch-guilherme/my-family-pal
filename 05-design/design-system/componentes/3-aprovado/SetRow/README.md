---
id: DS-COMP-SETROW
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-16
aprovado_em: 2026-12-10
---

# SetRow (e SetTable)

Linha da **tabela de séries**, usada para editar o **alvo** de cada série no treino (`RF-SAU-TREINO-011`) e para **registrar** a série na execução guiada (`RF-SAU-EXECUCAO-002`). As colunas seguem o tipo de registro do exercício (`RN-SAU-EXERCICIO-002`): carga e repetições, só repetições, duração. **Rascunho.**

Prévia: [`preview.html`](preview.html). Classes `mfp-set-table` (`--reps` para uma coluna de valor), `__head`, `__add`, `__actions`; `mfp-set-row` (`--current`, `--done`, `--skipped`), `__index`, `__value`, `__input`, `__hint`, `__check`, `__record`.

## Anatomia

```
Série   kg            Repetições        ✓
 1      14            14  ☆ Recorde     (✓)   feita: valores em text-primary, check em success
▌2     [ 14 ]        [ 12 ]             ( ✓ )  atual: fundo action-secondary-bg, barra de 4 px em abeto
        por halter
 3      14            12                ( ✓ )  pendente: valores sugeridos em text-secondary
 + Adicionar série        − Remover série       (proposto, FB-EXE-08)
```

Altura mínima de 56 px; números em `tabular-nums` para alinhar.

## Estados

| Estado | Como aparece |
|---|---|
| Pendente | Valores sugeridos (`RN-SAU-EXECUCAO-003`) em `text-secondary`; check com contorno |
| Atual | Campos editáveis (teclado numérico), fundo `action-secondary-bg`, barra lateral `action-primary-bg`. Três formas equivalentes de registrar a série: o botão principal da tela ("Registrar série"), o **check** da linha e a **tecla de envio do teclado** em qualquer campo da linha ([Field, "Envio pelo teclado"](../Field/README.md#envio-pelo-teclado)) |
| Feita | Valores em `text-primary`; check em `success-bg`/`success-fg`; tocar reabre para corrigir |
| Recorde | Selo "Recorde" em `accent-bg`/`accent-fg` (rosé: conquista, nunca botão) |
| Pulada | Valores riscados em `text-disabled` |
| Erro | Valor fora do limite: o campo usa o estado de erro do [Field](../Field/README.md) com a mensagem da regra |

## Acessibilidade

- Tabela com `role="table"`/`row`/`cell` (ou `<table>` na web); cada campo com rótulo "Carga da série 2", e a unidade ("por halter", "kg"/"lb") anunciada.
- O **check** da série atual é um botão ("Registrar série 2"), com área de toque de 48 × 48 px mesmo quando o desenho é menor; nas séries feitas, ele reabre a série para correção ("Corrigir série 1"). O botão principal da tela continua existindo, para quem não alcança o check com o polegar.
- Campos da série atual com `enterkeyhint="done"` / `ImeAction.Done` / `.submitLabel(.done)`; a tecla de envio registra a série (revisão r01 do módulo 03, 2026-12-09). No iOS, o `.decimalPad` não tem tecla de envio: a barra acima do teclado mostra "Registrar série".
- Remover série: ação com rótulo ("Remover série 3") e "Desfazer" no [Snackbar](../Snackbar/README.md).

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | `LazyColumn` de linhas em Compose; `OutlinedTextField` numérico com `ImeAction.Done` e `KeyboardActions(onDone = registrar)`; check como `IconButton` |
| iOS | `Grid`/`LazyVStack` em SwiftUI; `TextField` com `.keyboardType(.decimalPad)`, `.onSubmit` e `ToolbarItemGroup(placement: .keyboard)` com "Registrar série"; check como `Button` |
| Web | `<table>` ou `div` com papéis ARIA; classes acima; `<form>` por linha, para o Enter enviar; check como `<button type="submit">` |
