---
id: ESP-RF-APP-DADOS-001-app-android
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: thread do lote 1 (Android)
rf: RF-APP-DADOS-001
componente: app-android
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario, 10-revisoes-de-requisitos/00-compartilhado]
afeta: [app-android]
base: 425e741bf1560fee
atualizado: 2026-12-17
---

# RF-APP-DADOS-001 · app-android — Abrir com o que está guardado e atualizar sozinho

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-APP-DADOS-001](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario/README.md#rf-app-dados-001--abrir-com-o-que-está-guardado-e-atualizar-sozinho) · capacidade `dados-e-conexao` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero que a tela mostre na hora o que eu já tinha visto e se atualize sozinha, para não esperar a rede para ver minhas informações.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-14-r11 (2026-12-14) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | DadosEConexao |
| Componentes do design system em `3-aprovado` | ✅ | 13 componentes |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:dados-e-conexao` em `codigo/apps/app-android/feature/dados-e-conexao/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/dados-e-conexao/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [DadosEConexao](../../../../05-design/telas/3-aprovado/compartilhado/DadosEConexao/README.md) | `guardado`, `atualizando`, `primeiraVez`, `voltouDaCriacao`, `puxando`, `meioDaLista`, `atualizado`, `semConexao`, `puxarSemConexao`, `acaoIndisponivel` | compact, medium, expanded, large | [DadosEConexao.dc.html](../../../../05-design/telas/3-aprovado/compartilhado/DadosEConexao/DadosEConexao.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| DadosEConexao | compact | TabBar (inferior) | 1 | — | botão de largura total | o próprio |
| DadosEConexao | medium | NavigationRail | 1 | — | botão alinhado ao fim | o próprio |
| DadosEConexao | expanded | NavigationRail (1 estado(s) diferem) | 2 (lado a lado) | 2 colunas | botão alinhado ao fim | o próprio |
| DadosEConexao | large | rail expandido (gaveta) (2 estado(s) diferem) | 2 (lado a lado) | 2 colunas | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-android.md](../../../00-design-system/ProgressBar/app-android.md) | 3-aprovado |
| Skeleton | [Skeleton/app-android.md](../../../00-design-system/Skeleton/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| DadosEConexao | `mfp-action-dock` | `with-tabbar` | `MfpActionDock` | ✓ |
| DadosEConexao | `mfp-avatar` | `tone-` | `MfpAvatar` | ✓ |
| DadosEConexao | `mfp-badge` | `info`, `success`, `warning` | `MfpBadge` | ✓ |
| DadosEConexao | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| DadosEConexao | `mfp-button` | `lg`, `primary` | `MfpButton` | ✓ |
| DadosEConexao | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| DadosEConexao | `mfp-icon-button` | — | `MfpIconButton` | ✓ |
| DadosEConexao | `mfp-list-item` | — | `MfpListItem` | ✓ |
| DadosEConexao | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| DadosEConexao | `mfp-progress` | `indeterminate` | `MfpProgressBar` | ✓ |
| DadosEConexao | `mfp-skeleton` | — | `MfpSkeleton` | ✓ |
| DadosEConexao | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| DadosEConexao | `mfp-spinner` | — | `MfpSpinner` | ✓ |
| DadosEConexao | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| DadosEConexao | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- DadosEConexao: `.data-pull`: padding 4px 0 0
- DadosEConexao: `.data-pull__puck`: width 40px · height 40px · border-radius 999px
- DadosEConexao: `.data-progress-slot`: height 0 · margin 0 16px
- DadosEConexao: `.data-ld`: gap 24px
- DadosEConexao: `.data-scrolled .mfp-list`: margin-top -40px
- DadosEConexao: `.data-about`: margin-top 12px
- DadosEConexao: `.data-about` (min-width: 840px): margin-top 0

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `dados-guardado` | DadosEConexao `guardado` | compact | — |
| `dados-primeira-vez` | DadosEConexao `primeiraVez` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-031** (2026-12-12): A navegação principal e os estados de dados e conexão do `00-compartilhado` têm protótipos próprios (`compartilhado/NavegacaoPrincipal` e `compartilhado/DadosEConexao`, aprovados na rodada r05), que são a referência das specs, da implementação e das capturas desses RFs; as telas do módulo 01 continuam aprovadas sem…
- **DEC-042** (2026-12-12): (Numerada como DEC-042 porque DEC-037 a DEC-041 são do módulo 03.) Fechamento visual do `00-compartilhado`. (1) Exceção de aderência para as capturas novas do PR 47 (selo, seções, dependente, atualizar e sem conexão no iOS), com a mesma causa da DEC-035: o conteúdo de Família ou da área dentro da moldura difere do e… _(vigente; voltou do arquivo em 2026-12-16 (DEC-475))_
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-170** (2026-12-13): Fechamento visual do módulo 01 depois da rodada r14 (protótipos Familia e FamiliaAdaptativa). (1) **Causa corrigida no código, não exceção:** a faixa de 4 dp do indicador discreto de atualização (DadosEConexao) ocupava espaço acima de toda tela de dados no Android e no iOS e empurrava o conteúdo 4 dp para baixo; ago…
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
| `RN-APP-DADOS-001` | **Offline first para exibir:** toda tela com dados do usuário ou da família abre com o que está guardado no aparelho e atualiza em segundo plano. A atualização substitui o conteúdo sem tirar a rolagem do lugar. |
| `RN-APP-DADOS-002` | No `web-app`, os dados ficam só na memória da aba (nada de saúde guardado no navegador); voltar a uma tela na mesma aba usa esses dados, e recarregar busca de novo. |
| `RN-APP-DADOS-007` | **Esqueleto com brilho no primeiro carregamento:** em **toda tela com dados, nas três plataformas**, quando não há nada guardado, ela desenha o esqueleto do próprio conteúdo (componente Skeleton), com o layout real em cada tamanho de tela, no lugar do indicador genérico. O esqueleto só aparece se os dados demoram mais de 300 ms, nunca cobre dados já mostrados (atualizar continua com o ProgressBar no topo), fica parado com "reduzir movimento" e anuncia ao leitor de tela, uma vez, o que está carregando. Se a busca falha, sai e entra o estado de erro. O formato de cada tela está em [Esqueleto por tela](../README.md#esqueleto-por-tela); indicador circular, barra de progresso e texto "Carregando" não valem como primeiro carregamento. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-DISP-007](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `REV-006` ADR-0042 (offline first para leitura, online first para ações) e os RFs `RF-APP-DADOS-001`.

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Abrir com o que está guardado | cobre | Unitário, Mockado, E2E | `codigo/apps/app-android/feature/dados-e-conexao/src/test/kotlin/com/myfamilypal/feature/dados-e-conexao/RfAppDados001Test.kt` |
| C02 Primeira vez no aparelho | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/dados-e-conexao/src/test/kotlin/com/myfamilypal/feature/dados-e-conexao/RfAppDados001Test.kt` |
| C03 Primeira vez com movimento reduzido | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/dados-e-conexao/src/test/kotlin/com/myfamilypal/feature/dados-e-conexao/RfAppDados001Test.kt` |
| C04 Carga rápida não pisca | cobre | Unitário | `codigo/apps/app-android/feature/dados-e-conexao/src/test/kotlin/com/myfamilypal/feature/dados-e-conexao/RfAppDados001Test.kt` |
| C05 Navegador | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/dados-e-conexao/src/test/kotlin/com/myfamilypal/feature/dados-e-conexao/RfAppDados001Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-APP-DADOS-001] <título do cenário>`, para `grep -r RF-APP-DADOS-001 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-APP-DADOS-001.md](../../../../06-qualidade/validacoes/00-compartilhado/dados-e-conexao/RF-APP-DADOS-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-APP-DADOS-001 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 00-compartilhado --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-APP-DADOS-001` | `09e1c5cfac94c8a0` |
| Cenário | `Abrir com o que está guardado` | `cc8139db5424ad86` |
| Cenário | `Carga rápida não pisca` | `a05590a583541f88` |
| Cenário | `Navegador` | `ac0053ed22ef10bb` |
| Cenário | `Primeira vez com movimento reduzido` | `ba1ff0088b745f69` |
| Cenário | `Primeira vez no aparelho` | `4a249b71b46a019a` |
| RN | `RN-APP-DADOS-001` | `6e5e995beb3f6350` |
| RN | `RN-APP-DADOS-002` | `a60f50837ce2ae90` |
| RN | `RN-APP-DADOS-007` | `41b7043c50e595a9` |
| Tela | `compartilhado/DadosEConexao` | `b1fbc59349abd50b` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `Skeleton` | `8c231d77db883013` |
| Componente | `Snackbar` | `40edabe787a2d1cc` |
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
| 2026-12-12 | base alterada | Componente `ActionDock` (novo); Componente `Avatar` (novo); Componente `Badge` (novo); Componente `Banner` (novo); Componente `Button` (novo); Componente `IconButton` (novo); Componente `ListItem` (novo); Componente `NavigationRail` (novo); Componente `ProgressBar` (novo); Componente `Snackbar` (novo); Componente `TabBar` (novo); Componente `TopBar` (novo); Tela `compartilhado/DadosEConexao` (novo) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-12 | base alterada; status implementada → a atualizar | Componente `NavigationRail` (1ef68b25→4feab192); Tela `compartilhado/DadosEConexao` (400ab36f→bfce812c) |
| 2026-12-14 | base alterada | Cenário `Carga rápida não pisca` (novo); Cenário `Primeira vez com movimento reduzido` (novo); Cenário `Primeira vez no aparelho` (9ad3a79e→4a249b71); Componente `Skeleton` (novo); RF `RF-APP-DADOS-001` (33dfdbdd→09e1c5cf); RN `RN-APP-DADOS-007` (novo); Tela `compartilhado/DadosEConexao` (bfce812c→814a2beb) |
| 2026-12-14 | status a atualizar → em implementação | thread do lote 1 (Android) |
| 2026-12-16 | base alterada; status em implementação → a atualizar | Componente `ActionDock` (8b6041c4→d67f7589); Componente `Skeleton` (c8647067→8c231d77); RN `RN-APP-DADOS-007` (04628a49→41b7043c); Tela `compartilhado/DadosEConexao` (814a2beb→6ebdc280) |
| 2026-12-17 | base alterada | Tela `compartilhado/DadosEConexao` (6ebdc280→b1fbc593) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
