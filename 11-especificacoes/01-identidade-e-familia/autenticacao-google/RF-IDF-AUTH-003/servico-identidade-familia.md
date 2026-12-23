---
id: ESP-RF-IDF-AUTH-003-servico-identidade-familia
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-AUTH-003
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-identidade-familia]
base: c8af024d5f112d79
atualizado: 2026-12-19
---

# RF-IDF-AUTH-003 · servico-identidade-familia — Entrar com conta Google

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-AUTH-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-003--entrar-com-conta-google) · capacidade `autenticacao-google` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como visitante, quero entrar com a minha conta Google, para não criar outra senha.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-identidade-familia family` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-RegisterUserAccount` | trata no `command-side` (handler + agregado + outbox) | [RegisterUserAccount.v1.json](../../../../codigo/contratos/family/commands/RegisterUserAccount.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `QRY-GetMyContext` | responde no `query-side` (projeção) | [GetMyContext.v1.json](../../../../codigo/contratos/family/queries/GetMyContext.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-AUTH-001` | Os meios de login são a conta Google e, quando o toggle está ligado, e-mail e senha (`RN-IDF-SENHA-011`, capacidade `autenticacao-email-senha`). Não há outros provedores nesta fase (criar senha para conta Google e Sign in with Apple seguem no backlog, `BL-IDF-AUTH-03` e `-04`; Diretriz 4.8 da App Store, PQ-059). |
| `RN-IDF-AUTH-002` | Um usuário é identificado pela conta do app (Google ou e-mail e senha, ligadas pelo e-mail confirmado conforme `RN-IDF-SENHA-009`). A mesma conta é o mesmo usuário em todos os dispositivos e no web-app. |
| `RN-IDF-AUTH-012` | O login com Google pode abrir uma aba do navegador do sistema (página de login hospedada pelo provedor de identidade) em vez de um seletor nativo de contas; essa experiência é aceita. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-SEG-009](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md), [RNF-ANDROID-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/app-android/README.md), [RNF-IOS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/app-ios/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Login bem-sucedido | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-003.test.ts` |
| C02 Mesma conta em outro dispositivo | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-AUTH-003] <título do cenário>`, para `grep -r RF-IDF-AUTH-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-AUTH-003.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/autenticacao-google/RF-IDF-AUTH-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-AUTH-003 --componentes id-fam,and,ios`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-AUTH-003` | `4760a36ae4fb9b38` |
| Cenário | `Login bem-sucedido` | `df67121ea4ffed9a` |
| Cenário | `Mesma conta em outro dispositivo` | `ffce1d8630837706` |
| RN | `RN-IDF-AUTH-001` | `495e82f75205d13c` |
| RN | `RN-IDF-AUTH-002` | `b4e5951df33df608` |
| RN | `RN-IDF-AUTH-012` | `0fc9c4feb2c4e794` |
| Contrato | `codigo/contratos/family/commands/RegisterUserAccount.v1.json` | `4c5bc1a827c8907d` |
| Contrato | `codigo/contratos/family/queries/GetMyContext.v1.json` | `c674cea51bdbff49` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
| 2026-12-09 | status a fazer → implementada |  |
| 2026-12-09 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/family/commands/RegisterUserAccount.v1.json` (647f9c3c→3ea0e952) |
| 2026-12-09 | status a atualizar → implementada |  |
| 2026-12-11 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/family/commands/RegisterUserAccount.v1.json` (3ea0e952→4c5bc1a8) |
| 2026-12-11 | status a atualizar → implementada |  |
| 2026-12-13 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` (d9f9324f→22df786f) |
| 2026-12-13 | base alterada | RN `RN-IDF-AUTH-001` (bd6e07f9→495e82f7); RN `RN-IDF-AUTH-002` (ed5e6982→b4e5951d) |
| 2026-12-13 | status a atualizar → implementada |  |
| 2026-12-14 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` (22df786f→90ef4685) |
| 2026-12-18 | base alterada | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` (90ef4685→743ad7f7) |
| 2026-12-19 | base alterada | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` (743ad7f7→c674cea5) |
