---
id: DS-COMP-SESSIONBAR
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino]
afeta: [app-android, app-ios, web-app]
atualizado: 2027-01-01
---

# SessionBar

Cartão do **treino em andamento** que fica logo acima da barra de navegação nas telas principais (`RF-SAU-EXECUCAO-015`), para o membro voltar à execução com um toque depois de olhar outra coisa. Pedido na primeira rodada de feedbacks (TRE-04). **Em revisão** na rodada r31 do módulo 03.

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../../mfp-components.css`](../../mfp-components.css). Na tela: [Objetivos](../../../../telas/3-aprovado/saude-e-exercicios/Objetivos/README.md), estado `treinoEmAndamento`.

## Anatomia

```
┃ (ícone)  Puxar 1                          [Continuar]
┃          12:04 · Exercício 3 de 7
└ régua de 4 px em module-saude-fg, cartão bg-surface com sombra raised, radius-lg, 64 px de altura mínima
```

1. **Contêiner** (`mfp-session-bar`): o cartão inteiro é um link ou botão só; tocar em qualquer parte abre a execução na série em que o membro parou.
2. **Ícone** (`__icon`): halter em `module-saude-bg/fg`; pausa no estado pausado.
3. **Título** (`__title`): nome do treino; com a sessão de outro membro, "Theo · Corpo todo A".
4. **Linha de apoio** (`__meta`): tempo do treino em `__time` (tabular), "Exercício 3 de 7".
5. **Botão "Continuar"** (`__action`): só visual, o toque é do cartão inteiro.

## Variantes

| Variante | Classe | Uso | Tokens |
|---|---|---|---|
| Correndo | `mfp-session-bar` | Treino em andamento | `bg-surface`, `border-default`, régua `module-saude-fg`, `shadow-raised` |
| Descanso | `mfp-session-bar--rest` | Descanso correndo: "Descanso 0:45" no lugar do tempo | `__time` em `module-saude-fg` |
| Pausado | `mfp-session-bar--paused` | Treino pausado (`RF-SAU-EXECUCAO-011`): "Pausado" e o tempo parado | régua e ícone `warning-fg`, fundo do ícone `warning-bg` |

## Onde aparece

- Nas telas principais com a barra de navegação (TabBar ou NavigationRail): Início, Alimentação, Família, Assistente e as seções de Saúde.
- **Não** aparece na execução, no resumo do treino, em folhas e diálogos, nas telas internas sem a barra de navegação nem em Treinos, que já mostra a faixa "Treino em andamento" (Banner).
- Em `compact` e `medium`, entre o conteúdo e a TabBar, com 12 px de margem lateral. A partir de `expanded`, no rodapé da área de conteúdo, centrado na coluna (até 640 px), sem cobrir a NavigationRail.
- Com uma ActionDock na tela, o cartão fica acima dela.
- **Aviso com o cartão na tela** ((decidido em 2027-01-01, SAU-P-54), DIV-2739): a [Snackbar](../Snackbar/README.md) fica **acima do cartão** e nunca o cobre. Distância entre os dois: 18 px em Objetivos no celular, 6 px em Objetivos a partir de 600 px de largura e 12 px nas telas sem ActionDock. Sem o cartão, valem as alturas da Snackbar. Desenho: [Objetivos](../../../../telas/3-aprovado/saude-e-exercicios/Objetivos/README.md), estado `avisoComTreino`.

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Como na anatomia | — |
| Hover | Camada `state-hover` | `:hover` (`.is-hover`) |
| Pressionado | Camada `state-pressed` | `:active` |
| Foco | Anel de 2 px `border-focus` | `:focus-visible` |
| Carregando | Não se aplica: o cartão só aparece com a sessão já lida | — |
| Erro | Não se aplica | — |

## Tokens usados

`bg-surface`, `border-default`, `module-saude-bg`, `module-saude-fg`, `text-primary`, `text-secondary`, `warning-bg`, `warning-fg`, `shadow-raised`, `state-hover`, `state-pressed`, `border-focus`, `radius-lg`, `radius-full`.

## Acessibilidade

- Um elemento focável só, lido como "Treino em andamento: Puxar 1, 12 minutos, exercício 3 de 7. Continuar" (`aria-label`); o botão interno é `aria-hidden`.
- O tempo não é anunciado a cada segundo: o rótulo acessível usa minutos e só muda quando o minuto muda.
- Área de toque: o cartão inteiro, com 64 px de altura.
- Com fonte maior que a padrão, a linha de apoio usa as linhas de que precisar, sem reticências, e o cartão cresce em altura; o título vai até duas linhas. Quando o botão não deixa a linha de apoio caber numa linha só, ele sai: é só visual, e o cartão inteiro continua sendo o toque ((decidido em 2027-01-01, SAU-P-55), DIV-2653). Com a fonte padrão nada muda. Prévia: "Fonte em 200%".

## Tema escuro e telas grandes

- No escuro, `bg-surface` e `module-saude-*` trocam pelos valores do tema; a sombra continua `shadow-raised`.
- A partir de `expanded`, largura até 640 px, centrado na área de conteúdo.

## Mapeamento por plataforma

| Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|
| `Surface(onClick, shape = RoundedCornerShape(16.dp), shadowElevation = 4.dp)` com `Row` (ícone, textos, `Button` decorativo) no `bottomBar` do `Scaffold`, acima da `NavigationBar` | `.safeAreaInset(edge: .bottom) { SessionBar(...) }` no `TabView`, `Button` com o cartão como `label` e `.accessibilityLabel` | `<SessionBar session={...} />` → `a.mfp-session-bar` no layout das telas principais |
