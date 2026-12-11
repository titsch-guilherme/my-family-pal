---
id: ESP-RF-IDF-CONVITE-002-app-android
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-CONVITE-002
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: 38504515118215cb
atualizado: 2026-12-10
---

# RF-IDF-CONVITE-002 · app-android — Compartilhar convite pela folha nativa

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-CONVITE-002](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-002--compartilhar-convite-pela-folha-nativa) · capacidade `convites` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como administrador, quero enviar o convite pelo app que eu escolher no menu de compartilhamento do celular, para usar o canal que a pessoa já usa (WhatsApp, SMS, e-mail ou outro).

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Compartilhar, Convite |
| Componentes do design system em `3-aprovado` | ✅ | 15 componentes |
| Fluxos em `3-aprovado` | ✅ | 02-adicionar-membro-e-convidar |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-14 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:family` em `codigo/apps/app-android/feature/family/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/family/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateInvite` | envia (`POST`, com `Idempotency-Key` por tentativa) | [CreateInvite.v1.json](../../../../codigo/contratos/family/commands/CreateInvite.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Compartilhar](../../../../05-design/telas/2-em-revisao/identidade-e-familia/Compartilhar/README.md) | `nativo`, `web`, `webCopiado`, `webErroCopiar` | compact, medium, expanded, large | [Compartilhar.dc.html](../../../../05-design/telas/2-em-revisao/identidade-e-familia/Compartilhar/Compartilhar.dc.html) | 3-aprovado |
| [Convite](../../../../05-design/telas/2-em-revisao/identidade-e-familia/Convite/README.md) | `vazio`, `adulto`, `dependente`, `enviando`, `erroAdulto`, `erroMenor` | compact, medium, expanded, large | [Convite.dc.html](../../../../05-design/telas/2-em-revisao/identidade-e-familia/Convite/Convite.dc.html) | 3-aprovado |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-android.md](../../../00-design-system/ProgressBar/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Fluxos:** [02-adicionar-membro-e-convidar](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/02-adicionar-membro-e-convidar/README.md).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-CONVITE-004` | Ao tocar "Compartilhar convite", o convite e o membro **Pendente** (papel Membro, nome digitado) são criados antes de abrir a folha de compartilhamento, e permanecem mesmo que a folha seja fechada sem envio. Motivo: o sistema operacional não informa de forma confiável se a mensagem foi enviada. |
| `RN-IDF-CONVITE-005` | O app entrega ao mecanismo de compartilhamento do sistema um texto e o link; o usuário escolhe o destino. O app nunca envia mensagens, e-mails ou SMS por conta própria e não pede acesso aos contatos. |
| `RN-IDF-CONVITE-006` | O link tem o formato `https://my-family-pal.com/invite/{token}` em produção (`https://dev.my-family-pal.com/invite/{token}` em dev). O token é opaco, aleatório, não adivinhável e não contém dados pessoais nem da família. Requisitos de entropia e de limite de tentativas: `02-requisitos-nao-funcionais/01-sistema/seguranca`. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-SEG-014](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0023](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0023-convites-por-link-universal-e-deferred-deep-link.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Abrir a folha de compartilhamento | cobre | unidade + UI | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfConvite002Test.kt` |
| C02 O app não escolhe canal | cobre | unidade + UI | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfConvite002Test.kt` |
| C03 Falha ao criar o convite | cobre | unidade + UI | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfConvite002Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-CONVITE-002] <título do cenário>`, para `grep -r RF-IDF-CONVITE-002 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-CONVITE-002.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/convites/RF-IDF-CONVITE-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-CONVITE-002 --componentes id-fam,and,ios`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-CONVITE-002` | `db894629ccfdd193` |
| Cenário | `Abrir a folha de compartilhamento` | `6d68b4e32b5a3ff2` |
| Cenário | `Falha ao criar o convite` | `fcd70856f79d2997` |
| Cenário | `O app não escolhe canal` | `74e9c57fa6f213c2` |
| RN | `RN-IDF-CONVITE-004` | `81931f5f10babfea` |
| RN | `RN-IDF-CONVITE-005` | `f731c2078bb1d55e` |
| RN | `RN-IDF-CONVITE-006` | `731fdeb4cbf85be1` |
| Contrato | `codigo/contratos/family/commands/CreateInvite.v1.json` | `d0743132c43a4cd1` |
| Contrato | `codigo/contratos/family/events/InviteCreated.v1.json` | `df66881664bfc5c7` |
| Tela | `identidade-e-familia/Compartilhar` | `c245e18cce07c180` |
| Tela | `identidade-e-familia/Convite` | `f077822522bd4ad3` |
| Componente | `ActionDock` | `8b6041c420c15255` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `1ef68b25fb714a8e` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `Sheet` | `893ee580fec3df97` |
| Componente | `Snackbar` | `40edabe787a2d1cc` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Fluxo | `identidade-e-familia/02-adicionar-membro-e-convidar` | `8503937857032cd9` |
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
| 2026-12-10 | base alterada; status em implementação → a atualizar | Componente `Field` (d0756c9f→d52ff7b1); Tela `identidade-e-familia/Compartilhar` (b84918db→c245e18c); Tela `identidade-e-familia/Convite` (c3c345d2→f0778225) |
| 2026-12-10 | status a atualizar → em implementação |  |
