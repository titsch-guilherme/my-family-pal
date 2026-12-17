---
id: ESP-RF-IDF-FAMILIA-008-servico-identidade-familia
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IDF-FAMILIA-008
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-identidade-familia]
base: 97d1b5d686fdfacd
atualizado: 2026-12-09
---

# RF-IDF-FAMILIA-008 · servico-identidade-familia — Sair da família (item no perfil, ao lado de "Excluir conta", `RF-IDF-AUTH-010`)

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-FAMILIA-008](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario/README.md#rf-idf-familia-008--sair-da-família) · capacidade `gestao-de-familia` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como membro adulto, quero sair da família, para deixar de compartilhar meus dados com ela ou entrar em outra.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ⛔ | Componentes aprovados: NavigationRail (alterado depois da aprovação) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-identidade-familia family` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-LeaveFamily` | trata no `command-side` (handler + agregado + outbox) | [LeaveFamily.v1.json](../../../../codigo/contratos/family/commands/LeaveFamily.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `EVT-MemberLeft` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [MemberLeft.v1.json](../../../../codigo/contratos/family/events/MemberLeft.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-FAMILIA-001` | Toda família tem sempre pelo menos um administrador ativo. Nenhuma ação (rebaixar, remover, sair) pode deixar a família sem administrador, exceto a exclusão da família por `RN-IDF-FAMILIA-009`. |
| `RN-IDF-FAMILIA-009` | Qualquer adulto ativo pode sair, exceto o último administrador enquanto houver outros adultos ativos (precisa promover alguém antes). Se quem sai é o **único adulto ativo**, sair exclui a família inteira (dependentes, pendentes, convites e dados), após confirmação reforçada. Dependente com conta vinculada não sai por conta própria. |
| `RN-IDF-FAMILIA-011` | Quando um adulto sai ou é removido, os dados pessoais dele (metas de macros, objetivos, progresso, treinos) deixam de ser visíveis à família e seguem a política de retenção e exclusão; o conteúdo compartilhado que ele criou (ex.: receitas) permanece na família. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-006](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-CQRS-PRIV-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0019](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0019-eventos-com-eventbridge-sqs-e-outbox.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Membro sai | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-008.test.ts` |
| C02 Último administrador com outros adultos (decidido em 2026-12-07, PQ-024) | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-008.test.ts` |
| C03 Único adulto ativo (decidido em 2026-12-08, PQ-029) | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-008.test.ts` |
| C04 Dependente com conta vinculada (decidido em 2026-12-07, PQ-026) | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-008.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-FAMILIA-008] <título do cenário>`, para `grep -r RF-IDF-FAMILIA-008 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-FAMILIA-008.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/gestao-de-familia/RF-IDF-FAMILIA-008.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-FAMILIA-008 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-FAMILIA-008` | `298203522dc7bbca` |
| Cenário | `Dependente com conta vinculada (decidido em 2026-12-07, PQ-026)` | `c74b33971328973e` |
| Cenário | `Membro sai` | `14c90cfba1b6ef15` |
| Cenário | `Último administrador com outros adultos (decidido em 2026-12-07, PQ-024)` | `91aeecc9f07352ac` |
| Cenário | `Único adulto ativo (decidido em 2026-12-08, PQ-029)` | `3563822e3a105126` |
| RN | `RN-IDF-FAMILIA-001` | `531fe3d9482f843e` |
| RN | `RN-IDF-FAMILIA-009` | `308b6dfdbceb7d55` |
| RN | `RN-IDF-FAMILIA-011` | `0671181a6632a238` |
| Contrato | `codigo/contratos/family/commands/LeaveFamily.v1.json` | `fbc1f421ad05e4ad` |
| Contrato | `codigo/contratos/family/events/MemberLeft.v1.json` | `1879332691fb9709` |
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
| 2026-12-09 | status implementada → implementada |  |
