---
id: ESP-RF-IA-MCP-001-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IA-MCP-001
componente: app-android
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [app-android]
base: 7b4f9cef5ca6fa0b
atualizado: 2026-12-22
---

# RF-IA-MCP-001 · app-android — Só o membro liberado usa o MCP

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-MCP-001](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-001--só-o-membro-liberado-usa-o-mcp) · capacidade `acesso-por-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como responsável pelo produto, quero que cada membro só use o MCP depois de liberado, um a um, para controlar quem leva dados da família para um cliente de IA.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-22-r09 (2026-12-22) |
| Auditoria de prontidão do RF | ⛔ | Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/assistente-ia/ cita o RF. Matriz: — |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-26, IA-P-29, IA-P-31 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** `:feature:acesso-por-mcp` em `codigo/apps/app-android/feature/acesso-por-mcp/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/acesso-por-mcp/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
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
| `RN-IA-MCP-001` | **Liberação individual:** o acesso ao MCP é de um membro de uma família e nasce desligado. Só um operador libera ou retira, um membro por vez, no backoffice (`RN-BKO-MCPMEM-001`). Não existe liberação por família, por papel nem pelo administrador da família. A liberação é conferida em toda chamada; retirada, vale na chamada seguinte. A pausa do assistente da pessoa ou da família (`RN-BKO-USOIA-009`) para também o MCP enquanto durar, sem retirar a liberação nem desconectar os clientes. |
| `RN-IA-MCP-002` | **Quem pode ser liberado:** adulto ativo com conta. Dependente não pode, nem com conta vinculada. Sair da família, ser removido, ter a conta excluída ou bloqueada encerra o acesso, que não passa para outra família. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-MCPMEM-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0084](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Nasce desligado | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp001Test.kt` |
| C02 Liberar um membro não libera a família | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp001Test.kt` |
| C03 O administrador da família não libera | provável N/A | Mockado | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp001Test.kt` |
| C04 Acesso retirado | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp001Test.kt` |
| C05 Dependente não entra | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp001Test.kt` |
| C06 Saída da família | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp001Test.kt` |
| C07 Assistente pausado | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp001Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-MCP-001] <título do cenário>`, para `grep -r RF-IA-MCP-001 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-001.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-MCP-001 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 04-assistente-ia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-MCP-001` | `59973714b3318040` |
| Cenário | `Acesso retirado` | `29ce0624a053ac2e` |
| Cenário | `Assistente pausado` | `c80a8a8d979f4fac` |
| Cenário | `Dependente não entra` | `8cc1cb856a5caba9` |
| Cenário | `Liberar um membro não libera a família` | `b6f2cb176f254275` |
| Cenário | `Nasce desligado` | `16e9c0e8724963e1` |
| Cenário | `O administrador da família não libera` | `43bf9839df350e95` |
| Cenário | `Saída da família` | `f2ab43b38d0ef76b` |
| RN | `RN-IA-MCP-001` | `33a9a732e52028c5` |
| RN | `RN-IA-MCP-002` | `4b8253c9d7014f89` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-22 | criada | gerada a partir do RF aprovado |
| 2026-12-22 | base alterada | Cenário `Assistente pausado` (novo); RF `RF-IA-MCP-001` (38e334ff→59973714); RN `RN-IA-MCP-001` (47480396→33a9a732) |
