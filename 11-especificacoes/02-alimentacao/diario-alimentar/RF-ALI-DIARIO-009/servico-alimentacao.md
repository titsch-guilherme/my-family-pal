---
id: ESP-RF-ALI-DIARIO-009-servico-alimentacao
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: thread Implementar módulo de alimentação
rf: RF-ALI-DIARIO-009
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: a16591d99fab93fb
atualizado: 2026-12-24
---

# RF-ALI-DIARIO-009 · servico-alimentacao — Favoritos e recentes

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-DIARIO-009](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-009--favoritos-e-recentes) · capacidade `diario-alimentar` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro, quero achar rápido o que eu como sempre, para registrar em poucos toques.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ⛔ | aprovado e alterado depois |
| Auditoria de prontidão do RF | ⛔ | Requisito aprovado: aprovado em 2026-12-12-r02 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (doc: `aprovado`).; Casos de teste com camada: aprovado em 2026-12-14-r12 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (Unitário 3, Screenshot 3, E2E 3) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-SetFavoriteItem` | trata no `command-side` (handler + agregado + outbox) | [SetFavoriteItem.v1.json](../../../../codigo/contratos/nutrition/commands/SetFavoriteItem.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-ListRecentAndFavoriteItems` | responde no `query-side` (projeção) | [ListRecentAndFavoriteItems.v1.json](../../../../codigo/contratos/nutrition/queries/ListRecentAndFavoriteItems.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-FavoriteItemSet` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [FavoriteItemSet.v1.json](../../../../codigo/contratos/nutrition/events/FavoriteItemSet.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-DIARIO-009` | **Favoritos** são da família (DEC-1563) e aceitam alimentos e receitas: o que um membro marca ou desmarca vale para todos. **Recentes** = até 20 itens distintos registrados pelo membro nos últimos 30 dias, do mais recente ao mais antigo, com a última quantidade e medida usadas. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Marcar favorito | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-009.test.ts` |
| C02 Recentes | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-009.test.ts` |
| C03 Favoritos são da família | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-009.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-DIARIO-009] <título do cenário>`, para `grep -r RF-ALI-DIARIO-009 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-DIARIO-009.md](../../../../06-qualidade/validacoes/02-alimentacao/diario-alimentar/RF-ALI-DIARIO-009.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-DIARIO-009 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-DIARIO-009` | `a6fc06c5510a81ee` |
| Cenário | `Favoritos são da família` | `6164cf7be18bf4d8` |
| Cenário | `Marcar favorito` | `b34bf6c17ff5d7c0` |
| Cenário | `Recentes` | `d9117f7737976bd5` |
| RN | `RN-ALI-DIARIO-009` | `e284faa2a46c5cea` |
| Contrato | `codigo/contratos/nutrition/commands/SetFavoriteItem.v1.json` | `ea204b412c52f3d7` |
| Contrato | `codigo/contratos/nutrition/events/FavoriteItemSet.v1.json` | `28cb4bc81ca75576` |
| Contrato | `codigo/contratos/nutrition/queries/ListRecentAndFavoriteItems.v1.json` | `67923cf2cc7550eb` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/nutrition/queries/ListRecentAndFavoriteItems.v1.json` (05539318→d3b8888e) |
| 2026-12-13 | status a fazer → em implementação | thread Implementar módulo de alimentação |
| 2026-12-23 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/ListRecentAndFavoriteItems.v1.json` (d3b8888e→57197c76) |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/ListRecentAndFavoriteItems.v1.json` (d3b8888e→57197c76) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/ListRecentAndFavoriteItems.v1.json` (57197c76→db2bf271) |
| 2026-12-24 | base alterada | Cenário `Favoritos são da família` (novo); Cenário `Favoritos são de cada membro` (removido); Cenário `Marcar favorito` (7a590d35→b34bf6c1); Contrato `codigo/contratos/nutrition/commands/SetFavoriteItem.v1.json` (cc22a05a→ea204b41); Contrato `codigo/contratos/nutrition/queries/ListRecentAndFavoriteItems.v1.json` (db2bf271→67923cf2); RN `RN-ALI-DIARIO-009` (6d6432ca→e284faa2) |
