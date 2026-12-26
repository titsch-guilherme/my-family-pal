---
id: ESP-RF-APP-NAV-010-app-android
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-APP-NAV-010
componente: app-android
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario, 10-revisoes-de-requisitos/00-compartilhado]
afeta: [app-android]
base: 48d39b44583a6fe9
atualizado: 2026-12-24
---

# RF-APP-NAV-010 · app-android — Ordem dos destinos configurável e item "Mais"

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-APP-NAV-010](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-010--ordem-dos-destinos-configurável-e-item-mais) · capacidade `navegacao-principal` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero escolher a ordem dos destinos e deixar os que uso menos em "Mais", para ter à mão as áreas que mais uso quando o app tiver mais módulos do que cabem na barra.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-10-r02 (2026-12-10) |
| Auditoria de prontidão do RF | ⛔ | Telas aprovadas: NavegacaoPrincipal (alterada depois da aprovação) |
| Telas em `3-aprovado` | ✅ | NavegacaoPrincipal |
| Componentes do design system em `3-aprovado` | ✅ | 15 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: APP-P-05, APP-P-07, APP-P-08 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** `:feature:navegacao-principal` em `codigo/apps/app-android/feature/navegacao-principal/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/navegacao-principal/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [NavegacaoPrincipal](../../../../05-design/telas/3-aprovado/compartilhado/NavegacaoPrincipal/README.md) | `padrao`, `selo`, `secoes`, `secoesAlimentacao`, `telaInterna`, `comMais`, `maisAberto`, `personalizar`, `personalizarAlterada`, `personalizarAtalhos`, `atalhosLimite`, `restaurar`, `salvo`, `perfilPreferencias`, `dependente` | compact, medium, expanded, large | [NavegacaoPrincipal.dc.html](../../../../05-design/telas/3-aprovado/compartilhado/NavegacaoPrincipal/NavegacaoPrincipal.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| NavegacaoPrincipal | compact | TabBar (inferior) (7 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| NavegacaoPrincipal | medium | NavigationRail | 1 | — | botão alinhado ao fim | o próprio |
| NavegacaoPrincipal | expanded | NavigationRail (6 estado(s) diferem) | 1 | — | botão alinhado ao fim | o próprio |
| NavegacaoPrincipal | large | rail expandido (gaveta) (5 estado(s) diferem) | 1 | 2 colunas | botão alinhado ao fim | o próprio |

**Telas de outros módulos que citam este RF** (aprovadas no módulo dono): [Preferencias](../../../../05-design/telas/3-aprovado/identidade-e-familia/Preferencias/README.md) (`01-identidade-e-familia`).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| Chip | [Chip/app-android.md](../../../00-design-system/Chip/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-android.md](../../../00-design-system/ProgressBar/app-android.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-android.md](../../../00-design-system/SegmentedControl/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| NavegacaoPrincipal | `mfp-action-dock` | `with-tabbar` | `MfpActionDock` | ✓ |
| NavegacaoPrincipal | `mfp-avatar` | `lg`, `sm`, `tone-`, `tone-1`, `tone-2`, `tone-3`, `tone-4` | `MfpAvatar` | ✓ |
| NavegacaoPrincipal | `mfp-badge` | `info`, `success`, `warning` | `MfpBadge` | ✓ |
| NavegacaoPrincipal | `mfp-banner` | `info` | `MfpBanner` | ✓ |
| NavegacaoPrincipal | `mfp-button` | `block`, `danger`, `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| NavegacaoPrincipal | `mfp-card` | `danger` | `MfpCard` | ✓ |
| NavegacaoPrincipal | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| NavegacaoPrincipal | `mfp-chip` | — | `MfpChip` | ✓ |
| NavegacaoPrincipal | `mfp-dialog` | — | `MfpDialog` | ✓ |
| NavegacaoPrincipal | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| NavegacaoPrincipal | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| NavegacaoPrincipal | `mfp-list-item` | — | `MfpListItem` | ✓ |
| NavegacaoPrincipal | `mfp-macro-bar` | — | `MfpMacroBar` | ✓ |
| NavegacaoPrincipal | `mfp-meal-card` | — | `MfpMealCard` | ✓ |
| NavegacaoPrincipal | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| NavegacaoPrincipal | `mfp-progress` | — | `MfpProgressBar` | ✓ |
| NavegacaoPrincipal | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| NavegacaoPrincipal | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| NavegacaoPrincipal | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| NavegacaoPrincipal | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| NavegacaoPrincipal | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- NavegacaoPrincipal: `.nav-reorder`: gap 4px
- NavegacaoPrincipal: `.nav-ld`: gap 24px
- NavegacaoPrincipal: `.tp-section`: width 100%
- NavegacaoPrincipal: `.tp-members`: gap 8px · padding 2px 0 4px
- NavegacaoPrincipal: `.tp-plan`: gap 12px · padding 16px · border-radius 20px
- NavegacaoPrincipal: `.tp-plan__icon`: width 48px · height 48px · border-radius 16px
- NavegacaoPrincipal: `.tp-plan__icon svg`: width 26px · height 26px
- NavegacaoPrincipal: `.tp-plan__text`: min-width 0
- NavegacaoPrincipal: `.tp-plan__name`: margin 0 · font 600 20px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- NavegacaoPrincipal: `.tp-plan__meta`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- NavegacaoPrincipal: `.tp-split`: gap 24px
- NavegacaoPrincipal: `.tp-pane`: gap 12px · min-width 0
- NavegacaoPrincipal: `.tp-days`: gap 10px · margin 0 · padding 0
- NavegacaoPrincipal: `.tp-day`: gap 10px · padding 12px 12px 12px 6px · border 1.5px solid var(--mfp-border-default) · border-radius 16px
- NavegacaoPrincipal: `.tp-handle`: width 20px · height 20px
- NavegacaoPrincipal: `.tp-num`: width 56px · height 56px · border-radius 12px
- NavegacaoPrincipal: `.tp-num small`: font 600 10px/1 "DM Sans"
- NavegacaoPrincipal: `.tp-num strong`: font 600 24px/1 "Fraunces", Georgia, "Times New Roman", serif
- NavegacaoPrincipal: `.tp-day__name`: margin 0 · font 700 16px/1.25 "DM Sans"
- NavegacaoPrincipal: `.tp-day__meta`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- NavegacaoPrincipal: `.tp-day__right`: gap 6px · font 400 12px/1.2 "DM Sans"
- NavegacaoPrincipal: `.tp-dayhead`: gap 12px
- NavegacaoPrincipal: `.tp-dayhead__text`: min-width 0
- NavegacaoPrincipal: `.tp-dayhead h2`: margin 0 · font 600 22px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- NavegacaoPrincipal: `.tp-ex`: margin 0 · padding 0
- NavegacaoPrincipal: `.tp-ex__item`: gap 10px · padding 10px 0
- NavegacaoPrincipal: `.tp-ex__art`: width 52px · height 52px · border-radius 12px
- NavegacaoPrincipal: `.tp-ex__art svg`: width 28px · height 28px
- NavegacaoPrincipal: `.tp-ex__name`: margin 0 · font 700 15px/1.3 "DM Sans"
- NavegacaoPrincipal: `.tp-ex__target`: margin 2px 0 0 · font 400 14px/1.35 "DM Sans"
- NavegacaoPrincipal: `.tp-ss`: margin 6px 0 · padding-left 12px
- NavegacaoPrincipal: `.tp-ss__label`: gap 6px · margin 4px 0 0 · font 700 12px/1.3 "DM Sans"
- NavegacaoPrincipal: `.tp-ss__label svg`: width 14px · height 14px
- NavegacaoPrincipal: `.tp-add`: gap 8px
- NavegacaoPrincipal: `.sx-section`: width 100%
- NavegacaoPrincipal: `.sx-stack`: gap 12px · min-width 0
- NavegacaoPrincipal: `.sx-split`: gap 16px
- NavegacaoPrincipal: `.sx-day`: gap 8px
- NavegacaoPrincipal: `.sx-day__label`: margin 0 · font 700 16px/1.3 "DM Sans"
- NavegacaoPrincipal: `.sx-day__label small`: font 400 13px/1.3 "DM Sans"
- NavegacaoPrincipal: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- NavegacaoPrincipal: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- NavegacaoPrincipal: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- NavegacaoPrincipal: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- NavegacaoPrincipal: `.sx-chips`: gap 8px
- NavegacaoPrincipal: `.sx-row`: gap 12px
- NavegacaoPrincipal: `.sx-fab-space`: height 72px
- NavegacaoPrincipal: `.nav-about`: margin-top 12px
- NavegacaoPrincipal: `.nav-about` (min-width: 840px): margin-top 0

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `nav-personalizar` | NavegacaoPrincipal `personalizar` | compact | — |
| `nav-mais-personalizar` | NavegacaoPrincipal `perfilPreferencias` | compact | — |
| `nav-ordem-salva` | NavegacaoPrincipal `salvo` | compact | — |
| `nav-mais-atual` | NavegacaoPrincipal `comMais` | compact | só evidência, sem nota |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-031** (2026-12-12): A navegação principal e os estados de dados e conexão do `00-compartilhado` têm protótipos próprios (`compartilhado/NavegacaoPrincipal` e `compartilhado/DadosEConexao`, aprovados na rodada r05), que são a referência das specs, da implementação e das capturas desses RFs; as telas do módulo 01 continuam aprovadas sem…
- **DEC-042** (2026-12-12): (Numerada como DEC-042 porque DEC-037 a DEC-041 são do módulo 03.) Fechamento visual do `00-compartilhado`. (1) Exceção de aderência para as capturas novas do PR 47 (selo, seções, dependente, atualizar e sem conexão no iOS), com a mesma causa da DEC-035: o conteúdo de Família ou da área dentro da moldura difere do e… _(vigente; voltou do arquivo em 2026-12-16 (DEC-475))_
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-310** (2026-12-14): Módulo 07: não há tela aprovada do Início do adulto. Desenhar o protótipo `Inicio` em `05-design/telas/1-rascunho/inicio/` a partir do `Main.dc.html` arquivado e do padrão de cartões da InicioDependente (estados família nova, pilha de avisos, nada pendente, cartão com erro, sem conexão, carregando e sem atalhos; qua…
- **DEC-314** (2026-12-14): A auditoria de prontidão (`revisao_requisitos.py auditar`) aceita como "Tela desenhada" uma tela **aprovada de outro módulo** (`05-design/telas/3-aprovado/<outro>/`) cuja linha "Requisitos" cita o RF, em vez de exigir uma cópia da tela no módulo do RF. A tela continua sendo revisada e aprovada no módulo dono; na aud… _(vigente; decidida pelo coordenador, a quem o Guilherme delegou as decisões de ferramenta (2026-12-14 04:38 UTC))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-573** (2026-12-17): **O estado `padrao` do protótipo NavegacaoPrincipal fica sem selo;** só o estado `selo` tem convite expirado. As exceções visuais aceitas para as capturas do `padrao` deixam de valer, e essas capturas são refeitas na implementação
- **DEC-577** (2026-12-17): **PR 256: as 23 diferenças visuais do web não são aceitas.** Os protótipos do 00 são atualizados e voltam para aprovação antes do merge, e as três diferenças pequenas (fundo da seção atual na gaveta, largura do botão principal, lugar do membro recém-criado na lista) são corrigidas antes do merge
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-630** (2026-12-17): (Faixa DEC-630 a DEC-639, continuação do módulo 00.) **O Snackbar fica acima do botão principal da tela,** nunca por cima dele
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-635** (2026-12-17): **Rodada r15 do módulo 00 aprovada, com a pergunta de descarte "Descartar o que você mudou?"** em todas as folhas, para texto digitado e para escolha trocada. Os botões continuam "Continuar editando" e "Descartar". Substitui só a pergunta da DEC-575
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-761** (2026-12-18): **As telas do 01 aprovadas na r27 e na r28 valem nos protótipos de outros módulos que as repetem.** São três pontos. "Personalizar navegação" fica dentro de Preferências (protótipo `Preferencias`, IDF-P-25), e não no fim do próprio perfil. O perfil de outro adulto leva as ações destrutivas para a zona de perigo (`Pe…
- **DEC-1160** (2026-12-23): (Faixa DEC-1160 a DEC-1179 para a thread do passivo de E2E.) **O PR 467 entra na `main` com o visual do Android da Alimentação abaixo de 95%**, como exceção ao portão G0 só para este PR. Os bloqueios do `gate` são todos de aderência ao protótipo; os de teste, caso, captura e pacote continuam valendo. Nenhuma captura…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, di… _(vigente; as escolhas da thread estão a revisar)_

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-APP-NAV-001` | **Ordem padrão** dos destinos principais: Início, Alimentação, Saúde, Assistente, Família; módulos lançados depois entram no fim, na ordem de lançamento. O membro pode mudar a ordem (`RN-APP-NAV-013`). Nomes e ordem são os mesmos em todas as plataformas e em todas as formas da navegação. |
| `RN-APP-NAV-002` | A barra mostra **no máximo cinco itens**. Com até cinco destinos, mostra todos; com mais, mostra os **quatro primeiros** da ordem do membro e o item **"Mais"**, que lista os outros e "Personalizar navegação". O rail mostra os mesmos itens da barra; a gaveta (`large`, `xlarge`) lista todos, sem "Mais" (decidido em 2026-12-10, APP-P-08). Quando o destino atual está em "Mais", "Mais" aparece como atual. Destino nunca aparece desativado: um módulo que ainda não existe não entra na navegação. |
| `RN-APP-NAV-013` | **Personalizar navegação:** o membro reordena os destinos arrastando; o Início fica fixo na primeira posição; a ordem é do membro (não da família), vale em todos os aparelhos dele e pode voltar ao padrão com "Restaurar padrão". A opção fica em "Mais" (quando existe) e nas preferências do próprio perfil. A mesma tela escolhe os atalhos do Início (`RN-INI-ATALHO-001`). (decidido em 2026-12-10, APP-P-07) |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Reordenar os destinos (decidido em 2026-12-10, APP-P-07) | cobre | Unitário, Mockado, E2E | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |
| C02 Início fica fixo na primeira posição (decidido em 2026-12-10, APP-P-07) | cobre | Screenshot | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |
| C03 Mais de cinco destinos na barra | cobre | Unitário, Mockado | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |
| C04 Cinco destinos ou menos | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |
| C05 Destino atual dentro de "Mais" | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |
| C06 Gaveta mostra todos (decidido em 2026-12-10, APP-P-08) | cobre | Unitário, Mockado | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |
| C07 Restaurar a ordem padrão | cobre | Unitário, E2E | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |
| C08 A ordem é de cada membro | cobre | Unitário, E2E | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-APP-NAV-010] <título do cenário>`, para `grep -r RF-APP-NAV-010 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-APP-NAV-010.md](../../../../06-qualidade/validacoes/00-compartilhado/navegacao-principal/RF-APP-NAV-010.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-APP-NAV-010 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-APP-NAV-010` | `c19f3a2794f44f15` |
| Cenário | `A ordem é de cada membro` | `1093850e8902a914` |
| Cenário | `Cinco destinos ou menos` | `60856af1c360f8b5` |
| Cenário | `Destino atual dentro de "Mais"` | `2536f4ca1766b2df` |
| Cenário | `Gaveta mostra todos (decidido em 2026-12-10, APP-P-08)` | `b23054f95828a7da` |
| Cenário | `Início fica fixo na primeira posição (decidido em 2026-12-10, APP-P-07)` | `70fb6686223f6a03` |
| Cenário | `Mais de cinco destinos na barra` | `880e0a00a51142b6` |
| Cenário | `Reordenar os destinos (decidido em 2026-12-10, APP-P-07)` | `385106fae6b48cbf` |
| Cenário | `Restaurar a ordem padrão` | `05708024f5c2683a` |
| RN | `RN-APP-NAV-001` | `ed793803da8316fa` |
| RN | `RN-APP-NAV-002` | `73402bc0b4462379` |
| RN | `RN-APP-NAV-013` | `cb8054b35b19df22` |
| Tela | `compartilhado/NavegacaoPrincipal` | `277dd7c82ff9c878` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Componente `ActionDock` (novo); Componente `Avatar` (novo); Componente `Badge` (novo); Componente `Button` (novo); Componente `IconButton` (novo); Componente `ListItem` (novo); Componente `NavigationRail` (novo); Componente `SegmentedControl` (novo); Componente `Sheet` (novo); Componente `Snackbar` (novo); Componente `TabBar` (novo); Componente `TopBar` (novo); Tela `compartilhado/NavegacaoPrincipal` (novo) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-12 | base alterada; status implementada → a atualizar | Componente `NavigationRail` (1ef68b25→4feab192); Componente `Sheet` (893ee580→d93df143); Tela `compartilhado/NavegacaoPrincipal` (0902a098→6c0eaae2) |
| 2026-12-13 | base alterada | Tela `compartilhado/NavegacaoPrincipal` (6c0eaae2→97ced48c) |
| 2026-12-14 | base alterada | Componente `Checkbox` (novo); Tela `compartilhado/NavegacaoPrincipal` (97ced48c→2277e5bf) |
| 2026-12-16 | base alterada | Componente `ActionDock` (8b6041c4→d67f7589); Componente `Sheet` (d93df143→3bc0c698); Tela `compartilhado/NavegacaoPrincipal` (2277e5bf→5bd0f43f) |
| 2026-12-17 | base alterada | Componente `Chip` (novo); Componente `ProgressBar` (novo); Tela `compartilhado/NavegacaoPrincipal` (5bd0f43f→43a54089) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
| 2026-12-24 | base alterada | Componente `Chip` (e8dd6477→7b4bc821); Componente `Snackbar` (40edabe7→4043294f); Tela `compartilhado/NavegacaoPrincipal` (43a54089→8f563b47) |
| 2026-12-24 | base alterada | Tela `compartilhado/NavegacaoPrincipal` (8f563b47→277dd7c8) |
