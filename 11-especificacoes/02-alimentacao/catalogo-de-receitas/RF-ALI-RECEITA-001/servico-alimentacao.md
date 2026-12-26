---
id: ESP-RF-ALI-RECEITA-001-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: thread Implementar módulo de alimentação
rf: RF-ALI-RECEITA-001
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: a8fddf18d44ad1ef
atualizado: 2026-12-26
---

# RF-ALI-RECEITA-001 · servico-alimentacao — Listar e buscar receitas da família

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-RECEITA-001](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-001--listar-e-buscar-receitas-da-família) · capacidade `catalogo-de-receitas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro, quero ver as receitas da família e filtrá-las por refeição ou nome, para achar o que cozinhar.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-25-r27 (2026-12-25) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-SearchRecipes` | responde no `query-side` (projeção) | [SearchRecipes.v1.json](../../../../codigo/contratos/nutrition/queries/SearchRecipes.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-RECEITA-001` | Uma receita pertence a uma família e é visível a todos os membros. Só membros adultos criam, editam e excluem. O app registra quem criou. |
| `RN-ALI-RECEITA-008` | A busca ignora maiúsculas e acentos e procura no nome; o filtro de refeição "Todas" não filtra. A lista é ordenada por nome. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0020](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Lista com filtro | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-receita-001.test.ts` |
| C02 Busca por nome | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-receita-001.test.ts` |
| C03 Catálogo vazio | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-receita-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-RECEITA-001] <título do cenário>`, para `grep -r RF-ALI-RECEITA-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-RECEITA-001.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-receitas/RF-ALI-RECEITA-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-RECEITA-001 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-RECEITA-001` | `692a9931f95ee1c3` |
| Cenário | `Busca por nome` | `c08385eb6c1ba1ef` |
| Cenário | `Catálogo vazio` | `6e3cd4c6d43d7b36` |
| Cenário | `Lista com filtro` | `c1999485dc7c8e6e` |
| RN | `RN-ALI-RECEITA-001` | `8cb1187259ac99f1` |
| RN | `RN-ALI-RECEITA-008` | `b1d633e6e50f8b91` |
| Contrato | `codigo/contratos/nutrition/queries/SearchRecipes.v1.json` | `10119ae166d48edc` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/nutrition/queries/SearchRecipes.v1.json` (c4dcfe33→79685563) |
| 2026-12-13 | status a fazer → em implementação | thread Implementar módulo de alimentação |
| 2026-12-13 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/SearchRecipes.v1.json` (79685563→30e7b7d9) |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/nutrition/queries/SearchRecipes.v1.json` (30e7b7d9→c9e454dd) |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/nutrition/queries/SearchRecipes.v1.json` (c9e454dd→10119ae1) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/SearchRecipes.v1.json` (c9e454dd→10119ae1) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-26 | base alterada; status implementada → a atualizar | Cenário `Catálogo vazio` (20b5df5c→6e3cd4c6) |
| 2026-12-26 | status a atualizar → implementada |  |
