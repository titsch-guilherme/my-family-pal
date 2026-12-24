---
id: ESP-RF-TAR-LEMBRETE-004-servico-notificacoes
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-TAR-LEMBRETE-004
componente: servico-notificacoes
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-notificacoes]
base: 8a86da287ee24dcb
atualizado: 2026-12-24
---

# RF-TAR-LEMBRETE-004 · servico-notificacoes — Abrir o item pelo lembrete

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-LEMBRETE-004](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario/README.md#rf-tar-lembrete-004--abrir-o-item-pelo-lembrete-decidido-em-2026-12-24-tar-p-14) · capacidade `lembretes` · visão do RF: [README](README.md) · fila: [_por-componente/servico-notificacoes.md](../../_por-componente/servico-notificacoes.md)

> Como membro com conta, quero tocar no lembrete e cair no item, para resolver na hora.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r03 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-notificacoes/` (ainda não gerado: `node scripts/new-service.ts servico-notificacoes notifications` em `codigo/servicos/servicos-cqrs` (ADR-0033)); rota base `/api/notifications`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-notificacoes](../../../../04-componentes/servicos-cqrs/servico-notificacoes/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetTask` | responde no `query-side` (projeção) | [GetTask.v1.json](../../../../codigo/contratos/planner/queries/GetTask.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `QRY-GetEvent` | responde no `query-side` (projeção) | [GetEvent.v1.json](../../../../codigo/contratos/planner/queries/GetEvent.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-LEMBRETE-008` | A notificação mostra o título e a hora, nunca a descrição, as notas ou o local. Com "Esconder detalhes nos lembretes", mostra só "Você tem um lembrete". |
| `RN-TAR-LEMBRETE-009` | Tocar no lembrete abre o item no dia certo; se ele não existe mais, abre o quadro ou o calendário de hoje com um aviso. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-019](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0040](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0040-privacidade-do-treino-em-segundo-plano.md) (aprovado), [ADR-0089](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0089-lembretes-e-notificacoes-como-recurso-comum.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Tocar no lembrete | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-notificacoes/query-side/tests/rf-tar-lembrete-004.test.ts` |
| C02 Item que não existe mais | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-notificacoes/query-side/tests/rf-tar-lembrete-004.test.ts` |
| C03 Esconder detalhes | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-notificacoes/query-side/tests/rf-tar-lembrete-004.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-LEMBRETE-004] <título do cenário>`, para `grep -r RF-TAR-LEMBRETE-004 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/08-tarefas-e-calendario/lembretes/RF-TAR-LEMBRETE-004.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-LEMBRETE-004 --componentes notif,and,ios`. Cada componente preenche as próprias linhas (`Componente` = `notif`), acrescenta a execução e, no fim, `revalidar` e `indice 08-tarefas-e-calendario --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-LEMBRETE-004` | `7efa62776d0a1310` |
| Cenário | `Esconder detalhes` | `5edb6f623123b44c` |
| Cenário | `Item que não existe mais` | `81346891312fd223` |
| Cenário | `Tocar no lembrete` | `5652754ca85e7c59` |
| RN | `RN-TAR-LEMBRETE-008` | `c51b0e27a590c7f7` |
| RN | `RN-TAR-LEMBRETE-009` | `4ab4964bb106df1b` |
| Contrato | `codigo/contratos/planner/queries/GetEvent.v1.json` | `714b703e37f8b4d7` |
| Contrato | `codigo/contratos/planner/queries/GetTask.v1.json` | `a5c2858743e7db6d` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
