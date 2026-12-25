---
id: ESP-RF-BKO-CATBASE-003-servico-alimentacao
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-BKO-CATBASE-003
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [servico-alimentacao]
base: 267f3716effc7e18
atualizado: 2026-12-24
---

# RF-BKO-CATBASE-003 · servico-alimentacao — Aplicar o lote e acompanhar o processamento

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-CATBASE-003](../../../../01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/historias-de-usuario/README.md#rf-bko-catbase-003--aplicar-o-lote-e-acompanhar-o-processamento) · capacidade `gestao-de-catalogo-base` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como curador, quero aplicar a prévia e acompanhar o andamento, para saber quando terminou e o que falhou.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ⛔ | Telas aprovadas: Lotes (alterada depois da aprovação) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminListCatalogBatches` | responde no `query-side` (projeção) | [AdminListCatalogBatches.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminListCatalogBatches.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminGetCatalogBatch` | responde no `query-side` (projeção) | [AdminGetCatalogBatch.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminApplyCatalogBatch` | trata no `command-side` (handler + agregado + outbox) | [AdminApplyCatalogBatch.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminApplyCatalogBatch.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-CATBASE-006` | **Lote**: arquivo CSV (UTF-8, modelo oficial) ou JSON Lines, até 10.000 linhas; cada linha tem uma operação (`criar`, `atualizar`, `desativar`, `reativar`, `verificar`). O envio gera uma **prévia** (validação linha a linha, antes e depois, sem efeito) válida por 24 horas; só a aplicação pelo id da prévia, com motivo, muda o catálogo. As linhas válidas são aplicadas e as inválidas, relatadas; uma linha cujo item mudou depois da prévia é rejeitada. Aplicar a mesma prévia de novo não repete nada. |
| `RN-BKO-CATBASE-008` | Toda alteração (item, lote, sugestão, desfazer) grava no **histórico do item** operador, canal, lote, data e hora, campos antes e depois e motivo, e entra na trilha de auditoria. O lote guarda quem enviou, o arquivo, a prévia, o relatório e o estado. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-ADMIN-API-002](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-OBS-007](../../../../02-requisitos-nao-funcionais/01-sistema/observabilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0061](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Aplicar | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-003.test.ts` |
| C02 Relatório | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-003.test.ts` |
| C03 Prévia vencida | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-003.test.ts` |
| C04 Catálogo mudou desde a prévia | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-003.test.ts` |
| C05 Aplicar de novo | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-CATBASE-003] <título do cenário>`, para `grep -r RF-BKO-CATBASE-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-CATBASE-003.md](../../../../06-qualidade/validacoes/05-backoffice/gestao-de-catalogo-base/RF-BKO-CATBASE-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-CATBASE-003 --componentes ali,admin`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-CATBASE-003` | `2c73df28b8f1a40a` |
| Cenário | `Aplicar` | `0bc074d06eec7c63` |
| Cenário | `Aplicar de novo` | `cbecb713b0caa9ca` |
| Cenário | `Catálogo mudou desde a prévia` | `d04296fc85a4c175` |
| Cenário | `Prévia vencida` | `864869e739eda313` |
| Cenário | `Relatório` | `a7640c68f7d2a79e` |
| RN | `RN-BKO-CATBASE-006` | `dfe8a861a32f7106` |
| RN | `RN-BKO-CATBASE-008` | `66c869de93df35f9` |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminApplyCatalogBatch.v1.json` | `a6970eb1a752c02c` |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json` | `6c0d910a1630c9d3` |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminListCatalogBatches.v1.json` | `89f1957edc29d479` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json` (be8e6b1d→b29195bc); Contrato `codigo/contratos/nutrition/admin/queries/AdminListCatalogBatches.v1.json` (539ff11a→3f6ac48b) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json` (b29195bc→b18c4d70); Contrato `codigo/contratos/nutrition/admin/queries/AdminListCatalogBatches.v1.json` (3f6ac48b→d605a1e4) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/admin/commands/AdminApplyCatalogBatch.v1.json` (8416fb08→a6970eb1); Contrato `codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json` (b18c4d70→6c0d910a); Contrato `codigo/contratos/nutrition/admin/queries/AdminListCatalogBatches.v1.json` (d605a1e4→89f1957e) |
| 2026-12-24 | status a fazer → em implementação |  |
