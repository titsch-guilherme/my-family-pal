---
id: DS-COMP-ICONBUTTON
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/prototipos/0-prototipo-inicial, 05-design/prototipos/1-auth-e-convite]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# IconButton

Botão de ícone único, circular, para ações recorrentes e bem conhecidas: voltar, trocar receita, gerar de novo com o assistente, enviar mensagem, mais opções. **Sempre tem rótulo acessível**; se a ação não é óbvia pelo ícone, use [Button](../Button/README.md) com texto.

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../mfp-components.css`](../mfp-components.css).

## Anatomia

```
(  ícone 22 px  )
 └ alvo circular de 44 px (48 px no --lg), radius-full
```

1. **Contêiner:** círculo de `size-touch-min` (44 px) ou `size-touch-comfortable` (48 px, `--lg`).
2. **Ícone:** 22 px, traço de 2 px com pontas arredondadas, `aria-hidden="true"`.
3. **Rótulo acessível:** `aria-label` no botão ("Voltar", "Trocar receita", "Enviar mensagem").

## Variantes

| Variante | Classe | Uso | Tokens |
|---|---|---|---|
| Simples | `mfp-icon-button` | Ações na TopBar e dentro de cartões ("Mais opções") | `text-primary`, `state-hover`, `state-pressed` |
| Contorno | `mfp-icon-button--outline` | Voltar no topo das telas; trocar receita no MealCard | `bg-surface`, `border-default` |
| Tonal | `mfp-icon-button--tonal` | Ação secundária em destaque ("Gerar o cardápio novamente com o assistente") | `action-secondary-bg`, `action-secondary-fg` |
| Cheio | `mfp-icon-button--filled` | Ação principal de um controle composto: "Enviar" no [Composer](../Composer/README.md) | `action-primary-*` |
| Alternado | `aria-pressed="true"` em qualquer variante | Liga/desliga (favoritar receita) | `action-secondary-*` quando ligado |

Tamanho `mfp-icon-button--lg` (48 px) para o envio do Composer e para telas de toque intenso.

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Cores da variante | — |
| Hover | Camada `state-hover`; no cheio, `action-primary-bg-hover` | `:hover` (`.is-hover`) |
| Pressionado | Camada `state-pressed`; no cheio, `action-primary-bg-pressed` | `:active` (`.is-pressed`) |
| Foco | Anel de 2 px `border-focus`, afastado 2 px | `:focus-visible` (`.is-focus`) |
| Desativado | Fundo `bg-subtle`, ícone `text-disabled`, sem borda | `:disabled` ou `aria-disabled="true"` |
| Carregando | `mfp-spinner` no lugar do ícone; rótulo muda para o gerúndio ("Enviando mensagem") | `aria-busy="true"` |
| Erro | Não se aplica. O erro aparece no conteúdo (Field, Banner, Snackbar) | — |

## Tokens usados

`text-primary`, `bg-surface`, `border-default`, `action-primary-*`, `action-secondary-*`, `bg-subtle`, `text-disabled`, `state-hover`, `state-pressed`, `border-focus`, `size-touch-min`, `size-touch-comfortable`, `radius-full`.

## Acessibilidade

- O ícone precisa de 3:1 contra o fundo (WCAG 1.4.11): `text-primary` sobre `bg-surface` tem 16,53:1 (claro) e 15,18:1 (escuro). A borda `border-default` do contorno é decorativa; o ícone é o que identifica o controle.
- Cheio: ícone `action-primary-fg` sobre `action-primary-bg` = 7,59:1 (claro) e 6,07:1 (escuro). Tonal: 9,55:1 e 8,78:1.
- `aria-label` obrigatório e específico ("Trocar receita do jantar", não "Trocar"). Em listas, inclua o item no rótulo.
- Alternado usa `aria-pressed`; o rótulo não muda entre ligado e desligado.
- Mostre o rótulo também como dica (tooltip) no web com ponteiro e no iPad com cursor.

## Tema escuro e telas grandes

- No escuro o contorno fica com `bg-surface` (`neutro-900`) e borda `neutro-700`; o cheio vira `abeto-300` com ícone `abeto-900`.
- Em `expanded`, ações que eram só ícone na TopBar podem ganhar texto (virar Button `--text`) quando houver espaço; mantenha o mesmo rótulo.
- Com ponteiro (web, iPad com trackpad), o alvo visual continua 44 px; não reduza.

## Mapeamento por plataforma

| Variante | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Simples | `IconButton(onClick) { Icon(..., contentDescription = "Mais opções") }` | `Button { } label: { Label("Mais opções", systemImage:) .labelStyle(.iconOnly) }` | `<IconButton label="Mais opções">` → `button.mfp-icon-button` |
| Contorno | `OutlinedIconButton` com `border = BorderStroke(1.dp, MfpColors.borderDefault)` | `.buttonStyle(.mfpIconOutline)` | `variant="outline"` |
| Tonal | `FilledTonalIconButton` com `action-secondary-*` | `.buttonStyle(.mfpIconTonal)` | `variant="tonal"` |
| Cheio | `FilledIconButton` com `action-primary-*` | `.buttonStyle(.mfpIconFilled)`; na barra de ferramentas o sistema aplica Liquid Glass | `variant="filled"` |
| Alternado | `IconToggleButton(checked, onCheckedChange)` | `Toggle(isOn:) { Label }.toggleStyle(.button)` | `aria-pressed` |
| Voltar | `TopAppBar(navigationIcon = { IconButton { Icon(Icons.AutoMirrored...ArrowBack) } })` | Botão de voltar do `NavigationStack` (não desenhe um próprio) | `variant="outline"` com ícone de voltar |

No iOS, voltar, compartilhar e fechar usam os controles do sistema (ver [`../../plataformas.md`](../../plataformas.md)). O contorno de voltar dos protótipos vale para Android e web.
