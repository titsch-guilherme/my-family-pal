---
id: ESP-RF-IDF-AUTH-011-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-AUTH-011
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: 5bcfaf837b8ec0bf
atualizado: 2026-12-26
---

# RF-IDF-AUTH-011 · app-android — Aceitar Termos de Uso e Política de Privacidade no primeiro acesso

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-AUTH-011](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-011--aceitar-termos-de-uso-e-política-de-privacidade-no-primeiro-acesso) · capacidade `autenticacao-google` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como produto, quero que o usuário aceite os Termos de Uso e a Política de Privacidade no primeiro acesso, para ter o consentimento registrado antes de tratar dados.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Termos |
| Componentes do design system em `3-aprovado` | ✅ | 3 componentes |
| Fluxos em `3-aprovado` | ✅ | 01-entrada |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:account` em `codigo/apps/app-android/feature/account/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/account/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-RegisterUserAccount` | envia (`POST`, com `Idempotency-Key` por tentativa) | [RegisterUserAccount.v1.json](../../../../codigo/contratos/family/commands/RegisterUserAccount.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `QRY-GetMyContext` | consulta (`GET`); respeita a consistência eventual | [GetMyContext.v1.json](../../../../codigo/contratos/family/queries/GetMyContext.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Termos](../../../../05-design/telas/3-aprovado/identidade-e-familia/Termos/README.md) | `primeiroAcesso`, `novaVersao`, `recusou` | compact, medium, expanded, large | [Termos.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/Termos/Termos.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Termos | compact | sem navegação | 1 | — | — | o próprio |
| Termos | medium | sem navegação | 1 | — | — | o próprio |
| Termos | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| Termos | large | sem navegação | 2 (lado a lado) | — | — | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Termos | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| Termos | `mfp-button` | `block`, `lg`, `primary`, `text` | `MfpButton` | ✓ |
| Termos | `mfp-list-item` | — | `MfpListItem` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- Termos: `.termos-doc`: gap 0
- Termos: `.termos-placeholder`: border 1.5px dashed var(--mfp-border-control) · border-radius 16px · padding 14px 16px · font 400 14px/1.5 "DM Sans"

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `termos` | Termos `primeiroAcesso` | compact | — |
| `termos-nova-versao` | Termos `novaVersao` | compact | — |
| `termos-recusou` | Termos `recusou` | compact | — |

**Fluxos:** [01-entrada](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/01-entrada/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-150** (2026-12-13): "Sobre o app" (r13 do 01, IDF-P-20 e IDF-P-21): o FAQ vai empacotado no app, no catálogo de textos (grupo `about`); a lista de licenças é gerada no build com AboutLibraries (Android), LicensePlist (iOS) e um plugin de licenças do webpack (web-app), com ADR antes do código; Termos e Política abrem a landing do mesmo…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-470** (2026-12-14): **Depois de um comando, a tela relê até a leitura trazer o efeito do próprio comando; e conta recém-criada que a leitura ainda não tem não devolve a pessoa aos termos.** Três defeitos do app achados pelas jornadas E2E do módulo 01 no Android contra dev (logs em PQ-343). (1) "Remover papel" logo depois de "Tornar adm…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, co…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-AUTH-011` | No primeiro acesso, antes de criar a conta, o usuário vê e aceita os Termos de Uso e a Política de Privacidade; a versão aceita e a data são registradas e uma nova versão pede novo aceite. O **texto** dos termos e da política está **a definir** (pendência do responsável, PQ-051; validação jurídica adiada, PQ-050). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-011](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Primeiro acesso | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth011Test.kt` |
| C02 Não aceita | provável N/A | E2E | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth011Test.kt` |
| C03 Nova versão dos termos | cobre | Mockado | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth011Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-AUTH-011] <título do cenário>`, para `grep -r RF-IDF-AUTH-011 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-AUTH-011.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/autenticacao-google/RF-IDF-AUTH-011.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-AUTH-011 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-AUTH-011` | `066f7dd239a5e483` |
| Cenário | `Nova versão dos termos` | `0ab40080de311134` |
| Cenário | `Não aceita` | `9cd7d8093229565a` |
| Cenário | `Primeiro acesso` | `90ff3141539beddb` |
| RN | `RN-IDF-AUTH-011` | `48b549b4b25bf456` |
| Contrato | `codigo/contratos/family/commands/RegisterUserAccount.v1.json` | `4c5bc1a827c8907d` |
| Contrato | `codigo/contratos/family/queries/GetMyContext.v1.json` | `c674cea51bdbff49` |
| Tela | `identidade-e-familia/Termos` | `8e122878645c8ee7` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Fluxo | `identidade-e-familia/01-entrada` | `4ce184758e7f2cd7` |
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
| 2026-12-09 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/family/commands/RegisterUserAccount.v1.json` (647f9c3c→3ea0e952) |
| 2026-12-09 | status a atualizar → em implementação |  |
| 2026-12-10 | base alterada; status em implementação → a atualizar | Tela `identidade-e-familia/Termos` (0942bbe1→8e122878) |
| 2026-12-10 | status a atualizar → em implementação |  |
| 2026-12-11 | status em implementação → implementada |  |
| 2026-12-11 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/family/commands/RegisterUserAccount.v1.json` (3ea0e952→4c5bc1a8) |
| 2026-12-11 | status a atualizar → implementada |  |
| 2026-12-13 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` (d9f9324f→22df786f) |
| 2026-12-13 | status a atualizar → implementada |  |
| 2026-12-14 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` (22df786f→90ef4685) |
| 2026-12-18 | base alterada | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` (90ef4685→743ad7f7) |
| 2026-12-19 | base alterada | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` (743ad7f7→c674cea5) |
| 2026-12-26 | base alterada | Fluxo `identidade-e-familia/01-entrada` (478aeb6d→4ce18475) |
| 2026-12-26 | status a atualizar → implementada |  |
