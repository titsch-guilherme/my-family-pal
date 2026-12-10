---
id: DS-COMP-DATEPICKER
status: proposto
deriva_de: [05-design/design-system/README, 05-design/design-system/internacionalizacao.md, 05-design/design-system/componentes/3-aprovado/Field/README.md, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-10
---

# DatePicker

Escolha de **uma data**: um campo com a aparência do [Field](../../3-aprovado/Field/README.md) que abre um calendário do mês, com atalhos ("Hoje", "Ontem", "Em 3 meses"), limites (sem datas futuras num registro, só datas futuras num prazo) e a opção de digitar a data. Criado a pedido do responsável em 2026-12-10. **Em revisão.**

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes `mfp-date-field__*`, `mfp-calendar__*` e `mfp-date-popover` em [`../../mfp-components.css`](../../mfp-components.css).

## Quando usar

| Situação | Componente |
|---|---|
| Data de um registro (medida, avaliação, treino feito em outro dia), quase sempre hoje ou dias recentes | DatePicker com "Hoje" e "Ontem" e o limite `max = hoje` |
| Prazo de um objetivo, data no futuro | DatePicker com `min = amanhã` e atalhos em meses |
| Data distante (nascimento do dependente) | DatePicker abrindo em mês e ano, ou digitando |
| Período de um gráfico (2 meses, 6 meses, 1 ano) | [SegmentedControl](../../3-aprovado/SegmentedControl/README.md), não DatePicker |
| Intervalo de datas (de/até) | Fora deste componente por enquanto; sem caso nos requisitos atuais |

## Anatomia

```
Data do registro                          ← __label do Field
┌──────────────────────────────────┐
│ Hoje · 10 dez 2026            📅 │      ← mfp-date-field__button: data relativa em 700 + data curta do idioma
└──────────────────────────────────┘
╭──────────────────────────────────╮      ← celular: Sheet · foldable+: mfp-date-popover ancorado ao campo
│ Dezembro de 2026 ⌄        ‹   ›  │      ← __title (abre mês e ano) e IconButtons de mês
│ dom seg ter qua qui sex sáb      │      ← __weekday: primeiro dia da semana do idioma/região
│           1   2   3   4   5      │
│  6   7  (8)  9  [10] 11  12      │      ← (8) selecionado: action-primary · [10] hoje: anel de 1,5 px e 700
│ 13  14  15  16  17  18  19       │      ← futuros desativados quando max = hoje: text-disabled
│ (Hoje) (Ontem)                   │      ← __shortcuts: Chips
│ Datas futuras não podem ser…     │      ← __note: por que há datas desativadas
│ [     Usar 8 de dezembro     ]   │      ← só na folha (celular)
╰──────────────────────────────────╯
```

1. **Campo** `mfp-date-field__button`: botão (não `input`) com `aria-haspopup="dialog"` e `aria-expanded`; mesma altura, borda e estados do Field. Mostra a data no formato curto do idioma, com "Hoje" ou "Ontem" na frente quando for o caso.
2. **Calendário** `mfp-calendar`: título do mês com o ano, botões de mês anterior e seguinte (desativados no limite), grade de 7 colunas com dias de 40 a 48 px e área de toque de 48 px.
3. **Atalhos** (`__shortcuts`): até 3 Chips com as datas mais usadas no contexto.
4. **Mês e ano** (`__months`): tocar no título troca a grade por 12 meses e setas de ano, para datas distantes.
5. **Digitar**: "Digitar" (na folha) ou o atalho de teclado troca o calendário por um Field de texto com a máscara do idioma (`dd/mm/aaaa` em pt-BR, `mm/dd/yyyy` em en-US).

## Variantes

| Variante | Onde | Comportamento |
|---|---|---|
| Folha | `compact` (celular) | [Sheet](../../3-aprovado/Sheet/README.md) com o calendário; tocar num dia seleciona e "Usar 8 de dezembro" confirma, porque a folha cobre o campo e um toque errado não deve fechar sozinho |
| Painel ancorado | `medium`, `expanded`, `large` | `mfp-date-popover` logo abaixo do campo (acima, se não couber); tocar num dia seleciona e fecha |
| Registro | campos de data de medidas, avaliações e treinos | `max = hoje`, atalhos "Hoje" e "Ontem", abre no mês da data atual do campo |
| Prazo | prazo de objetivo | `min = amanhã`, atalhos "Em 1 mês", "Em 3 meses", "Em 6 meses" |
| Nascimento | perfil do dependente | abre em mês e ano; sem atalhos |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Vazio | "Escolher data" em `text-secondary` | — |
| Preenchido | Data curta do idioma; "Hoje"/"Ontem" em 700 | — |
| Aberto | Campo com anel `border-focus`; calendário visível | `aria-expanded="true"` |
| Hover | Camada `state-hover` no dia, no título e nos meses | `:hover` |
| Foco | Anel `border-focus` no dia com foco (um só dia é tabulável) | `:focus-visible` (`.is-focus` na prévia) |
| Hoje | Anel de 1,5 px `action-primary-bg` e peso 700 | `aria-current="date"` |
| Selecionado | `action-primary-bg` com `action-primary-fg`, 700 | `aria-selected="true"` na célula |
| Dia fora do limite | `text-disabled`, sem camada; a nota explica o porquê | `aria-disabled="true"` (continua focável, não seleciona) |
| Erro | Borda e mensagem `danger-fg` do Field ("O prazo precisa ser depois de hoje.") | `aria-invalid="true"` |
| Desativado | Como o Field desativado: fundo `bg-subtle`, borda tracejada; texto de ajuda diz por quê | `:disabled` |

## Tokens usados

`bg-surface`, `bg-surface-raised`, `bg-subtle`, `text-primary`, `text-secondary`, `text-disabled`, `border-control`, `border-default`, `border-strong`, `border-focus`, `action-primary-bg`, `action-primary-fg`, `danger-fg`, `state-hover`, `shadow-overlay`, `radius-md`, `radius-xl`, `radius-full`, `size-control-md`, `size-touch-min`, `type-caption-*`.

## Acessibilidade

- Grade no padrão de calendário da WAI-ARIA (`role="grid"`, `gridcell`, *roving tabindex*): setas mudam 1 dia ou 1 semana; Home e End vão ao início e ao fim da semana; Page Up e Page Down mudam o mês; Shift + Page Up/Down mudam o ano; Enter ou Espaço escolhem; Esc fecha e devolve o foco ao campo.
- Cada dia tem rótulo completo ("terça-feira, 8 de dezembro de 2026"), com ", hoje" no dia atual. O título do mês está em `aria-live="polite"`, para anunciar a troca de mês.
- Hoje e selecionado não dependem só da cor: hoje tem anel e peso 700; selecionado tem fundo cheio e peso 700. Selecionado usa o par da ação primária, já validado no [Button](../../3-aprovado/Button/README.md).
- Datas desativadas ficam focáveis e anunciadas como indisponíveis, e a nota abaixo da grade diz a regra ("Datas futuras não podem ser escolhidas.").
- Digitar a data é sempre possível (leitores de tela, teclado, datas distantes). O valor digitado passa pelos mesmos limites, com o erro no campo.
- Com fonte grande, a grade mantém 7 colunas e os dias crescem até 48 px; se não couber, os nomes dos dias passam para uma letra ("d s t q q s s"), com o nome completo em `abbr`.
- Modo de alto contraste (`forced-colors`): selecionado em `Highlight`, hoje com contorno `CanvasText`, desativados em `GrayText`.

## Idioma e região

Nomes de meses e dias, formato da data, máscara de digitação e **primeiro dia da semana** vêm da API do sistema para o idioma e a região (`internacionalizacao.md` §3), nunca montados à mão. A prévia usa pt-BR, em que o CLDR começa a semana no **domingo**. O exemplo da tabela de `internacionalizacao.md` diz "segunda" para pt-BR e precisa ser corrigido, ou a regra vira uma escolha do produto.

## Tema escuro e telas grandes

- No escuro, o selecionado é o abeto claro da ação primária com texto escuro, e o painel usa `bg-surface-raised`. Nenhuma cor própria.
- Em `medium`+, o calendário é um painel ancorado de 360 px, nunca uma folha de largura total. No web com ponteiro, o painel abre no clique e fecha ao clicar fora.

## Mapeamento por plataforma

| Parte | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Campo | `OutlinedTextField(readOnly = true)` com `trailingIcon` e `interactionSource` que abre o seletor | `DatePicker("Data", selection:, in: ...Date.now, displayedComponents: .date).datePickerStyle(.compact)` | `<DateField>` → `.mfp-date-field__button` |
| Calendário | `DatePickerDialog { DatePicker(state = rememberDatePickerState(selectableDates = …)) }` com cores dos tokens (`DatePickerDefaults.colors`) | `.datePickerStyle(.graphical)` numa `.sheet` (celular) ou `.popover` (iPad) | Componente próprio sobre React Aria `Calendar` (`useCalendar`), com `@internationalized/date` |
| Limites | `SelectableDates.isSelectableDate` | `in:` com `ClosedRange` ou `PartialRange` | `minValue` / `maxValue` |
| Digitar | `DisplayMode.Input` | O sistema oferece edição por teclado no estilo compacto | React Aria `DateInput` (segmentos) |
| Atalhos | Chips acima do `DatePicker`, fora do componente do sistema | Botões acima do `DatePicker` | `.mfp-calendar__shortcuts` |

Nos apps, o calendário é o do sistema com as cores dos tokens: só os atalhos e a nota são do My Family Pal. No web, o `input type="date"` nativo não se estiliza e muda de navegador para navegador, então o calendário é próprio.

## Onde usar (próximo passo)

Os campos de data das telas aprovadas usam hoje o `input type="date"` do [Field](../../3-aprovado/Field/README.md): Progresso (data do registro), AvaliacaoCorporal (data da avaliação) e Objetivos (prazo). Trocar esses campos pelo DatePicker e apontar a linha "Data" do Field para este componente são mudanças que levam essas telas e o Field de volta à revisão.
