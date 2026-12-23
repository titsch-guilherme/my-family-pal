---
id: DS-COMP-SNACKBAR
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-23
aprovado_em: 2026-12-08
---

# Snackbar (toast)

Mensagem curta e temporária sobre **o que acabou de acontecer**, com no máximo **uma ação** ("Desfazer", "Tentar de novo"). Não bloqueia a tela. Situações que continuam valendo vão para [Banner](../Banner/README.md); decisões obrigatórias, para [Dialog](../Sheet/README.md).

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../../mfp-components.css`](../../mfp-components.css).

## Anatomia

```
┌ [ícone opcional]  Texto de uma ou duas linhas.     AÇÃO   [x] ┐
└──────────── superfície inversa (bg-inverse), radius-md ───────┘
```

1. **Contêiner:** superfície **inversa** (`bg-inverse` / `text-inverse`), `radius-md`, `shadow-raised`, altura mínima 48 px, largura máxima 560 px.
2. **Ícone (opcional):** 20 px, em `text-inverse`. Obrigatório quando a mensagem é de erro.
3. **Texto:** 14 px, frase completa no passado ("Convite compartilhado.").
4. **Ação (opcional):** texto em `action-inverse` (abeto), 700, área de toque de 44 px.
5. **Fechar (opcional):** obrigatório quando a Snackbar não se fecha sozinha.

## Variantes

| Variante | Composição | Exemplo |
|---|---|---|
| Simples | `mfp-snackbar` + `__text` | "Registro salvo: 54,2 kg para o Pedro." |
| Com ação | + `mfp-snackbar__action` | "Convite compartilhado." · **Desfazer** |
| Erro | + `mfp-snackbar__icon` (ícone de alerta) + ação + `mfp-snackbar__close` | "Não foi possível salvar as metas. Verifique a conexão." · **Tentar de novo** |

A Snackbar não usa cereja no fundo: a superfície inversa já se destaca; o erro é sinalizado pelo ícone e pelo texto.

## Posição e duração

| Contexto | Posição |
|---|---|
| Qualquer largura | **Centro da janela inteira** (conta a NavigationRail e a gaveta), margens de 16 px. Host: `mfp-snackbar-host` |
| Tela com TabBar, seções ou Fab | A **84 px** da borda de baixo, também em `medium`+, onde não há TabBar |
| Tela sem TabBar (tela interna, resumo, folha de compartilhar) | A **24 px** da borda de baixo. Host: + `mfp-snackbar-host--no-tabbar` |
| Tela com ActionDock ou outra altura no protótipo | A altura do protótipo da tela, sempre acima do dock |
| Teclado aberto | Acima do teclado |

| Tipo | Duração |
|---|---|
| Sem ação | 4 s |
| Com ação | 10 s |
| Erro com "Tentar de novo" | Não fecha sozinha (tem fechar) |
| Leitor de tela ou acessibilidade ativa | **Snackbar com ação nunca fecha sozinha**; respeite o tempo recomendado pelo sistema |

O protótipo da tela decide entre 84 e 24 (`proto-snackbar` e `proto-snackbar--no-tabbar`; DEC-1050).

Uma por vez: a nova substitui a anterior. Não empilhe.

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Superfície inversa | — |
| Hover | Ação ganha camada de 10 % de `text-inverse` | `:hover` |
| Pressionado | Mesmo tratamento do hover (camada) | `:active` |
| Foco | Anel `border-focus` na ação ou no fechar | `:focus-visible` (`.is-focus`) |
| Desativado | Não se aplica. Se a ação não vale mais (ex.: prazo de desfazer passou), feche a Snackbar | — |
| Carregando | Não se aplica: progresso vai no componente que o iniciou; a Snackbar só confirma o fim | — |
| Erro | Variante de erro acima | `role="alert"` |

## Tokens usados

`bg-inverse`, `text-inverse`, `action-inverse`, `shadow-raised`, `radius-md`, `size-control-md`, `size-touch-min`, `size-tabbar`, `space-3`, `space-4`, `space-6`, `space-8`.

## Acessibilidade

- Texto inverso: 15,18:1 (claro) e 13,88:1 (escuro). Ação `action-inverse`: 6,16:1 e 6,37:1.
- `role="status"` (aria-live polite) para confirmações; `role="alert"` para erro. A ação é alcançável por teclado e o foco **não** é roubado ao aparecer.
- "Desfazer" também precisa existir em outro lugar quando a ação for importante (ex.: cancelar convite no perfil do membro), porque a Snackbar some.
- Nunca use Snackbar para pedir confirmação de ação destrutiva.

## Tema escuro e telas grandes

- No escuro a superfície inversa fica clara (`neutro-100`) com texto escuro e ação `abeto-600`: continua sendo o elemento de maior contraste da tela.
- Em telas grandes a largura máxima é 560 px; não estique de borda a borda.
- Em foldable aberto com dobradiça vertical, a Snackbar fica no painel onde a ação aconteceu.

## Mapeamento por plataforma

| Parte | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Componente | `SnackbarHost` no `Scaffold` + `Snackbar(containerColor = MfpColors.bgInverse, contentColor = MfpColors.textInverse, actionColor = MfpColors.actionInverse)` | Não há componente nativo: view própria em `.overlay(alignment: .bottom)` / `.safeAreaInset(edge: .bottom)` com transição `.move(edge: .bottom)` | `<ToastRegion>` (React Aria Toast) → `.mfp-snackbar-host` + `.mfp-snackbar` |
| Duração | `SnackbarDuration.Short` / `Long` / `Indefinite`; com acessibilidade, `LocalAccessibilityManager.calculateRecommendedTimeoutMillis` | Temporizador próprio; desligado quando `UIAccessibility.isVoiceOverRunning` e houver ação | Temporizador próprio; pausa em hover/foco |
| Anúncio | Automático pelo `Snackbar` (live region) | `AccessibilityNotification.Announcement(texto).post()` | `role="status"` / `role="alert"` |
