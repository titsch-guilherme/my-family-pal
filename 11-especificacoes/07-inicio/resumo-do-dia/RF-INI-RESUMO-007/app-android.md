---
id: ESP-RF-INI-RESUMO-007-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-INI-RESUMO-007
componente: app-android
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario, 10-revisoes-de-requisitos/07-inicio]
afeta: [app-android]
base: d122889a3170f3ad
atualizado: 2026-12-13
---

# RF-INI-RESUMO-007 · app-android — Carregamento, erro e sem conexão

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-INI-RESUMO-007](../../../../01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario/README.md#rf-ini-resumo-007--carregamento-erro-e-sem-conexão-decidido-em-2026-12-10-ini-p-05) · capacidade `resumo-do-dia` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero que o Início continue útil quando uma parte falha ou estou sem conexão, para não ficar com a tela vazia.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-10-r02 (2026-12-10) |
| Auditoria de prontidão do RF | ⛔ | Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/inicio/ cita o RF. Matriz: n/p |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: INI-P-05 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** `:feature:resumo-do-dia` em `codigo/apps/app-android/feature/resumo-do-dia/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/resumo-do-dia/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Interface: telas, design system e fluxos

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-INI-RESUMO-007` | **Offline first para exibir, online first para agir** ([ADR-0042](../../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md)) e [`dados-e-conexao`](../../../../00-compartilhado/capacidades/dados-e-conexao/README.md) (`RF-APP-DADOS-*`, inclusive puxar para atualizar): o Início abre com o último resumo guardado neste aparelho e atualiza cada cartão quando os dados chegam; sem conexão, mostra o resumo guardado com "Sem conexão, mostrando dados de {hora}". Cada cartão carrega e falha **de forma independente**, com "Tentar de novo". Preferências do próprio membro (dispensar aviso ou primeiros passos) valem na hora e são enviadas quando a conexão voltar; ações que mudam dados da família ficam indisponíveis sem conexão. Ao sair da conta, o resumo guardado é apagado. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-011](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-DISP-007](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Um cartão falha, os outros continuam | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo007Test.kt` |
| C02 Sem conexão | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo007Test.kt` |
| C03 Abrir já mostra o que estava guardado | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo007Test.kt` |
| C04 Ação sem conexão | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo007Test.kt` |
| C05 Carregando pela primeira vez | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo007Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-INI-RESUMO-007] <título do cenário>`, para `grep -r RF-INI-RESUMO-007 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/07-inicio/resumo-do-dia/RF-INI-RESUMO-007.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-INI-RESUMO-007 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 07-inicio --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-INI-RESUMO-007` | `513cad5d9bdbc956` |
| Cenário | `Abrir já mostra o que estava guardado` | `b05d3e5671c4dfba` |
| Cenário | `Ação sem conexão` | `b8c793fc14f250a4` |
| Cenário | `Carregando pela primeira vez` | `efbe70f41585fc08` |
| Cenário | `Sem conexão` | `1b814f883b5b4e6b` |
| Cenário | `Um cartão falha, os outros continuam` | `9f28cae2818c982b` |
| RN | `RN-INI-RESUMO-007` | `12ab5a2483fcfa58` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
