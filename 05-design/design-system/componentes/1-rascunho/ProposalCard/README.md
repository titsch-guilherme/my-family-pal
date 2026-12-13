---
id: DS-COMP-PROPOSALCARD
status: rascunho
deriva_de: [05-design/design-system/README, 05-design/conversa-com-assistente/README, 01-requisitos-funcionais/04-assistente-ia, 03-arquitetura/01-sistema/02-decisoes-adr/0054-propostas-do-assistente-com-salvamento-atomico, 03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# ProposalCard

Cartão na conversa em que o assistente mostra **algo que ele montou** para a pessoa revisar antes de salvar: um plano de treino, uma refeição a registrar, uma receita lida de uma foto. É a interface de uma ação pendente do tipo proposta ([ADR-0054](../../../../../03-arquitetura/01-sistema/02-decisoes-adr/0054-propostas-do-assistente-com-salvamento-atomico.md)).

Diferença para o [ConfirmCard](../../3-aprovado/ConfirmCard/README.md): o ConfirmCard pergunta "posso fazer isto?" sobre uma ação que a pessoa pediu; o ProposalCard mostra um conteúdo novo, que pode ser ajustado quantas vezes for preciso, e só então salvo.

Regras de origem do conteúdo:

- **Tudo no cartão vem da proposta validada pelo sistema**, nunca do texto livre do modelo: itens, quantidades, totais calculados pelo serviço e avisos.
- **O cartão mostra tudo o que será salvo.** Nada fica escondido atrás de "ver mais".
- **Salvar, Ajustar e Descartar** enviam a decisão pelo id da ação pendente. "Ajustar" não abre formulário: leva o foco ao campo de mensagem.
- Proposta expirada, substituída, descartada ou salva aparece no **estado resolvido**, sem os botões de decisão.

Prévia: [`preview.html`](preview.html). Classes em [`../../mfp-components.css`](../../mfp-components.css), seção "Assistente: ProposalCard".

## Anatomia

```
┌────────────────────────────────────────────┐
│ [faísca] PROPOSTA DE PLANO                 │ ← cabeçalho: o que é
│ Força 4 dias                               │ ← título
│ Por estrutura · A B C D folga              │ ← subtítulo
│ (L) Para Lia                               │ ← alvo, só quando não é a própria pessoa
│ A · Peito e tríceps                        │ ← item
│ 4 exercícios · 45 min                      │ ← detalhe do item
│ │ Supino reto com barra · 4 × 8 a 10 · 90 s│ ← linhas internas (opcional)
│ ───────────────────────────────────────────│
│ Banana prata              [Medida padrão]  │ ← item com marca
│ Total                  492 kcal · 43 g     │ ← total calculado pelo serviço (opcional)
│ ┌ Esta é uma sugestão para você começar… ┐ │ ← aviso (opcional)
│ [ Salvar plano ]  [ Ajustar ]  Descartar   │
└────────────────────────────────────────────┘
```

## Variantes

| Variante | Classe | Uso | Botão principal |
|---|---|---|---|
| Plano de treino | `mfp-proposal-card` | Treinos com exercícios, séries, repetições e descanso; aviso de que é sugestão | "Salvar plano" |
| Refeição | `mfp-proposal-card` | Itens com quantidade e kcal; total | "Registrar" |
| Receita | `mfp-proposal-card` | Ingredientes ligados ao catálogo; total por porção | "Salvar receita" |
| Aviso em destaque | `mfp-proposal-card__notice--emphasis` | Proposta para dependente; item com alérgeno do membro | — |
| Resolvida | `mfp-proposal-card--resolved` | Salva, descartada, substituída ou expirada | Sem botões de decisão; [Badge](../../3-aprovado/Badge/README.md) com o estado e, se salva, "Abrir" |

Marcas de item ([Badge](../../3-aprovado/Badge/README.md)): "Medida padrão" (neutra), "Não encontrado", "Sem quantidade" e "Restrição" (`warning`, nunca vermelho).

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Aguardando decisão; o Composer continua livre para pedir ajustes | — |
| Salvar desativado | Há item "Não encontrado" ou "Sem quantidade": o botão principal fica desativado até resolver | `disabled` |
| Carregando | Botão principal com Spinner ("Salvando…", `aria-busy`); os outros desativados; impede duplo toque | `aria-busy="true"` |
| Erro | Falha ao salvar: o cartão volta ao padrão e um [ChatBubble](../../3-aprovado/ChatBubble/README.md) `--error` diz que nada foi alterado | `role="alert"` na mensagem |
| Salva | `--resolved`, Badge `success` ("Plano salvo", "Registrada", "Receita salva") e "Abrir" | — |
| Descartada / substituída | `--resolved`, Badge neutro | — |
| Expirada | `--resolved`, texto "Esta proposta expirou" e botão "Pedir de novo" | — |
| Foco | Anel nos botões. Ao aparecer, o cartão é anunciado, mas o foco não salta para o botão principal | `:focus-visible` |

## Tokens usados

`bg-surface`, `bg-subtle`, `module-assistente-fg`, `border-default`, `border-strong`, `text-primary`, `text-secondary`, `warning-bg`, `warning-fg`, `radius-lg`, `radius-md`, `space-2`, `space-3`, `space-4`, `type-title-*`.

## Acessibilidade

- O cartão é um `section` rotulado pelo título (`aria-labelledby`) e entra no `role="log"` da conversa. O anúncio inclui o cabeçalho ("Proposta de plano"), o título e, se houver, para quem é.
- Os itens são uma lista (`ul`), e as linhas internas, uma lista ordenada.
- Marcas de item são texto, não só cor.
- Os botões dizem o verbo ("Salvar plano", "Registrar"); nunca "OK".
- O aviso em destaque usa `warning-bg` com `warning-fg` e peso 500; não depende só da cor de fundo.
- Com o botão principal desativado, a razão está nos itens marcados e na mensagem do assistente logo abaixo.

## Tema escuro e telas grandes

- No escuro, a borda `module-assistente-fg` continua sendo a marca do cartão; o fundo segue `bg-surface`.
- Em `expanded`+ o cartão segue a largura da coluna da conversa (até 88%).
- Listas longas não rolam dentro do cartão: o cartão cresce e a conversa rola.

## Mapeamento por plataforma

| Parte | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Cartão | `OutlinedCard(border = BorderStroke(1.5.dp, MfpColors.moduleAssistenteFg))` com `Column` | View própria `ProposalCard(proposal:)` com `RoundedRectangle(cornerRadius: 16).strokeBorder` | `<ProposalCard proposal={part}>` → `.mfp-proposal-card` |
| Itens | `Column` com `HorizontalDivider` | `ForEach` com `Divider` | `<ul class="mfp-proposal-card__items">` |
| Decisão | `onSave(pendingActionId)` / `onAdjust()` / `onDiscard(pendingActionId)` | idem | idem |
| Ajustar | `focusRequester.requestFocus()` no campo de mensagem | `@FocusState` no campo | `inputRef.current.focus()` |
