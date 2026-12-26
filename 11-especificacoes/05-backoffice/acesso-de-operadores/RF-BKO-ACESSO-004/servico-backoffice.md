---
id: ESP-RF-BKO-ACESSO-004-servico-backoffice
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-BKO-ACESSO-004
componente: servico-backoffice
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [servico-backoffice]
base: 8f3a08ef73740105
atualizado: 2026-12-25
---

# RF-BKO-ACESSO-004 · servico-backoffice — Reautenticar antes de ação irreversível

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-ACESSO-004](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-004--reautenticar-antes-de-ação-irreversível) · capacidade `acesso-de-operadores` · visão do RF: [README](README.md) · fila: [_por-componente/servico-backoffice.md](../../_por-componente/servico-backoffice.md)

> Como administrador da plataforma, quero que ações irreversíveis peçam a passkey de novo, para que uma sessão esquecida aberta não permita estragos.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 15 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: BKO-P-22 |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-backoffice/` (gerado); rota base `/api/backoffice`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-backoffice](../../../../04-componentes/servicos-cqrs/servico-backoffice/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-AdminRemoveMember` | trata no `command-side` (handler + agregado + outbox) | [AdminRemoveMember.v1.json](../../../../codigo/contratos/family/admin/commands/AdminRemoveMember.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminDeleteUserAccount` | trata no `command-side` (handler + agregado + outbox) | [AdminDeleteUserAccount.v1.json](../../../../codigo/contratos/family/admin/commands/AdminDeleteUserAccount.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminDeactivateOperator` | trata no `command-side` (handler + agregado + outbox) | [AdminDeactivateOperator.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminDeactivateOperator.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminResetOperatorFactors` | trata no `command-side` (handler + agregado + outbox) | [AdminResetOperatorFactors.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminResetOperatorFactors.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminGetActionRequest` | responde no `query-side` (projeção) | [AdminGetActionRequest.v1.json](../../../../codigo/contratos/backoffice/admin/queries/AdminGetActionRequest.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminApproveActionRequest` | trata no `command-side` (handler + agregado + outbox) | [AdminApproveActionRequest.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminApproveActionRequest.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminRemoveMyPasskey` | trata no `command-side` (handler + agregado + outbox) | [AdminRemoveMyPasskey.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminRemoveMyPasskey.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminGrantMemberMcpAccess` | trata no `command-side` (handler + agregado + outbox) | [AdminGrantMemberMcpAccess.v1.json](../../../../codigo/contratos/family/admin/commands/AdminGrantMemberMcpAccess.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminSetAssistantMonthlyCap` | trata no `command-side` (handler + agregado + outbox) | [AdminSetAssistantMonthlyCap.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminSetAssistantMonthlyCap.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminSetFamilyAssistantCapException` | trata no `command-side` (handler + agregado + outbox) | [AdminSetFamilyAssistantCapException.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminSetFamilyAssistantCapException.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminSetAssistantRequestLimits` | trata no `command-side` (handler + agregado + outbox) | [AdminSetAssistantRequestLimits.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminSetAssistantRequestLimits.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminSuspendAssistant` | trata no `command-side` (handler + agregado + outbox) | [AdminSuspendAssistant.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminSuspendAssistant.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminResumeAssistant` | trata no `command-side` (handler + agregado + outbox) | [AdminResumeAssistant.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminResumeAssistant.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminSetToolConfirmationOverride` | trata no `command-side` (handler + agregado + outbox) | [AdminSetToolConfirmationOverride.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminSetToolConfirmationOverride.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminRemoveToolConfirmationOverride` | trata no `command-side` (handler + agregado + outbox) | [AdminRemoveToolConfirmationOverride.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminRemoveToolConfirmationOverride.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-ACESSO-005` | **Reautenticação:** ações irreversíveis (remover membro, excluir conta, desativar operador, redefinir métodos de outro operador, remover uma passkey própria) e as que dão acesso ao backoffice (convidar operador e mudar papel) exigem passkey usada nos últimos 5 minutos. No MCP, a passkey é pedida no navegador e vale só para a ação aprovada (`RN-BKO-MCP-004`). Na API, a reautenticação abre no navegador. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-SEG-004](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md), [RNF-ADMIN-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-ADMIN-SEG-005](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0060](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Excluir conta pede a passkey | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/rf-bko-acesso-004.test.ts` |
| C02 Reautenticação recente | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/rf-bko-acesso-004.test.ts` |
| C03 Ação reversível | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/rf-bko-acesso-004.test.ts` |
| C04 Pelo MCP | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/rf-bko-acesso-004.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-ACESSO-004] <título do cenário>`, para `grep -r RF-BKO-ACESSO-004 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-ACESSO-004.md](../../../../06-qualidade/validacoes/05-backoffice/acesso-de-operadores/RF-BKO-ACESSO-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-ACESSO-004 --componentes bko,admin`. Cada componente preenche as próprias linhas (`Componente` = `bko`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-ACESSO-004` | `58edf2d6beebf701` |
| Cenário | `Ação reversível` | `0611016e5d045135` |
| Cenário | `Excluir conta pede a passkey` | `5c7062b2c2018839` |
| Cenário | `Pelo MCP` | `5b13ca30d6042554` |
| Cenário | `Reautenticação recente` | `5d4aeb9a0044558a` |
| RN | `RN-BKO-ACESSO-005` | `c9381bfb7e22ca0e` |
| Contrato | `codigo/contratos/agent/admin/commands/AdminRemoveToolConfirmationOverride.v1.json` | `0902211a921ed77f` |
| Contrato | `codigo/contratos/agent/admin/commands/AdminResumeAssistant.v1.json` | `c14ce522ccc6de6b` |
| Contrato | `codigo/contratos/agent/admin/commands/AdminSetAssistantMonthlyCap.v1.json` | `8b785f786480afd8` |
| Contrato | `codigo/contratos/agent/admin/commands/AdminSetAssistantRequestLimits.v1.json` | `feabb072a6282f19` |
| Contrato | `codigo/contratos/agent/admin/commands/AdminSetFamilyAssistantCapException.v1.json` | `93a24d437d0d9fd4` |
| Contrato | `codigo/contratos/agent/admin/commands/AdminSetToolConfirmationOverride.v1.json` | `18575a1d74940651` |
| Contrato | `codigo/contratos/agent/admin/commands/AdminSuspendAssistant.v1.json` | `5f4ea2c53394dd74` |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminApproveActionRequest.v1.json` | `dd22639c356b08d2` |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminDeactivateOperator.v1.json` | `b8f15275bbbf6ed0` |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminRemoveMyPasskey.v1.json` | `d53fa7e39152a224` |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminResetOperatorFactors.v1.json` | `c00b9e47613141e3` |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminGetActionRequest.v1.json` | `85fcc6375a51ac4a` |
| Contrato | `codigo/contratos/family/admin/commands/AdminDeleteUserAccount.v1.json` | `e36db12c67100b10` |
| Contrato | `codigo/contratos/family/admin/commands/AdminGrantMemberMcpAccess.v1.json` | `b8d31b323a66533c` |
| Contrato | `codigo/contratos/family/admin/commands/AdminRemoveMember.v1.json` | `d9869123666d822e` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → em implementação |  |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/backoffice/admin/commands/AdminApproveActionRequest.v1.json` (novo); Contrato `codigo/contratos/backoffice/admin/queries/AdminGetActionRequest.v1.json` (novo); RN `RN-BKO-ACESSO-005` (ddbb96df→4e88c744) |
| 2026-12-24 | status a atualizar → em implementação |  |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/agent/admin/commands/AdminSetAssistantMonthlyCap.v1.json` (36ef17cd→8b785f78); Contrato `codigo/contratos/agent/admin/commands/AdminSetAssistantRequestLimits.v1.json` (8b09df6a→feabb072); Contrato `codigo/contratos/agent/admin/commands/AdminSetFamilyAssistantCapException.v1.json` (feb73e0d→55d0eac6) |
| 2026-12-24 | status a atualizar → em implementação |  |
| 2026-12-25 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/agent/admin/commands/AdminSetFamilyAssistantCapException.v1.json` (55d0eac6→93a24d43); Contrato `codigo/contratos/agent/admin/commands/AdminSuspendAssistant.v1.json` (1562e207→5f4ea2c5) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/backoffice/admin/commands/AdminRemoveMyPasskey.v1.json` (novo); RN `RN-BKO-ACESSO-005` (4e88c744→c9381bfb) |
