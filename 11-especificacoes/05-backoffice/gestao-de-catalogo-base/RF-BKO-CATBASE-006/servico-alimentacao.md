---
id: ESP-RF-BKO-CATBASE-006-servico-alimentacao
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-BKO-CATBASE-006
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [servico-alimentacao]
base: 7216832b6bca9044
atualizado: 2026-12-24
---

# RF-BKO-CATBASE-006 · servico-alimentacao — Revisar sugestões de produtos das famílias

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-CATBASE-006](../../../../01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/historias-de-usuario/README.md#rf-bko-catbase-006--revisar-sugestões-de-produtos-das-famílias) · capacidade `gestao-de-catalogo-base` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como curador, quero revisar os produtos que as famílias cadastraram por não acharem o código, para decidir o que entra no catálogo base.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ⛔ | Telas aprovadas: Catalogo (alterada depois da aprovação) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminListFoodSuggestions` | responde no `query-side` (projeção) | [AdminListFoodSuggestions.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminListFoodSuggestions.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminReviewFoodSuggestions` | trata no `command-side` (handler + agregado + outbox) | [AdminReviewFoodSuggestions.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminReviewFoodSuggestions.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-CATBASE-006` | **Lote**: arquivo CSV (UTF-8, modelo oficial) ou JSON Lines, até 10.000 linhas; cada linha tem uma operação (`criar`, `atualizar`, `desativar`, `reativar`, `verificar`). O envio gera uma **prévia** (validação linha a linha, antes e depois, sem efeito) válida por 24 horas; só a aplicação pelo id da prévia, com motivo, muda o catálogo. As linhas válidas são aplicadas e as inválidas, relatadas; uma linha cujo item mudou depois da prévia é rejeitada. Aplicar a mesma prévia de novo não repete nada. |
| `RN-BKO-CATBASE-009` | **Sugestões das famílias**: o produto cadastrado por uma família sem correspondência no código entra na fila com código, nome, marca e valores, **sem identificar a família nem o usuário**. O curador aprova (cria item com origem `sugestao-revisada`), rejeita (com motivo) ou marca como duplicata; aprovar ou rejeitar várias de uma vez é um lote. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-ADMIN-API-002](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-OBS-007](../../../../02-requisitos-nao-funcionais/01-sistema/observabilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0061](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Aprovar | cobre | Unitário, Mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-006.test.ts` |
| C02 Duplicata | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-006.test.ts` |
| C03 Sem identificação | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-006.test.ts` |
| C04 Em lote | provável N/A | Mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-006.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-CATBASE-006] <título do cenário>`, para `grep -r RF-BKO-CATBASE-006 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-CATBASE-006.md](../../../../06-qualidade/validacoes/05-backoffice/gestao-de-catalogo-base/RF-BKO-CATBASE-006.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-CATBASE-006 --componentes ali,admin`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-CATBASE-006` | `312ea5e29d5f1a6b` |
| Cenário | `Aprovar` | `0c0c40e579d9e6ca` |
| Cenário | `Duplicata` | `7153bb24599343d3` |
| Cenário | `Em lote` | `97c18f8cb58fd1b1` |
| Cenário | `Sem identificação` | `8972444575e207ea` |
| RN | `RN-BKO-CATBASE-006` | `dfe8a861a32f7106` |
| RN | `RN-BKO-CATBASE-009` | `87806648cd26051f` |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminReviewFoodSuggestions.v1.json` | `b5254f8ee4aab050` |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminListFoodSuggestions.v1.json` | `411141940c6e966d` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/admin/queries/AdminListFoodSuggestions.v1.json` (10c28718→41114194) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/admin/commands/AdminReviewFoodSuggestions.v1.json` (4514ad85→6b20285b) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/admin/commands/AdminReviewFoodSuggestions.v1.json` (6b20285b→b5254f8e) |
| 2026-12-24 | status a fazer → em implementação |  |
