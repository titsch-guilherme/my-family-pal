---
id: DS-COMP-CONFIRMCARD
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/conversa-com-assistente/README, 01-requisitos-funcionais/04-assistente-ia, 03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ConfirmCard

Cartão na conversa em que o assistente **pede confirmação antes de agir**: mostra o que será feito, onde, e **em nome de quem**. É a interface de uma `PendingAction` definida no [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md): ações sensíveis ou destrutivas, e qualquer escrita depois de o assistente ler conteúdo de terceiros no mesmo turno, só acontecem depois desta confirmação.

Regras de origem do conteúdo:

- **Título, detalhes e autor vêm da `PendingAction` estruturada** devolvida pelo `api-agente`, nunca do texto livre do modelo. O texto do assistente pode explicar, mas o cartão é o que vale.
- **Confirmar** e **Cancelar** enviam a decisão pelo **id da `PendingAction`**; o cliente não reenvia os parâmetros da ação.
- `PendingAction` expirada ou já resolvida (em outro dispositivo, por exemplo) aparece no **estado resolvido**, sem botões.

Princípios gerais em [`conversa-com-assistente`](../../../conversa-com-assistente/README.md). Prévia: [`preview.html`](preview.html). Classes em [`../mfp-components.css`](../mfp-components.css).

## Anatomia

```
┌────────────────────────────────────────────┐
│ [escudo] CONFIRMAÇÃO NECESSÁRIA            │ ← cabeçalho (overline)
│ Trocar o jantar de quarta                  │ ← título: verbo + objeto
│ De     Frango ao curry com arroz integral  │
│ Para   Sopa de legumes                     │ ← detalhes (dl): o que muda
│ Onde   Cardápio de 7 a 13 dez (rascunho)   │
│ ┌ (G) Em nome de: Guilherme (você) ──────┐ │ ← autor da ação
│ [ Confirmar ]  [ Cancelar ]                │
└────────────────────────────────────────────┘
```

## Variantes

| Variante | Classe | Uso | Botões |
|---|---|---|---|
| Comum | `mfp-confirm-card` | Criar, alterar ou registrar dados ("Trocar o jantar de quarta", "Registrar 54,2 kg para o Pedro") | [Button](../Button/README.md) `--primary` "Confirmar" + `--outline` "Cancelar" |
| Destrutiva | `mfp-confirm-card--destructive` | Excluir, remover membro, cancelar convite: cabeçalho "Ação que não pode ser desfeita" em `danger-fg` | `--danger` com o verbo ("Excluir") + `--outline` "Cancelar" |
| Resolvida | `mfp-confirm-card--resolved` | Depois da decisão, expirada ou resolvida em outro lugar | Sem botões; [Badge](../Badge/README.md) `--success` "Confirmado", neutro "Cancelado" ou "Expirado", com quem e quando |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Aguardando decisão; o Composer continua livre (a pessoa pode responder "não, troque por outra") | — |
| Hover / pressionado | Só nos botões | `:hover`, `:active` |
| Foco | Anel nos botões. Ao aparecer, o cartão é anunciado, mas o foco **não** salta para "Confirmar" | `:focus-visible` |
| Desativado | "Cancelar" fica desativado enquanto a confirmação está em andamento | `disabled` |
| Carregando | Botão escolhido com Spinner ("Excluindo…", `aria-busy`); impede duplo toque | `aria-busy="true"` |
| Erro | Falha ao executar: o cartão volta ao padrão e um [ChatBubble](../ChatBubble/README.md) `--error` diz o que aconteceu e se algo foi alterado | `role="alert"` na mensagem |
| Expirada / resolvida | Variante `--resolved` | — |

## Tokens usados

`bg-surface`, `border-control`, `text-primary`, `text-secondary`, `bg-subtle`, `danger-fg`, `border-strong`, `avatar-*`, `radius-lg`, `radius-md`, `space-3`, `space-4`.

## Acessibilidade

- Borda `border-control` contra a superfície: 4,45 (claro) / 6,16 (escuro); na destrutiva, `danger-fg`: 9,56 / 12,29. Texto do autor sobre `bg-subtle`: 15+ (claro) / 12,54 (escuro).
- O cartão é um `section` rotulado pelo título (`aria-labelledby`) e entra no `role="log"` da conversa; o anúncio inclui título e autor.
- O autor é texto ("Em nome de: Guilherme (você)"), não só o avatar. Quando o assistente age por um menor gerenciado, o texto diz os dois: "Em nome de: Guilherme, para o perfil da Lia".
- Os botões dizem o verbo da ação; nunca "OK" ou "Sim".

## Tema escuro e telas grandes

- No escuro o cartão fica em `neutro-900` com borda `neutro-400`; a faixa do autor em `neutro-800`.
- Em `expanded`+ o cartão segue a largura da coluna da conversa (até 88 %); se o objeto afetado estiver visível no painel principal, ele é destacado enquanto o cartão está pendente.
- Em foldable meia-dobra, o cartão fica na metade de cima; os botões não podem cair sobre a dobradiça.

## Mapeamento por plataforma

| Parte | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Cartão | `OutlinedCard(border = BorderStroke(1.5.dp, MfpColors.borderControl))` com `Column` | View própria `PendingActionCard(action:)` com `RoundedRectangle(cornerRadius: 16).strokeBorder` | `<ConfirmCard action={pendingAction}>` → `.mfp-confirm-card` |
| Detalhes | `Row` por par rótulo/valor | `Grid { GridRow { ... } }` | `<dl class="mfp-confirm-card__details">` |
| Decisão | `onConfirm(pendingAction.id)` / `onCancel(pendingAction.id)` | idem | idem |
| Destrutiva | `Button` com `danger-*` | `Button(role: .destructive)` + `.mfpDanger` | `<Button variant="danger">` |
