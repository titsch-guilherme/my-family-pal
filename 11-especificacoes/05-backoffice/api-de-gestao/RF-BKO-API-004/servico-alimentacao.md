---
id: ESP-RF-BKO-API-004-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Implementar a API de gestão por módulo no backoffice
rf: RF-BKO-API-004
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [servico-alimentacao]
base: 292797e2e67e753d
atualizado: 2026-12-24
---

# RF-BKO-API-004 · servico-alimentacao — Gerir as receitas de uma família pela API

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-API-004](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario/README.md#rf-bko-api-004--gerir-as-receitas-de-uma-família-pela-api) · capacidade `api-de-gestao` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como operadora, quero criar, corrigir e excluir receitas de uma família pela API, para ajudar quem não consegue cadastrar sozinho.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 5 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminSearchRecipes` | responde no `query-side` (projeção) | [AdminSearchRecipes.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminSearchRecipes.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminGetRecipe` | responde no `query-side` (projeção) | [AdminGetRecipe.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminGetRecipe.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminCreateRecipe` | trata no `command-side` (handler + agregado + outbox) | [AdminCreateRecipe.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminCreateRecipe.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminUpdateRecipe` | trata no `command-side` (handler + agregado + outbox) | [AdminUpdateRecipe.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminUpdateRecipe.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminDeleteRecipe` | trata no `command-side` (handler + agregado + outbox) | [AdminDeleteRecipe.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminDeleteRecipe.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-API-002` | **Uma operação, três canais:** toda operação do backoffice (consulta, ação de família, alteração de dados de membro, catálogo, operadores, trilha) existe na API de gestão; o frontend e o MCP só chamam a API. Consultas e comandos sobre uma família exigem motivo (`RN-BKO-VISAO-002`); dados sensíveis seguem `RN-BKO-VISAO-005` também na API. |
| `RN-BKO-API-003` | **Espelho administrativo:** a alteração de dados de membro e família usa os mesmos casos de uso dos comandos do app (cardápio, receitas, alimentos, metas, restrições, treinos, objetivos), com as mesmas validações, recálculos e eventos. Muda só quem autoriza (papel de operador em vez de membro da família) e quem é o autor (`actor.type = operator`). O backoffice nunca escreve direto no banco. |
| `RN-BKO-API-004` | **Autor visível:** o que a equipe cria ou altera aparece para a família com o autor "Equipe My Family Pal", sem o nome do operador; a trilha guarda o operador, o motivo e o canal. Na v1 a família não recebe aviso no app. Registros feitos pelo próprio membro (diário, sessões de treino, progresso) são só leitura para o operador. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-ADMIN-API-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-ADMIN-API-003](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-ADMIN-API-004](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-PRIV-013](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0060](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) (aprovado), [ADR-0061](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Corrigir ingrediente | provável N/A | Mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-004.test.ts` |
| C02 Criar receita em nome da equipe | cobre | Mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-004.test.ts` |
| C03 Excluir | cobre | Unitário, Mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-004.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-API-004] <título do cenário>`, para `grep -r RF-BKO-API-004 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-API-004.md](../../../../06-qualidade/validacoes/05-backoffice/api-de-gestao/RF-BKO-API-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-API-004 --componentes id-fam,ali,sau,admin`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-API-004` | `f2e4e493989974ae` |
| Cenário | `Corrigir ingrediente` | `b56a1f4f306eb2ad` |
| Cenário | `Criar receita em nome da equipe` | `dc21d5ffec908775` |
| Cenário | `Excluir` | `0c8b5cd5be69b8f2` |
| RN | `RN-BKO-API-002` | `933161c47de7b3c4` |
| RN | `RN-BKO-API-003` | `190af76fb9438660` |
| RN | `RN-BKO-API-004` | `5ac71c2723639dca` |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminCreateRecipe.v1.json` | `7c2ed6f0ccc13d8e` |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminDeleteRecipe.v1.json` | `4c261bf1ba785438` |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminUpdateRecipe.v1.json` | `7ae7c4c6c38a69af` |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetRecipe.v1.json` | `11da8e300c33c822` |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminSearchRecipes.v1.json` | `183cb8e9f3285797` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
- O espelho é [`admin-mirror.ts`](../../../../codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/src/application/admin-mirror.ts): roda o command da família com `actsAs: 'team'`, com prévia que não grava (DEC-1501). Cardápio e alimentos (RF-BKO-API-003 e -005) usam o mesmo.
- O autor gravado é `mfp-team`; o query-side devolve "Equipe My Family Pal" (DEC-1500).
- App e funções próprios: `main/admin-app.ts`, `dist/admin-command` e `dist/admin-query`, ligados à API de gestão por `managementFunctions` ([`management-access.ts`](../../../../codigo/infra/lib/services/management-access.ts)).
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → implementada | Implementar a API de gestão por módulo no backoffice |
| 2026-12-24 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/admin/commands/AdminCreateRecipe.v1.json` (6295844e→eb4c5210); Contrato `codigo/contratos/nutrition/admin/commands/AdminUpdateRecipe.v1.json` (accc12c0→7c60c88b) |
| 2026-12-24 | status a atualizar → implementada |  |
| 2026-12-24 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/admin/commands/AdminCreateRecipe.v1.json` (eb4c5210→7c2ed6f0); Contrato `codigo/contratos/nutrition/admin/commands/AdminUpdateRecipe.v1.json` (7c60c88b→7ae7c4c6); Contrato `codigo/contratos/nutrition/admin/queries/AdminGetRecipe.v1.json` (0f10a52f→11da8e30) |
| 2026-12-24 | status a atualizar → implementada |  |
