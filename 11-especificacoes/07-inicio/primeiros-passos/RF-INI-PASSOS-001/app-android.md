---
id: ESP-RF-INI-PASSOS-001-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-INI-PASSOS-001
componente: app-android
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos/historias-de-usuario, 10-revisoes-de-requisitos/07-inicio]
afeta: [app-android]
base: f5ae6acbf42e8162
atualizado: 2026-12-13
---

# RF-INI-PASSOS-001 · app-android — Sugerir os primeiros passos

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-INI-PASSOS-001](../../../../01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos/historias-de-usuario/README.md#rf-ini-passos-001--sugerir-os-primeiros-passos-decidido-em-2026-12-10-ini-p-01) · capacidade `primeiros-passos` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como administrador que acabou de criar a família, quero ver o que fazer em seguida, para começar a usar o app sem procurar.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-10-r02 (2026-12-10) |
| Auditoria de prontidão do RF | ⛔ | Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/inicio/ cita o RF. Matriz: n/p |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: INI-P-01 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** `:feature:primeiros-passos` em `codigo/apps/app-android/feature/primeiros-passos/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/primeiros-passos/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: — (consultas dos módulos 01, 02 e 04).

## 4. Interface: telas, design system e fluxos

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-INI-PASSOS-001` | Os primeiros passos são, nesta ordem: **Adicionar membros** (abre Família), **Cadastrar a primeira receita** (abre Alimentação → Receitas, criar receita), **Cadastrar o primeiro treino** (abre Saúde → Treinos, criar treino) e **Falar com o assistente** (abre o Assistente com o foco no campo). "Adicionar membros" só aparece para administradores (quem pode convidar e adicionar membros, módulo 01); os outros três, para qualquer adulto. O passo de treino entrou na revisão r01. (decidido em 2026-12-10, INI-P-01) |
| `RN-INI-PASSOS-002` | Um passo está **feito** quando a família passa a ter: outro membro (adulto convidado ou dependente) para "Adicionar membros"; pelo menos uma receita para "Cadastrar a primeira receita"; pelo menos um treino de quem está usando para "Cadastrar o primeiro treino"; pelo menos uma conversa de quem está usando com o assistente para "Falar com o assistente". A condição é lida dos módulos donos a cada abertura do Início; nada é guardado em duplicidade. A área some quando todos os passos estão feitos. (decidido em 2026-12-10, INI-P-01) |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Família recém-criada | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/primeiros-passos/src/test/kotlin/com/myfamilypal/feature/primeiros-passos/RfIniPassos001Test.kt` |
| C02 Cada passo leva à tela certa | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/primeiros-passos/src/test/kotlin/com/myfamilypal/feature/primeiros-passos/RfIniPassos001Test.kt` |
| C03 Membro que entra numa família já organizada | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/primeiros-passos/src/test/kotlin/com/myfamilypal/feature/primeiros-passos/RfIniPassos001Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-INI-PASSOS-001] <título do cenário>`, para `grep -r RF-INI-PASSOS-001 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/07-inicio/primeiros-passos/RF-INI-PASSOS-001.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-INI-PASSOS-001 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 07-inicio --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-INI-PASSOS-001` | `b8acabfb03339f8f` |
| Cenário | `Cada passo leva à tela certa` | `106478a8f4de16e3` |
| Cenário | `Família recém-criada` | `144f352a5a462450` |
| Cenário | `Membro que entra numa família já organizada` | `3606d2c933005dec` |
| RN | `RN-INI-PASSOS-001` | `7b2ea9be126dab99` |
| RN | `RN-INI-PASSOS-002` | `741153c5e4261406` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
