---
id: ESP-RF-INI-RESUMO-003-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-INI-RESUMO-003
componente: app-android
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario, 10-revisoes-de-requisitos/07-inicio]
afeta: [app-android]
base: 40c2be39e995bb0e
atualizado: 2026-12-13
---

# RF-INI-RESUMO-003 · app-android — Próxima refeição da família

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-INI-RESUMO-003](../../../../01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario/README.md#rf-ini-resumo-003--próxima-refeição-da-família) · capacidade `resumo-do-dia` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero ver a refeição da hora pelo cardápio, para saber o que preparar sem abrir a semana.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-11-r04 (2026-12-11) |
| Auditoria de prontidão do RF | ⛔ | Contratos no catálogo: pendente (cat. ali); Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/inicio/ cita o RF. Matriz: P0 Main.dc.html |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: INI-P-03, INI-P-08 |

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
| `RN-INI-RESUMO-003` | **Janelas de refeição** pelo horário local do aparelho: café da manhã de 4h01 até 11h; almoço de 11h01 até 14h; lanche da tarde de 14h01 até 17h; jantar de 17h01 até 22h; **lanche da noite** de 22h01 até 4h, quinta refeição opcional do cardápio (`RN-ALI-CARDAPIO-003`; decidido em 2026-12-10, INI-P-08). A **próxima refeição** é a da janela atual; se ela não estiver no cardápio de hoje, é a seguinte que estiver (passando para amanhã depois da última). O cartão mostra o nome da refeição, sem horário. Cardápio em Rascunho aparece com o selo "Rascunho". Sem cardápio, o cartão não aparece. |
| `RN-INI-RESUMO-009` | Tocar num cartão abre a tela do módulo dono **no destino dono** (Alimentação, Saúde, Família, Assistente), e a navegação passa a marcar esse destino (`RN-APP-NAV-004`). O Início não tem cópia dos dados: cada cartão consulta o módulo dono. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-DESEMP-001](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Refeição da janela atual | cobre | Unitário, Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo003Test.kt` |
| C02 Troca de janela | cobre | Unitário, Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo003Test.kt` |
| C03 Jantar até as 22h | cobre | Unitário, Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo003Test.kt` |
| C04 Refeição da janela que não está no cardápio | cobre | Unitário, Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo003Test.kt` |
| C05 Janela da noite (decidido em 2026-12-10, INI-P-08) | cobre | Unitário, Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo003Test.kt` |
| C06 Lanche da noite no cardápio (decidido em 2026-12-10, INI-P-08) | cobre | Unitário, Mockado, Screenshot | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo003Test.kt` |
| C07 Cardápio ainda em rascunho | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo003Test.kt` |
| C08 Semana sem cardápio | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/resumo-do-dia/src/test/kotlin/com/myfamilypal/feature/resumo-do-dia/RfIniResumo003Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-INI-RESUMO-003] <título do cenário>`, para `grep -r RF-INI-RESUMO-003 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/07-inicio/resumo-do-dia/RF-INI-RESUMO-003.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-INI-RESUMO-003 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 07-inicio --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-INI-RESUMO-003` | `505011c66ecd6a34` |
| Cenário | `Cardápio ainda em rascunho` | `acbf83ed1fc3f10c` |
| Cenário | `Janela da noite (decidido em 2026-12-10, INI-P-08)` | `60feaeae90918ed4` |
| Cenário | `Jantar até as 22h` | `f569b8352f169670` |
| Cenário | `Lanche da noite no cardápio (decidido em 2026-12-10, INI-P-08)` | `816be96e3786c61e` |
| Cenário | `Refeição da janela atual` | `3bf7ef77028c1a29` |
| Cenário | `Refeição da janela que não está no cardápio` | `ab236f55adaf0798` |
| Cenário | `Semana sem cardápio` | `398146fc046a991a` |
| Cenário | `Troca de janela` | `3315af7bccd80e19` |
| RN | `RN-INI-RESUMO-003` | `0050c22150d5063f` |
| RN | `RN-INI-RESUMO-009` | `6473a19073948800` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
