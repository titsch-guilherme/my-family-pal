---
id: ESP-RF-BKO-VISAO-002-servico-identidade-familia
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Implementar busca e fichas do backoffice
rf: RF-BKO-VISAO-002
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [servico-identidade-familia]
base: 134009cde8559787
atualizado: 2026-12-28
---

# RF-BKO-VISAO-002 · servico-identidade-familia — Ficha do usuário

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-VISAO-002](../../../../01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario/README.md#rf-bko-visao-002--ficha-do-usuário) · capacidade `visao-do-usuario-e-da-familia` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como operadora de suporte, quero ver o estado da conta de uma pessoa numa tela, para diagnosticar problemas de acesso.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminGetUser` | responde no `query-side` (projeção) | [AdminGetUser.v1.json](../../../../codigo/contratos/family/admin/queries/AdminGetUser.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-VISAO-002` | **Motivo:** abrir a ficha de um usuário ou de uma família pede um motivo (categoria de uma lista: atendimento, privacidade, abuso, correção de dados, outro; e um texto de até 200 caracteres, que pode ser o número do caso). O motivo vale para aquela família por 30 minutos, em todos os canais, e é gravado em cada registro de auditoria. |
| `RN-BKO-VISAO-003` | **Ficha do usuário:** nome, e-mail da conta Google, identificadores, criação, último acesso, estado (Ativo ou Bloqueado), idioma, unidade de medida, família e papel, sessões ativas (tipo de aparelho e último uso, sem IP completo). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-013](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-ADMIN-PRIV-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-ADMIN-API-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0061](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Ficha | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-002.test.ts` |
| C02 Motivo pedido uma vez por atendimento | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-002.test.ts` |
| C03 Papel sem acesso | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-VISAO-002] <título do cenário>`, para `grep -r RF-BKO-VISAO-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-VISAO-002.md](../../../../06-qualidade/validacoes/05-backoffice/visao-do-usuario-e-da-familia/RF-BKO-VISAO-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-VISAO-002 --componentes id-fam,ali,sau,admin`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-VISAO-002` | `61b6783067276484` |
| Cenário | `Ficha` | `030873c09c297c9c` |
| Cenário | `Motivo pedido uma vez por atendimento` | `540edb65db3af5d2` |
| Cenário | `Papel sem acesso` | `a4e7e57f972371a8` |
| RN | `RN-BKO-VISAO-002` | `c961b19fc4887b60` |
| RN | `RN-BKO-VISAO-003` | `daf4271f44dde39e` |
| Contrato | `codigo/contratos/family/admin/queries/AdminGetUser.v1.json` | `789752d2b8b95d4b` |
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
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/family/admin/queries/AdminGetUser.v1.json` (23a22c71→a5cd8503) |
| 2026-12-24 | status a atualizar → em implementação | Implementar busca e fichas do backoffice |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/family/admin/queries/AdminGetUser.v1.json` (a5cd8503→da78677d) |
| 2026-12-24 | status a atualizar → em implementação | Implementar busca e fichas do backoffice |
| 2026-12-28 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/family/admin/queries/AdminGetUser.v1.json` (da78677d→789752d2) |
| 2026-12-28 | status a atualizar → implementada |  |
