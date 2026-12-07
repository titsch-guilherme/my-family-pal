---
id: DS-COMP-CHATBUBBLE
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/prototipos/0-prototipo-inicial, 05-design/conversa-com-assistente/README, 01-requisitos-funcionais/04-assistente-ia]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ChatBubble

Mensagens da conversa com o assistente: o que a pessoa pediu, o que o assistente respondeu, **o que ele está fazendo agora** e **em nome de quem agiu**. Os princípios de UX conversacional (confirmar antes de agir, mostrar o autor, permitir parar) estão em [`conversa-com-assistente`](../../../conversa-com-assistente/README.md); pedidos de confirmação usam [ConfirmCard](../ConfirmCard/README.md) e a entrada de texto, [Composer](../Composer/README.md).

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../mfp-components.css`](../mfp-components.css).

## Anatomia

```
                         ┌ Pedido da pessoa (sálvia escura) ┐
                         └ 19:41 ─────────────────────── ◢ ─┘
◌ Consultando receitas da família…          ← linha de status (ferramenta em uso)
┌ Resposta do assistente (superfície) ─────────────┐
│ Texto curto com o resultado.                     │
│ ┌ [ícone] Cardápio de 7 a 13 dez     [Revisar] ┐ │ ← resultado (mfp-chat-result)
│ └ Rascunho · 14 receitas ──────────────────────┘ │
│ Feito em nome de Guilherme · 19:42               │ ← meta: autor da ação + hora
◣──────────────────────────────────────────────────┘
```

1. **Lista** `mfp-chat` (`role="log"`), espaçamento de 12 px.
2. **Balão:** `radius-xl` com o canto do lado do autor reduzido a 6 px; largura máxima 80 % (pessoa) e 88 % (assistente).
3. **Linha de status** `mfp-chat-status`: Spinner + verbo no gerúndio dizendo qual ferramenta está em uso.
4. **Resultado** `mfp-chat-result`: o objeto criado/alterado, com ação para abrir ("Revisar"). Ícone na cor do módulo.
5. **Meta** `mfp-chat-bubble__meta`: hora e, quando o assistente executou algo, **"Feito em nome de <pessoa>"**.

## Variantes

| Variante | Classe | Uso | Tokens |
|---|---|---|---|
| Pessoa | `mfp-chat-bubble--user` | Mensagem enviada | `bg-brand`, `text-on-brand` |
| Assistente | `mfp-chat-bubble--assistant` | Resposta | `bg-surface`, `border-default`, `text-primary` |
| Erro | `mfp-chat-bubble--error` | Falha do assistente ou da ferramenta; diz se algo foi alterado | `danger-bg`, `danger-fg` |
| Digitando | balão assistente com `mfp-typing` | Antes do primeiro token | `text-secondary` |
| Streaming | `mfp-chat-bubble--streaming` + `__text` | Texto chegando, com cursor | `currentColor` |
| Resultado | `mfp-chat-result` (+ `__icon--saude`) | Objeto produzido por uma ferramenta | `bg-subtle`, `module-*` |
| Status | `mfp-chat-status` | Ferramenta em andamento | `text-secondary` |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Balão completo com hora | — |
| Hover / pressionado | Balão não é clicável. Toque longo (mobile) ou menu de contexto (web) oferece "Copiar". Os botões do resultado seguem o [Button](../Button/README.md) | — |
| Foco | Só nos elementos interativos dentro do balão (botão "Revisar", links) | `:focus-visible` |
| Desativado | Não se aplica. Resultado de ação desfeita mostra o objeto com [Badge](../Badge/README.md) "Desfeito" e sem botão | — |
| Carregando | Digitando → status da ferramenta → streaming. A pessoa pode **parar** a qualquer momento pelo Composer | `aria-busy="true"` no balão em streaming |
| Erro | Variante `--error`: o que falhou, se algo foi alterado ("Nada foi alterado") e o que fazer | `role="alert"` |

## Tokens usados

`bg-brand`, `text-on-brand`, `bg-surface`, `border-default`, `text-primary`, `text-secondary`, `bg-subtle`, `danger-bg`, `danger-fg`, `module-alimentacao-*`, `module-saude-*`, `radius-xl`, `radius-md`, `space-3`, `space-4`.

## Acessibilidade

- Pessoa: `text-on-brand` sobre `bg-brand` 7,93 (claro) / 10,73 (escuro). Assistente: 16,53 / 15,18. Erro: 7,51 / 11,49. Meta e status em `text-secondary`: 7,18 / 6,16 sobre superfície; dentro do resultado (`bg-subtle`): 6,02 / 5,09.
- A conversa é `role="log"`. Durante o streaming o balão fica com `aria-busy="true"` e **só é anunciado ao terminar** (evita leitura palavra por palavra). A linha de status é anunciada uma vez (`role="status"`).
- A autoria não depende do lado nem da cor: leitores de tela recebem "Você disse" / "Assistente disse" como rótulo oculto.
- Respeite movimento reduzido: sem pulsar dos pontos nem piscar do cursor.
- Texto do assistente aceita Markdown limitado (negrito, listas, links); nada de HTML arbitrário vindo do modelo.

## Tema escuro e telas grandes

- No escuro o balão da pessoa fica em `salvia-800` e o do assistente em `neutro-900` com borda; o erro em `cereja-900`.
- Em `expanded`+ a coluna da conversa tem largura máxima de 720 px; o assistente pode ocupar um **painel de apoio** ao lado do conteúdo (ex.: cardápio à esquerda, conversa à direita), e o resultado abre no painel principal em vez de navegar.
- Na postura de mesa (foldable meia-dobra), mensagens na metade de cima e Composer na metade de baixo.

## Mapeamento por plataforma

| Parte | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Lista | `LazyColumn(reverseLayout = true)` com `key` por mensagem | `ScrollView { LazyVStack }` + `.defaultScrollAnchor(.bottom)` | `<ol role="log">` → `.mfp-chat` |
| Balão | `Surface(shape = RoundedCornerShape(20.dp, 20.dp, 6.dp, 20.dp), color = MfpColors.bgBrand)` | `Text(AttributedString(markdown:))` com `UnevenRoundedRectangle` | `<ChatBubble role="user|assistant|error">` |
| Streaming | Texto acumulado em `StateFlow`; `semantics { liveRegion = Polite }` só ao concluir | `@Observable` com texto acumulado; `AccessibilityNotification.Announcement` ao concluir | `aria-busy` durante; atualização do texto sem `aria-live` no balão |
| Resultado | `Row` + `FilledTonalButton("Revisar")` | `HStack` + `Button("Revisar").buttonStyle(.mfpSecondary)` | `.mfp-chat-result` |
