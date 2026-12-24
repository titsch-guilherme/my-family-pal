---
id: ESP-RF-ONB-MODULOS-001-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ONB-MODULOS-001
componente: app-android
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos/historias-de-usuario, 10-revisoes-de-requisitos/09-onboarding]
afeta: [app-android]
base: e0cc7b8cd2b03cbd
atualizado: 2026-12-24
---

# RF-ONB-MODULOS-001 · app-android — Ver a apresentação na primeira abertura

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ONB-MODULOS-001](../../../../01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos/historias-de-usuario/README.md#rf-onb-modulos-001--ver-a-apresentação-na-primeira-abertura) · capacidade `apresentacao-dos-modulos` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como pessoa que acabou de instalar o app, quero conhecer cada módulo num fluxo curto e animado, para saber o que o app faz antes de começar.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r01 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | ApresentacaoModulos |
| Componentes do design system em `3-aprovado` | ✅ | 5 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ONB-P-01 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:apresentacao-dos-modulos` em `codigo/apps/app-android/feature/apresentacao-dos-modulos/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/apresentacao-dos-modulos/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [ApresentacaoModulos](../../../../05-design/telas/3-aprovado/onboarding/ApresentacaoModulos/README.md) | `boasVindas`, `familia`, `alimentacao`, `saude`, `tarefas`, `assistente`, `continuar`, `novidade`, `novidades`, `acumuladas`, `moduloNovo`, `movimentoReduzido`, `letraGrande`, `celularPequeno` | compact, medium, expanded, large | [ApresentacaoModulos.dc.html](../../../../05-design/telas/3-aprovado/onboarding/ApresentacaoModulos/ApresentacaoModulos.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| ApresentacaoModulos | compact | sem navegação | 1 | — | — | o próprio |
| ApresentacaoModulos | medium | sem navegação | 1 | — | — | o próprio |
| ApresentacaoModulos | expanded | sem navegação | 1 | — | — | o próprio |
| ApresentacaoModulos | large | sem navegação | 1 | — | — | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ModuleScene | [ModuleScene/app-android.md](../../../00-design-system/ModuleScene/app-android.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-android.md](../../../00-design-system/ProgressBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| ApresentacaoModulos | `mfp-badge` | `success` | `MfpBadge` | ✓ |
| ApresentacaoModulos | `mfp-button` | `block`, `lg`, `primary`, `text` | `MfpButton` | ✓ |
| ApresentacaoModulos | `mfp-icon-button` | — | `MfpIconButton` | ✓ |
| ApresentacaoModulos | `mfp-module-scene` | `still` | `MfpModuleScene` | falta |
| ApresentacaoModulos | `mfp-progress` | — | `MfpProgressBar` | ✓ |
| ApresentacaoModulos | `mfp-progress-label` | — | `MfpProgressLabel` | falta |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- ApresentacaoModulos: `.onb`: min-height 0
- ApresentacaoModulos: `.onb__bar`: min-height 64px · padding 12px 12px 4px
- ApresentacaoModulos: `.onb__main`: min-height 0 · gap 20px · padding 8px 24px 16px
- ApresentacaoModulos: `.onb__art`: min-height 96px · padding 16px · border-radius 28px
- ApresentacaoModulos: `.onb__art svg`: width 100% · height 100% · min-height 0 · max-width 420px
- ApresentacaoModulos: `.onb__text`: gap 12px
- ApresentacaoModulos: `.onb__kicker`: gap 8px · min-height 22px · font 700 14px/1.3 "DM Sans" · margin 0
- ApresentacaoModulos: `.onb__news`: margin 0 · padding 0 · gap 16px
- ApresentacaoModulos: `.onb__news li`: gap 4px
- ApresentacaoModulos: `.onb__foot`: gap 16px · padding 12px 24px 28px
- ApresentacaoModulos: `.onb--large-text .mfp-text-display`: font-size 60px
- ApresentacaoModulos: `.onb--large-text .mfp-text-body`: font-size 30px
- ApresentacaoModulos: `.onb--large-text .onb__kicker`: font-size 26px
- ApresentacaoModulos: `.onb__main, .onb__foot` (min-width: 600px): width 100% · max-width 560px · margin-inline auto
- ApresentacaoModulos: `.onb__main` (min-width: 600px): gap 28px
- ApresentacaoModulos: `.onb__art` (min-width: 600px): padding 24px
- ApresentacaoModulos: `.onb__art` (min-width: 840px): height auto · margin 24px 0 24px 24px
- ApresentacaoModulos: `.onb__art svg` (min-width: 840px): max-width 520px
- ApresentacaoModulos: `.onb__text` (min-width: 840px): max-height 100% · padding 16px 48px · max-width 520px
- ApresentacaoModulos: `.onb__bar` (min-width: 840px): padding 24px 24px 0 36px
- ApresentacaoModulos: `.onb__foot` (min-width: 840px): max-width 520px · margin 0 · padding 12px 48px 48px

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/09-onboarding/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `apresentacao-boas-vindas` | ApresentacaoModulos `boasVindas` | compact | — |
| `apresentacao-tarefas` | ApresentacaoModulos `tarefas` | compact | — |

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
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-1160** (2026-12-23): (Faixa DEC-1160 a DEC-1179 para a thread do passivo de E2E.) **O PR 467 entra na `main` com o visual do Android da Alimentação abaixo de 95%**, como exceção ao portão G0 só para este PR. Os bloqueios do `gate` são todos de aderência ao protótipo; os de teste, caso, captura e pacote continuam valendo. Nenhuma captura…
- **DEC-1373** (2026-12-24): **Rodada r01 do módulo 09 aprovada inteira:** 13 RFs com os casos de teste, 3 capacidades, o artefato `apresentacoes`, ADR-0091, as sugestões ONB-P-01 a ONB-P-09, a tela ApresentacaoModulos, o componente ModuleScene e o fluxo 01. Com a auditoria de requisitos passando, a implementação pode começar
- **DEC-1374** (2026-12-24): **Textos do onboarding que a rodada não tinha em en-US:** "Get to know the app" (Conheça o app), "Tour progress" (Progresso da apresentação), "What changed here" (O que mudou por aqui) e "New in {module}" também quando há várias novidades. O nome do módulo é o da navegação, então Alimentação é "Food" em en-US
- **DEC-1376** (2026-12-24): **No celular, a cena da apresentação ocupa menos espaço, para o texto inteiro aparecer sem rolar.** Pedido do responsável. Regra: 40% da área entre a barra do topo e o rodapé, até 240; se o texto não couber, a cena encolhe até 96, e só depois disso a área rola. A partir de 600 de largura, a altura de 380 continua e…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ONB-MODULOS-001` | A apresentação abre por cima do **Início**, na primeira vez em que ele aparece em cada abertura do app, quando há pelo menos um módulo pendente. Nunca antes da entrada na conta, do aceite de convite ou da criação da família. (decidido em 2026-12-24, ONB-P-01) |
| `RN-ONB-MODULOS-003` | Só têm página os módulos **disponíveis** para a pessoa naquele canal, pela mesma lista que monta a navegação (`RN-APP-NAV-001`). Módulo não liberado não aparece nem como "em breve". (decidido em 2026-12-24, ONB-P-07) |
| `RN-ONB-MODULOS-004` | A ordem das páginas e os textos vêm do artefato [apresentacoes](../../../../_artefatos/apresentacoes/README.md): boas-vindas, Família, Alimentação, Saúde, Tarefas e calendário, Assistente. A ordem da navegação escolhida pelo membro não muda a da apresentação. As boas-vindas só aparecem quando o aparelho não tem registro nenhum, ou ao rever. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-015](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-DESEMP-005](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0091](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0091-apresentacao-empacotada-e-registro-no-aparelho.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Primeira abertura depois de criar a família | cobre | Unitário, Screenshot, E2E | `codigo/apps/app-android/feature/apresentacao-dos-modulos/src/test/kotlin/com/myfamilypal/feature/apresentacao-dos-modulos/RfOnbModulos001Test.kt` |
| C02 Quem entra por convite | cobre | Mockado, E2E | `codigo/apps/app-android/feature/apresentacao-dos-modulos/src/test/kotlin/com/myfamilypal/feature/apresentacao-dos-modulos/RfOnbModulos001Test.kt` |
| C03 Antes de entrar na conta | cobre | Mockado, E2E | `codigo/apps/app-android/feature/apresentacao-dos-modulos/src/test/kotlin/com/myfamilypal/feature/apresentacao-dos-modulos/RfOnbModulos001Test.kt` |
| C04 Só módulos disponíveis | cobre | Unitário | `codigo/apps/app-android/feature/apresentacao-dos-modulos/src/test/kotlin/com/myfamilypal/feature/apresentacao-dos-modulos/RfOnbModulos001Test.kt` |
| C05 Sem conexão | cobre | Mockado | `codigo/apps/app-android/feature/apresentacao-dos-modulos/src/test/kotlin/com/myfamilypal/feature/apresentacao-dos-modulos/RfOnbModulos001Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ONB-MODULOS-001] <título do cenário>`, para `grep -r RF-ONB-MODULOS-001 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ONB-MODULOS-001.md](../../../../06-qualidade/validacoes/09-onboarding/apresentacao-dos-modulos/RF-ONB-MODULOS-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ONB-MODULOS-001 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ONB-MODULOS-001` | `1e2cb550dc1b48f9` |
| Cenário | `Antes de entrar na conta` | `446d379d0f98a4d6` |
| Cenário | `Primeira abertura depois de criar a família` | `353ae090ea72a632` |
| Cenário | `Quem entra por convite` | `20b7b2e0a121b68f` |
| Cenário | `Sem conexão` | `634eafa4eb15a437` |
| Cenário | `Só módulos disponíveis` | `893f2a810633e935` |
| RN | `RN-ONB-MODULOS-001` | `71b4a371de8a9772` |
| RN | `RN-ONB-MODULOS-003` | `4f8dd48886be1a66` |
| RN | `RN-ONB-MODULOS-004` | `334625b882b21ecf` |
| Tela | `onboarding/ApresentacaoModulos` | `cdb5e776290c6575` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ModuleScene` | `f871ffe24ff578ee` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Tela `onboarding/ApresentacaoModulos` (9ed617d6→cdb5e776) |
