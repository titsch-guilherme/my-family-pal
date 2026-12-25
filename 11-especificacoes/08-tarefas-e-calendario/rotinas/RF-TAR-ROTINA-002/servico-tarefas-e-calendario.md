---
id: ESP-RF-TAR-ROTINA-002-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Escrever o módulo de tarefas e calendário da família
rf: RF-TAR-ROTINA-002
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/rotinas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: 20fc6b2e99fc3a85
atualizado: 2026-12-24
---

# RF-TAR-ROTINA-002 · servico-tarefas-e-calendario — Rotina não feita passa em branco

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-ROTINA-002](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/rotinas/historias-de-usuario/README.md#rf-tar-rotina-002--rotina-não-feita-passa-em-branco) · capacidade `rotinas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro da família, quero que a rotina que não fiz não vire cobrança, para começar cada dia do zero.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r07 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/` (gerado); rota base `/api/planner`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-tarefas-e-calendario](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetTaskBoard` | responde no `query-side` (projeção) | [GetTaskBoard.v1.json](../../../../codigo/contratos/planner/queries/GetTaskBoard.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-ROTINA-004` | A rotina que não foi feita até o fim do dia **passa em branco**: não vira pendência, não passa para o dia seguinte e não se soma à próxima. Ela volta na próxima repetição, por fazer. |
| `RN-TAR-ROTINA-005` | O app nunca cobra uma rotina: sem marca de atraso, sem contagem de dias perdidos, sem aviso e sem lembrete, no dia ou depois. |
| `RN-TAR-ROTINA-006` | A rotina pode ser marcada até o fim do dia, mesmo depois que a parte dela passou. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/rotinas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-I18N-011](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0087](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0087-recorrencia-e-ocorrencias-calculadas-na-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 No dia seguinte ela volta limpa | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-rotina-002.test.ts` |
| C02 Vários dias sem marcar | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-rotina-002.test.ts` |
| C03 Não entra nas pendências | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-rotina-002.test.ts` |
| C04 Sem aviso | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-rotina-002.test.ts` |
| C05 Parte do dia que já passou | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-rotina-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-ROTINA-002] <título do cenário>`, para `grep -r RF-TAR-ROTINA-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-ROTINA-002.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/rotinas/RF-TAR-ROTINA-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-ROTINA-002 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-ROTINA-002` | `91a7f41b0eae9c5a` |
| Cenário | `No dia seguinte ela volta limpa` | `d8ee26c493e88cb6` |
| Cenário | `Não entra nas pendências` | `eacfe57be2aa7757` |
| Cenário | `Parte do dia que já passou` | `72b6cb92f57e0590` |
| Cenário | `Sem aviso` | `3658cda0158f4260` |
| Cenário | `Vários dias sem marcar` | `22d4f56a262d70ef` |
| RN | `RN-TAR-ROTINA-004` | `730c30a45ee982eb` |
| RN | `RN-TAR-ROTINA-005` | `1f931de5f1d6eab6` |
| RN | `RN-TAR-ROTINA-006` | `dbb5ea74492d03a0` |
| Contrato | `codigo/contratos/planner/queries/GetTaskBoard.v1.json` | `6a0c0a4cfc0a0acf` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Cenário `Não entra nas pendências` (72123644→eacfe57b) |
| 2026-12-24 | status a fazer → em implementação | Escrever o módulo de tarefas e calendário da família |
