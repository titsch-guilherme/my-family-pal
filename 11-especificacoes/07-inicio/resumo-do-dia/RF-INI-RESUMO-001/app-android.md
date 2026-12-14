---
id: ESP-RF-INI-RESUMO-001-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-INI-RESUMO-001
componente: app-android
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario, 10-revisoes-de-requisitos/07-inicio]
afeta: [app-android]
base: 7d2d7dd8135a24c4
atualizado: 2026-12-13
---

# RF-INI-RESUMO-001 · app-android — Saudação com o nome e a data

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-INI-RESUMO-001](../../../../01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario/README.md#rf-ini-resumo-001--saudação-com-o-nome-e-a-data) · capacidade `resumo-do-dia` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero ser recebido pelo nome, com a saudação certa para a hora em que estou e a data de hoje, para saber que estou na minha família e no dia certo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-11-r04 (2026-12-11) |
| Auditoria de prontidão do RF | ⛔ | Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/inicio/ cita o RF. Matriz: P0 Main.dc.html |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: INI-P-06 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** `:feature:resumo-do-dia` em `codigo/apps/app-android/feature/resumo-do-dia/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/resumo-do-dia/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetMyContext` | consulta (`GET`); respeita a consistência eventual | [GetMyContext.v1.json](../../../../codigo/contratos/family/queries/GetMyContext.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-INI-RESUMO-001` | **Saudação pelo horário local** do aparelho (o fuso em que o membro está, não o da família nem o do servidor): **"Bom dia"** de 5h00 até 11h59; **"Boa tarde"** de 12h00 até 17h59; **"Boa noite"** de 18h00 até 4h59. Em en-US: "Good morning", "Good afternoon", "Good evening". Usa o primeiro nome de quem está usando e muda sozinha quando o relógio passa de uma faixa para outra com a tela aberta. A data aparece por extenso no idioma do app, também no horário local. O avatar leva ao próprio perfil (decidido em 2026-12-10, INI-P-06). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-I18N-010](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Bom dia | cobre | Unitário, Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo001Test.kt` |
| C02 Boa tarde | cobre | Unitário, Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo001Test.kt` |
| C03 Boa noite | cobre | Unitário, Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo001Test.kt` |
| C04 Madrugada ainda é noite | cobre | Unitário, Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo001Test.kt` |
| C05 Vale o horário de onde o membro está | cobre | Unitário, Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo001Test.kt` |
| C06 A saudação muda com o Início aberto | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo001Test.kt` |
| C07 Data por extenso no idioma do app | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo001Test.kt` |
| C08 Avatar leva ao próprio perfil (decidido em 2026-12-10, INI-P-06) | cobre | Mockado, E2E | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo001Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-INI-RESUMO-001] <título do cenário>`, para `grep -r RF-INI-RESUMO-001 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/07-inicio/resumo-do-dia/RF-INI-RESUMO-001.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-INI-RESUMO-001 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 07-inicio --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-INI-RESUMO-001` | `cff74554eec15815` |
| Cenário | `A saudação muda com o Início aberto` | `ac75a3d7b056b8b5` |
| Cenário | `Avatar leva ao próprio perfil (decidido em 2026-12-10, INI-P-06)` | `6830004c185717e6` |
| Cenário | `Boa noite` | `86f6594594866559` |
| Cenário | `Boa tarde` | `d36e3914dc52acfc` |
| Cenário | `Bom dia` | `b9afd70125821a8e` |
| Cenário | `Data por extenso no idioma do app` | `fdec3b7205633146` |
| Cenário | `Madrugada ainda é noite` | `987ff06f8efd6d93` |
| Cenário | `Vale o horário de onde o membro está` | `7146cf8ce86dc7ea` |
| RN | `RN-INI-RESUMO-001` | `636430a29788a3d5` |
| Contrato | `codigo/contratos/family/queries/GetMyContext.v1.json` | `d9f9324f04285dd2` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
