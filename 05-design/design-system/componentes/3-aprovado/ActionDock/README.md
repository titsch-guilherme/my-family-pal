---
id: DS-COMP-ACTIONDOCK
status: aprovado
deriva_de: [05-design/design-system/README, 10-revisoes-de-requisitos/01-identidade-e-familia/revisoes/2026-12-07-r01 (feedback da tela Familia)]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-16
aprovado_em: 2026-12-08
---

# ActionDock

Faixa fixa no **rodapé da tela** que segura a **ação primária** da vista ("Adicionar membro", "Criar família", "Compartilhar convite"). Fica sempre visível, acima da TabBar quando ela existe, e ao alcance do polegar: celulares grandes deixam o topo da tela difícil de alcançar com uma mão. Pedido do responsável na revisão r01 (tela Família, 2026-12-08) e regra 11 de [`../../README.md`](../../README.md#regras-de-uso): **é a opção padrão para toda tela que tem uma ação primária de botão.**

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../../mfp-components.css`](../../mfp-components.css).

## Anatomia

```
│ … conteúdo rola por baixo …          │
│░░░░░░░░ degradê bg-app ░░░░░░░░░░░░░░│ ← mfp-action-dock (16 px nas laterais, 12 px em cima e embaixo + área segura)
│ [ +  Adicionar membro              ] │ ← Button primário (ou secundário), largura total no compact, sombra shadow-raised
├──────────────────────────────────────┤
│  Início  Alimentação  Saúde  …       │ ← TabBar (quando existe)
```

1. **Faixa** (`mfp-action-dock`): não rola com o conteúdo. Fundo em degradê de `bg-app` para transparente, para o conteúdo "passar por baixo" sem corte seco.
2. **Ação** (`mfp-button`, normalmente `--primary --lg`, com ícone): uma só ação primária por vista (regra 2). Opcionalmente uma ação secundária ao lado (`--outline`), nunca mais de duas.

## Variantes

| Variante | Classe | Uso |
|---|---|---|
| Padrão | `mfp-action-dock` | Telas sem TabBar (formulários, aceite de convite, criar família): a faixa é o último elemento da tela e respeita a área segura inferior |
| Com TabBar | `mfp-action-dock--with-tabbar` | Telas com TabBar (Família): a faixa fica logo acima dela, sem a área segura (a TabBar já a trata) |
| Sobreposta | `mfp-action-dock--overlay` | Quando a tela não é uma coluna flexível (ex.: mapa, imagem cheia): posição absoluta no rodapé, com `padding-bottom` no conteúdo para não esconder o último item |

## Tamanhos de janela

| Classe | Comportamento |
|---|---|
| `compact` | Botão com largura total da faixa (menos as margens de 16 px) |
| `medium`, `expanded` | Botão com largura do conteúdo (mín. 220 px), alinhado ao fim (`end`) do painel de conteúdo; a faixa fica no rodapé do painel, não da janela inteira. Com NavigationRail, a ação **não** vai para o topo do rail: continua no rodapé |
| `large`, `xlarge` | Igual a `expanded`, dentro do painel principal (lista ou formulário) |

## Estados

A faixa não tem estados próprios: os estados (hover, pressionado, foco, desativado, carregando) são do [Button](../Button/README.md). Com o teclado virtual aberto, a faixa sobe junto com a borda do teclado (Android `imePadding()`, iOS `safeAreaInset(edge: .bottom)`, web pela `visualViewport`, porque o Safari do iOS não encolhe a página quando o teclado abre) para o botão continuar visível.

Com o teclado aberto (RF-APP-TELA-001, atualizado em 2026-12-16; aguarda reaprovação):

- a área segura inferior deixa de contar, e a faixa encosta no teclado;
- o conteúdo ganha o espaço da faixa e do teclado, e o campo em edição rola até ficar inteiro acima dela;
- um painel sobre a faixa (descanso do treino) vira uma linha;
- tocar no botão aciona no primeiro toque.

## Regras

- Use o ActionDock em vez de botão na TopBar para a ação primária. A TopBar fica com ações secundárias (renomear, menu).
- Não use ActionDock e [Fab](../Fab/README.md) na mesma tela. O Fab continua para "criar item" em listas longas de conteúdo (receitas, treinos) quando o rótulo pode recolher ao rolar; para ações de gestão e de formulário, o ActionDock.
- O conteúdo da tela ganha `padding-bottom` igual à altura da faixa (76 px + área segura) para o último item não ficar escondido.
- Sem ação primária na vista (ex.: membro sem permissão de convidar), a faixa não aparece; não deixe um botão desabilitado sem explicação.

## Tokens usados

`bg-app`, `shadow-raised`, `space-3`, `space-4`, `space-6`, `action-primary-*` (via Button).

## Acessibilidade

- A faixa é um `div` sem papel próprio; o botão segue as regras do Button (nome acessível, 54 px no `--lg`).
- Na ordem de leitura e de foco, a ação vem **depois** do conteúdo da tela e antes da TabBar.
- Contraste do botão sobre o degradê: o fundo atrás do botão é sempre `bg-app` sólido (72 % inferiores da faixa).

## Mapeamento por plataforma

| Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|
| `Scaffold(bottomBar = { ActionDock { Button(...) } })` acima da `NavigationBar` (ou `Box` com `Modifier.align(BottomCenter)` + `navigationBarsPadding()`/`imePadding()`) | `.safeAreaInset(edge: .bottom) { ActionDock { Button(...).buttonStyle(.mfpPrimary) } }` | `<ActionDock><Button variant="primary" /></ActionDock>` → `.mfp-action-dock` |
