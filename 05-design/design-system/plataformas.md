---
id: DS-PLATAFORMAS
status: proposto
deriva_de: [98-prompt/2026-12-07-initial-review (itens 6 e 7), 99-temp/brief-iteracao-4 (decisão 7), 05-design/design-system/README, 05-design/design-system/adaptatividade, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-19
---

# Recomendações de design por plataforma

O que as versões mínimas definidas pelo responsável — **Android `minSdk 30` (Android 11)** e **iOS/iPadOS 26** — habilitam ou exigem no design, e como o design system vira código em cada plataforma. Apps nativos em Kotlin/Jetpack Compose e Swift/SwiftUI (invariante do projeto). Regras de layout adaptativo estão em [`adaptatividade.md`](adaptatividade.md).

Decisões registradas como ADR (status `proposto`):

| ADR | Tema |
|---|---|
| [ADR-0025](../../03-arquitetura/01-sistema/02-decisoes-adr/0025-tokens-como-fonte-unica-e-geracao-com-style-dictionary.md) | `tokens.json` como fonte única; geração para Compose, SwiftUI e CSS com Style Dictionary |
| [ADR-0026](../../03-arquitetura/01-sistema/02-decisoes-adr/0026-componentes-nativos-tematizados-por-plataforma.md) | Componentes nativos de cada plataforma, tematizados pelos tokens |
| [ADR-0027](../../03-arquitetura/01-sistema/02-decisoes-adr/0027-paleta-da-marca-sem-cor-dinamica-e-liquid-glass-no-chrome.md) | Paleta da marca (sem cor dinâmica no Android) e Liquid Glass só na moldura do iOS 26 |
| [ADR-0028](../../03-arquitetura/01-sistema/02-decisoes-adr/0028-layout-adaptativo-por-classes-de-janela.md) | Layout adaptativo por classes de largura de janela (celular, foldable, tablet, web) |
| [ADR-0029](../../03-arquitetura/01-sistema/02-decisoes-adr/0029-iconografia-e-fontes-empacotadas.md) | Iconografia única (Lucide) e fontes empacotadas (DM Sans e Fraunces) |

---

## 0. Consumo dos tokens no código (estado atual)

Como cada plataforma consome `tokens/tokens.json` **hoje**, na fundação de código (iteração 06). O alvo continua sendo o do ADR-0025 (tudo gerado por Style Dictionary) e o do ADR-0029 (fontes e ícones empacotados); as seções 2 a 5 descrevem esse alvo.

| Plataforma | Módulo | Como os tokens chegam hoje | Fontes | Pendência |
|---|---|---|---|---|
| Android | `:core:designsystem` (`codigo/apps/app-android/core/designsystem`) | Papéis semânticos claro/escuro transcritos de `tokens.json` em `theme/MfpColorTokens.kt` (cabeçalho "não edite à mão; regenere quando os tokens mudarem"), consumidos por `MfpTheme` (M3, sem cor dinâmica); tipografia de `tokens.json > typography` mapeada para os papéis do M3 em `MfpType.kt` | Empacotadas em `res/font/` e usadas por `MfpType.kt` | Gerador (ADR-0025) |
| iOS / iPadOS | target `MFPDesignSystem` do pacote `Packages/Core` (`codigo/apps/app-ios`) | Cores claro/escuro transcritas em `Tokens.swift` (extensão `Color` com par claro/escuro, sem asset catalog); `MfpCard`, `MfpPrimaryButtonStyle` | Empacotadas em `Resources/Fonts/` e registradas em tempo de execução (`Tokens.swift`) | Gerador com Color Sets (ADR-0025) |
| Web (`web-app`, `web-admin-app`, `landing-page`) | `@mfp/ui` (`codigo/pacotes/ui-web`) | `@mfp/ui/styles.css` faz `@import` de `tokens/tokens.css` e de `componentes/mfp-components.css` **daqui de `05-design`** (sem cópia); cada app hospedeiro importa `@mfp/ui/styles.css` uma vez (remotes do `web-app` não reimportam) | WOFF2 auto-hospedadas em `ui-web/src/fonts/`, importadas por `@mfp/ui/styles.css` | `@mfp/design-tokens` (gerador; o `@import` passa a apontar para o CSS gerado sem mudar a API de `@mfp/ui`) |

Regra até o gerador existir: mudar um token = mudar `tokens.json` **e** `tokens.css` (conferidos à mão) **e** as transcrições de Android (`MfpColorTokens.kt`) e iOS (`Tokens.swift`). Catálogo de módulos: [`09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md).

## 1. Resumo das versões

| | Android | iOS / iPadOS | Web |
|---|---|---|---|
| Mínimo | `minSdk 30` (Android 11) | iOS 26 / iPadOS 26 | Navegadores *evergreen* (duas últimas versões); detalhar no RNF de compatibilidade |
| Alvo | `targetSdk`/`compileSdk` = o nível exigido pela Google Play na data de publicação; a fundação usa `compileSdk` 37.1 e `targetSdk` 37 ([versões](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#71-android-codigoappsapp-android)) | SDK do Xcode corrente (26.x ou superior) | — |
| UI | Jetpack Compose + Material 3 (`androidx.compose.material3`, `material3-adaptive`) | SwiftUI (UIKit só onde a SwiftUI não cobrir) | React (web-app, web-admin-app, landing-page) |
| Aparelhos | Celulares, foldables, tablets, ChromeOS | iPhone e iPad (universal — proposta) | Celular, tablet, desktop |
| Módulo de design system no código | `:core:designsystem` | `MFPDesignSystem` (target do pacote `Packages/Core`) | `@mfp/ui` (`@mfp/design-tokens` quando o gerador existir) |

Nomes dos módulos conforme [`03-arquitetura/01-sistema/09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md) (ADR-0031, ADR-0032).

A versão mínima do RNF de compatibilidade é do agente de RNF (ver [`02-requisitos-nao-funcionais/01-sistema/compatibilidade`](../../02-requisitos-nao-funcionais/01-sistema/compatibilidade/README.md)); este documento só deriva consequências de design.

---

## 2. Android (minSdk 30)

### 2.1 O que o Android 11+ e o `targetSdk` atual implicam

| Recurso | Disponível desde | Impacto no design |
|---|---|---|
| Tema escuro do sistema | Android 10 (29) | Sempre disponível: seguir o sistema. |
| Navegação por gestos | Android 10 | Barras transparentes; nada interativo encostado nas bordas laterais (gesto de voltar). |
| `WindowInsets` unificados (`WindowInsetsCompat`) | Android 11 (30) | Edge-to-edge confiável em todas as versões suportadas. |
| SplashScreen API | Android 12 (31) | No 11, usar `androidx.core:core-splashscreen` para ter o mesmo resultado. |
| Cor dinâmica (Material You) | Android 12 (31) | **Não usaremos** (seção 2.2). |
| Ícone temático (monocromático) | Android 13 (33) | Entregar camada `monochrome` no ícone adaptativo. |
| Seletor de fotos do sistema | Android 13 (backport via Play services no 11) | Foto de perfil/receita pelo *Photo Picker*, sem pedir permissão de armazenamento. |
| Voltar preditivo | Android 13+ (ativo por padrão com `targetSdk` 36) | Animações de voltar do sistema; não interceptar voltar sem motivo (só para confirmar descarte de formulário). |
| Escala de fonte não linear até 200 % | Android 14 (34) | Ver [`adaptatividade.md`](adaptatividade.md#6-tamanho-de-texto-dynamic-type-e-escala-de-fonte). |
| Edge-to-edge obrigatório | `targetSdk` 35 (Android 15) | Desenhar sob as barras do sistema desde o início. |
| Trava de orientação e de redimensionamento ignorada em telas grandes | `targetSdk` 36 (Android 16), telas com menor lado ≥ 600 dp | Layout adaptativo é obrigatório, não opcional. |

### 2.2 Material 3 sem cor dinâmica

**Decisão proposta (ADR-0027): manter a paleta da marca e não usar cor dinâmica.**

Motivos: (1) cor dinâmica não existe no Android 11, que está no nosso piso; (2) as regras de função das cores (abeto = ação, rosé = acento, latão = atenção, cereja = erro, módulos por cor) se perdem quando a paleta vem do papel de parede; (3) contraste validado só vale para a nossa paleta; (4) identidade igual entre Android, iOS e web.

O app usa **Material 3** como base de componentes, com `MaterialTheme(colorScheme = mfpLight/mfpDark, typography = mfpTypography, shapes = mfpShapes)`. Mapeamento dos papéis:

| `ColorScheme` (M3) | Token |
|---|---|
| `primary` / `onPrimary` | `action-primary-bg` / `action-primary-fg` |
| `primaryContainer` / `onPrimaryContainer` | `action-secondary-bg` / `action-secondary-fg` |
| `secondary` / `onSecondary` | `bg-brand` / `text-on-brand` |
| `secondaryContainer` / `onSecondaryContainer` | `module-alimentacao-bg` / `module-alimentacao-fg` |
| `tertiary`, `tertiaryContainer` / `on*` | `info-fg`, `info-bg` |
| `error`, `errorContainer` / `onErrorContainer` | `danger-fg`, `danger-bg` / `danger-fg` |
| `background`, `surface` / `onBackground`, `onSurface` | `bg-app`, `bg-surface` / `text-primary` |
| `onSurfaceVariant` | `text-secondary` |
| `surfaceContainerLowest` / `Low` / `` / `High` / `Highest` | `bg-surface` / `bg-surface` / `bg-subtle` / `bg-surface-raised` / `bg-surface-raised` |
| `surfaceTint` | `Color.Transparent` (sem tingimento por elevação) |
| `outline` / `outlineVariant` | `border-control` / `border-default` |
| `inverseSurface` / `inverseOnSurface` / `inversePrimary` | `bg-inverse` / `text-inverse` / `action-inverse` |
| `scrim` | `scrim` |

Papéis sem equivalente no M3 (`success-*`, `warning-*`, `module-*`, `macro-*`, `avatar-*`, `progress-*`, `state-*`) ficam num `MfpExtendedColors` exposto por `CompositionLocal` (`MfpTheme.colors`).

Formas: `extraSmall` 8, `small` 12, `medium` 16, `large` 20, `extraLarge` 28 (= `radius-sm` … `radius-2xl`); botões em `CircleShape`.

### 2.3 Edge-to-edge e barras

- `enableEdgeToEdge()` em todas as Activities; `Scaffold` com `contentWindowInsets` e `WindowInsets.safeDrawing` nos conteúdos roláveis.
- Barras do sistema transparentes; ícones da status bar escuros no claro e claros no escuro (`SystemBarStyle.auto` com `bg-app`).
- TabBar (`NavigationBar`) se estende por trás da barra de navegação por gestos; no modo de 3 botões o sistema aplica véu translúcido.
- Recortes de câmera (`displayCutout`) respeitados em paisagem.

### 2.4 Componentes adaptativos

- `NavigationSuiteScaffold` para barra → rail → gaveta; `ListDetailPaneScaffold` e `SupportingPaneScaffold` para painéis; `currentWindowAdaptiveInfo()` para a classe de janela.
- Foldables: Jetpack WindowManager (`WindowInfoTracker`, `FoldingFeature`) para postura livro/mesa e posição da dobradiça (os scaffolds do `material3-adaptive` já evitam a dobradiça).
- Compartilhar convite: `Intent.ACTION_SEND` com `Intent.createChooser` (Sharesheet do sistema), texto + link `https://my-family-pal.com/invite/{token}`.
- Links de convite abrem o app por **App Links** verificados (`/.well-known/assetlinks.json` no apex; ver arquitetura de domínio em [`03-arquitetura/01-sistema/07-infraestrutura`](../../03-arquitetura/01-sistema/07-infraestrutura/README.md)).

---

## 3. iOS e iPadOS 26

### 3.1 O que o mínimo iOS 26 habilita

| Recurso | Impacto no design |
|---|---|
| **Liquid Glass** (novo material do sistema) | Barras de navegação, `TabView`, toolbars, sheets e menus do sistema ganham o vidro automaticamente ao compilar com o SDK 26. |
| `TabView` com `Tab` e `.tabViewStyle(.sidebarAdaptable)` | Mesma estrutura de 5 destinos vira barra lateral no iPad. |
| `NavigationSplitView`, `.inspector` | Lista-detalhe e painel de apoio no iPad. |
| Janelas redimensionáveis do iPadOS 26 | Qualquer largura é possível: o layout decide pela largura (ver [`adaptatividade.md`](adaptatividade.md#21-correspondência-com-iosipados)). |
| Ícone em camadas (Icon Composer) com aparências padrão, escura, clara (*clear*) e tingida | Entregar o ícone em camadas, não um PNG plano. |
| `ShareLink` / `UIActivityViewController` | Folha de compartilhamento nativa para o convite; no iPad abre como *popover*. |
| Observation (`@Observable`), `@SceneStorage` | Estado preservado em rotação, redimensionamento e multijanela. |
| SF Symbols 7 | Só para affordances do sistema (ver seção 6). |

Como o mínimo é o 26, **não há caminho de compatibilidade** para o design pré-Liquid Glass: não usar a chave de exceção `UIDesignRequiresCompatibility`.

### 3.2 Liquid Glass e a nossa paleta

**Decisão proposta (ADR-0027): o vidro fica na moldura do sistema; o conteúdo fica com a marca.**

- **Moldura (chrome) = sistema:** `TabView`, barras de navegação, toolbars, sheets, menus e alertas usam o material padrão do iOS 26, sem fundo próprio pintado por cima. O `tint` global do app é `action-primary-bg` (abeto), então o item ativo e os botões do sistema ficam abeto.
- **Conteúdo = marca:** cartões, listas, campos, bolhas do assistente, botões de conteúdo usam os tokens (`bg-surface`, `action-primary-*`…). Não aplicar `.glassEffect()` em cartões ou listas.
- Botões flutuantes sobre conteúdo (ex.: "Nova receita") podem usar `.buttonStyle(.glassProminent)` com `tint` abeto; botões dentro de formulários usam o nosso `ButtonStyle` (ver [Button](componentes/3-aprovado/Button/README.md)).
- Texto sobre vidro é responsabilidade do sistema (ele ajusta contraste); não colocar texto nosso com cor fixa sobre vidro.

### 3.3 Cores e tipografia no SwiftUI

- Cores geradas como *Color Sets* no asset catalog com aparência *Any* e *Dark* (um por papel semântico) + extensão `Color.mfp.*`/`ShapeStyle` (ADR-0025). `AccentColor` = `action-primary-bg`. Hoje: transcritas em `Tokens.swift`, sem asset catalog (seção 0).
- Fontes com `Font.custom("DM Sans", size: 16, relativeTo: .body)` para escalar com Dynamic Type (tabela em [`adaptatividade.md`](adaptatividade.md#61-escala-tipográfica-por-plataforma)).
- Alvos de toque de 44 pt mínimos; preferir 48.

### 3.4 Barras, safe areas e teclado

- Conteúdo rola por baixo das barras (comportamento padrão); respeitar `safeAreaInset` e o *home indicator*.
- Composer do assistente acompanha o teclado (`.safeAreaInset(edge: .bottom)`); a TabBar some quando o teclado abre.
- No iPad com teclado físico: atalhos via `.keyboardShortcut` (Enter envia, Shift+Enter quebra linha; ⌘N nova receita).
- Universal Links para o convite (`/.well-known/apple-app-site-association` no apex).

---

## 4. Web (web-app, web-admin-app, landing-page)

- Consome `tokens.css` e a biblioteca React própria `@mfp/ui` (ADR-0026; `codigo/pacotes/ui-web`), cuja folha `@mfp/ui/styles.css` importa `tokens.css` e [`componentes/mfp-components.css`](componentes/mfp-components.css) sem copiá-los. Hoje `tokens.css` é mantido à mão; com o gerador (ADR-0025) passa a ser gerado (seção 0).
- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` + `env(safe-area-inset-*)` (o CSS de referência já usa).
- Tema: `prefers-color-scheme` + `data-theme` para o seletor do app; `<meta name="theme-color">` com `bg-app` claro e escuro.
- Compartilhar convite no web-app: Web Share API quando existir; senão, "Copiar link".
- `prefers-reduced-motion` e `forced-colors` tratados no CSS de referência.
- Landing page: mesma paleta e fontes; Fraunces nos títulos, foco em desempenho (fontes com `font-display: swap`, subconjunto latino).

---

## 5. Splash, ícones e fontes

### 5.1 Splash (abertura)

Decisão do responsável: **seguir o padrão de cada sistema**, sem tela desenhada.

| | Android | iOS |
|---|---|---|
| Mecanismo | SplashScreen API (compat `core-splashscreen` no Android 11) | `UILaunchScreen` no Info.plist |
| Fundo | `bg-app` (claro `#F8F5EE`, escuro `#282820`) | Color Set `bg-app` |
| Ícone | Ícone adaptativo do app, centralizado (sem imagem de marca extra) | Opcional: símbolo da marca centralizado; sem texto |
| Duração | Só o tempo de carregar o primeiro frame; sem animação longa | Idem |

Depois da splash vem a tela de introdução com "Continuar com Google" (ver [`../fluxos/README.md`](../fluxos/README.md)).

### 5.2 Ícone do app

| Plataforma | Entregáveis |
|---|---|
| Android | Ícone adaptativo (camadas *foreground* e *background* de 108 dp, área segura de 66 dp) + camada `monochrome` (ícone temático do Android 13+). Ícone da Play Store 512 px. |
| iOS 26 | Ícone em camadas feito no Icon Composer, com aparências padrão, escura, clara e tingida. |
| Web | `favicon.svg` (com `prefers-color-scheme`), `apple-touch-icon` 180 px, ícones 192/512 *maskable* no manifest. |

Desenho: símbolo "quatro blocos" (ADR-0080; ver [`../marca/README.md`](../marca/README.md#logotipo); arquivos em [`../marca/logotipo/`](../marca/logotipo/)).

| Plataforma | Como montar |
|---|---|
| Android | *Background*: cor `neutro-50` (`#F8F5EE`, em `ic_launcher_background`). *Foreground*: os quatro blocos nas cores claras, centrados e dentro da área segura de 66 dp. *Monochrome*: o símbolo em uma cor ([`simbolo-uma-cor.svg`](../marca/logotipo/simbolo-uma-cor.svg)). Escuro (`DEC-637`): fundo `#1F241A` e os blocos nas cores de [`icone-app-escuro.svg`](../marca/logotipo/icone-app-escuro.svg), nos recursos `-night`. Splash: os blocos nas cores claras (`ic_splash`), no escuro sobre um disco creme (`DEC-633`). |
| iOS 26 | Aparências padrão ([`icone-app.svg`](../marca/logotipo/icone-app.svg)), escura ([`icone-app-escuro.svg`](../marca/logotipo/icone-app-escuro.svg)) e tingida ([`icone-app-tingido.svg`](../marca/logotipo/icone-app-tingido.svg)), com os blocos em camadas sobre o fundo. |
| Web | [`favicon.svg`](../marca/logotipo/favicon.svg) pronto; `apple-touch-icon` e ícones do manifest prontos em [`logotipo/web/`](../marca/logotipo/web/), exportados de [`icone-app.svg`](../marca/logotipo/icone-app.svg) por `codigo/apps/web-app/tooling/export-icons.mjs` (os blocos ficam dentro da zona segura de 80% do *maskable*). |

No código: Android em `ic_launcher_foreground.xml` e `ic_launcher_monochrome.xml`; iOS em `Resources/Assets.xcassets/AppIcon.appiconset`, com os três PNGs exportados dos SVGs acima.

### 5.3 Fontes empacotadas

DM Sans e Fraunces (SIL OFL 1.1) **empacotadas nos apps**, sem download em tempo de execução (ADR-0029):

| Plataforma | Como |
|---|---|
| Android | `res/font/` com os pesos usados (DM Sans 400, 500, 700; Fraunces 600) ou as versões variáveis; `FontFamily` no `mfpTypography`. Não usar *Downloadable Fonts* (dependência de Play services e atraso na primeira abertura). |
| iOS | Arquivos no bundle + `UIAppFonts` no Info.plist; `Font.custom(..., relativeTo:)`. |
| Web | Auto-hospedadas no mesmo domínio (S3/CloudFront), WOFF2 com subconjunto latino, `font-display: swap`. A página de referência e as prévias usam o Google Fonts só por conveniência. |

O texto da licença OFL vai junto (tela "Licenças" nos apps; arquivo no repositório de código).

**Pendente:** nenhuma plataforma empacota as fontes ainda (seção 0).

---

## 6. Iconografia

Proposta (ADR-0029): **Lucide** (licença ISC) como conjunto único de ícones de conteúdo nas três plataformas — traço de 2 px, pontas arredondadas, grade de 24, igual ao que o protótipo já usa. Ativo: mesmo ícone com traço 2,4 px (TabBar/NavigationRail) e cor `text-primary`; repouso `text-secondary`.

Exceções, onde o ícone **do sistema** é melhor por ser o que a pessoa reconhece:

| Affordance | Android | iOS |
|---|---|---|
| Compartilhar | Ícone de compartilhar do Material | `square.and.arrow.up` (SF Symbols) |
| Voltar | Seta do sistema (voltar preditivo) | Chevron do `NavigationStack` |
| Menus de contexto, alertas, folhas do sistema | Do sistema | Do sistema |

SF Symbols só podem ser usados em plataformas Apple (licença), por isso não servem como conjunto único.

---

## 7. Movimento e háptica

- Durações dos tokens (`duration-fast` 120 ms, `base` 200 ms, `slow` 320 ms, `sheet` 280 ms) e curvas `easing-standard`/`decelerate`. No iOS, preferir as animações de mola do sistema para transições de navegação; os tokens valem para microinterações.
- Respeitar "Remover animações" (Android) e "Reduzir movimento" (iOS) / `prefers-reduced-motion`.
- Háptica leve só em confirmações (convite compartilhado, cardápio aprovado, ação do assistente confirmada) e em erro; nunca em rolagem.

## Perguntas em aberto

1. Confirmar que **não** haverá cor dinâmica no Android, nem como opção do usuário.
2. App iOS universal (iPhone + iPad) já no lançamento? E "Designed for iPad" no Mac?
3. Aprovar Lucide como conjunto de ícones (alternativa: Material Symbols Rounded, Apache 2.0).
4. Onde ficam a configuração do Style Dictionary e os artefatos gerados dentro de `codigo/` (ver ADR-0025)? Proposta parcial: configuração em `codigo/pacotes/design-tokens` (`@mfp/design-tokens`, hoje só README); falta decidir se Kotlin/Swift gerados são escritos direto em `:core:designsystem`/`MFPDesignSystem` (versionados) ou gerados no build de cada app.
5. Suporte a ChromeOS e a Android XR/TV: fora de escopo por enquanto? Proposta: ChromeOS "funciona" (é janela redimensionável), demais fora.
