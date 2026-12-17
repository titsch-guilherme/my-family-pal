---
id: DS-README
status: rascunho
deriva_de: [00-visao/proposta-de-valor, 05-design/_arquivo/0-prototipo-inicial, 05-design/_arquivo/backup-claude-artifacts/design-system, 98-prompt/2026-12-07-001-initial-review (itens 6, 7 e 8)]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, 05-design/telas, 05-design/marca]
atualizado: 2026-12-13
---

# design-system

Tokens, componentes e padrões compartilhados entre plataformas (Android, iOS/iPadOS, web-app, web-admin-app e landing-page), com tema claro e escuro e layout adaptativo para celulares, foldables e tablets.
Design é suporte de nível 4: este material não cria requisitos, apenas dá forma visual aos que já existem.

## Conteúdo

| Arquivo | O que é |
|---|---|
| [`tokens/tokens.json`](tokens/tokens.json) | **Fonte única** dos tokens, formato W3C Design Tokens (DTCG): cores, papéis semânticos claro/escuro, tipografia, espaço, raios, tamanhos, sombras, movimento, opacidades, breakpoints e grade. |
| [`tokens/tokens.css`](tokens/tokens.css) | Os mesmos tokens como variáveis CSS (`--mfp-*`), com tema claro e escuro (automático ou por `data-theme` na raiz ou em qualquer trecho). |
| [`componentes/`](componentes/README.md) | **Base de componentes**: 48 componentes com guia (`README.md`) e prévia claro/escuro (`preview.html`), mais o CSS de referência [`mfp-components.css`](componentes/mfp-components.css). |
| [`adaptatividade.md`](adaptatividade.md) | Tema escuro (regras, elevação, imagens), classes de largura de janela, navegação barra → rail → gaveta, lista-detalhe, foldables, orientação, escala de fonte e alvos de toque. |
| [`internacionalizacao.md`](internacionalizacao.md) | Diretrizes de i18n: en-US e pt-BR desde o início, expansão de texto (~30%), formatos locais, seletor de unidade (métrico/imperial), sem texto em imagens. |
| [`plataformas.md`](plataformas.md) | Recomendações por plataforma: Android `minSdk 30` e Material 3 sem cor dinâmica, iOS 26 e Liquid Glass, web; edge-to-edge, splash, ícones, fontes empacotadas, iconografia. |
| [`referencia-visual.html`](referencia-visual.html) | Página autocontida com as fotos de referência, paleta, papéis, exemplos, contraste e tipografia; alternância claro/escuro. Tem cópia embutida de `tokens.css` e `componentes/mfp-components.css` (sincronizada em 2026-12-07) para abrir com duplo clique; ao mudar os tokens, atualize a cópia. |
| [`referencias/`](referencias/) | As duas fotos que originaram a paleta. |

Decisões relacionadas (status `proposto`): [ADR-0025](../../03-arquitetura/01-sistema/02-decisoes-adr/0025-tokens-como-fonte-unica-e-geracao-com-style-dictionary.md) geração de tokens com Style Dictionary · [ADR-0026](../../03-arquitetura/01-sistema/02-decisoes-adr/0026-componentes-nativos-tematizados-por-plataforma.md) componentes nativos tematizados · [ADR-0027](../../03-arquitetura/01-sistema/02-decisoes-adr/0027-paleta-da-marca-sem-cor-dinamica-e-liquid-glass-no-chrome.md) paleta da marca e Liquid Glass · [ADR-0028](../../03-arquitetura/01-sistema/02-decisoes-adr/0028-layout-adaptativo-por-classes-de-janela.md) layout adaptativo · [ADR-0029](../../03-arquitetura/01-sistema/02-decisoes-adr/0029-iconografia-e-fontes-empacotadas.md) ícones e fontes.

## Visão consolidada

