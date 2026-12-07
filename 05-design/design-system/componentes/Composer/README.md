---
id: DS-COMP-COMPOSER
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/prototipos/0-prototipo-inicial, 05-design/conversa-com-assistente/README, 01-requisitos-funcionais/04-assistente-ia]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Composer

Caixa de mensagem do assistente: sugestões, campo de texto que cresce, enviar e **parar** a resposta, e uma linha que diz **como quem o assistente está agindo**. Há também a variante de atalho (`--entry`) da tela Início, que só leva ao Assistente. Princípios em [`conversa-com-assistente`](../../../conversa-com-assistente/README.md).

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../mfp-components.css`](../mfp-components.css).

## Anatomia

```
( ✦ Montar o cardápio da semana ) ( ✦ Registrar peso ) ( ✦ Treino… →   ← sugestões (rolagem horizontal)
┌───────────────────────────────────────────────┬────┐
│ Peça algo ou pergunte…                        │ (↑)│   ← barra: campo + enviar/parar
└───────────────────────────────────────────────┴────┘
(G) Agindo como Guilherme · pede confirmação antes de alterar dados   ← contexto
```

1. **Sugestões** (`mfp-composer__suggestions`): [Chip](../Chip/README.md) `--suggestion`; somem depois da primeira mensagem ou viram respostas rápidas do contexto.
2. **Barra** (`mfp-composer__bar`): pílula de 52 px, borda `border-control`, cresce até 5 linhas (144 px) e depois rola.
3. **Campo** (`mfp-composer__input`): `textarea`, 16 px (sem zoom no iOS), rótulo oculto "Mensagem para o assistente".
4. **Enviar**: [IconButton](../IconButton/README.md) `--filled` (abeto). Durante a resposta vira **Parar** (`--outline`, ícone quadrado).
5. **Contexto** (`mfp-composer__context`): avatar 20 px + "Agindo como <pessoa> · pede confirmação antes de alterar dados".

## Variantes

| Variante | Classe | Uso |
|---|---|---|
| Padrão | `mfp-composer` | Tela do Assistente e painel de apoio |
| Atalho | `mfp-composer--entry` com `a.mfp-composer__bar` + `__spark` + `__placeholder` | Tela Início: "Peça algo ao assistente…"; abre o Assistente com o foco no campo |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão (vazio) | Placeholder; **Enviar desativado** (`bg-subtle`, `text-disabled`) | `disabled` no botão |
| Hover | Atalho `--entry` recebe `state-hover`; botões seguem IconButton | `:hover` |
| Pressionado | Botões seguem IconButton | `:active` |
| Foco | Borda e anel `border-focus` em volta da barra inteira | `:focus-within` (`.is-focus` na prévia) |
| Desativado | Sem conexão ou sem permissão de uso do assistente: campo desativado e linha de contexto explica o motivo | `disabled` no `textarea` |
| Carregando (resposta em andamento) | Enviar vira **Parar**; o campo continua editável para a próxima mensagem; Parar interrompe o streaming e mantém o que já chegou, marcado "Interrompido" | `aria-label="Parar resposta"` |
| Erro | Mensagem não enviada: o texto **permanece no campo** e um [ChatBubble](../ChatBubble/README.md) `--error` ou [Snackbar](../Snackbar/README.md) oferece "Tentar de novo" | `role="alert"` |

## Tokens usados

`bg-app`, `bg-surface`, `border-control`, `border-focus`, `text-primary`, `text-secondary`, `action-primary-*` (enviar), `module-assistente-fg` (ícone das sugestões e do atalho), `avatar-*`, `state-hover`, `size-touch-min`, `layout-margin-*`.

## Acessibilidade

- Borda da barra contra a superfície: 4,45 (claro) / 6,16 (escuro). Placeholder `text-secondary`: 7,18 / 6,16. Enviar (abeto): 7,59 / 6,07.
- `textarea` com `<label>` oculto; botões com `aria-label` ("Enviar mensagem", "Parar resposta"). O botão Parar recebe o foco só se o foco estava em Enviar.
- Teclado físico: Enter envia, Shift+Enter quebra linha. Teclado virtual: tecla de ação "Enviar" (`enterkeyhint="send"`).
- O ditado do sistema (microfone do teclado) é o caminho de voz; o app não substitui o teclado.
- A linha de contexto é texto real, lida pelo leitor de tela depois do campo (`aria-describedby`).

## Tema escuro e telas grandes

- No escuro a barra fica em `neutro-900` com borda `neutro-400`; o Enviar inverte para `abeto-300` com ícone `abeto-900`.
- O Composer fica **acima do teclado** e respeita a área segura inferior. Em `compact` ele fica acima da TabBar (ou a TabBar se esconde com o teclado aberto).
- Em `expanded`+ a largura acompanha a coluna da conversa (máximo 720 px). No painel de apoio, ocupa a largura do painel.
- Em foldable meia-dobra (postura de mesa), o Composer vai para a metade de baixo, junto com o teclado; o histórico fica em cima.

## Mapeamento por plataforma

| Parte | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Barra e campo | `OutlinedTextField` (ou `BasicTextField` + `Surface(shape = RoundedCornerShape(26.dp))`) com `maxLines = 5`, `KeyboardOptions(imeAction = ImeAction.Send)`, `Modifier.imePadding()` | `TextField("Peça algo ou pergunte…", text: $text, axis: .vertical).lineLimit(1...5).submitLabel(.send)` dentro de `.safeAreaInset(edge: .bottom)` | `<Composer>` com `textarea` que cresce → `.mfp-composer__bar` |
| Sugestões | `LazyRow` de `SuggestionChip` | `ScrollView(.horizontal) { HStack { ... } }` com chips próprios | `.mfp-composer__suggestions` + `<Chip variant="suggestion">` |
| Enviar / Parar | `FilledIconButton` ↔ `OutlinedIconButton` | `Button` com `Image(systemName: "arrow.up")` ↔ `"stop.fill"` | `<IconButton variant="filled|outline">` |
| Atalho `--entry` | `Surface(onClick = { navegar("assistente") })` | `NavigationLink` com o mesmo visual | `<a class="mfp-composer__bar">` |
