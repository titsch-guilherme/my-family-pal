---
id: ADR-0028
status: aprovado
deriva_de: [98-prompt/2026-12-07-initial-review (item 7), 99-temp/brief-iteracao-4 (decisão 8), 05-design/design-system/adaptatividade, 02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0028 — Layout adaptativo por classes de largura de janela

## Contexto

O responsável pediu suporte a **tablets** (Android e iPad), **foldables** e tema escuro. Além disso: no Android 16 (`targetSdk` 36) o sistema ignora travas de orientação e de redimensionamento em telas grandes; no iPadOS 26 as janelas são livremente redimensionáveis; a web roda em qualquer largura. Uma abordagem por "tipo de aparelho" (layout de celular vs. de tablet) quebra nesses casos.

## Decisão

1. O layout é decidido pela **largura da janela**, usando as classes do Material 3 em todas as plataformas: `compact` < 600, `medium` 600–839, `expanded` 840–1199, `large` 1200–1599, `xlarge` ≥ 1600 (tokens `breakpoint.*` e `layout.*`).
2. **Navegação:** TabBar em `compact` → NavigationRail em `medium`/`expanded` → rail expandido (gaveta permanente) em `large`/`xlarge`. Mesmos 5 destinos, mesma ordem.
3. **Painéis:** um painel até `medium`; **lista-detalhe** a partir de `expanded`; painel de apoio opcional em `large`+.
4. **Foldables:** postura livro alinha a divisão de painéis à dobradiça; postura mesa separa conteúdo (cima) e controles (baixo); nada interativo cruza uma dobradiça que separa.
5. **Sem trava de orientação**; estado preservado em rotação, dobra e redimensionamento.
6. Implementação: Android `material3-adaptive` (`NavigationSuiteScaffold`, `ListDetailPaneScaffold`, `SupportingPaneScaffold`) + Jetpack WindowManager; iOS `TabView` `.sidebarAdaptable`, `NavigationSplitView`, `.inspector` + `horizontalSizeClass` e largura medida; web `.mfp-shell`/`.mfp-list-detail` (CSS de referência) com media queries 600/840/1200/1600.

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| **Classes de janela M3** (escolhida) | Padrão documentado; APIs prontas no Android; mapeável no iOS e na web | No iOS exige medir a largura além das size classes |
| Layout por tipo de aparelho (celular/tablet) | Simples de explicar | Quebra em multijanela, Split View, janelas do iPadOS 26 e foldables |
| Só celular "esticado" em telas grandes | Menor esforço | Experiência ruim; Android 16 já não deixa travar; contraria o pedido |
| Layouts separados por plataforma | Ajuste fino | Dobra o trabalho de design e testes |

## Consequências

- Todas as telas precisam ser desenhadas/conferidas em `compact` e `expanded` (o protótipo de auth/convite passa a mostrar as duas).
- Testes visuais e de acessibilidade incluem: emulador redimensionável e de foldable (Android), iPad em Split View (iOS), três larguras na web.
- O `web-admin-app` pode ter densidade própria (pergunta em aberto), mas segue as mesmas classes.
