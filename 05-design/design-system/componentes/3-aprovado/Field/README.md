---
id: DS-COMP-FIELD
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/_arquivo/backup-claude-artifacts/design-system/components/Field]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-09
aprovado_em: 2026-12-08
---

# Field

Campo de entrada com **rótulo acima**, ajuda e mensagem de erro abaixo. Cobre texto, número, data, busca, seleção e texto longo. O texto digitado tem sempre 16 px (evita o zoom automático do iOS no web).

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../../mfp-components.css`](../../mfp-components.css).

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
| Número | `input type="text"` + `inputmode="numeric"` ou `"decimal"` (ver Internacionalização) | Metas de macros (g, kcal), peso, porção. A unidade vai **dentro do campo** (`mfp-field--unit`), conforme a preferência de unidade da pessoa |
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

## Internacionalização (unidades, datas e números)

Regras do produto em [`../../../internacionalizacao.md`](../../../internacionalizacao.md) (seções 3 e 4); aqui está como o Field as aplica. Revisão r01 de 2026-12-08.

| Tema | Critério do Field | en-US | pt-BR |
|---|---|---|---|
| Unidade de medida | A unidade aparece **dentro do campo, à direita**, como texto real (`mfp-field--unit` + `mfp-field__unit`), e também no nome acessível ("Peso, em quilogramas"). Vem da preferência da pessoa (métrico ou imperial), não do idioma. Nunca número solto | `lb`, `oz`, `fl oz`, `°F` | `kg`, `g`, `mL`, `°C` |
| Unidade composta | Pés e polegadas usam dois campos lado a lado (`mfp-field__pair`), um rótulo só ("Altura") e um erro só | `5 ft` `7 in` | — (métrico: um campo em `cm`) |
| Conversão | O campo recebe e mostra na unidade escolhida; o valor guardado é canônico (SI). Trocar a preferência converte o valor exibido, com o arredondamento da seção 4 (ex.: 54,2 kg ↔ 119.5 lb). Não arredondar o valor guardado | 119.5 lb | 54,2 kg |
| Número decimal | `type="text"` + `inputmode="decimal"` (o `type="number"` não aceita a vírgula em vários navegadores). A análise do texto usa o separador do idioma e aceita os dois separadores na digitação; a exibição sai formatada pelo idioma (`Intl.NumberFormat`, `NumberFormat`/`DecimalFormat`, `FormatStyle.number`) | `1,250.5` | `1.250,5` |
| Inteiro | `type="text"` + `inputmode="numeric"`, sem separador de milhar durante a digitação; formatado ao sair do campo | `2,000` kcal | `2.000` kcal |
| Data | Seletor nativo da plataforma; o valor exibido segue o idioma (nunca montado à mão) e o valor enviado é ISO 8601 (`2026-12-06`). O texto de ajuda mostra o formato esperado só quando há digitação livre | `12/6/2026` | `06/12/2026` |
| Hora | Relógio do sistema (12 h ou 24 h) | `7:42 PM` | `19:42` |
| Primeiro dia da semana | Do idioma/região, no seletor de data | domingo | segunda |
| Mensagens | Rótulo, ajuda, erro e exemplo vêm de chaves de tradução; o erro cita limites já convertidos e formatados ("Use um valor entre 1.8 e 660 lb") | — | — |
| Expansão de texto | Rótulos podem crescer ~30%: o rótulo quebra linha em vez de truncar; a unidade não encolhe o espaço do número abaixo de 4 dígitos | — | — |

Critérios de aceite do componente: (1) todo campo numérico com unidade mostra a unidade da preferência; (2) o mesmo valor aparece formatado corretamente em en-US e pt-BR; (3) digitar `54,2` em pt-BR e `54.2` em en-US produz o mesmo valor canônico; (4) datas são exibidas no formato do idioma e enviadas em ISO 8601; (5) mensagens de erro usam unidades e separadores do idioma. A prévia mostra os dois idiomas lado a lado.

## Tokens usados

`bg-surface`, `border-control`, `text-primary`, `text-secondary`, `border-focus`, `danger-fg`, `bg-subtle`, `text-disabled`, `border-strong`, `border-default`, `radius-md`, `size-control-md`, `type-label-*`, `type-caption-*`, `duration-fast`.

## Envio pelo teclado

Pedido do responsável na revisão r01 do módulo 03 (2026-12-09).

- Em formulários curtos de ação imediata (uma linha de valores com uma ação principal, como registrar uma série), a **tecla de envio do teclado** (Enter no teclado físico; "Ir", "Concluído" ou "Enviar" no teclado virtual) **dispara a ação principal**, como o toque no botão dessa ação. Os valores enviados são os que estão nos campos naquele momento, validados como no envio normal.
- A tecla mostra o rótulo certo: `enterkeyhint="done"` (web), `ImeAction.Done` com `KeyboardActions(onDone = …)` (Compose), `.submitLabel(.done)` com `.onSubmit { … }` (SwiftUI). O teclado numérico do iOS (`.decimalPad`) não tem tecla de envio: nele, a barra acima do teclado (`ToolbarItemGroup(placement: .keyboard)`) mostra o botão da ação principal quando ele não está à vista. Na série atual do treino, a barra segue a `RN-APP-TELA-008`: "Próximo" na carga e nenhuma barra nas repetições [sugestão SAU-P-50].
- Em formulários longos (cadastro com vários campos), a tecla de envio passa ao campo seguinte (`enterkeyhint="next"`, `ImeAction.Next`, `.submitLabel(.next)`) e só o último campo envia.
- Erro de validação no envio pelo teclado: o foco fica no campo com erro e nada é enviado.
- Quem usa o componente diz na tela qual é a ação principal. Exemplo: [SetRow](../SetRow/README.md) (a tecla de envio em qualquer campo da série registra a série, como o toque no check).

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
