---
id: ESP-RF-INI-ATALHO-002-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-INI-ATALHO-002
componente: app-android
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/atalhos/historias-de-usuario, 10-revisoes-de-requisitos/07-inicio]
afeta: [app-android]
base: abb9ead19e5ad266
atualizado: 2026-12-22
---

# RF-INI-ATALHO-002 · app-android — Escolher os atalhos junto com a navegação

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-INI-ATALHO-002](../../../../01-requisitos-funcionais/07-inicio/capacidades/atalhos/historias-de-usuario/README.md#rf-ini-atalho-002--escolher-os-atalhos-junto-com-a-navegação-decidido-em-2026-12-10-app-p-07) · capacidade `atalhos` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero escolher os atalhos do Início na mesma tela em que ordeno a navegação, para organizar o acesso às áreas num lugar só.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-10-r02 (2026-12-10) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Módulo:** `:feature:home` em `codigo/apps/app-android/feature/home/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/home/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateMyPreferences` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateMyPreferences.v1.json](../../../../codigo/contratos/family/commands/UpdateMyPreferences.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `QRY-GetMyPreferences` | consulta (`GET`); respeita a consistência eventual | [GetMyPreferences.v1.json](../../../../codigo/contratos/family/queries/GetMyPreferences.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-INI-ATALHO-002` | Os atalhos são escolhidos em **"Personalizar navegação"**, a mesma tela que ordena os destinos (`RN-APP-NAV-013`). A escolha é do membro, vale em todos os aparelhos dele e segue o padrão de preferências do ADR-0042 (vale na hora, sincroniza quando houver conexão). (decidido em 2026-12-10, APP-P-07) |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/07-inicio/capacidades/atalhos/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado), [ADR-0070](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0070-preferencias-do-membro-no-servidor.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Escolher atalhos | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/RfIniAtalho002Test.kt` |
| C02 Limite de atalhos (decidido em 2026-12-10, INI-P-09) | provável N/A | Unitário, Mockado, E2E | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/RfIniAtalho002Test.kt` |
| C03 Atalhos valem em todos os aparelhos do membro | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/RfIniAtalho002Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-INI-ATALHO-002] <título do cenário>`, para `grep -r RF-INI-ATALHO-002 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-INI-ATALHO-002.md](../../../../06-qualidade/validacoes/07-inicio/atalhos/RF-INI-ATALHO-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-INI-ATALHO-002 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 07-inicio --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-INI-ATALHO-002` | `8ad40eff737e37bd` |
| Cenário | `Atalhos valem em todos os aparelhos do membro` | `0aeae091df476353` |
| Cenário | `Escolher atalhos` | `255f6aeb40b650b8` |
| Cenário | `Limite de atalhos (decidido em 2026-12-10, INI-P-09)` | `e8f479c4f9ffb1c3` |
| RN | `RN-INI-ATALHO-002` | `5d0e6c0755a48835` |
| Contrato | `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` | `0064ea24c3086f5b` |
| Contrato | `codigo/contratos/family/queries/GetMyPreferences.v1.json` | `630002507b628ee0` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (novo); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (novo) |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (56712c7e→90f17324); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (06830e86→8326bd9e) |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (90f17324→0064ea24); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (8326bd9e→63000250) |
