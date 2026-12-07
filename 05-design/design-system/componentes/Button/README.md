---
id: DS-COMP-BUTTON
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/backup-claude-artifacts/design-system/components/Button]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Button

Botão em pílula para as ações da tela. O **primário é abeto** e aparece **uma vez por vista**; as demais ações usam secundário, contorno ou texto.

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../mfp-components.css`](../mfp-components.css).

## Anatomia

```
( [ícone opcional]  Rótulo no imperativo )
  └ contêiner em pílula (radius-full), altura mínima 48 px, largura acompanha o texto
```

1. **Contêiner:** `radius-full`, borda de 1,5 px (transparente nas variantes cheias).
2. **Rótulo:** DM Sans 700, 15 px (16 px no `--lg`). Verbo no imperativo: "Salvar metas", "Compartilhar convite".
3. **Ícone (opcional):** 20 px, à esquerda, com `aria-hidden`. Nunca ícone sozinho: para isso use [IconButton](../IconButton/README.md).
4. **Indicador de carregamento:** `mfp-spinner` no lugar do ícone.

## Variantes

| Variante | Classe | Uso | Tokens |
|---|---|---|---|
| Primário | `mfp-button--primary` | A ação principal da vista (uma só) | `action-primary-bg`, `-bg-hover`, `-bg-pressed`, `action-primary-fg` |
| Secundário | `mfp-button--secondary` | Ações de apoio ("Revisar", "Editar") | `action-secondary-bg`, `action-secondary-fg` |
| Contorno | `mfp-button--outline` | Neutras e "Cancelar" | `border-strong`, `text-primary` |
| Texto | `mfp-button--text` | Ações terciárias e links de ação ("Vincular depois") | `action-secondary-fg` |
| Perigo | `mfp-button--danger` | Ação destrutiva **confirmada** ("Remover membro"); nunca como primário de uma tela comum | `danger-bg`, `danger-fg` |
| Google | `mfp-button--google` | Só "Continuar com Google" / "Entrar com Google e aceitar". Segue as regras de marca do Google: logotipo "G" colorido, fundo neutro, sem a cor de ação | `bg-surface`, `text-primary` (borda) |

Tamanhos: `mfp-button--sm` (40 px, área de toque estendida a 48 px; só em listas e cartões densos), padrão (48 px), `mfp-button--lg` (54 px; CTA de telas de entrada e rodapé de formulário). `mfp-button--block` ocupa a largura toda (rodapés em compact).

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Cores da variante | — |
| Hover | Primário escurece para `action-primary-bg-hover`; demais recebem camada `state-hover` (8 %) | `:hover` (prévia: `.is-hover`) |
| Pressionado | Primário vai a `action-primary-bg-pressed`; demais recebem `state-pressed` (12 %) | `:active` (`.is-pressed`) |
| Foco | Anel de 2 px `border-focus`, afastado 2 px | `:focus-visible` (`.is-focus`) |
| Desativado | `bg-subtle`, texto `text-disabled`, borda tracejada `border-strong`. Diga perto do botão **por que** está indisponível | `:disabled` ou `aria-disabled="true"` |
| Carregando | Spinner + rótulo no gerúndio ("Salvando…"); não aceita novo toque; largura não pode pular | `aria-busy="true"` |
| Erro | O botão não tem estado de erro. O erro vai no campo ([Field](../Field/README.md)) ou num [Banner](../Banner/README.md) / [Snackbar](../Snackbar/README.md) | — |

## Tokens usados

`action-primary-*`, `action-secondary-*`, `danger-*`, `border-strong`, `border-focus`, `bg-subtle`, `text-disabled`, `state-hover`, `state-pressed`, `radius-full`, `size-control-sm|md|lg`, `size-touch-comfortable`, `duration-fast`, `easing-standard`.

## Acessibilidade

- Texto sobre fundo: primário 7,59:1 (claro) e 6,07:1 (escuro); secundário 9,55:1 e 8,78:1; perigo 7,51:1 e 11,49:1. Todos acima de 4,5:1.
- Área de toque mínima de 48 px (44 px é o piso absoluto do iOS).
- Use `<button>` para ações e `<a>` só para navegação. Prefira `aria-disabled="true"` a `disabled` quando o botão precisa continuar focável para explicar o motivo.
- Durante o carregamento, anuncie a conclusão por região viva (`aria-live="polite"`) ou pelo Snackbar.
- Não use latão (amarelo) em botões, nem `abeto-400` ou mais claro como fundo com texto branco (3,95:1, perde contraste). O rosé é acento (`accent-*`) e não vai em botão.

## Tema escuro e telas grandes

- No escuro o primário inverte: fundo `abeto-300` com texto `abeto-900`; o hover **clareia** (`abeto-200`). Não há sombra.
- Em `medium` e maiores, botões não esticam: o rodapé de formulário fica alinhado à direita (ou à esquerda do conteúdo, no web-admin) e o formulário tem largura máxima `size-form-max` (560 px). `mfp-button--block` é só para `compact`.
- Em diálogos, a ação confirmatória fica à direita e "Cancelar" à esquerda dela (Android e web); no iOS siga a ordem da plataforma no `confirmationDialog`/`alert`.

## Mapeamento por plataforma

| Variante | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Primário | `Button` com `ButtonDefaults.buttonColors(containerColor = MfpColors.actionPrimaryBg, contentColor = MfpColors.actionPrimaryFg)` e `shape = CircleShape` | `Button` + `.buttonStyle(.mfpPrimary)` (ButtonStyle próprio com `Capsule()`); `.controlSize(.large)` para `--lg` | `<Button variant="primary">` → `<button class="mfp-button mfp-button--primary">` |
| Secundário | `FilledTonalButton` com `action-secondary-*` | `.buttonStyle(.mfpSecondary)` | `variant="secondary"` |
| Contorno | `OutlinedButton` com `BorderStroke(1.5.dp, MfpColors.borderStrong)` | `.buttonStyle(.mfpOutline)` | `variant="outline"` |
| Texto | `TextButton` | `.buttonStyle(.borderless)` com `foregroundStyle(.mfpActionSecondaryFg)` | `variant="text"` |
| Perigo | `Button` com `danger-*` | `Button(role: .destructive)` + `.mfpDanger` | `variant="danger"` |
| Google | Botão do Credential Manager (`GetSignInWithGoogleOption`) ou botão próprio seguindo as diretrizes de marca do Google | Botão próprio seguindo as diretrizes do Google (o fluxo abre `ASWebAuthenticationSession` do Cognito) | `variant="google"` |
| Carregando | `CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp)` no `content` | `ProgressView().controlSize(.small)` no `label` | `aria-busy` + `<span class="mfp-spinner">` |

Os nomes `MfpColors.*` e `.mfp*` vêm dos tokens gerados (ver [`../../plataformas.md`](../../plataformas.md) e ADR-0025).
