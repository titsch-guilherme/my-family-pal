---
id: ESP-RF-IA-CONVERSA-018-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IA-CONVERSA-018
componente: app-android
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [app-android]
base: 0ff43eee3b072746
atualizado: 2026-12-14
---

# RF-IA-CONVERSA-018 · app-android — Assistente pausado pela equipe

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-CONVERSA-018](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-018--assistente-pausado-pela-equipe) · capacidade `conversacao` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero saber quando o assistente foi pausado para mim ou para a minha família, para usar as telas enquanto isso e saber a quem recorrer.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ⛔ | sem decisão registrada |
| Auditoria de prontidão do RF | ⛔ | Requisito aprovado: status `proposto`; Casos de teste com camada: a aprovar; cenários por camada: Unitário 5, Mockado 4, Screenshot 2; ADRs aprovados: ADR-0072 (proposto); Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/assistente-ia/ cita o RF. Matriz: R1 Assistente (estado novo) |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** `:feature:conversacao` em `codigo/apps/app-android/feature/conversacao/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/conversacao/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetAssistantStart` | consulta (`GET`); respeita a consistência eventual | [GetAssistantStart.v1.json](../../../../codigo/contratos/agent/queries/GetAssistantStart.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-SendMessage` | envia (`POST`, com `Idempotency-Key` por tentativa) | [SendMessage.v1.json](../../../../codigo/contratos/agent/commands/SendMessage.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-CONVERSA-023` | **Pausa pela equipe:** a equipe pode pausar o assistente de uma pessoa ou de uma família inteira, com prazo ou sem prazo (`RF-BKO-USOIA-007`). Durante a pausa, o pedido termina sem chamar o modelo nem ferramenta e mostra o aviso de pausa; as conversas continuam visíveis e podem ser apagadas. O aviso não diz o motivo da pausa. Pausa de pessoa não afeta os outros membros; pausa de família afeta todos. Vale em até 1 minuto e o mais restritivo entre pausa, limite mensal e assistente indisponível define o aviso (a pausa vem primeiro). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-SEG-017](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0072](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0072-controles-de-plataforma-do-assistente.md) (proposto).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `REV-010` ADR-0072 (controles de plataforma do assistente), `RNF-AGENTE-SEG-016` a `-019`, `RNF-AGEN.

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Pausado com data para voltar | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/conversacao/src/test/kotlin/com/myfamilypal/feature/conversacao/RfIaConversa018Test.kt` |
| C02 Pausado sem data | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/conversacao/src/test/kotlin/com/myfamilypal/feature/conversacao/RfIaConversa018Test.kt` |
| C03 Pausa só de uma pessoa | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/conversacao/src/test/kotlin/com/myfamilypal/feature/conversacao/RfIaConversa018Test.kt` |
| C04 Pausa no meio de uma conversa | cobre | Mockado | `codigo/apps/app-android/feature/conversacao/src/test/kotlin/com/myfamilypal/feature/conversacao/RfIaConversa018Test.kt` |
| C05 Fim da pausa | provável N/A | Mockado | `codigo/apps/app-android/feature/conversacao/src/test/kotlin/com/myfamilypal/feature/conversacao/RfIaConversa018Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-CONVERSA-018] <título do cenário>`, para `grep -r RF-IA-CONVERSA-018 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/04-assistente-ia/conversacao/RF-IA-CONVERSA-018.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-CONVERSA-018 --componentes agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 04-assistente-ia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-CONVERSA-018` | `3f7681dbc3de1519` |
| Cenário | `Fim da pausa` | `70d4f5a83052d4e7` |
| Cenário | `Pausa no meio de uma conversa` | `51e3074616984da8` |
| Cenário | `Pausa só de uma pessoa` | `b46cb28fc73d382f` |
| Cenário | `Pausado com data para voltar` | `8a44a8bfa9dfec5a` |
| Cenário | `Pausado sem data` | `54ffb23142db39d0` |
| RN | `RN-IA-CONVERSA-023` | `ebb1feb9e046940e` |
| Contrato | `codigo/contratos/agent/commands/SendMessage.v1.json` | `e8af92d60ec628d3` |
| Contrato | `codigo/contratos/agent/queries/GetAssistantStart.v1.json` | `8a6e3a5ba69a5683` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-14 | criada | gerada a partir do RF aprovado |
