---
id: ESP-RF-BKO-API-002-servico-identidade-familia
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Implementar busca e fichas do backoffice
rf: RF-BKO-API-002
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [servico-identidade-familia]
base: c872fb87e5078351
atualizado: 2026-12-28
---

# RF-BKO-API-002 · servico-identidade-familia — Consultar usuários, famílias e dados dos membros pela API

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-API-002](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario/README.md#rf-bko-api-002--consultar-usuários-famílias-e-dados-dos-membros-pela-api) · capacidade `api-de-gestao` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como operadora, quero ler pela API o mesmo que vejo nas fichas, para automatizar diagnósticos e relatórios de atendimento.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: BKO-P-14 |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminSearchAccounts` | responde no `query-side` (projeção) | [AdminSearchAccounts.v1.json](../../../../codigo/contratos/family/admin/queries/AdminSearchAccounts.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminGetUser` | responde no `query-side` (projeção) | [AdminGetUser.v1.json](../../../../codigo/contratos/family/admin/queries/AdminGetUser.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminGetFamily` | responde no `query-side` (projeção) | [AdminGetFamily.v1.json](../../../../codigo/contratos/family/admin/queries/AdminGetFamily.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminGetMemberData` | responde no `query-side` (projeção) | [AdminGetMemberData.v1.json](../../../../codigo/contratos/health/admin/queries/AdminGetMemberData.v1.json), [AdminGetMemberData.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminGetMemberData.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-API-002` | **Uma operação, três canais:** toda operação do backoffice (consulta, ação de família, alteração de dados de membro, catálogo, operadores, trilha) existe na API de gestão; o frontend e o MCP só chamam a API. Consultas e comandos sobre uma família exigem motivo (`RN-BKO-VISAO-002`); dados sensíveis seguem `RN-BKO-VISAO-005` também na API. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-ADMIN-API-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-ADMIN-API-003](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-ADMIN-API-004](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-PRIV-013](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0060](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) (aprovado), [ADR-0061](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Ficha da família | cobre | Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-api-002.test.ts` |
| C02 Motivo obrigatório | provável N/A | Unitário, Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-api-002.test.ts` |
| C03 Dado sensível escondido | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-api-002.test.ts` |
| C04 Revelado | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-api-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-API-002] <título do cenário>`, para `grep -r RF-BKO-API-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-API-002.md](../../../../06-qualidade/validacoes/05-backoffice/api-de-gestao/RF-BKO-API-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-API-002 --componentes id-fam,ali,sau,admin`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-API-002` | `3575453ca74a9020` |
| Cenário | `Dado sensível escondido` | `b60067eb00efc85e` |
| Cenário | `Ficha da família` | `81e1679356a381dc` |
| Cenário | `Motivo obrigatório` | `854384ac4c1871bc` |
| Cenário | `Revelado` | `08437572d6bfce5c` |
| RN | `RN-BKO-API-002` | `933161c47de7b3c4` |
| Contrato | `codigo/contratos/family/admin/queries/AdminGetFamily.v1.json` | `ff9af9b99ce8adbe` |
| Contrato | `codigo/contratos/family/admin/queries/AdminGetUser.v1.json` | `789752d2b8b95d4b` |
| Contrato | `codigo/contratos/family/admin/queries/AdminSearchAccounts.v1.json` | `97160decc8285c16` |
| Contrato | `codigo/contratos/health/admin/queries/AdminGetMemberData.v1.json` | `dbfbbd88f5ab1e26` |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetMemberData.v1.json` | `169321dfc90a749b` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → em implementação | Implementar busca e fichas do backoffice |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/family/admin/queries/AdminGetFamily.v1.json` (57b38496→ff9af9b9); Contrato `codigo/contratos/family/admin/queries/AdminGetUser.v1.json` (23a22c71→a5cd8503); Contrato `codigo/contratos/family/admin/queries/AdminSearchAccounts.v1.json` (47b3e193→97160dec) |
| 2026-12-24 | status a atualizar → em implementação | Implementar busca e fichas do backoffice |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/family/admin/queries/AdminGetUser.v1.json` (a5cd8503→da78677d) |
| 2026-12-24 | status a atualizar → em implementação | Implementar busca e fichas do backoffice |
| 2026-12-28 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/family/admin/queries/AdminGetUser.v1.json` (da78677d→789752d2) |
| 2026-12-28 | status a atualizar → implementada |  |
