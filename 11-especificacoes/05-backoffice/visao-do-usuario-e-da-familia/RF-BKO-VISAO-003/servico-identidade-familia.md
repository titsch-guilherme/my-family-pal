---
id: ESP-RF-BKO-VISAO-003-servico-identidade-familia
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: Implementar busca e fichas do backoffice
rf: RF-BKO-VISAO-003
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [servico-identidade-familia]
base: 0d5d6fd3b2f4b8f7
atualizado: 2026-12-24
---

# RF-BKO-VISAO-003 · servico-identidade-familia — Ficha da família

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-VISAO-003](../../../../01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario/README.md#rf-bko-visao-003--ficha-da-família) · capacidade `visao-do-usuario-e-da-familia` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como operadora de suporte, quero ver a família inteira de uma vez, para entender quem é quem antes de agir.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ⛔ | Telas aprovadas: FichaFamilia (alterada depois da aprovação) |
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
| `QRY-AdminGetFamily` | responde no `query-side` (projeção) | [AdminGetFamily.v1.json](../../../../codigo/contratos/family/admin/queries/AdminGetFamily.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-VISAO-002` | **Motivo:** abrir a ficha de um usuário ou de uma família pede um motivo (categoria de uma lista: atendimento, privacidade, abuso, correção de dados, outro; e um texto de até 200 caracteres, que pode ser o número do caso). O motivo vale para aquela família por 30 minutos, em todos os canais, e é gravado em cada registro de auditoria. |
| `RN-BKO-VISAO-004` | **Ficha da família:** nome, criação, estado, membros (tipo, papel, situação, conta vinculada ou não, responsáveis dos dependentes), convites pendentes sem o link e, por módulo, os dados da família (cardápio da semana e semanas anteriores, receitas, alimentos próprios) e de cada membro. A ficha é só leitura. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-013](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-ADMIN-PRIV-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-ADMIN-API-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0061](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Ficha | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-003.test.ts` |
| C02 Dependente sem dado sensível à vista | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-003.test.ts` |
| C03 Família sem administrador ativo | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-VISAO-003] <título do cenário>`, para `grep -r RF-BKO-VISAO-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-VISAO-003.md](../../../../06-qualidade/validacoes/05-backoffice/visao-do-usuario-e-da-familia/RF-BKO-VISAO-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-VISAO-003 --componentes id-fam,ali,sau,admin`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-VISAO-003` | `6a08b0a4c242693d` |
| Cenário | `Dependente sem dado sensível à vista` | `c83ec6cc537f7630` |
| Cenário | `Família sem administrador ativo` | `427ac11cdbd4280d` |
| Cenário | `Ficha` | `1fe230d9434389eb` |
| RN | `RN-BKO-VISAO-002` | `c961b19fc4887b60` |
| RN | `RN-BKO-VISAO-004` | `ee1bd1f09528fc2f` |
| Contrato | `codigo/contratos/family/admin/queries/AdminGetFamily.v1.json` | `ff9af9b99ce8adbe` |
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
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/family/admin/queries/AdminGetFamily.v1.json` (57b38496→ff9af9b9) |
| 2026-12-24 | status a atualizar → em implementação | Implementar busca e fichas do backoffice |
