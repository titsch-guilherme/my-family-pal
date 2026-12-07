---
id: DS-COMP-FIELD
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/backup-claude-artifacts/design-system/components/Field]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Field

Campo de entrada com **rótulo acima**, ajuda e mensagem de erro abaixo. Cobre texto, número, data, busca, seleção e texto longo. O texto digitado tem sempre 16 px (evita o zoom automático do iOS no web).

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../mfp-components.css`](../mfp-components.css).

## Anatomia

```
Rótulo (opcional)                ← mfp-field__label, 13 px 700
┌──────────────────────────────┐
│ [ícone]  valor ou exemplo  [▾]│ ← mfp-field__input, 48 px, radius-md, borda 1,5 px border-control
└──────────────────────────────┘
Ajuda ou  (!) Erro: como corrigir ← mfp-field__help / mfp-field__error, 12 px
```

1. **Rótulo** (`mfp-field__label`) sempre visível; "(opcional)" em `mfp-field__optional` quando for o caso. O texto de exemplo (placeholder) nunca substitui o rótulo.
2. **Controle** (`mfp-field__control`) só é necessário quando há ícone à esquerda (`mfp-field__leading` + `mfp-field--leading`) ou à direita (`mfp-field__trailing`, por exemplo a seta do select).
3. **Entrada** (`mfp-field__input`): `input`, `select` ou `textarea`.
4. **Ajuda** (`mfp-field__help`) e **erro** (`mfp-field__error`, com ícone). No erro, a ajuda some e o erro aparece no mesmo lugar.

## Variantes

| Variante | Marcação | Uso |
|---|---|---|
| Texto | `input type="text"` | Nome do membro, nome da receita |
| Número | `input type="number"` + `inputmode="numeric"` ou `"decimal"` | Metas de macros (g, kcal), peso (kg), porção (g). A unidade vai no rótulo: "Proteína (g)" |
| Data | `input type="date"` | Data do registro de progresso; abre o seletor nativo |
| Busca | `input type="search"` + `mfp-field--leading` + ícone de lupa | Buscar receitas, alimentos pelo nome |
| Seleção | `select.mfp-field__input` + `mfp-field__trailing` (seta) | Refeição, papel do membro. Até ~7 opções; acima disso, busca |
| Texto longo | `textarea.mfp-field__input` | Modo de preparo, observações |
| Linha de campos | `mfp-field-row` | Dois a quatro campos curtos lado a lado (metas de macros, valor + data); quebra sozinha em telas estreitas |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Borda `border-control`, fundo `bg-surface` | — |
| Hover | Borda `text-secondary` | `:hover` (`.is-hover`) |
| Pressionado | Não se aplica; o toque leva direto ao foco | — |
| Foco | Borda e anel de 2 px `border-focus` | `:focus-visible` (`.is-focus`) |
| Desativado | `bg-subtle`, texto `text-disabled`, borda tracejada `border-strong`. A ajuda diz por quê | `:disabled` |
| Somente leitura | `bg-subtle`, borda `border-default`; texto continua `text-primary` e selecionável | `readonly` |
| Carregando | Não há estado próprio. Validação remota mostra `mfp-spinner` no lugar de `mfp-field__trailing`; o envio carrega no [Button](../Button/README.md) | — |
| Erro | Borda `danger-fg`; mensagem `mfp-field__error` dizendo **como corrigir** ("Use um valor entre 800 e 6000 kcal") | `mfp-field--error` + `aria-invalid="true"` |

Valide ao sair do campo (blur) ou ao enviar, nunca a cada tecla. No envio com erros, leve o foco ao primeiro campo com erro.

## Tokens usados

`bg-surface`, `border-control`, `text-primary`, `text-secondary`, `border-focus`, `danger-fg`, `bg-subtle`, `text-disabled`, `border-strong`, `border-default`, `radius-md`, `size-control-md`, `type-label-*`, `type-caption-*`, `duration-fast`.

## Acessibilidade

- Borda do campo (WCAG 1.4.11, 3:1): `border-control` tem 4,45:1 sobre a superfície e 4,09:1 sobre o fundo no claro; 6,16:1 e 6,88:1 no escuro. A antiga `border-strong` (1,71:1) não serve mais para campos.
- Exemplo (placeholder) `text-secondary` sobre `bg-surface`: 7,18:1 (claro) e 6,16:1 (escuro). Erro `danger-fg` sobre a superfície: 9,56:1 e 12,29:1.
- `label for` ligado ao `id`; ajuda e erro ligados por `aria-describedby`; erro com `aria-invalid="true"`. Anuncie o resumo de erros do envio por região viva.
- Use o teclado certo: `inputmode`, `autocomplete` (`name`, `email`), `enterkeyhint`.
- Não use `type="number"` para códigos (código de barras): use `inputmode="numeric"` em `type="text"`.

## Tema escuro e telas grandes

- No escuro: fundo `neutro-900`, borda `neutro-400`, texto `neutro-50`. Dentro de [Sheet](../Sheet/README.md) (`bg-surface-raised`), o campo continua `bg-surface`, mais escuro que a folha: isso é intencional.
- Formulários têm largura máxima `size-form-max` (560 px) em `medium` e maiores. `mfp-field-row` agrupa campos curtos em vez de esticar um campo pela tela toda.
- No web-admin (telas densas) a altura continua 48 px; a densidade vem de colunas, não de campos menores.

## Mapeamento por plataforma

| Variante | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Texto / número | `OutlinedTextField(value, onValueChange, label = null)` com o rótulo como `Text` acima (padrão MFP), `supportingText`, `isError`, `keyboardOptions(keyboardType = KeyboardType.Number)`, `shape = RoundedCornerShape(12.dp)`, cores de `border-control`/`border-focus` | `TextField("", text:, prompt:)` com `Text` de rótulo acima, `.keyboardType(.decimalPad)`, `.textContentType(.name)`, estilo `.mfpField` | `<TextField label help error>` → `.mfp-field` (React Aria `TextField`) |
| Data | `DatePickerDialog` + `DatePicker` aberto por um campo somente leitura | `DatePicker("Data", selection:, displayedComponents: .date)` | `input type="date"` (ou React Aria `DatePicker`) |
| Busca | `SearchBar`/`DockedSearchBar` do M3 na tela de busca; `OutlinedTextField` com `leadingIcon` em filtros locais | `.searchable(text:)` no `NavigationStack` (o sistema desenha o campo) | `type="search"` + `mfp-field--leading` |
| Seleção | `ExposedDropdownMenuBox` + `OutlinedTextField(readOnly = true)` | `Picker(selection:)` com `.pickerStyle(.menu)` | `select.mfp-field__input` (ou React Aria `Select`) |
| Texto longo | `OutlinedTextField(minLines = 3)` | `TextField(axis: .vertical).lineLimit(3...8)` ou `TextEditor` | `textarea.mfp-field__input` |
