---
id: ESP-RF-APP-DADOS-002-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-APP-DADOS-002
componente: app-android
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario, 10-revisoes-de-requisitos/00-compartilhado]
afeta: [app-android]
base: 5c6bc377873cf3f4
atualizado: 2026-12-11
---

# RF-APP-DADOS-002 · app-android — Puxar para atualizar

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-APP-DADOS-002](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario/README.md#rf-app-dados-002--puxar-para-atualizar-decidido-em-2026-12-10-app-p-09) · capacidade `dados-e-conexao` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero puxar a tela para baixo para forçar a atualização, para ter certeza de que estou vendo o mais recente quando desconfio que algo está desatualizado.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-11-r04 (2026-12-11) |
| Auditoria de prontidão do RF | ⛔ | Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/compartilhado/ cita o RF. Matriz: Telas com dados dos módulos 01, 03 e 07 (revisão de design pendente) |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: APP-P-09 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** `:feature:dados-e-conexao` em `codigo/apps/app-android/feature/dados-e-conexao/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/dados-e-conexao/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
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
| `RN-APP-DADOS-003` | **Puxar para atualizar** existe em toda tela com dados (lista, detalhe, painel), no topo do conteúdo rolável, no Android, no iOS e no `web-app` em telas de toque. Leitores de tela têm a ação "Atualizar". A partir de `expanded`, no `web-app`, a TopBar tem o botão "Atualizar" (decidido em 2026-12-10, APP-P-09). Telas de tarefa em andamento (ex.: treino em andamento) e formulários **não** têm puxar para atualizar. Uma atualização em andamento não começa outra. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-DISP-007](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md), [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0028](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0028-layout-adaptativo-por-classes-de-janela.md) (aprovado), [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Puxar para atualizar no celular | cobre | unidade + UI | `codigo/apps/app-android/feature/dados-e-conexao/src/test/kotlin/com/myfamilypal/feature/dados-e-conexao/RfAppDados002Test.kt` |
| C02 Puxar no meio da lista não atualiza | cobre | unidade + UI | `codigo/apps/app-android/feature/dados-e-conexao/src/test/kotlin/com/myfamilypal/feature/dados-e-conexao/RfAppDados002Test.kt` |
| C03 Leitor de tela | cobre | unidade + UI | `codigo/apps/app-android/feature/dados-e-conexao/src/test/kotlin/com/myfamilypal/feature/dados-e-conexao/RfAppDados002Test.kt` |
| C04 Computador (decidido em 2026-12-10, APP-P-09) | cobre | unidade + UI | `codigo/apps/app-android/feature/dados-e-conexao/src/test/kotlin/com/myfamilypal/feature/dados-e-conexao/RfAppDados002Test.kt` |
| C05 Puxar sem conexão | cobre | unidade + UI | `codigo/apps/app-android/feature/dados-e-conexao/src/test/kotlin/com/myfamilypal/feature/dados-e-conexao/RfAppDados002Test.kt` |
| C06 Tela de tarefa em andamento não tem puxar | cobre | unidade + UI | `codigo/apps/app-android/feature/dados-e-conexao/src/test/kotlin/com/myfamilypal/feature/dados-e-conexao/RfAppDados002Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-APP-DADOS-002] <título do cenário>`, para `grep -r RF-APP-DADOS-002 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/00-compartilhado/dados-e-conexao/RF-APP-DADOS-002.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-APP-DADOS-002 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 00-compartilhado --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-APP-DADOS-002` | `735260cfa537f150` |
| Cenário | `Computador (decidido em 2026-12-10, APP-P-09)` | `0056315ab772f474` |
| Cenário | `Leitor de tela` | `facabfe54cf15af8` |
| Cenário | `Puxar no meio da lista não atualiza` | `a38c8b1a632a1ed2` |
| Cenário | `Puxar para atualizar no celular` | `87b108406f78c57b` |
| Cenário | `Puxar sem conexão` | `f3fcb9a315cdfa01` |
| Cenário | `Tela de tarefa em andamento não tem puxar` | `e3d67b67d1be7c0a` |
| RN | `RN-APP-DADOS-003` | `e3cd96be6e8601d2` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
