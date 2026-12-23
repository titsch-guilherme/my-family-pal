---
id: ESP-RF-BKO-VISAO-004-servico-identidade-familia
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-BKO-VISAO-004
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [servico-identidade-familia]
base: b37248208a5b1e74
atualizado: 2026-12-23
---

# RF-BKO-VISAO-004 · servico-identidade-familia — Dados do membro em cada módulo

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-VISAO-004](../../../../01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario/README.md#rf-bko-visao-004--dados-do-membro-em-cada-módulo) · capacidade `visao-do-usuario-e-da-familia` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como operadora de suporte, quero ver o que um membro tem em cada módulo, para entender a dúvida dele sem pedir prints.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ⛔ | aprovado e alterado depois |
| Auditoria de prontidão do RF | ⛔ | Requisito aprovado: aprovado em 2026-12-13-r01 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (doc: `aprovado`).; Telas aprovadas: FichaFamilia (alterada depois da aprovação) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: BKO-P-14 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminGetMemberData` | responde no `query-side` (projeção) | [AdminGetMemberData.v1.json](../../../../codigo/contratos/health/admin/queries/AdminGetMemberData.v1.json), [AdminGetMemberData.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminGetMemberData.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-VISAO-004` | **Ficha da família:** nome, criação, estado, membros (tipo, papel, situação, conta vinculada ou não, responsáveis dos dependentes), convites pendentes sem o link e, por módulo, os dados da família (cardápio da semana e semanas anteriores, receitas, alimentos próprios) e de cada membro. A ficha é só leitura. |
| `RN-BKO-VISAO-005` | **Dado sensível:** são dados de saúde as metas de macros, restrições alimentares, diário alimentar, plano de treino, histórico de treinos, objetivos, progresso e avaliações corporais; e é dado de dependente qualquer dado de um membro dependente. Eles chegam escondidos e só são mostrados depois de "Revelar" com motivo, por operador com papel Suporte ou Administrador da plataforma; a revelação vale 30 minutos para aquele membro e é auditada com o que foi revelado. Conversas com o assistente nunca são mostradas. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-013](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-ADMIN-PRIV-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-ADMIN-API-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0061](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Alimentação da família | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-004.test.ts` |
| C02 Dados de saúde escondidos | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-004.test.ts` |
| C03 Saúde e exercícios | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-004.test.ts` |
| C04 Só leitura | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-004.test.ts` |
| C05 Conteúdo de conversa nunca aparece | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-004.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-VISAO-004] <título do cenário>`, para `grep -r RF-BKO-VISAO-004 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/05-backoffice/visao-do-usuario-e-da-familia/RF-BKO-VISAO-004.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-VISAO-004 --componentes id-fam,ali,sau,admin`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 05-backoffice --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-VISAO-004` | `d6363c75ba04990e` |
| Cenário | `Alimentação da família` | `84aa97d52907e971` |
| Cenário | `Conteúdo de conversa nunca aparece` | `e6f553d525bbac93` |
| Cenário | `Dados de saúde escondidos` | `bc5a81b3bab2a137` |
| Cenário | `Saúde e exercícios` | `1cb2a732b16e1cf0` |
| Cenário | `Só leitura` | `be9f020027d45229` |
| RN | `RN-BKO-VISAO-004` | `ee1bd1f09528fc2f` |
| RN | `RN-BKO-VISAO-005` | `bb194920c6879128` |
| Contrato | `codigo/contratos/health/admin/queries/AdminGetMemberData.v1.json` | `dbfbbd88f5ab1e26` |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetMemberData.v1.json` | `169321dfc90a749b` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-23 | base alterada | Cenário `Dados de saúde escondidos` (dcc7f10c→bc5a81b3); Cenário `Saúde e exercícios` (a6f37a2d→1cb2a732) |
