---
id: ESP-RF-BKO-ACESSO-006-servico-backoffice
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-BKO-ACESSO-006
componente: servico-backoffice
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [servico-backoffice]
base: ce32393160ea27d6
atualizado: 2026-12-24
---

# RF-BKO-ACESSO-006 · servico-backoffice — Gerir operadores

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-ACESSO-006](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-006--gerir-operadores) · capacidade `acesso-de-operadores` · visão do RF: [README](README.md) · fila: [_por-componente/servico-backoffice.md](../../_por-componente/servico-backoffice.md)

> Como administrador da plataforma, quero convidar, mudar o papel e desativar operadores, para controlar quem acessa o backoffice.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r12 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: BKO-P-18 |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-backoffice/` (gerado); rota base `/api/backoffice`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-backoffice](../../../../04-componentes/servicos-cqrs/servico-backoffice/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminListOperators` | responde no `query-side` (projeção) | [AdminListOperators.v1.json](../../../../codigo/contratos/backoffice/admin/queries/AdminListOperators.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminInviteOperator` | trata no `command-side` (handler + agregado + outbox) | [AdminInviteOperator.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminInviteOperator.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminChangeOperatorRoles` | trata no `command-side` (handler + agregado + outbox) | [AdminChangeOperatorRoles.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminChangeOperatorRoles.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminDeactivateOperator` | trata no `command-side` (handler + agregado + outbox) | [AdminDeactivateOperator.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminDeactivateOperator.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-ACESSO-006` | **Sem cadastro aberto:** operador só existe por convite do administrador da plataforma (e-mail, papel inicial, validade de 72 horas). O e-mail do operador é do domínio da equipe (`@my-family-pal.com`). Os primeiros administradores de cada ambiente são criados pela infraestrutura (IaC). |
| `RN-BKO-ACESSO-007` | **Papéis:** Administrador da plataforma, Suporte, Curador de catálogo e Leitura (matriz no README do módulo); um operador pode ter mais de um. O papel vale nos três canais e é **reverificado pela API em toda chamada**: esconder no frontend ou no MCP é conveniência, não proteção. Sempre há ao menos um administrador da plataforma ativo. |
| `RN-BKO-ACESSO-011` | **Separação:** operador de teste só vê, convida e muda operadores de teste, e operador real só vê, convida e muda operadores reais. A regra do último administrador conta cada grupo em separado. Fora isso, o operador de teste segue as mesmas regras de login, papel, prazo e trilha. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-SEG-004](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md), [RNF-ADMIN-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-ADMIN-SEG-005](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0060](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Convidar operador | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/rf-bko-acesso-006.test.ts` |
| C02 Mudar papel | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/rf-bko-acesso-006.test.ts` |
| C03 Desativar operador | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/rf-bko-acesso-006.test.ts` |
| C04 Último administrador | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/rf-bko-acesso-006.test.ts` |
| C05 Sem permissão | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/rf-bko-acesso-006.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-ACESSO-006] <título do cenário>`, para `grep -r RF-BKO-ACESSO-006 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-ACESSO-006.md](../../../../06-qualidade/validacoes/05-backoffice/acesso-de-operadores/RF-BKO-ACESSO-006.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-ACESSO-006 --componentes bko,admin`. Cada componente preenche as próprias linhas (`Componente` = `bko`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-ACESSO-006` | `1bb27c2b571c074f` |
| Cenário | `Convidar operador` | `7f9f7f4fe01a3e43` |
| Cenário | `Desativar operador` | `f892ecce49873931` |
| Cenário | `Mudar papel` | `14d1230de9e227c7` |
| Cenário | `Sem permissão` | `94dd8404a85b9a8e` |
| Cenário | `Último administrador` | `dd890a764c9399cc` |
| RN | `RN-BKO-ACESSO-006` | `138e8227f643a5f4` |
| RN | `RN-BKO-ACESSO-007` | `2c720306100b940d` |
| RN | `RN-BKO-ACESSO-011` | `70c3902d1d618dac` |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminChangeOperatorRoles.v1.json` | `d6fd3080a07c4bf8` |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminDeactivateOperator.v1.json` | `b8f15275bbbf6ed0` |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminInviteOperator.v1.json` | `919b5239d8c26b53` |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminListOperators.v1.json` | `9de82bb98084ff0c` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/backoffice/admin/commands/AdminInviteOperator.v1.json` (ca72f64e→919b5239) |
| 2026-12-24 | status a fazer → em implementação |  |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Cenário `Mudar papel` (089c7c3c→14d1230d) |
| 2026-12-24 | base alterada | RN `RN-BKO-ACESSO-011` (novo) |
