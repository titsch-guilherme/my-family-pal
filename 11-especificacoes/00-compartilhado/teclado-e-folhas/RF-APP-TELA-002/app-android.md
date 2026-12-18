---
id: ESP-RF-APP-TELA-002-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-APP-TELA-002
componente: app-android
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/teclado-e-folhas/historias-de-usuario, 10-revisoes-de-requisitos/00-compartilhado]
afeta: [app-android]
base: 37e16adc1f210083
atualizado: 2026-12-17
---

# RF-APP-TELA-002 · app-android — Folha que fecha ao arrastar e acompanha o teclado

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-APP-TELA-002](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/teclado-e-folhas/historias-de-usuario/README.md#rf-app-tela-002--folha-que-fecha-ao-arrastar-e-acompanha-o-teclado) · capacidade `teclado-e-folhas` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero fechar uma folha arrastando para baixo e continuar vendo o que digito nela, para usar o app como os outros do meu celular.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-17-r15 (2026-12-17) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | TecladoEFolhas |
| Componentes do design system em `3-aprovado` | ✅ | 13 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: APP-P-12, APP-P-17 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:teclado-e-folhas` em `codigo/apps/app-android/feature/teclado-e-folhas/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/teclado-e-folhas/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [TecladoEFolhas](../../../../05-design/telas/3-aprovado/compartilhado/TecladoEFolhas/README.md) | `formulario`, `formularioTeclado`, `treinoTeclado`, `treinoTecladoIphone`, `folha`, `folhaArrastando`, `folhaTeclado` | compact, medium, expanded, large | [TecladoEFolhas.dc.html](../../../../05-design/telas/3-aprovado/compartilhado/TecladoEFolhas/TecladoEFolhas.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| TecladoEFolhas | compact | sem navegação | 1 | 3 colunas | botão de largura total | o próprio |
| TecladoEFolhas | medium | NavigationRail | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| TecladoEFolhas | expanded | NavigationRail (2 estado(s) diferem) | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| TecladoEFolhas | large | rail expandido (gaveta) (2 estado(s) diferem) | 1 | — | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| RestTimer | [RestTimer/app-android.md](../../../00-design-system/RestTimer/app-android.md) | 3-aprovado |
| SetRow | [SetRow/app-android.md](../../../00-design-system/SetRow/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| TecladoEFolhas | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| TecladoEFolhas | `mfp-avatar` | `tone-` | `MfpAvatar` | ✓ |
| TecladoEFolhas | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| TecladoEFolhas | `mfp-button` | `lg`, `primary`, `text` | `MfpButton` | ✓ |
| TecladoEFolhas | `mfp-checkbox` | `card` | `MfpCheckbox` | ✓ |
| TecladoEFolhas | `mfp-field` | — | `MfpField` | ✓ |
| TecladoEFolhas | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| TecladoEFolhas | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| TecladoEFolhas | `mfp-macro-split` | — | `MfpMacroSplit` | ✓ |
| TecladoEFolhas | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| TecladoEFolhas | `mfp-nutrition-facts` | — | `MfpNutritionFacts` | ✓ |
| TecladoEFolhas | `mfp-rest-timer` | — | `MfpRestTimer` | ✓ |
| TecladoEFolhas | `mfp-set-row` | `current`, `done` | `MfpSetRow` | ✓ |
| TecladoEFolhas | `mfp-set-table` | — | `MfpSetTable` | falta |
| TecladoEFolhas | `mfp-sheet` | — | `MfpSheet` | ✓ |
| TecladoEFolhas | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- TecladoEFolhas: `.kb`: gap 8px 6px · height 291px · padding 12px 6px 0
- TecladoEFolhas: `.kb span`: height 42px · border-radius 6px
- TecladoEFolhas: `.kb--num span`: height 46px
- TecladoEFolhas: `.kf-sheet-wrap .mfp-sheet`: width 100%
- TecladoEFolhas: `.kf-rest`: padding 8px 16px · border-radius 0
- TecladoEFolhas: `.kf-rest .mfp-rest-timer__center`: gap 12px
- TecladoEFolhas: `.kf-rest .mfp-rest-timer__time`: font-size 24px
- TecladoEFolhas: `.kf-rest .mfp-rest-timer__adjust`: min-height 44px
- TecladoEFolhas: `.kf-set`: font 400 14px/1.5 "DM Sans" · margin 0
- TecladoEFolhas: `.kf-sheet-wrap` (min-width: 840px): width 400px
- TecladoEFolhas: `.kf-sheet-wrap .mfp-sheet` (min-width: 840px): min-height 0 · max-height none · border-radius 28px 0 0 0
- TecladoEFolhas: `.kf-sheet-wrap .kb` (min-width: 840px): width var(--proto-w)
- TecladoEFolhas: `.kf-sheet-wrap .mfp-sheet:has(+ .kb)` (min-width: 840px): margin-bottom 291px
- TecladoEFolhas: `.sx-stack`: gap 12px · min-width 0
- TecladoEFolhas: `.sx-split`: gap 16px
- TecladoEFolhas: `.sx-dock`: gap 10px · width 100%
- TecladoEFolhas: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- TecladoEFolhas: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- TecladoEFolhas: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- TecladoEFolhas: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- TecladoEFolhas: `.sx-big`: margin 0 · font 600 34px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- TecladoEFolhas: `.sx-big small`: font 500 14px/1 "DM Sans"
- TecladoEFolhas: `.sx-row`: gap 12px
- TecladoEFolhas: `.kf-next`: padding 0 8px
- TecladoEFolhas: `.kf-next + .kb`: padding-top 4px · height 247px

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `tela-folha` | TecladoEFolhas `folha` | compact | — |
| `tela-folha-arrastando` | TecladoEFolhas `folhaArrastando` | compact | — |
| `tela-folha-teclado` | TecladoEFolhas `folhaTeclado` | compact | só evidência, sem nota |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-577** (2026-12-17): **PR 256: as 23 diferenças visuais do web não são aceitas.** Os protótipos do 00 são atualizados e voltam para aprovação antes do merge, e as três diferenças pequenas (fundo da seção atual na gaveta, largura do botão principal, lugar do membro recém-criado na lista) são corrigidas antes do merge
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-635** (2026-12-17): **Rodada r15 do módulo 00 aprovada, com a pergunta de descarte "Descartar o que você mudou?"** em todas as folhas, para texto digitado e para escolha trocada. Os botões continuam "Continuar editando" e "Descartar". Substitui só a pergunta da DEC-575

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-APP-TELA-004` | **Arrastar fecha a folha:** a folha inferior acompanha o dedo a partir da alça, do cabeçalho e do conteúdo quando ele está no topo. Solta depois do ponto de fechar do sistema, ou com um gesto rápido para baixo, ela fecha; antes disso, volta. No meio de um conteúdo rolado, arrastar rola o conteúdo. |
| `RN-APP-TELA-005` | **Comportamento do sistema:** o arrastar é o do componente do sistema (folha do Material 3 no Android, folha do SwiftUI no iOS), sem alça, limite ou animação próprios que mudem o gesto. No web em tela de toque, o componente Sheet segue a mesma regra. Folha lateral e diálogo não são arrastados. |
| `RN-APP-TELA-006` | **Quando a folha não fecha:** enquanto uma ação confirmada está sendo enviada, arrastar, tocar fora e voltar não fecham a folha. Com algo mudado e não salvo, fechar pede confirmação antes de descartar (decidido em 2026-12-17, APP-P-12). Vale para o que foi digitado e também para uma escolha trocada (opção, caixa de seleção, data) (decidido em 2026-12-17, PQ-368). Se a pessoa voltar ao valor de antes, nada mudou e a folha fecha direto. Folha em que tocar na opção já faz a ação não tem o que descartar. |
| `RN-APP-TELA-007` | **Folha com teclado:** a folha inteira sobe com o teclado, o campo e a ação dela continuam visíveis, e o que não couber rola por dentro. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/teclado-e-folhas/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-013](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-USAB-006](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0026](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0026-componentes-nativos-tematizados-por-plataforma.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Arrastar para fechar | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/teclado-e-folhas/src/test/kotlin/com/myfamilypal/feature/teclado-e-folhas/RfAppTela002Test.kt` |
| C02 Desistir de arrastar | cobre | Mockado | `codigo/apps/app-android/feature/teclado-e-folhas/src/test/kotlin/com/myfamilypal/feature/teclado-e-folhas/RfAppTela002Test.kt` |
| C03 Folha com conteúdo rolado | cobre | Mockado | `codigo/apps/app-android/feature/teclado-e-folhas/src/test/kotlin/com/myfamilypal/feature/teclado-e-folhas/RfAppTela002Test.kt` |
| C04 Campo dentro da folha | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/teclado-e-folhas/src/test/kotlin/com/myfamilypal/feature/teclado-e-folhas/RfAppTela002Test.kt` |
| C05 Enviando | cobre | Mockado | `codigo/apps/app-android/feature/teclado-e-folhas/src/test/kotlin/com/myfamilypal/feature/teclado-e-folhas/RfAppTela002Test.kt` |
| C06 Alteração não salva | cobre | Mockado | `codigo/apps/app-android/feature/teclado-e-folhas/src/test/kotlin/com/myfamilypal/feature/teclado-e-folhas/RfAppTela002Test.kt` |
| C07 Fechar sem arrastar | cobre | Mockado | `codigo/apps/app-android/feature/teclado-e-folhas/src/test/kotlin/com/myfamilypal/feature/teclado-e-folhas/RfAppTela002Test.kt` |
| C08 Só uma escolha mudou | cobre | Mockado | `codigo/apps/app-android/feature/teclado-e-folhas/src/test/kotlin/com/myfamilypal/feature/teclado-e-folhas/RfAppTela002Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-APP-TELA-002] <título do cenário>`, para `grep -r RF-APP-TELA-002 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-APP-TELA-002.md](../../../../06-qualidade/validacoes/00-compartilhado/teclado-e-folhas/RF-APP-TELA-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-APP-TELA-002 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 00-compartilhado --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-APP-TELA-002` | `8ca19abf7a5601f0` |
| Cenário | `Alteração não salva` | `e63ee4f74ccfb900` |
| Cenário | `Arrastar para fechar` | `727820a1770bd73c` |
| Cenário | `Campo dentro da folha` | `ad0738aebf23e815` |
| Cenário | `Desistir de arrastar` | `f8c38f55e657be8e` |
| Cenário | `Enviando` | `59f66da9c85cb140` |
| Cenário | `Fechar sem arrastar` | `1761a293049fafa7` |
| Cenário | `Folha com conteúdo rolado` | `63fecb2c76f88901` |
| Cenário | `Só uma escolha mudou` | `cc1bd0ffa6f76c77` |
| RN | `RN-APP-TELA-004` | `6fca334e0ab01e3c` |
| RN | `RN-APP-TELA-005` | `3454b726c8d26229` |
| RN | `RN-APP-TELA-006` | `b44c2e2af0ef3569` |
| RN | `RN-APP-TELA-007` | `1576c09961fa6275` |
| Tela | `compartilhado/TecladoEFolhas` | `f256488a366ea20c` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `RestTimer` | `863e1849bde4e57a` |
| Componente | `SetRow` | `7ca14cadeb36cf5c` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-16 | criada | gerada a partir do RF aprovado |
| 2026-12-17 | base alterada | Cenário `Só uma escolha mudou` (novo); Componente `Banner` (novo); Componente `Checkbox` (novo); RN `RN-APP-TELA-006` (7fc1cea9→b44c2e2a); Tela `compartilhado/TecladoEFolhas` (dbe1f52b→f256488a) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
| 2026-12-17 | base alterada | Componente `RestTimer` (14d6d037→863e1849); Componente `SetRow` (9b27b89f→7ca14cad) |
