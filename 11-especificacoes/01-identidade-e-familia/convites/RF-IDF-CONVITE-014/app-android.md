---
id: ESP-RF-IDF-CONVITE-014-app-android
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-CONVITE-014
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: 181e2edd3d0785eb
atualizado: 2026-12-14
---

# RF-IDF-CONVITE-014 · app-android — Convite de vínculo de conta Google a perfil de dependente

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-CONVITE-014](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-014--convite-de-vínculo-de-conta-google-a-perfil-de-dependente) · capacidade `convites` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como responsável, quero enviar um convite para a conta Google do dependente, para que ele entre com a própria conta enquanto eu continuo gerenciando o perfil.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | AceitarConvite, Dependente |
| Componentes do design system em `3-aprovado` | ✅ | 14 componentes |
| Fluxos em `3-aprovado` | ✅ | 03-aceitar-convite |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-16 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:family` em `codigo/apps/app-android/feature/family/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/family/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateAccountLinkInvite` | envia (`POST`, com `Idempotency-Key` por tentativa) | [CreateAccountLinkInvite.v1.json](../../../../codigo/contratos/family/commands/CreateAccountLinkInvite.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `CMD-AcceptInvite` | envia (`POST`, com `Idempotency-Key` por tentativa) | [AcceptInvite.v1.json](../../../../codigo/contratos/family/commands/AcceptInvite.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [AceitarConvite](../../../../05-design/telas/3-aprovado/identidade-e-familia/AceitarConvite/README.md) | `carregando`, `valido`, `validoComSenha`, `validoConectado`, `indisponivel`, `jaMembro`, `outraFamilia`, `trocarConfirmar`, `trocarUnicoAdulto`, `saidaBloqueada`, `vinculo`, `vinculoContaEmFamilia`, `erroRede` | compact, medium, expanded, large | [AceitarConvite.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/AceitarConvite/AceitarConvite.dc.html) | 3-aprovado |
| [Dependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/Dependente/README.md) | `criado`, `semConta`, `vinculoPendente`, `vinculada`, `confirmarCancelarVinculo`, `confirmarDesvincular`, `confirmarConverter`, `confirmarRemover`, `editarNome` | compact, medium, expanded, large | [Dependente.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/Dependente/Dependente.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| AceitarConvite | compact | sem navegação | 1 | — | — | o próprio |
| AceitarConvite | medium | sem navegação | 1 | — | — | o próprio |
| AceitarConvite | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| AceitarConvite | large | sem navegação | 2 (lado a lado) | — | — | o próprio |
| Dependente | compact | sem navegação | 1 | — | — | o próprio |
| Dependente | medium | NavigationRail | 1 | — | — | o próprio |
| Dependente | expanded | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |
| Dependente | large | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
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
| ProgressBar | [ProgressBar/app-android.md](../../../00-design-system/ProgressBar/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| AceitarConvite | `mfp-avatar` | `placeholder`, `tone-1`, `tone-4`, `xl` | `MfpAvatar` | ✓ |
| AceitarConvite | `mfp-avatar-stack` | — | `MfpAvatarStack` | ✓ |
| AceitarConvite | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| AceitarConvite | `mfp-button` | `block`, `danger`, `google`, `lg`, `outline`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| AceitarConvite | `mfp-dialog` | — | `MfpDialog` | ✓ |
| AceitarConvite | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| AceitarConvite | `mfp-link` | — | `MfpLink` | falta |
| AceitarConvite | `mfp-progress` | `indeterminate` | `MfpProgressBar` | ✓ |
| Dependente | `mfp-avatar` | `lg`, `tone-4` | `MfpAvatar` | ✓ |
| Dependente | `mfp-badge` | `info`, `success`, `warning` | `MfpBadge` | ✓ |
| Dependente | `mfp-button` | `block`, `danger`, `outline`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| Dependente | `mfp-card` | — | `MfpCard` | ✓ |
| Dependente | `mfp-dialog` | — | `MfpDialog` | ✓ |
| Dependente | `mfp-field` | — | `MfpField` | ✓ |
| Dependente | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Dependente | `mfp-list-item` | `compact` | `MfpListItem` | ✓ |
| Dependente | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Dependente | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Dependente | `mfp-top-bar` | — | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- AceitarConvite: `.accept-hero`: gap 20px
- AceitarConvite: `.accept-hero .mfp-avatar--xl`: font-size 28px
- AceitarConvite: `.accept-loading .mfp-progress`: border-radius 0 · height 4px

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `dependente` | Dependente `semConta` | compact | em expanded segue FamiliaAdaptativa, large segue FamiliaAdaptativa |
| `aceitar-convite` | AceitarConvite `valido` | compact | — |

**Fluxos:** [03-aceitar-convite](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/03-aceitar-convite/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-002** (2026-12-11): Família e perfis de membro em `expanded` e `large` (tablet e web) seguem o **FamiliaAdaptativa** (lista à esquerda, perfil à direita, gaveta da navegação no `large`), e a auditoria compara esses tamanhos com ele. As telas avulsas (PerfilAdulto, MembroPendente, Dependente) valem para `compact` e `medium`
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-106** (2026-12-13): **Catálogo de alimentos no Android (módulo 02).** (1) Os nomes de referência (categorias, alérgenos, dietas, nutrientes, medidas, restrições) e os alimentos de exemplo do fake saem dos mesmos arquivos do web por um gerador (`codigo/apps/app-android/scripts/generate-nutrition-data.ts`, rodado com `node` em `codigo/`)… _(vigente; confirmada pelo responsável em 2026-12-13 21:51 UTC (thread do projeto, "De acordo com as decisões"))_
- **DEC-109** (2026-12-13): **Cardápio no Android (módulo 02).** (1) `:feature:menu` deixa de ser exemplo: domínio com as regras do web (`mondayOf`, posição da semana, semana passada só leitura, avisos do serviço, porções de 0,5 a 3 em passos de 0,25, conflitos de restrição), porta `MenuGateway` com adaptador HTTP (contratos `GetWeeklyMenu`, `… _(vigente; confirmada pelo responsável em 2026-12-13 21:51 UTC (thread do projeto, "De acordo com as decisões"))_
- **DEC-110** (2026-12-13): **Leitor de código de barras no Android (módulo 02).** (1) O leitor fica dentro de "Adicionar alimento", como os estados `leitor`, `digitarCodigo` e `naoEncontrado` do protótipo, e mantém a refeição escolhida; o chip "Código de barras" abre o leitor (RF-ALI-DIARIO-004, RF-ALI-ALIMENTO-002 e -008 no app). (2) CameraX… _(vigente; confirmada pelo responsável em 2026-12-13 21:51 UTC (thread do projeto, "De acordo com as decisões"))_
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-210** (2026-12-13): (DEC-152 a DEC-169 e DEC-192 a DEC-209 são de outras threads.) **`pronto` do 01 recortado ao "Sobre o app".** O `auditoria_dev.py pronto 01-identidade-e-familia` falha em bloqueios anteriores à DEC-053 que não são da capacidade (matriz dos 136 cenários do módulo, 63 estados fora do roteiro, dados de exemplo do 01 in… _(vigente (confirmada por Guilherme em 2026-12-13: escolhida num cartão de decisão; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-351** (2026-12-14): **Telas do login por e-mail e senha aprovadas (r26 do 01).** Telas 15 LoginComSenha (tela 1 com o toggle ligado), 16 CriarConta (com aceite dos termos), 17 CodigoEmail, 18 EsqueciSenha e 19 TrocarSenha, e os estados `proprioComSenha` (PerfilAdulto) e `validoComSenha` (AceitarConvite). Depois do código, o app entra c…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-CONVITE-001` | Convite é um link que permite **(a)** a um adulto entrar na família como membro, ou **(b)** vincular uma conta Google a um perfil de dependente (convite de vínculo). Só administradores criam, compartilham, cancelam e renovam convites de adulto; convites de vínculo são criados pelo responsável pelo dependente (qualquer adulto ativo, `RN-IDF-MEMBRO-004`, revisto em 2026-12-13, DIV-015). |
| `RN-IDF-CONVITE-016` | Convite de vínculo: criado só pelo responsável e só para perfil de dependente sem conta vinculada; aceito apenas por conta Google que não participa de família. Após o aceite, a conta entra no perfil do dependente, que continua gerenciado (`RN-IDF-MEMBRO-005`). Contas de dependentes (ex.: supervisionadas) só entram por esse caminho. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-003](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-SEG-014](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0023](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0023-convites-por-link-universal-e-deferred-deep-link.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Criar convite de vínculo | cobre | Mockado, E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfConvite014Test.kt` |
| C02 Aceitar convite de vínculo | cobre | E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfConvite014Test.kt` |
| C03 Conta já participa de família | cobre | E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfConvite014Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-CONVITE-014] <título do cenário>`, para `grep -r RF-IDF-CONVITE-014 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-CONVITE-014.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/convites/RF-IDF-CONVITE-014.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-CONVITE-014 --componentes id-fam,and,ios`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-CONVITE-014` | `92be2d952a776cb6` |
| Cenário | `Aceitar convite de vínculo` | `92ef55f542d9b867` |
| Cenário | `Conta já participa de família` | `a2bd61edf0411f2e` |
| Cenário | `Criar convite de vínculo` | `d59575cbdcb33ba8` |
| RN | `RN-IDF-CONVITE-001` | `da77a896575af413` |
| RN | `RN-IDF-CONVITE-016` | `71c2322f21dca027` |
| Contrato | `codigo/contratos/family/commands/AcceptInvite.v1.json` | `232c24422c7c1ae9` |
| Contrato | `codigo/contratos/family/commands/CreateAccountLinkInvite.v1.json` | `7ce058333fc92f14` |
| Contrato | `codigo/contratos/family/events/AccountLinkedToMember.v1.json` | `3738b24f5a6c202f` |
| Tela | `identidade-e-familia/AceitarConvite` | `8e8304c384f8a8a0` |
| Tela | `identidade-e-familia/Dependente` | `b95613b41e591c9c` |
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
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `Sheet` | `d93df14393e5f570` |
| Componente | `Snackbar` | `40edabe787a2d1cc` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Fluxo | `identidade-e-familia/03-aceitar-convite` | `d0a130564255ab73` |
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
| 2026-12-10 | base alterada; status em implementação → a atualizar | Componente `Field` (d0756c9f→d52ff7b1); Tela `identidade-e-familia/AceitarConvite` (7ac20c14→d67a1e89); Tela `identidade-e-familia/Dependente` (2a7d5478→b95613b4) |
| 2026-12-10 | status a atualizar → em implementação |  |
| 2026-12-11 | status em implementação → implementada |  |
| 2026-12-13 | base alterada; status implementada → a atualizar | Componente `NavigationRail` (1ef68b25→4feab192); Componente `Sheet` (893ee580→d93df143); RN `RN-IDF-CONVITE-001` (33d4f34c→da77a896) |
| 2026-12-13 | status a atualizar → implementada |  |
| 2026-12-14 | base alterada; status implementada → a atualizar | Tela `identidade-e-familia/AceitarConvite` (d67a1e89→8e8304c3) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/family/commands/AcceptInvite.v1.json` (e1b297f5→232c2442) |