[My Family Pal design system](https://claude.ai/artifact/3aZJFY21Pzyoev1gTB4i6q) (artefato privado do Claude) reúne tokens, componentes com prévias, marca e mapas de navegação numa só página, para consulta. É **derivado** deste repositório: a fonte continua sendo `tokens/tokens.json`, `componentes/` e `../marca/`. Ao mudar qualquer um deles, atualize o artefato a partir daqui; não edite valores só na página.

## Referências da paleta

| Foto | O que dela entrou na paleta |
|---|---|
| [`referencias/cozinha-salvia.jpg`](referencias/cozinha-salvia.jpg) (Ideal Home, via Google Imagens; uso interno de referência) | Verde-sálvia dos armários, ripado escurecido, nogueira da bancada, latão dos puxadores, azul dos potes de porcelana, creme da parede. |
| [`referencias/arvore-abeto.jpg`](referencias/arvore-abeto.jpg) | Verde profundo do abeto, rosé fosco das bolas, champanhe facetado, luz quente, grafite do piso. |

Rampas primitivas: `salvia`, `abeto`, `rose`, `latao`, `nogueira`, `porcelana`, `neutro` e `cereja`. A `cereja` (vermelho) não vem das fotos: é uma cor funcional, só para erro.
As fotos têm balanço quente e baixa saturação; por isso a sálvia foi levada um pouco mais para o verde do que o medido (matiz ≈ 76° em vez de ≈ 62°).

## Regras de uso

1. As telas usam **papéis semânticos** (`--mfp-action-primary-bg`, `--mfp-text-secondary`…), nunca os primitivos diretamente. É assim que o tema escuro funciona sem retrabalho.
2. **Ações primárias são abeto:** `abeto.600` (`#345C47`) nos botões, com texto branco (7,59:1). `action-secondary-*` usa o tom claro da mesma rampa. Um botão primário por vista. Seleção (chip, segmento, checkbox marcado) também usa a família abeto. Revisado em 2026-12-07: o rosé nos botões lia como alerta ou ação sem volta, por estar perto do vermelho de erro. **O rosé virou acento afetivo:** `accent-bg`/`accent-fg` (`rose.100`/`rose.800`; no escuro `rose.900`/`rose.200`) para favoritas, meta atingida e celebrações. Nunca em botão, erro, aviso ou avatar.
3. **A cor da marca é salvia.700** (`#4A5539`), em faixas e identidade. `salvia.500` (`#7A8460`) tem 3,96:1 sobre branco, então serve só para ilustração e elementos grandes, nunca para texto.
4. **O latão (amarelo) é só para atenção:** `warning-bg` e `warning-fg`. Não use em botões, enfeites, avatares ou nutrientes. Erro usa `cereja` (`danger-*`), nunca o rosé (acento) nem o abeto (ação). Ação destrutiva confirmada usa o par `danger-*` (botão `--danger`).
5. Alimentação usa sálvia, Saúde usa porcelana, Assistente usa abeto (a mesma rampa das ações: o assistente é o caminho para agir). Sucesso usa sálvia (`success-*`), para não se confundir com o botão primário. Nutrientes: proteína sálvia, carboidrato nogueira, gordura porcelana. Avatares usam `avatar-1..4` (sálvia, porcelana, nogueira, abeto), escolhidos pelo id do membro.
6. A cor nunca é o único sinal: estados também levam texto ou ícone.
7. **Contornos de controles** (campo, checkbox, Composer) usam `border-control` (≥ 3:1); `border-default`/`border-strong` são só divisórias e contornos decorativos.
8. **Elevação:** no claro, sombra; no escuro, superfície mais clara (`bg-surface-raised`) e sombra como reforço. Ver [`adaptatividade.md`](adaptatividade.md#12-elevação-no-escuro).
9. Alvos de toque de pelo menos 44 px (48 px recomendado; mínimo no Android); campos de texto com 16 px (evita zoom automático no iOS).
10. Layout decide pela **largura da janela** (`compact` < 600, `medium` < 840, `expanded` < 1200, `large` < 1600, `xlarge`), não pelo tipo de aparelho.
11. **Ação primária no rodapé:** toda tela com uma ação primária de botão a coloca num [ActionDock](componentes/3-aprovado/ActionDock/README.md), fixo no rodapé, sempre visível e ao alcance do polegar (acima da TabBar quando ela existe). Não use a TopBar para a ação primária; ela fica com ações secundárias. Em `medium`+ o botão alinha ao fim do painel de conteúdo. Decidido pelo responsável na revisão r01 do módulo 01 (2026-12-08).
12. **Toda tela é desenhada para os quatro tamanhos de referência** (celular `compact`, foldable aberto `medium`, tablet `expanded` e web `large`): o protótipo mostra cada um ou o README da tela diz qual protótipo cobre o tamanho (linha "Tamanhos de tela"). Ver [`adaptatividade.md`](adaptatividade.md#36-variações-por-tamanho-de-tela-nos-protótipos).

## Tokens adicionados nesta iteração

| Grupo | Tokens | Para quê |
|---|---|---|
| Papéis (claro/escuro) | `bg-surface-raised`, `bg-inverse`, `text-inverse`, `action-inverse`, `border-control`, `scrim`, `state-hover`, `state-pressed`, `progress-fill`, `progress-track`, `avatar-1..4-bg/fg`, `shadow-raised`, `shadow-overlay` | Elevação no escuro, Snackbar, contorno de controles com 3:1, camadas de interação, progresso, avatares sem latão/rosé |
| Papéis (claro/escuro) | `accent-bg`, `accent-fg` | Rosé como acento afetivo, fora dos botões |
| `size` | `touch-comfortable`, `control-sm`, `icon-sm/lg`, `avatar-sm/md/lg/xl`, `top-bar`, `nav-rail`, `nav-drawer`, `list-pane`, `dialog-max`, `sheet-max`, `form-max`, `content-max` | Componentes e layout adaptativo |
| `breakpoint` | `compact` 0, `medium` 600, `expanded` 840, `large` 1200, `xlarge` 1600 | Classes de largura de janela (Material 3) |
| `layout` | `columns`, `margin`, `gutter` por classe; `pane-gap` | Grade e painéis |
| `motion`, `opacity` | `duration.sheet`, `easing.decelerate`; `opacity.hover/pressed/scrim-*` | Folhas e camadas de estado |

## Contraste (WCAG 2.2)

Texto: mínimo 4,5:1. Gráficos e componentes de interface: 3:1. Valores recalculados em 2026-12-07 a partir de `tokens.json`, depois da troca da ação de rosé para abeto e do sucesso de abeto para sálvia (os valores anteriores de "Botão primário" eram do tempo em que a ação era verde; a linha "Botão de destaque (latão)" saiu porque latão não é usado em botões). A coluna do escuro foi recalculada em 2026-12-17 com a paleta da ADR-0079. Todos passam nos dois temas.

| Par | Mín. | Claro | Escuro |
|---|---:|---:|---:|
| Texto principal sobre fundo do app | 4.5 | 15.18 | 13.63 |
| Texto principal sobre superfície (cartão) | 4.5 | 16.53 | 11.67 |
| Texto principal sobre superfície elevada | 4.5 | 16.53 | 9.45 |
| Texto secundário sobre fundo do app | 4.5 | 6.59 | 8.41 |
| Texto secundário sobre superfície | 4.5 | 7.18 | 7.20 |
| Texto secundário sobre superfície elevada | 4.5 | 7.18 | 5.83 |
| Texto secundário sobre `bg-subtle` | 4.5 | 6.02 | 5.83 |
| Link sobre fundo do app | 4.5 | 8.10 | 8.66 |
| Botão primário | 4.5 | 7.59 | 6.07 |
| Botão primário em hover | 4.5 | 10.04 | 8.78 |
| Botão primário pressionado | 4.5 | 13.11 | 11.86 |
| Botão secundário (e chip/segmento selecionado) | 4.5 | 9.55 | 6.12 |
| Acento (favorita, conquista) | 4.5 | 8.76 | 6.97 |
| Botão de texto sobre fundo do app | 4.5 | 12.04 | 8.01 |
| Texto sobre marca (faixa sálvia, bolha do usuário) | 4.5 | 7.93 | 7.93 |
| Sucesso | 4.5 | 7.08 | 6.70 |
| Aviso | 4.5 | 6.73 | 7.45 |
| Erro | 4.5 | 8.49 | 9.74 |
| Erro sobre superfície (mensagem de campo) | 4.5 | 9.56 | 9.45 |
| Informação | 4.5 | 7.90 | 6.76 |
| Módulo Alimentação | 4.5 | 8.41 | 6.70 |
| Módulo Saúde | 4.5 | 7.90 | 6.76 |
| Assistente | 4.5 | 7.31 | 6.12 |
| Snackbar: texto | 4.5 | 15.18 | 13.88 |
| Snackbar: ação | 4.5 | 6.16 | 6.37 |
| Avatares (tons 1 a 4) | 4.5 | 8.41–9.55 | 6.21–7.31 |
| Texto principal sobre faixas de aviso/erro/sucesso/informação (Banner) | 4.5 | ≥ 14.40 | ≥ 9.85 |
| Foco (anel) sobre fundo do app — UI | 3 | 7.28 | 6.72 |
| Foco (anel) sobre superfície elevada — UI | 3 | 7.93 | 4.66 |
| Contorno de controle sobre superfície — UI | 3 | 4.45 | 5.33 |
| Contorno de controle sobre fundo do app — UI | 3 | 4.09 | 6.23 |
| Checkbox marcado sobre superfície — UI | 3 | 7.59 | 4.73 |
| Barra de progresso sobre trilho — UI | 3 | 4.79 | 3.79 |
| Barra de proteína sobre superfície — UI | 3 | 5.70 | 5.75 |
| Barra de carboidrato sobre superfície — UI | 3 | 4.73 | 5.20 |
| Barra de gordura sobre superfície — UI | 3 | 4.73 | 5.35 |
| Barras de macro sobre trilho — UI | 3 | ≥ 3.97 | ≥ 3.42 |

Observação: `border-strong` (`neutro-300`) tem só 1,71:1 sobre branco. Por isso deixou de ser o contorno dos campos (o guia anterior do Field usava `border-strong`); agora é `border-control`.

## Tipografia

| Uso | Fonte | Licença |
|---|---|---|
| Interface e leitura | [DM Sans](https://fonts.google.com/specimen/DM+Sans) | SIL OFL 1.1 |
| Títulos e números de destaque | [Fraunces](https://fonts.google.com/specimen/Fraunces) (600) | SIL OFL 1.1 |

Ambas são open source e já aparecem no protótipo inicial. A página de referência e as prévias carregam as fontes do Google Fonts; **os apps nativos empacotam os arquivos** e a web em produção as auto-hospeda ([ADR-0029](../../03-arquitetura/01-sistema/02-decisoes-adr/0029-iconografia-e-fontes-empacotadas.md)). Correspondência da escala com Material 3 e iOS (Dynamic Type) em [`adaptatividade.md`](adaptatividade.md#61-escala-tipográfica-por-plataforma).

## Como consumir

- **Web:** importe `tokens/tokens.css` e, para protótipos, `componentes/mfp-components.css`. Para forçar um tema, use `data-theme="light"` ou `data-theme="dark"` no `<html>` (ou num trecho da página); sem o atributo, vale a preferência do sistema.
- **Web (código):** os apps não importam `tokens.css` diretamente: importam `@mfp/ui/styles.css` (`codigo/pacotes/ui-web`), que faz `@import` de `tokens/tokens.css` e `componentes/mfp-components.css` desta pasta, sem cópia.
- **Android e iOS:** alvo = tokens gerados a partir de `tokens/tokens.json` com Style Dictionary ([ADR-0025](../../03-arquitetura/01-sistema/02-decisoes-adr/0025-tokens-como-fonte-unica-e-geracao-com-style-dictionary.md)); mapeamento para o `ColorScheme` do Material 3 e para Color Sets do asset catalog em [`plataformas.md`](plataformas.md). Hoje os papéis estão **transcritos** em `:core:designsystem` (`MfpColorTokens.kt`) e em `MFPDesignSystem` (`Tokens.swift`).
- **Até o gerador existir:** `tokens.css` é mantido à mão; toda chave do JSON precisa ter variável CSS correspondente (conferido em 2026-12-07), e uma mudança de token exige atualizar também as transcrições Android e iOS. Estado por plataforma, incluindo fontes (empacotadas nas três plataformas, ADR-0029): [`plataformas.md`, seção 0](plataformas.md#0-consumo-dos-tokens-no-código-estado-atual).

## Mapeamento a partir do protótipo

| Cor no protótipo | Token |
|---|---|
| `#2F6B4F` | salvia.700 (marca); os botões primários passam a abeto.600 |
| `#FBF7F0` | neutro.50 |
| `#1F2A24` | neutro.900 |
| `#5B665F` | neutro.600 |
| `#C4522D` | cereja.500 (erro) |
| `#2F5D8A` | porcelana.700 |
| `#D9A21B`, `#F6E3A8` | latao.300 / latao.100 (só atenção; no avatar da Lia, trocar por `avatar-*`) |
| `#E2EEE5` | `success-bg` / `module-alimentacao-bg` conforme o uso |
| `#E0EAF4` | `info-bg` |
| `#CFC7B6` (borda de campo) | `border-control` |
| `#E8E1D3` (borda de cartão) | `border-default` |

## Questões em aberto

- Aprovar o abeto como cor das ações primárias (substituiu o rosé em 2026-12-07), o rosé como acento e a sálvia escura como cor da marca; no protótipo as duas funções eram do verde `#2F6B4F`.
- Aprovar a `cereja` como vermelho de erro (e do botão de ação destrutiva), que não vem das fotos.
- Aprovar os ADRs 0025 a 0029 (geração de tokens, componentes nativos, sem cor dinâmica + Liquid Glass na moldura, layout adaptativo, Lucide + fontes empacotadas).
- Seletor de tema no app ("Sistema", "Claro", "Escuro") ou só seguir o sistema.
- App iOS universal (iPhone + iPad) desde o lançamento.
- Confirmar o uso da foto da cozinha (Ideal Home) apenas como referência interna; trocar por uma foto própria ou licenciada se o material for publicado.
- Definir escala/densidade de tipografia para o web-admin (telas densas).
- No iOS, "É dependente" como checkbox (como no protótipo) ou `Toggle` (padrão da plataforma para opções binárias)?
