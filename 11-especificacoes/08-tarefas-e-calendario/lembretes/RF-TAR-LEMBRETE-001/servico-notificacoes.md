---
id: ESP-RF-TAR-LEMBRETE-001-servico-notificacoes
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Finalizar os RFs de Tarefas
rf: RF-TAR-LEMBRETE-001
componente: servico-notificacoes
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-notificacoes]
base: ba13331ca476e749
atualizado: 2026-12-31
---

# RF-TAR-LEMBRETE-001 · servico-notificacoes — Ligar os lembretes no aparelho

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-LEMBRETE-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario/README.md#rf-tar-lembrete-001--ligar-os-lembretes-no-aparelho-decidido-em-2026-12-24-tar-p-13) · capacidade `lembretes` · visão do RF: [README](README.md) · fila: [_por-componente/servico-notificacoes.md](../../_por-componente/servico-notificacoes.md)

> Como membro com conta, quero ligar os lembretes quando eu precisar deles, para não ser interrompido por uma permissão sem contexto.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r03 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-notificacoes/` (gerado); rota base `/api/notifications`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-notificacoes](../../../../04-componentes/servicos-cqrs/servico-notificacoes/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-RegisterDevice` | trata no `command-side` (handler + agregado + outbox) | [RegisterDevice.v1.json](../../../../codigo/contratos/notifications/commands/RegisterDevice.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-UnregisterDevice` | trata no `command-side` (handler + agregado + outbox) | [UnregisterDevice.v1.json](../../../../codigo/contratos/notifications/commands/UnregisterDevice.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-DeviceRegistered` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [DeviceRegistered.v1.json](../../../../codigo/contratos/notifications/events/DeviceRegistered.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-LEMBRETE-001` | O pedido de permissão do sistema só aparece depois de a pessoa escolher "Ligar lembretes", num momento em que um lembrete faz sentido. Recusar não impede nada no app. |
| `RN-TAR-LEMBRETE-002` | Lembretes chegam aos celulares e tablets com o app, em todos os aparelhos em que a pessoa está conectada. Sair da conta desliga o aparelho. No web não há notificação nesta fase. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-019](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-ANDROID-COMPAT-001](../../../../02-requisitos-nao-funcionais/02-por-componente/app-android/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0089](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0089-lembretes-e-notificacoes-como-recurso-comum.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Pedido no momento certo | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-notificacoes/command-side/tests/rf-tar-lembrete-001.test.ts` |
| C02 Permissão negada | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-notificacoes/command-side/tests/rf-tar-lembrete-001.test.ts` |
| C03 Sair da conta | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-notificacoes/command-side/tests/rf-tar-lembrete-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-LEMBRETE-001] <título do cenário>`, para `grep -r RF-TAR-LEMBRETE-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-LEMBRETE-001.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/lembretes/RF-TAR-LEMBRETE-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-LEMBRETE-001 --componentes notif,and,ios`. Cada componente preenche as próprias linhas (`Componente` = `notif`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-LEMBRETE-001` | `ec493009d0492928` |
| Cenário | `Pedido no momento certo` | `d3e622616f3e0f88` |
| Cenário | `Permissão negada` | `2d37c5e55dd70473` |
| Cenário | `Sair da conta` | `37f91a927b21d218` |
| RN | `RN-TAR-LEMBRETE-001` | `79ef55f1d33da791` |
| RN | `RN-TAR-LEMBRETE-002` | `18718014dcb2dfa1` |
| Contrato | `codigo/contratos/notifications/commands/RegisterDevice.v1.json` | `bac6324550c0693d` |
| Contrato | `codigo/contratos/notifications/commands/UnregisterDevice.v1.json` | `2941f02229264c7d` |
| Contrato | `codigo/contratos/notifications/events/DeviceRegistered.v1.json` | `8e366b514315eae6` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/notifications/commands/RegisterDevice.v1.json` (b56d4038→bac63245) |
| 2026-12-31 | status a fazer → em implementação | Finalizar os RFs de Tarefas |
