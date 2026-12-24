---
id: ESP-RF-TAR-QUADRO-001-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Escrever o módulo de tarefas e calendário da família
rf: RF-TAR-QUADRO-001
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: fb698452ff686ae9
atualizado: 2026-12-24
---

# RF-TAR-QUADRO-001 · servico-tarefas-e-calendario — Ver o dia de cada membro

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-QUADRO-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario/README.md#rf-tar-quadro-001--ver-o-dia-de-cada-membro) · capacidade `quadro-de-tarefas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro da família, quero ver num só lugar o que cada pessoa tem para hoje, para saber o que falta sem perguntar a ninguém.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r03 (2026-12-24) |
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
| `RN-TAR-QUADRO-001` | O quadro de um dia mostra primeiro o grupo **Livres** (só quando há alguma) e depois um grupo por membro ativo, começando por quem está usando e seguindo a ordem de membros da família. Convidado que ainda não entrou não tem grupo. Dentro do grupo a ordem é: **Pendentes** (as mais antigas primeiro), tarefas domésticas do dia (com hora, por hora; depois as sem hora), **Sem data** e rotinas por parte do dia. |
| `RN-TAR-QUADRO-002` | As partes do dia usam as **mesmas janelas das refeições** do cardápio (`RN-INI-RESUMO-003`), pela hora do aparelho: **manhã** é a janela do café da manhã (4h01 às 11h); **tarde**, a do almoço e a do lanche da tarde (11h01 às 17h); **noite**, a do jantar e a do lanche da noite (17h01 às 4h). Elas organizam a lista e não são prazo. Se as janelas do cardápio mudarem, estas mudam junto. Cada parte pode ser escondida por grupo, só naquele aparelho. |
| `RN-TAR-QUADRO-003` | O **progresso** do dia de um membro é "feitas de total". O total soma as rotinas do dia, as tarefas domésticas do dia, as sem data ainda abertas ou feitas no dia e as pendências abertas ou feitas no dia. Pulada sai do total. Filtro e parte do dia escondida não mudam a conta. |
| `RN-TAR-QUADRO-004` | O **dia é o do aparelho** de quem está olhando: o app diz qual é a data de hoje (ex.: "2026-12-23") e pede as tarefas dela. Não existe fuso da família. Com o quadro aberto, a virada do dia aparece sozinha, e as mudanças de outros aparelhos chegam em até 60 segundos (`RNF-DESEMP-011`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-DESEMP-010](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-USAB-008](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado), [ADR-0086](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0086-servico-de-tarefas-e-calendario.md) (aprovado), [ADR-0087](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0087-recorrencia-e-ocorrencias-calculadas-na-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Um grupo por membro | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-quadro-001.test.ts` |
| C02 Progresso do dia | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-quadro-001.test.ts` |
| C03 Escolher um membro no celular | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-quadro-001.test.ts` |
| C04 Mostrar só uma parte do dia | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-quadro-001.test.ts` |
| C05 Quadro aberto na virada do dia | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-quadro-001.test.ts` |
| C06 Mudança feita em outro aparelho | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-quadro-001.test.ts` |
| C07 Família sem tarefas | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-quadro-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-QUADRO-001] <título do cenário>`, para `grep -r RF-TAR-QUADRO-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-QUADRO-001.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/quadro-de-tarefas/RF-TAR-QUADRO-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-QUADRO-001 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-QUADRO-001` | `1fa4edc840750d75` |
| Cenário | `Escolher um membro no celular` | `0b9cf23b71e18e44` |
| Cenário | `Família sem tarefas` | `99ca242e3199ff89` |
| Cenário | `Mostrar só uma parte do dia` | `f207bd9541008ad5` |
| Cenário | `Mudança feita em outro aparelho` | `cca6cacecdac786d` |
| Cenário | `Progresso do dia` | `273cb6dad0c88a88` |
| Cenário | `Quadro aberto na virada do dia` | `8e6cc5adbf8dbbaa` |
| Cenário | `Um grupo por membro` | `bc7eea4a27bf558a` |
| RN | `RN-TAR-QUADRO-001` | `6809b96d22bd71fb` |
| RN | `RN-TAR-QUADRO-002` | `f7a63ba5cb8ec642` |
| RN | `RN-TAR-QUADRO-003` | `65b9684ed7682d05` |
| RN | `RN-TAR-QUADRO-004` | `929e0600a8da591a` |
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
| 2026-12-24 | status a fazer → em implementação | Escrever o módulo de tarefas e calendário da família |
