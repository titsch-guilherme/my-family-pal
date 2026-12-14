---
id: ESP-RF-IDF-MEMBRO-005-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-MEMBRO-005
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: 50019e3cb3f4671c
atualizado: 2026-12-13
---

# RF-IDF-MEMBRO-005 · app-android — Uso do app pelo dependente com conta vinculada

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-MEMBRO-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-005--uso-do-app-pelo-dependente-com-conta-vinculada-decidido-em-2026-12-07-pq-026-revisto-em-2026-12-08) · capacidade `cadastro-de-membros` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como dependente com conta vinculada, quero ver meus dados e o cardápio da família, registrar meu progresso e ajustar minhas metas, objetivos e treinos, para cuidar da minha própria rotina junto com meu responsável.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | InicioDependente |
| Componentes do design system em `3-aprovado` | ✅ | 14 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-09 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:family` em `codigo/apps/app-android/feature/family/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/family/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: autorização `dependent` em todos os contratos.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [InicioDependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/InicioDependente/README.md) | `inicio`, `salvo`, `familia`, `editarMeta`, `semPermissao` | compact, medium, expanded, large | [InicioDependente.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/InicioDependente/InicioDependente.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| InicioDependente | compact | TabBar (inferior) (1 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| InicioDependente | medium | NavigationRail | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| InicioDependente | expanded | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| InicioDependente | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Card | [Card/app-android.md](../../../00-design-system/Card/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| InicioDependente | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| InicioDependente | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-4` | `MfpAvatar` | ✓ |
| InicioDependente | `mfp-badge` | `info` | `MfpBadge` | ✓ |
| InicioDependente | `mfp-banner` | `info` | `MfpBanner` | ✓ |
| InicioDependente | `mfp-button` | `lg`, `outline`, `primary`, `sm` | `MfpButton` | ✓ |
| InicioDependente | `mfp-card` | — | `MfpCard` | ✓ |
| InicioDependente | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| InicioDependente | `mfp-field` | `unit` | `MfpField` | ✓ |
| InicioDependente | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| InicioDependente | `mfp-list-item` | `compact` | `MfpListItem` | ✓ |
| InicioDependente | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| InicioDependente | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| InicioDependente | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| InicioDependente | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- InicioDependente: `.ini-grid`: gap 16px
- InicioDependente: `.ini-macros`: gap 8px · margin-top 12px
- InicioDependente: `.ini-macro`: border 1px solid var(--mfp-border-default) · border-radius 12px · padding 10px
- InicioDependente: `.ini-macro strong`: font 600 18px/1.2 "DM Sans"
- InicioDependente: `.ini-macro span`: font 400 12px/1.3 "DM Sans"

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-020** (2026-12-12): A tela InicioDependente fica para o módulo 07-inicio e será construída e capturada na implementação do Início. No módulo 01, o RF-IDF-MEMBRO-005 sai na auditoria como "adiado (DEC-020)": não bloqueia o gate e não conta como completo nem como parcial. Specs, registro e testes do RF continuam valendo. Retomar no iníci…
- **DEC-027** (2026-12-12): Módulo 03 não adia nada por dependência do módulo 01: RF-SAU-EXECUCAO-010, -OBJETIVO-007, -PROGRESSO-006 e -TREINO-008 usam as regras de dependente e permissão que já estão na `main`. Os estados de treino da InicioDependente seguem no módulo 07 (DEC-020) (D4)
- **DEC-106** (2026-12-13): **Catálogo de alimentos no Android (módulo 02).** (1) Os nomes de referência (categorias, alérgenos, dietas, nutrientes, medidas, restrições) e os alimentos de exemplo do fake saem dos mesmos arquivos do web por um gerador (`codigo/apps/app-android/scripts/generate-nutrition-data.ts`, rodado com `node` em `codigo/`)… _(vigente; confirmada pelo responsável em 2026-12-13 21:51 UTC (thread do projeto, "De acordo com as decisões"))_
- **DEC-109** (2026-12-13): **Cardápio no Android (módulo 02).** (1) `:feature:menu` deixa de ser exemplo: domínio com as regras do web (`mondayOf`, posição da semana, semana passada só leitura, avisos do serviço, porções de 0,5 a 3 em passos de 0,25, conflitos de restrição), porta `MenuGateway` com adaptador HTTP (contratos `GetWeeklyMenu`, `… _(vigente; confirmada pelo responsável em 2026-12-13 21:51 UTC (thread do projeto, "De acordo com as decisões"))_
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-151** (2026-12-13): Recarimbo mecânico do merge da main no PR 72 (DIV-150): as telas `Familia`, `FamiliaAdaptativa` e `InicioDependente`, o catálogo de textos e os dados de exemplo do 01 juntam o que a main aprovou (r14 e dependentes) com o item "Sobre o app" e o grupo `about` aprovados na r13; nenhuma mudança se sobrepõe nem cria esco…
- **DEC-210** (2026-12-13): (DEC-152 a DEC-169 e DEC-192 a DEC-209 são de outras threads.) **`pronto` do 01 recortado ao "Sobre o app".** O `auditoria_dev.py pronto 01-identidade-e-familia` falha em bloqueios anteriores à DEC-053 que não são da capacidade (matriz dos 136 cenários do módulo, 63 estados fora do roteiro, dados de exemplo do 01 in… _(vigente (confirmada por Guilherme em 2026-12-13: escolhida num cartão de decisão; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-212** (2026-12-13): O item "Sobre o app" na tela InicioDependente (`familia`) fica com a captura adiada como a própria tela (DEC-020, gatilho: início do módulo 07-inicio). O item é o mesmo da tela Família e é provado lá (estado `admin`, compact a large) e por teste de componente com o dependente vinculado _(vigente (confirmada por Guilherme em 2026-12-13: "Confirmo" no chat do projeto, 23:38 UTC; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-310** (2026-12-14): Módulo 07: não há tela aprovada do Início do adulto. Desenhar o protótipo `Inicio` em `05-design/telas/1-rascunho/inicio/` a partir do `Main.dc.html` arquivado e do padrão de cartões da InicioDependente (estados família nova, pilha de avisos, nada pendente, cartão com erro, sem conexão, carregando e sem atalhos; qua…
- **DEC-313** (2026-12-14): A InicioDependente (`RF-IDF-MEMBRO-005`, adiada pela `DEC-020`) é construída e capturada no fim da implementação do 07, depois do Início do adulto, num PR separado porque o RF é do módulo 01
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-MEMBRO-006` | Dependente nunca é administrador e nunca convida, adiciona, remove membros, altera papéis ou renomeia a família. |
| `RN-IDF-MEMBRO-007` | Dependente com conta vinculada: vê os próprios dados e o cardápio da família, registra o próprio progresso; altera as **próprias** metas, objetivos e treinos (revisto em 2026-12-08, revisão r01); não vê dados de saúde de outros membros; não sai da família por conta própria. No assistente, as mesmas permissões. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-003](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-AGENTE-SEG-009](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 O que o dependente vê | cobre | E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfMembro005Test.kt` |
| C02 O que o dependente faz | provável N/A | Mockado, E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfMembro005Test.kt` |
| C03 Responsável e dependente alteram o mesmo dado | cobre | E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfMembro005Test.kt` |
| C04 Dependente não altera dados de outros membros | cobre | E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfMembro005Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-MEMBRO-005] <título do cenário>`, para `grep -r RF-IDF-MEMBRO-005 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-MEMBRO-005.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/cadastro-de-membros/RF-IDF-MEMBRO-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-MEMBRO-005 --componentes id-fam,and,ios`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-MEMBRO-005` | `c2564eafd1b2f343` |
| Cenário | `Dependente não altera dados de outros membros` | `e953039f52717918` |
| Cenário | `O que o dependente faz` | `a426222dbf597999` |
| Cenário | `O que o dependente vê` | `3aca25b1f4f1767b` |
| Cenário | `Responsável e dependente alteram o mesmo dado` | `028937ec5ef57bef` |
| RN | `RN-IDF-MEMBRO-006` | `50658fc60dde69a1` |
| RN | `RN-IDF-MEMBRO-007` | `41f18b351d826e3b` |
| Tela | `identidade-e-familia/InicioDependente` | `775ed4c2e0026749` |
| Componente | `ActionDock` | `8b6041c420c15255` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `b02205848c0fef54` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `4feab1921408b8f9` |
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
| 2026-12-08 | criada | gerada a partir do RF aprovado |
| 2026-12-09 | status a fazer → em implementação |  |
| 2026-12-09 | status em implementação → em implementação |  |
| 2026-12-10 | base alterada; status em implementação → a atualizar | Componente `Field` (d0756c9f→d52ff7b1) |
| 2026-12-10 | status a atualizar → em implementação |  |
| 2026-12-11 | status em implementação → implementada |  |
| 2026-12-13 | base alterada; status implementada → a atualizar | Componente `NavigationRail` (1ef68b25→4feab192); Tela `identidade-e-familia/InicioDependente` (7cd4a63a→cc8e848b) |
| 2026-12-13 | status a atualizar → implementada |  |
| 2026-12-13 | base alterada; status implementada → a atualizar | Tela `identidade-e-familia/InicioDependente` (cc8e848b→775ed4c2) |
| 2026-12-13 | status a atualizar → implementada |  |
