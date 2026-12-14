---
id: ESP-RF-INI-RESUMO-002-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-INI-RESUMO-002
componente: app-android
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario, 10-revisoes-de-requisitos/07-inicio]
afeta: [app-android]
base: cc2281448379caed
atualizado: 2026-12-13
---

# RF-INI-RESUMO-002 · app-android — Pilha de avisos que pedem ação

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-INI-RESUMO-002](../../../../01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario/README.md#rf-ini-resumo-002--pilha-de-avisos-que-pedem-ação) · capacidade `resumo-do-dia` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero ver em destaque o que está esperando uma decisão minha, um de cada vez, e poder passar para o próximo, para resolver sem procurar em cada área nem ver uma lista longa.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-10-r02 (2026-12-10) |
| Auditoria de prontidão do RF | ⛔ | Contratos no catálogo: pendente (cat. ali); Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/inicio/ cita o RF. Matriz: P0 Main.dc.html |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: INI-P-02, INI-P-07 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** `:feature:resumo-do-dia` em `codigo/apps/app-android/feature/resumo-do-dia/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/resumo-do-dia/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: pendente (cat. ali).

## 4. Interface: telas, design system e fluxos

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-INI-RESUMO-002` | Os avisos que pedem ação formam uma **pilha**, na ordem: (1) convite que falhou (só administradores; o mesmo item do selo de Família, `RN-APP-NAV-007`); (2) cardápio da semana atual em **Rascunho** ("Revisar cardápio"); (3) semana atual sem cardápio ("Gerar cardápio"). O Início mostra o aviso do topo e quantos há na pilha; **dispensar** ou **resolver** o aviso do topo mostra o próximo. Um aviso some quando o item deixa de se aplicar. |
| `RN-INI-RESUMO-009` | Tocar num cartão abre a tela do módulo dono **no destino dono** (Alimentação, Saúde, Família, Assistente), e a navegação passa a marcar esse destino (`RN-APP-NAV-004`). O Início não tem cópia dos dados: cada cartão consulta o módulo dono. |
| `RN-INI-RESUMO-010` | Um aviso **dispensado** não volta enquanto o mesmo item continuar pendente; um item novo (outro convite que falhou, um novo rascunho de cardápio) entra na pilha. A dispensa é do membro e vale em todos os aparelhos dele. (decidido em 2026-12-10, INI-P-07) |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-011](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Cardápio da semana em rascunho | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo002Test.kt` |
| C02 Pilha com mais de um aviso | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo002Test.kt` |
| C03 Dispensar mostra o próximo | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo002Test.kt` |
| C04 Resolver mostra o próximo | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo002Test.kt` |
| C05 Aviso dispensado não volta enquanto o item for o mesmo (decidido em 2026-12-10, INI-P-07) | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo002Test.kt` |
| C06 Nada pendente | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo002Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-INI-RESUMO-002] <título do cenário>`, para `grep -r RF-INI-RESUMO-002 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/07-inicio/resumo-do-dia/RF-INI-RESUMO-002.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-INI-RESUMO-002 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 07-inicio --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-INI-RESUMO-002` | `d73145e89fcc6d88` |
| Cenário | `Aviso dispensado não volta enquanto o item for o mesmo (decidido em 2026-12-10, INI-P-07)` | `af972c19959496ba` |
| Cenário | `Cardápio da semana em rascunho` | `b51d5c7d658453c7` |
| Cenário | `Dispensar mostra o próximo` | `875d4f18e484acf3` |
| Cenário | `Nada pendente` | `0a08ff9446cb2a32` |
| Cenário | `Pilha com mais de um aviso` | `ec90975864481432` |
| Cenário | `Resolver mostra o próximo` | `2a923e2b1bc32676` |
| RN | `RN-INI-RESUMO-002` | `c5d26302a745d934` |
| RN | `RN-INI-RESUMO-009` | `6473a19073948800` |
| RN | `RN-INI-RESUMO-010` | `822c7fe43ff2ed99` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
