---
id: ESP-RF-IA-FERRAMENTAS-005-servico-identidade-familia
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IA-FERRAMENTAS-005
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [servico-identidade-familia]
base: 214ff44fa123919e
atualizado: 2026-12-22
---

# RF-IA-FERRAMENTAS-005 · servico-identidade-familia — Membro-alvo nas ferramentas

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-FERRAMENTAS-005](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/historias-de-usuario/README.md#rf-ia-ferramentas-005--membro-alvo-nas-ferramentas) · capacidade `catalogo-de-ferramentas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como responsável, quero pedir ações para um menor que eu gerencio, para cuidar dos dados dele pelo assistente.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ⛔ | Casos de teste com camada: aprovado em 2026-12-13-r04 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (Unitário 3, Mockado 2); ADRs aprovados: ADR-0085 (proposto) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-ListFamilyMembers` | responde no `query-side` (projeção) | [ListFamilyMembers.v1.json](../../../../codigo/contratos/family/queries/ListFamilyMembers.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-FERRAMENTAS-005` | Ferramentas com membro-alvo aceitam apenas membros da família do usuário. Alvo dependente exige que o usuário seja responsável por ele; alvo outro adulto é permitido a qualquer adulto da família, sem delegação (decidido em 2026-12-07, PQ-028 e PQ-144); a identidade da conta (nome, conta Google) segue `RN-IDF-MEMBRO-010`. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-AGENTE-SEG-009](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente/README.md), [RNF-AGENTE-QUAL-007](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (proposto).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Membro-alvo permitido | cobre | Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-ia-ferramentas-005.test.ts` |
| C02 Membro-alvo não permitido | provável N/A | Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-ia-ferramentas-005.test.ts` |
| C03 Alvo padrão | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-ia-ferramentas-005.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-FERRAMENTAS-005] <título do cenário>`, para `grep -r RF-IA-FERRAMENTAS-005 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/04-assistente-ia/catalogo-de-ferramentas/RF-IA-FERRAMENTAS-005.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-FERRAMENTAS-005 --componentes id-fam,agente`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 04-assistente-ia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-FERRAMENTAS-005` | `9b5f54d17fe9ee66` |
| Cenário | `Alvo padrão` | `c8da12316f7679a9` |
| Cenário | `Membro-alvo não permitido` | `d82fa7b3ebfad7d2` |
| Cenário | `Membro-alvo permitido` | `6e1736776754a204` |
| RN | `RN-IA-FERRAMENTAS-005` | `063a335c3ba857a8` |
| Contrato | `codigo/contratos/family/queries/ListFamilyMembers.v1.json` | `e84e018c307ba105` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | RF `RF-IA-FERRAMENTAS-005` (0b0238ab→9b5f54d1) |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/family/queries/ListFamilyMembers.v1.json` (0f942220→e84e018c) |
