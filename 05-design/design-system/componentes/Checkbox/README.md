---
id: DS-COMP-CHECKBOX
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/prototipos/1-auth-e-convite]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Checkbox

Escolha liga/desliga independente. Tem duas formas: **em linha** (listas de opções, aceite de termos) e **em cartão**, quando a escolha muda o fluxo da tela, como "É menor de idade" em Adicionar membro (protótipo 1): marcado, o botão principal deixa de ser "Compartilhar convite" e vira "Adicionar à família".

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../mfp-components.css`](../mfp-components.css).

## Anatomia

```
[■✓]  Rótulo                       ← em linha: alvo mínimo 44 px de altura
      Descrição opcional
┌──────────────────────────────────┐
│ [■✓]  É menor de idade           │ ← em cartão: a linha inteira é o alvo (64 px)
│       Você gerencia o perfil...  │
└──────────────────────────────────┘
```

1. **Entrada nativa** (`mfp-checkbox__input`): `input type="checkbox"` invisível que cobre todo o componente; garante teclado, leitor de tela e toque.
2. **Caixa** (`mfp-checkbox__box`): 24 px, borda 2 px `border-control`, `radius` 7 px; marcada fica `action-primary-bg` com o check em `action-primary-fg`.
3. **Texto** (`mfp-checkbox__text`): `mfp-checkbox__label` (16 px) e `mfp-checkbox__description` opcional (13 px, `text-secondary`).

## Variantes

| Variante | Classe | Uso | Tokens |
|---|---|---|---|
| Em linha | `mfp-checkbox` | Opções em lista ("Sem peixe no cardápio"), aceite de termos | `border-control`, `action-primary-*` |
| Em cartão | `mfp-checkbox--card` | Uma decisão que altera o resto do formulário ("É menor de idade") | `bg-surface`, `border-default`; marcado com borda `action-primary-bg` |
| Com erro | `mfp-checkbox--error` | Marcação obrigatória não feita (aceite de termos) | `danger-fg` |

Para ligar/desligar uma configuração com efeito imediato (notificações), use um interruptor (Switch, planejado), não checkbox.

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão (desmarcado) | Caixa vazia com borda `border-control` | — |
| Marcado | Caixa `action-primary-bg` com check; no cartão, borda do cartão `action-primary-bg` | `:checked` |
| Hover | Borda da caixa `text-primary`; marcado vai a `action-primary-bg-hover`; no cartão, camada `state-hover` | `:hover` (`.is-hover` no cartão) |
| Pressionado | Não tem visual próprio além do hover; a troca é imediata | — |
| Foco | Anel de 2 px `border-focus` na caixa (em linha) ou no cartão inteiro | `:focus-visible` (`.is-focus` na caixa) |
| Desativado | Caixa `bg-subtle` com borda tracejada; texto `text-disabled`; descrição diz por quê | `:disabled` |
| Carregando | Não se aplica: a escolha é local até o envio do formulário | — |
| Erro | Borda da caixa `danger-fg` + mensagem `mfp-field__error` abaixo dizendo o que fazer | `mfp-checkbox--error` + `aria-invalid="true"` + `aria-describedby` |

## Tokens usados

`border-control`, `bg-surface`, `action-primary-bg`, `action-primary-bg-hover`, `action-primary-fg`, `text-primary`, `text-secondary`, `text-disabled`, `bg-subtle`, `border-strong`, `border-default`, `border-focus`, `danger-fg`, `state-hover`, `radius-lg`, `duration-fast`.

## Acessibilidade

- Contorno da caixa desmarcada (3:1): `border-control` 4,45:1 (claro, sobre superfície) e 6,16:1 (escuro). Caixa marcada contra a superfície: 7,59:1 (claro) e 6,16:1 (escuro). Check sobre a caixa: 7,59:1 e 6,07:1.
- O protótipo usava `button role="checkbox"`; a referência passa a usar `input type="checkbox"` nativo dentro do `label`, que dá teclado (Espaço), leitura e toque sem código extra.
- Rótulo afirmativo e curto ("É menor de idade"), nunca negação dupla.
- Quando marcar muda outras partes da tela (texto do botão, aviso), a mudança vem **depois** do checkbox na ordem de leitura e é anunciada (região viva educada no aviso).
- Em grupo, use `fieldset` + `legend`.

## Tema escuro e telas grandes

- No escuro: caixa vazia com borda `neutro-400` sobre `neutro-900`; marcada `abeto-300` com check `abeto-900`.
- O cartão acompanha a largura do formulário (`size-form-max`); em telas grandes não estica além disso.
- Com fonte grande, a descrição quebra linha e a caixa fica alinhada à primeira linha do rótulo.

## Mapeamento por plataforma

| Variante | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Em linha | `Row(Modifier.toggleable(value, role = Role.Checkbox, onValueChange)) { Checkbox(checked, onCheckedChange = null, colors = CheckboxDefaults.colors(checkedColor = MfpColors.actionPrimaryBg, uncheckedColor = MfpColors.borderControl, checkmarkColor = MfpColors.actionPrimaryFg)); Text(...) }` | `Toggle(isOn:) { Text("Sem peixe") }.toggleStyle(.mfpCheckbox)` (o iOS não tem checkbox nativo no iPhone; o estilo próprio desenha a caixa) | `<Checkbox>` → `label.mfp-checkbox` (React Aria `Checkbox`) |
| Em cartão | `OutlinedCard` com `Modifier.toggleable(...)` contendo o `Checkbox` e os textos; borda `action-primary-bg` quando marcado | `Toggle` com `.toggleStyle(.mfpCheckboxCard)` dentro de um `Button`-like container; `accessibilityAddTraits(.isToggle)` | `variant="card"` → `mfp-checkbox--card` |
| Erro | `supportingText` abaixo + `semantics { error("...") }` | Texto de erro abaixo + `.accessibilityHint` | `mfp-checkbox--error` + `aria-invalid` |

No iOS, "É menor de idade" também pode ser um `Toggle` padrão (interruptor) dentro de um `Form`; a decisão de usar caixa ou interruptor fica registrada como pergunta em aberto do design system.
