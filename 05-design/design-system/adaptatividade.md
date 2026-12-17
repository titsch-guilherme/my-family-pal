---
id: DS-ADAPTATIVIDADE
status: proposto
deriva_de: [98-prompt/2026-12-07-001-initial-review (itens 6 e 7), 05-design/design-system/README, 02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade, 02-requisitos-nao-funcionais/01-sistema/compatibilidade]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, 05-design/telas]
atualizado: 2026-12-10
---

# Adaptatividade: tema escuro, tablets, foldables, orientação e escala de texto

Idioma, formatos e unidades (expansão de texto de ~30%) estão em [`internacionalizacao.md`](internacionalizacao.md).

Como o My Family Pal se adapta ao **tema** do sistema, ao **tamanho da janela** (celular, foldable, tablet, desktop), à **postura** do aparelho dobrável, à **orientação** e ao **tamanho de fonte** escolhido pela pessoa. Vale para Android, iOS/iPadOS e web. A decisão estrutural está no [ADR-0028](../../03-arquitetura/01-sistema/02-decisoes-adr/0028-layout-adaptativo-por-classes-de-janela.md); os detalhes de cada plataforma estão em [`plataformas.md`](plataformas.md).

Princípio: **um único design que se reorganiza**, não telas diferentes por aparelho. O conteúdo e as ações são os mesmos em qualquer tamanho; muda a quantidade de painéis, o tipo de navegação e a densidade.

---

## 1. Tema escuro

### 1.1 Regras

