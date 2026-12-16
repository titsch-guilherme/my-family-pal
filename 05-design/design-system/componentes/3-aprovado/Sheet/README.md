---
id: DS-COMP-SHEET
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/design-system/adaptatividade, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-16
aprovado_em: 2026-12-08
---

# Sheet (e Dialog)

Superfície temporária sobre a tela, com véu (`scrim`) atrás. Três formas, escolhidas pela **classe de largura da janela**:

| Classe de largura | Tarefa curta ou opções | Confirmação que bloqueia |
|---|---|---|
| `compact` (< 600 px) | **Folha inferior** (`mfp-sheet`) | **Dialog** (`mfp-dialog`) |
| `medium` (600–839 px) | Folha inferior com largura máxima `size-sheet-max` (640 px), centrada | Dialog |
| `expanded`+ (≥ 840 px) | **Folha lateral** (`mfp-sheet--side`) ou Dialog | Dialog |

A **folha de compartilhamento nativa** do Android/iOS (usada para enviar o convite) **não é este componente**: é do sistema operacional, o app só a abre (ver [`fluxos`](../../../../fluxos/README.md)).

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../../mfp-components.css`](../../mfp-components.css).

## Anatomia

```
Folha inferior                         Dialog
┌──────── ▬▬ ────────┐                 ┌──────────────────────┐
│ Título         [x] │                 │ [ícone]              │
│ Texto de apoio     │                 │ Título em pergunta?  │
│ conteúdo / lista   │                 │ Consequência clara.  │
│ [ ações empilhadas]│                 │   [Cancelar] [Ação]  │
└────────────────────┘                 └──────────────────────┘
```

1. **Véu:** `mfp-scrim` (48 % no claro, 64 % no escuro). Cobre a janela inteira, TopBar e navegação incluídas (como o `ModalBottomSheet` do Android e a `.sheet` do iOS); só a folha ou o Dialog ficam acima dele. Tocar no véu fecha a folha; **não** fecha Dialog de ação destrutiva.
2. **Contêiner:** `bg-surface-raised`, `shadow-overlay`; folha com cantos superiores `radius-2xl`, Dialog com `radius-2xl` em volta.
3. **Alça** (`mfp-sheet__handle`): só na folha inferior arrastável; decorativa. No Android é a alça padrão do Material 3 (`BottomSheetDefaults.DragHandle()`), com a área de toque dela, não um desenho próprio.
4. **Cabeçalho:** título `h3` + [IconButton](../IconButton/README.md) fechar.
5. **Corpo** e **ações**: na folha, ações empilhadas; no Dialog, alinhadas à direita, confirmatória por último.

## Variantes

| Variante | Classe | Uso |
|---|---|---|
| Folha inferior | `mfp-sheet` (+ `--contained` dentro de um quadro) | Opções de um item ("Pedro": compartilhar de novo, editar nome, cancelar convite), formulário curto |
| Folha lateral | `mfp-sheet mfp-sheet--side` | Mesmas tarefas em `expanded`+ ("Adicionar membro" ao lado da lista) |
| Estática | `mfp-sheet--static` | Só documentação e protótipo (sem posição fixa nem animação) |
| Dialog | `mfp-dialog` | Confirmação que exige decisão: "Remover Pedro da família?" |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão (aberta) | Entra de baixo (ou da lateral) em `duration-sheet` (280 ms) com `easing-decelerate` | animação `mfp-sheet-in` |
| Hover / pressionado | Não se aplicam ao contêiner; valem os dos itens e botões | — |
| Foco | Ao abrir, foco no título ou no primeiro controle; foco preso dentro; ao fechar, volta ao elemento que abriu | `:focus-visible` (`.is-focus`) |
| Desativado | Não se aplica. A ação confirmatória pode ficar desativada até o formulário ser válido | — |
| Carregando | A ação confirmatória mostra spinner (`aria-busy`); a folha não fecha até a resposta | — |
| Erro | Erro de campo no [Field](../Field/README.md); erro de envio num [Banner](../Banner/README.md) `--danger` dentro da folha. Não feche a folha em caso de erro | `role="alert"` |

## Arrastar e teclado

Regras: `RN-APP-TELA-004` a `-007` (RF-APP-TELA-002), atualizadas em 2026-12-16 (`FB-PLT-01`, `FB-PLT-02`); aguardam reaprovação.

- **Arrastar:** a folha inferior acompanha o dedo a partir da alça, do cabeçalho e do conteúdo no topo; o gesto, os limites e a animação são os do sistema. Conteúdo mais alto que a folha rola por dentro e passa o gesto para a folha quando chega ao topo.
- **Não fecha** só enquanto a ação está sendo enviada. O estado da folha é um só enquanto ela está aberta: recriá-lo a cada redesenho interrompe o gesto.
- **Teclado:** a folha inteira sobe; campo e ações ficam acima do teclado, e as ações não rolam com o conteúdo.
- **Uma folha só:** nenhuma tela desenha a própria folha; todas usam este componente.
- **Teste obrigatório por plataforma:** arrastar para fechar, soltar antes do ponto, conteúdo rolado e campo com teclado.

## Tokens usados

`bg-surface-raised`, `scrim`, `shadow-overlay`, `border-control` (alça), `text-primary`, `text-secondary`, `radius-2xl`, `size-sheet-max`, `size-dialog-max`, `duration-sheet`, `easing-decelerate`, `space-2` a `space-6`.

## Acessibilidade

- Contraste em superfície elevada escura (`neutro-800`): texto principal 12,54:1, secundário 5,09:1; alça 4,45 (claro) / 5,09 (escuro).
- `role="dialog"` + `aria-modal="true"` + `aria-labelledby`; Dialog de confirmação usa `role="alertdialog"` + `aria-describedby`. O resto da página fica inerte.
- `Esc` (web), voltar do sistema (Android, inclusive gesto preditivo) e gesto de arrastar fecham a folha, exceto Dialog destrutivo em andamento.
- Arrastar nunca é o único jeito de fechar: sempre há botão "Fechar" ou "Cancelar".
- Título de Dialog é a pergunta; o corpo diz a consequência; o botão diz o verbo ("Remover"), nunca "OK"/"Sim".

## Tema escuro e telas grandes

- No escuro a elevação vem da superfície mais clara (`bg-surface-raised` = `neutro-800`); a sombra é só reforço. Dentro da folha, separe blocos com borda, não com `bg-subtle` (que no escuro tem o mesmo tom).
- Em `expanded`+ prefira folha lateral ou um painel do layout (painel de apoio) a cobrir o conteúdo com uma folha inferior larga.
- Em foldable aberto com dobradiça separando as telas, a folha/diálogo fica **inteira em uma metade** (a do elemento que a abriu); nunca sobre a dobradiça.
- Em paisagem `compact` de altura (< 480 px), a folha abre já na altura máxima e rola por dentro.

## Mapeamento por plataforma

| Variante | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Folha inferior | `ModalBottomSheet(containerColor = MfpColors.bgSurfaceRaised, scrimColor = MfpColors.scrim, dragHandle = { BottomSheetDefaults.DragHandle() })`, com `sheetGesturesEnabled` ligado, conteúdo em `verticalScroll` e recuo do teclado (`imePadding`) aplicado uma vez, na folha | `.sheet(isPresented:) { ... }.presentationDetents([.medium, .large]).presentationDragIndicator(.visible)`; o iOS 26 aplica Liquid Glass nas alturas parciais | `<Sheet>` sobre `Modal`/`Dialog` do React Aria (foco preso, `Esc`) → `.mfp-sheet`; arrastar por eventos de ponteiro em tela de toque; altura e posição pela `visualViewport` |
| Folha lateral / painel | Painel extra do `SupportingPaneScaffold` ou `Dialog` com largura `size-dialog-max` | No iPad (largura regular) o `.sheet` vira folha de formulário; use `.presentationSizing(.form)` | `.mfp-sheet--side` |
| Dialog | `AlertDialog(containerColor = MfpColors.bgSurfaceRaised, confirmButton = { ... }, dismissButton = { ... })` | `.alert(...)` ou `.confirmationDialog(...)` com `Button("Remover", role: .destructive)` | `<AlertDialog>` (React Aria `role="alertdialog"`) → `.mfp-dialog` |
| Share nativo (não é Sheet) | `Intent.createChooser(Intent(ACTION_SEND))` | `ShareLink(item:)` / `UIActivityViewController` | `navigator.share()` com fallback de copiar link |
