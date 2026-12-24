---
id: ESP-RF-TAR-LEMBRETE-005-servico-notificacoes
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-TAR-LEMBRETE-005
componente: servico-notificacoes
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-notificacoes]
base: c2fc737752cfc0ed
atualizado: 2026-12-24
---

# RF-TAR-LEMBRETE-005 · servico-notificacoes — Escolher quais lembretes receber

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-LEMBRETE-005](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario/README.md#rf-tar-lembrete-005--escolher-quais-lembretes-receber-decidido-em-2026-12-24-tar-p-14) · capacidade `lembretes` · visão do RF: [README](README.md) · fila: [_por-componente/servico-notificacoes.md](../../_por-componente/servico-notificacoes.md)

> Como membro com conta, quero escolher os meus lembretes, para receber só os que me servem.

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
| `QRY-GetReminderPreferences` | responde no `query-side` (projeção) | [GetReminderPreferences.v1.json](../../../../codigo/contratos/notifications/queries/GetReminderPreferences.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-UpdateReminderPreferences` | trata no `command-side` (handler + agregado + outbox) | [UpdateReminderPreferences.v1.json](../../../../codigo/contratos/notifications/commands/UpdateReminderPreferences.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-LEMBRETE-010` | Cada membro escolhe se recebe lembretes de tarefas domésticas e de eventos e se esconde os detalhes. A escolha vale em todos os aparelhos; a permissão do sistema é de cada um. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-011](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0070](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0070-preferencias-do-membro-no-servidor.md) (aprovado), [ADR-0089](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0089-lembretes-e-notificacoes-como-recurso-comum.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Desligar um tipo | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-notificacoes/command-side/tests/rf-tar-lembrete-005.test.ts` |
| C02 Mesma escolha em todos os aparelhos | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-notificacoes/command-side/tests/rf-tar-lembrete-005.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-LEMBRETE-005] <título do cenário>`, para `grep -r RF-TAR-LEMBRETE-005 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/08-tarefas-e-calendario/lembretes/RF-TAR-LEMBRETE-005.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-LEMBRETE-005 --componentes notif,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `notif`), acrescenta a execução e, no fim, `revalidar` e `indice 08-tarefas-e-calendario --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-LEMBRETE-005` | `50aa2771825bd4c5` |
| Cenário | `Desligar um tipo` | `aa6aab2ab0390b7e` |
| Cenário | `Mesma escolha em todos os aparelhos` | `a7a3c7d9832fe2a8` |
| RN | `RN-TAR-LEMBRETE-010` | `d59321a3325ce6d3` |
| Contrato | `codigo/contratos/notifications/commands/UpdateReminderPreferences.v1.json` | `a358b5a8f56abfdd` |
| Contrato | `codigo/contratos/notifications/queries/GetReminderPreferences.v1.json` | `d8d8a826f5d0c2ce` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