1. **Padrão: seguir o sistema.** Android (`isSystemInDarkTheme()`), iOS (`colorScheme`) e web (`prefers-color-scheme`). Na web dá para forçar com `data-theme="light"|"dark"` em `<html>` ou em qualquer trecho da página (o `tokens.css` aceita tema em subárvore, usado nas prévias).
2. **Só papéis semânticos.** O tema escuro funciona trocando o valor dos papéis (`bg-app`, `text-primary`, `action-primary-bg`…). Componente que usa primitivo (`abeto-600`) quebra no escuro.
3. **Nada de preto puro nem branco puro em grandes áreas.** Fundo do app no escuro é `neutro-850` (`#282820`, grafite quente; ADR-0079); texto é `neutro-50` (creme), não `#FFFFFF`.
4. **As funções de cor não mudam:** ações continuam abeto (no escuro, `abeto-300` com texto `abeto-900`), marca continua sálvia, rosé só acento, latão só atenção, cereja só erro.
5. **Tons claros viram tons escuros nos pares fundo/texto:** os pares `*-bg`/`*-fg` (sucesso, aviso, erro, informação, módulos, avatares) invertem a rampa (`50/100` ↔ `700/800`; erro usa `cereja-850` e os tons abeto usam `abeto-750` ou `700`, ADR-0079). Todos os pares passam 4,5:1 nos dois temas (tabela no [`README.md`](README.md#contraste-wcag-22)).
6. **Hover clareia no escuro.** No claro, o hover do primário escurece (`abeto-700`); no escuro, clareia (`abeto-200`). As camadas genéricas `state-hover`/`state-pressed` já trazem a cor certa para cada tema.
7. **Seletor de tema no app:** proposto "Sistema" (padrão), "Claro" e "Escuro" em Configurações. É pergunta em aberto (seção 8).

### 1.2 Elevação no escuro

No claro, a elevação é dada por **sombra**. No escuro, sombra quase não aparece; a elevação é dada por **superfícies mais claras**, e a sombra vira só reforço.

| Nível | Uso | Claro | Escuro |
|---|---|---|---|
| 0 | Fundo do app | `bg-app` = `neutro-50` | `bg-app` = `neutro-850` |
| 1 | Cartões, listas, barras de navegação | `bg-surface` = branco + `border-default` | `bg-surface` = `neutro-775` + `border-default` (`neutro-625`) |
| 2 | Cartão elevado, FAB, Snackbar | `bg-surface-raised` = branco + `shadow-raised` | `bg-surface-raised` = `neutro-725` + `shadow-raised` (preto 48 %) |
| 3 | Sheet, Dialog, menus | `bg-surface-raised` + `shadow-overlay` + `scrim` (48 %) | `bg-surface-raised` = `neutro-725` + `shadow-overlay` + `scrim` (64 %) |

Consequências:
- Dentro de uma superfície nível 3 no escuro, **não use `bg-subtle`** como preenchimento (é o mesmo `neutro-725`); separe com `border-default`.
- Bordas (`border-default`) são obrigatórias nos cartões de nível 1, porque a diferença entre `neutro-775` e `neutro-850` é pequena (1,17:1). A borda é o que desenha o cartão.
- No Android, não use o *tonal elevation* do Material 3 (tingimento por `surfaceTint`): mapeie `surfaceContainer*` direto para os tokens (ver [`plataformas.md`](plataformas.md#22-material-3-sem-cor-dinâmica)).

### 1.3 Imagens, ilustrações e marca

| Elemento | Regra no escuro |
|---|---|
| Ilustrações do app (Login, estados vazios) | Desenhadas com tokens (papéis), então trocam sozinhas. Sem fundo branco embutido em PNG/SVG. |
| Fotos de receita e de perfil | Não aplicar filtro nem escurecer. Cantos com `radius-lg`; sobre foto, texto só com véu (`scrim`) por baixo. |
| Logotipo | O símbolo vai direto sobre o fundo, sem quadrado atrás, e troca de cores com o tema (ADR-0080). Com o nome ao lado, use [`logotipo-horizontal.svg`](../marca/logotipo/logotipo-horizontal.svg) no claro e [`logotipo-horizontal-escuro.svg`](../marca/logotipo/logotipo-horizontal-escuro.svg) no escuro (nome em `neutro-50`). Regras em [`../marca/README.md`](../marca/README.md#logotipo). |
| Ícones | Herdam a cor do texto (`currentColor`): `text-secondary` em repouso, `text-primary` ativo. |
| Gráficos (macros, progresso) | Usam `macro-*` e `progress-*`, que já têm valores próprios no escuro (todos ≥ 3:1 contra o trilho). |
| Botão Google | Variante neutra: fundo `bg-surface`, borda `text-primary`, logotipo "G" colorido sem alteração (regra da marca Google). |
| Splash do sistema | Fundo = `bg-app` do tema corrente (ver [`plataformas.md`](plataformas.md#5-splash-ícones-e-fontes)). |
| Status bar / home indicator | Ícones claros no escuro e escuros no claro (edge-to-edge; ver [`plataformas.md`](plataformas.md)). |

---

## 2. Classes de largura de janela (breakpoints)

Adotamos as **classes de largura do Material 3** para todas as plataformas. A regra é sempre sobre a **largura da janela**, não do aparelho: multijanela no Android, Split View/Stage Manager e janelas redimensionáveis do iPadOS 26 e a janela do navegador mudam a classe em tempo de execução.

| Classe | Largura da janela | Exemplos | Colunas | Margem | Navegação | Painéis |
|---|---|---|---|---|---|---|
| `compact` | < 600 | Celular em retrato; foldable fechado | 4 | 16 | TabBar (inferior) | 1 |
| `medium` | 600–839 | Foldable aberto em retrato; tablet pequeno em retrato; celular grande em paisagem | 8 | 24 | NavigationRail | 1 (formulários centrados, máx. 560) |
| `expanded` | 840–1199 | Tablet em paisagem; foldable aberto em paisagem; iPad 11" em paisagem (iPad em retrato, 744–834, fica em `medium`) | 12 | 24 | NavigationRail | 2 (lista-detalhe) |
| `large` | 1200–1599 | iPad grande em paisagem; desktop | 12 | 24 | Rail expandido (gaveta permanente) | 2 (ou 3 com painel de apoio) |
| `xlarge` | ≥ 1600 | Monitor grande (web, web-admin) | 12 | 24 | Rail expandido | 2–3; conteúdo limitado a `size-content-max` por painel |

Tokens: `breakpoint.*`, `layout.columns|margin|gutter.*`, `layout.pane-gap`, `size.nav-rail`, `size.nav-drawer`, `size.list-pane`, `size.form-max`, `size.content-max` (em [`tokens/tokens.json`](tokens/tokens.json)). Variáveis CSS não funcionam dentro de `@media`; nas media queries use os números literais (600, 840, 1200, 1600).

**Altura também conta.** Material 3 define altura `compact` < 480, `medium` 480–899, `expanded` ≥ 900. Com altura `compact` (celular em paisagem, tabletop do foldable): esconda o título grande da TopBar ao rolar, não use folhas inferiores altas (prefira Dialog) e mantenha o Composer do assistente fixo sem sugestões.

### 2.1 Correspondência com iOS/iPadOS

O iOS fala em *size classes* (`compact`/`regular`), que são mais grossas. Usamos as duas informações:

| Situação | `horizontalSizeClass` | Largura típica (pt) | Nossa classe |
|---|---|---|---|
| iPhone retrato | compact | 375–440 | `compact` |
| iPhone Pro Max/Plus paisagem | regular | 900–956 | `expanded` (altura `compact`) |
| iPhone demais em paisagem | compact | 667–874 | `medium`/`expanded` pela largura (altura `compact`) |
| iPad em Slide Over ou terço do Split View | compact | 320–507 | `compact` |
| iPad metade do Split View | regular (ou compact nos dependentes) | 507–694 | `medium` |
| iPad retrato tela cheia | regular | 744–834 | `medium` |
| iPad paisagem tela cheia | regular | 1133–1376 | `expanded`/`large` |
| Janela livre do iPadOS 26 | regular/compact | qualquer | pela largura |

Regra no SwiftUI: `horizontalSizeClass == .compact` → layout `compact`; com `.regular`, decidir entre `medium`, `expanded` e `large` pela largura medida (`onGeometryChange`/`GeometryReader`) usando os mesmos limites de 600/840/1200.

---

## 3. Padrões de layout

### 3.1 Navegação: barra → rail → gaveta

| Classe | Componente | Observações |
|---|---|---|
| `compact` | [TabBar](componentes/3-aprovado/TabBar/README.md) com 5 destinos (Início, Alimentação, Saúde, Assistente, Família) | Ação principal da tela no [ActionDock](componentes/3-aprovado/ActionDock/README.md), acima da TabBar (FAB só para "criar item" em listas longas de conteúdo) |
| `medium`, `expanded` | [NavigationRail](componentes/3-aprovado/NavigationRail/README.md) (80 px), mesmos 5 destinos | A ação principal continua no ActionDock, no rodapé do painel de conteúdo, alinhada ao fim (revisão r01, 2026-12-08); o FAB de "criar item" pode ir para o topo do rail |
| `large`, `xlarge` | NavigationRail `--expanded` (gaveta permanente, 320 px) | Rótulos ao lado dos ícones; pode listar subseções (Cardápio, Receitas, Alimentos) |

- Android: `NavigationSuiteScaffold` faz a troca automaticamente; iOS: `TabView` com `.tabViewStyle(.sidebarAdaptable)` (vira barra lateral no iPad); web: `.mfp-shell` em [`mfp-components.css`](componentes/mfp-components.css).
- A **ordem e os nomes** dos destinos são os mesmos em todas as formas.
- O comportamento da navegação (destinos, quando aparece e some, estado preservado, selo, seções, endereços e voltar) é requisito em [`01-requisitos-funcionais/00-compartilhado` → `navegacao-principal`](../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/README.md) (`RF-APP-NAV-*`); esta seção fica com o layout.
- O destino ativo usa o par do módulo (`module-*-bg`/`-fg`) no indicador.

### 3.2 Lista-detalhe

Usado onde há coleção + item: **Família** (membros → perfil), **Receitas** (lista → receita), **Cardápio** (dias → refeições do dia), **Treinos** (lista → treino), **Objetivos**.

| Classe | Comportamento |
|---|---|
| `compact`, `medium` | Um painel. Tocar no item empilha o detalhe; voltar retorna à lista com a rolagem preservada. |
| `expanded`+ | Dois painéis: lista com largura fixa `size-list-pane` (360) + detalhe flexível, separados por `layout-pane-gap` (24). O item aberto fica marcado (`ListItem` selecionado). Sem item escolhido, o detalhe mostra um [EmptyState](componentes/3-aprovado/EmptyState/README.md) curto ("Escolha um membro"). |

- Android: `ListDetailPaneScaffold` (material3-adaptive). iOS: `NavigationSplitView` (duas colunas). Web: `.mfp-list-detail`.
- Ao passar de dois painéis para um (girar, dobrar, redimensionar), **mostre o painel que estava em foco** — se havia detalhe aberto, ele continua aberto.

### 3.3 Painel de apoio (assistente)

Em `expanded`+ o **Assistente** pode abrir como painel de apoio ao lado da tela corrente (ex.: Cardápio à esquerda, conversa à direita), em vez de trocar de tela. Em `compact`/`medium` ele é um destino próprio. Android: `SupportingPaneScaffold`; iOS: `.inspector` ou terceira coluna do `NavigationSplitView`; web: grade de dois painéis. Proposta; ver pergunta 3 na seção 8.

### 3.4 Formulários, sheets e diálogos

- Formulários (Adicionar membro, Metas, Registrar progresso) ocupam uma coluna com largura máxima `size-form-max` (560), centrada em `medium`+. Campos curtos podem ficar lado a lado (`.mfp-field-row`).
- [Sheet](componentes/3-aprovado/Sheet/README.md): folha inferior em `compact`; em `medium`+ vira **Dialog** centrado (até `size-dialog-max`) ou **folha lateral** (filtros, detalhes secundários).
- A folha de compartilhamento do convite é a **nativa** do sistema (Android Sharesheet, `ShareLink`/`UIActivityViewController`, Web Share API); no iPad ela abre como *popover* ancorado no botão.

### 3.5 Densidade em telas grandes

- Não estique cartões e linhas por toda a largura: limite o conteúdo a `size-content-max` (1040) por painel e use grade (`layout.columns`) para cartões (2 colunas em `medium`, 3 em `expanded`).
- Tipografia não aumenta com a tela; aumenta o espaço e o número de painéis.
- Teclado físico e mouse/trackpad (tablet, web): todo componente interativo tem hover (`state-hover`) e foco visível; atalhos principais (nova receita, enviar mensagem com Enter, Shift+Enter quebra linha).

### 3.6 Variações por tamanho de tela nos protótipos

Pedido do responsável na revisão r01 do módulo 01 (2026-12-08): cada tela é desenhada e revisada em **quatro tamanhos de referência**, que cobrem as classes de largura da seção 2.

| Referência | Classe | Janela usada no protótipo e na revisão | O que muda, em geral |
|---|---|---|---|
| Celular | `compact` | 390 × 844 | Uma coluna, TabBar, ActionDock com botão de largura total |
| Foldable aberto | `medium` | 673 × 841 (retrato) | NavigationRail; formulário centrado com até 560; ActionDock alinhado ao fim |
| Tablet | `expanded` | 1024 × 768 (paisagem) | Rail; dois painéis (lista-detalhe ou marca + formulário nas telas de entrada); diálogo centrado no lugar de folha inferior |
| Web | `large` | 1440 × 900 | Rail expandido (gaveta) nas telas internas; telas de entrada em dois painéis com a ilustração da marca; conteúdo limitado a `size-content-max` |

Regras:

1. O protótipo `.dc.html` é **fluido** (`proto--adaptive`): ocupa a janela e usa media queries com os limites 600 / 840 / 1200. A barra do protótipo tem o seletor **Tamanho** (Celular, Foldable, Tablet, Web), que mostra a tela na moldura do tamanho escolhido; `?size=compact|medium|expanded|large` abre direto num tamanho.
2. O README de cada tela tem a linha **"Tamanhos de tela"** com os tamanhos cobertos e, se um tamanho for coberto por outro protótipo (ex.: o detalhe de um membro em `expanded` é o painel de [FamiliaAdaptativa](../telas/3-aprovado/identidade-e-familia/FamiliaAdaptativa/README.md)), o link para ele.
3. A auditoria (`10-revisoes-de-requisitos`) acusa tela sem os quatro tamanhos, e a página de revisão mostra cada tela nos quatro tamanhos, lado a lado ou pelo seletor.

---

## 4. Foldables

### 4.1 Posturas

| Postura | Detecção | O que fazer |
|---|---|---|
| Fechado (tela externa) | Classe `compact` | Layout de celular. |
| Aberto plano | `medium` (retrato) ou `expanded` (paisagem) | Rail + lista-detalhe quando `expanded`. |
| **Livro** (dobradiça vertical, meia-dobra) | `FoldingFeature.state = HALF_OPENED`, `orientation = VERTICAL` | Dois painéis, **divisão alinhada à dobradiça**: lista à esquerda, detalhe à direita. |
| **Mesa / tabletop** (dobradiça horizontal, meia-dobra) | `HALF_OPENED`, `orientation = HORIZONTAL` | Conteúdo na metade de cima, controles na de baixo. Assistente: conversa em cima, Composer embaixo. Leitor de código de barras: câmera em cima, botões embaixo. Treino em andamento: cronômetro em cima, controles embaixo. |

### 4.2 Dobradiça

- Quando `FoldingFeature.isSeparating == true` ou `occlusionType == FULL`, **nenhum texto, botão ou campo cruza a dobradiça**. Use `FoldingFeature.bounds` para posicionar a divisão dos painéis; a folga mínima em volta é `layout.pane-gap`.
- Diálogos e sheets abrem inteiros em uma das metades (a de baixo no modo mesa).
- Sem `isSeparating` (dobradiça sem oclusão em aparelho aberto plano), a divisão segue a regra normal de `expanded`.

### 4.3 Continuidade de estado

Dobrar, desdobrar, girar ou redimensionar **não pode** perder trabalho:

- Texto digitado (Composer, campos de formulário), rolagem, item selecionado na lista-detalhe, aba ativa, folha aberta e resposta do assistente em *streaming* continuam onde estavam.
- Android: estado em `ViewModel` + `rememberSaveable`; não declarar `configChanges` para fugir do problema. iOS: `@SceneStorage`/estado no modelo; web: estado fora do componente de layout.
- A conversa do assistente não é reiniciada nem reenviada por causa de mudança de layout.

Aparelhos de referência para teste (sem exclusividade): Pixel Fold / Pixel 9 Pro Fold e Galaxy Z Fold (livro e mesa), Galaxy Z Flip (tela externa pequena: só garantir que não quebra), emulador "Resizable" do Android Studio.

---

## 5. Orientação

- **Sem trava de orientação** em nenhuma plataforma. No Android 16+, apps que miram a API 36 já têm a trava ignorada em telas grandes; travar só no celular cria duas experiências e não vale o custo.
- Paisagem no celular cai em `medium`/`expanded` de largura com altura `compact`: rail em vez de TabBar, TopBar compacta, sem sheets altas.
- Câmera (código de barras) funciona nas duas orientações; o enquadramento se ajusta.
- Rotação preserva estado (mesmas regras da seção 4.3).

---

## 6. Tamanho de texto (Dynamic Type e escala de fonte)

- Tamanhos dos tokens são o tamanho **padrão (100 %)**. Android usa `sp`; iOS usa `Font.custom(_:size:relativeTo:)` ancorado ao estilo de texto do sistema; web usa `rem` no código final (as prévias usam px).
- **Meta:** layouts funcionam até **200 %** (Android `fontScale = 2.0`, escala não linear do Android 14+; iOS até o maior tamanho de acessibilidade, AX5). Ver o RNF em [`02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade`](../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md).
- Regras de layout:
  1. Nada de altura fixa em contêiner de texto: use **altura mínima** (todos os componentes já usam `min-height`).
  2. Rótulos quebram linha; não truncam em botões e campos. Títulos de lista podem truncar em uma linha **só** se o texto completo aparecer no detalhe.
  3. Em tamanhos de acessibilidade, linhas horizontais viram verticais: o selo do [ListItem](componentes/3-aprovado/ListItem/README.md) desce para baixo do título; botões lado a lado empilham; a legenda do MacroBar vira lista.
  4. Títulos em Fraunces (`display`, `h1`) crescem menos que o corpo: ancorar em `.largeTitle`/`.title` no iOS e limitar a escala a 1,5× no Android (`TextStyle` com tamanho calculado por `LocalDensity.fontScale`).
  5. Rótulos da TabBar não crescem além de 1,3×; no iOS, segurar o item mostra o *Large Content Viewer* (comportamento padrão do `TabView`).

### 6.1 Escala tipográfica por plataforma

| Token | Fonte / tamanho | Material 3 (papel) | iOS (estilo de referência) |
|---|---|---|---|
| `display` | Fraunces 600 / 38 | `displaySmall` | `.largeTitle` |
| `h1` | Fraunces 600 / 28 | `headlineMedium` | `.title` |
| `h2` | Fraunces 600 / 22 | `headlineSmall` | `.title2` |
| `h3` | Fraunces 600 / 20 | `titleLarge` | `.title3` |
| `title` | DM Sans 700 / 17 | `titleMedium` | `.headline` |
| `body` | DM Sans 400 / 16 | `bodyLarge` | `.body` |
| `body-sm` | DM Sans 400 / 14 | `bodyMedium` | `.subheadline` |
| `label` | DM Sans 700 / 13 | `labelLarge` | `.footnote` |
| `caption` | DM Sans 500 / 12 | `bodySmall` | `.caption` |
| `overline` | DM Sans 700 / 12, caixa alta | `labelSmall` | `.caption2` |

Os tamanhos são os nossos (não os do sistema); a coluna de estilo indica **qual curva de escala** seguir.

---

## 7. Alvos de toque e ponteiro

| Regra | Valor | Token |
|---|---|---|
| Mínimo absoluto (iOS) | 44 × 44 pt | `size-touch-min` |
| Recomendado e mínimo no Android | 48 × 48 dp | `size-touch-comfortable` |
| Espaço entre alvos vizinhos | ≥ 8 | `space-2` |
| Controles visualmente menores (chip 40, botão `sm` 40) | área de toque estendida por pseudo-elemento até 48 | — |

- Em tablets e na web com ponteiro fino (`@media (pointer: fine)`), os tamanhos visuais **não diminuem**: mantemos uma única densidade. O web-admin pode ter densidade própria (pergunta em [`README.md`](README.md#questões-em-aberto)).
- Gestos sempre têm alternativa visível (deslizar para excluir também existe como ação no menu/detalhe).

---

## 8. Checklist de verificação por tela

- [ ] Funciona em `compact`, `medium` e `expanded` (emulador redimensionável / iPad Split View / janela do navegador).
- [ ] Claro e escuro conferidos; nenhum primitivo usado direto.
- [ ] Nada cruza a dobradiça em postura livro/mesa; estado preservado ao dobrar e girar.
- [ ] Fonte em 200 %: nada cortado, nada sobreposto, ações alcançáveis.
- [ ] Alvos de toque ≥ 48 (Android) / 44 (iOS); foco visível com teclado.
- [ ] Insets de sistema respeitados (barras transparentes, recorte de câmera, home indicator).

## Perguntas em aberto

1. Oferecer seletor de tema no app ("Sistema", "Claro", "Escuro") ou só seguir o sistema? Proposta: oferecer, com "Sistema" como padrão.
2. O app iOS será universal (iPhone + iPad) desde a primeira versão? Proposta: sim, porque o layout adaptativo já cobre o iPad. E o app rodando em Mac com Apple Silicon ("Designed for iPad"): liberar ou bloquear?
3. Assistente como painel de apoio em `expanded`+ (seção 3.3) ou sempre como destino próprio?
4. Lista de aparelhos-alvo para teste de foldable e tablet (e se haverá aparelhos físicos ou só emuladores/serviço de nuvem).
5. Qual a densidade do web-admin-app (telas de tabela): mesma escala ou uma escala compacta própria?
