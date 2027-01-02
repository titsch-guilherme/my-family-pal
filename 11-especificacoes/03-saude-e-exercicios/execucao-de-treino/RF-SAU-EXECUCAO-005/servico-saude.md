---
id: ESP-RF-SAU-EXECUCAO-005-servico-saude
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXECUCAO-005
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: f85a22ccf833f1d2
atualizado: 2027-01-02
---

# RF-SAU-EXECUCAO-005 · servico-saude — Navegar, trocar, adicionar e pular exercícios durante a sessão

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-005](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-005--navegar-trocar-adicionar-e-pular-exercícios-durante-a-sessão) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro, quero mudar a ordem, trocar um exercício quando o aparelho está ocupado ou acrescentar um que não estava no plano, para seguir treinando sem perder o registro.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2027-01-02-r48 (2027-01-02) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-37, SAU-P-56, SAU-P-59, SAU-P-61 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateWorkoutSessionDraft` | trata no `command-side` (handler + agregado + outbox) | [UpdateWorkoutSessionDraft.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-006` | **Mudanças na hora** (trocar, adicionar, pular, reordenar exercício; adicionar ou remover série; mudar o descanso; criar ou desfazer superset) valem **na hora e só para a sessão**. Ao salvar, duas opções desmarcadas por padrão: "Atualizar o treino com essas mudanças" e "Usar as cargas de hoje como alvo". As duas só aparecem quando há o que levar **e** ninguém editou o treino depois que a sessão começou, para não desfazer a edição de outra pessoa (SAU-P-39); mudança de superset e de descanso entra na lista do que muda. A lista tem **uma linha para cada mudança**: troca, exercício acrescentado, número de séries, descanso, superset feito ou desfeito e nova ordem, com os textos da tabela de mensagens; exercício pulado não entra, porque continua no treino (decidido em 2026-12-31, SAU-P-43). Em treino livre, a opção é "Salvar como treino novo". **Trocar com séries já feitas** não apaga nem passa séries ao exercício novo, porque o histórico, a carga e os recordes são de cada exercício: o antigo fica na sessão só com as séries feitas, conta como feito, e o novo entra logo depois com as que faltam, com o valor da última sessão ou o padrão (12 repetições ou 60 s). Ao atualizar o treino, o novo toma o lugar do antigo, com o número de séries que o treino tinha. Sem série feita, o novo só toma o lugar do antigo (SAU-P-37). Se todas as séries estavam feitas, o novo entra com 1. Trocar de volta para o antigo, sem série feita no novo, junta os dois de novo. O antigo que ficou não aceita adicionar série, pular nem trocar, e sai do superset: não conta no limite de 4 nem na soma do descanso (`RN-SAU-TREINO-013`). **Pular vale só para o dia:** ao atualizar o treino, o exercício pulado continua nele (DEC-566). Quando a busca de "Trocar" ou de "Adicionar exercício" não acha nada, a folha diz isso logo abaixo do campo, sem opção de criar exercício, que tiraria a pessoa do treino (decidido em 2027-01-01, SAU-P-59). Com texto digitado, o exercício que já está na sessão, inclusive o que está sendo trocado, aparece na ordem da busca com "Já está no treino" no lugar dos músculos e sem ação; para o leitor de tela, ele é lido como desativado. A exceção é o exercício trocado que pode voltar: esse continua podendo ser escolhido (decidido em 2027-01-02, SAU-P-61). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0038](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0038-armazenamento-local-nos-apps.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Ir para outro exercício | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-005.test.ts` |
| C02 Trocar na hora | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-005.test.ts` |
| C03 Adicionar exercício na hora | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-005.test.ts` |
| C04 Pular exercício | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-005.test.ts` |
| C05 Deslizar entre exercícios | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-005.test.ts` |
| C06 Exercício com registro e não concluído | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-005.test.ts` |
| C07 Mudar o superset na sessão | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-005.test.ts` |
| C08 Ver o detalhe do exercício | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-005.test.ts` |
| C09 Trocar com séries já feitas | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-005.test.ts` |
| C10 Trocar com todas as séries feitas | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-005.test.ts` |
| C11 Voltar ao exercício trocado | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-005.test.ts` |
| C12 Exercício trocado que ficou na sessão | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-005.test.ts` |
| C13 Buscar com o celular deitado | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-005.test.ts` |
| C14 Busca sem resultado durante o treino | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-005.test.ts` |
| C15 Buscar um exercício que já está no treino | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-005.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-005] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-005 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXECUCAO-005.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-005 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-005` | `915f8b12d6c6db8f` |
| Cenário | `Adicionar exercício na hora` | `c453e6a012e31502` |
| Cenário | `Busca sem resultado durante o treino` | `b97477da5b0c276d` |
| Cenário | `Buscar com o celular deitado` | `787bfba699765843` |
| Cenário | `Buscar um exercício que já está no treino` | `9cb6e6a7fecc984a` |
| Cenário | `Deslizar entre exercícios` | `75ae0813fde8a34b` |
| Cenário | `Exercício com registro e não concluído` | `e41b8386af8a975a` |
| Cenário | `Exercício trocado que ficou na sessão` | `5345fe234080fd41` |
| Cenário | `Ir para outro exercício` | `502eb6abeab6167e` |
| Cenário | `Mudar o superset na sessão` | `64668f9a523f4534` |
| Cenário | `Pular exercício` | `a52fe29ab2332601` |
| Cenário | `Trocar com séries já feitas` | `79a8dfec035c39d0` |
| Cenário | `Trocar com todas as séries feitas` | `e445a7a0bcd1b9de` |
| Cenário | `Trocar na hora` | `bf023e9f50a8b423` |
| Cenário | `Ver o detalhe do exercício` | `ebe3a1b57aac84c5` |
| Cenário | `Voltar ao exercício trocado` | `8bd2b1172d123704` |
| RN | `RN-SAU-EXECUCAO-006` | `f1df74b90f324c5a` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `7c1d716116f52b02` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-17 | base alterada; status implementada → a atualizar | Cenário `Deslizar entre exercícios` (novo); Cenário `Exercício com registro e não concluído` (novo); Cenário `Mudar o superset na sessão` (novo); Cenário `Pular exercício` (8e6bf54a→a52fe29a); Cenário `Ver o detalhe do exercício` (novo); RF `RF-SAU-EXECUCAO-005` (bba4fbf0→915f8b12); RN `RN-SAU-EXECUCAO-006` (2e982da6→7d9bb3ea) |
| 2026-12-17 | base alterada | Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (9cb2d868→fb45a089) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (fb45a089→dd2b310f) |
| 2026-12-26 | base alterada | Cenário `Exercício trocado que ficou na sessão` (novo); Cenário `Trocar com séries já feitas` (novo); Cenário `Trocar com todas as séries feitas` (novo); Cenário `Voltar ao exercício trocado` (novo); Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (dd2b310f→7c1d7161); RN `RN-SAU-EXECUCAO-006` (7d9bb3ea→39b6ba43) |
| 2026-12-26 | status a atualizar → implementada |  |
| 2026-12-28 | base alterada; status implementada → a atualizar | RN `RN-SAU-EXECUCAO-006` (39b6ba43→7ad01570) |
| 2026-12-28 | status a atualizar → implementada |  |
| 2027-01-01 | base alterada; status implementada → a atualizar | Cenário `Buscar com o celular deitado` (novo); RN `RN-SAU-EXECUCAO-006` (7ad01570→6c31a831) |
| 2027-01-01 | status a atualizar → implementada |  |
| 2027-01-01 | base alterada; status implementada → a atualizar | Cenário `Busca sem resultado durante o treino` (novo); RN `RN-SAU-EXECUCAO-006` (6c31a831→2b2808d0) |
| 2027-01-01 | base alterada | Cenário `Busca sem resultado durante o treino` (94cbb147→b97477da) |
| 2027-01-02 | base alterada | Cenário `Buscar um exercício que já está no treino` (novo); RN `RN-SAU-EXECUCAO-006` (2b2808d0→f1df74b9) |
