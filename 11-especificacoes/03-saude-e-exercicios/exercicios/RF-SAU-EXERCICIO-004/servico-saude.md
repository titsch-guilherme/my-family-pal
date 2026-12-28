---
id: ESP-RF-SAU-EXERCICIO-004-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXERCICIO-004
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 0945b46d254f92e3
atualizado: 2026-12-28
---

# RF-SAU-EXERCICIO-004 · servico-saude — Editar e excluir exercício personalizado

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXERCICIO-004](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-004--editar-e-excluir-exercício-personalizado) · capacidade `exercicios` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como adulto da família, quero corrigir ou apagar um exercício personalizado, para manter a biblioteca da família arrumada.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-26-r40 (2026-12-26) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-DeleteCustomExercise` | trata no `command-side` (handler + agregado + outbox) | [DeleteCustomExercise.v1.json](../../../../codigo/contratos/health/commands/DeleteCustomExercise.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-UpdateCustomExercise` | trata no `command-side` (handler + agregado + outbox) | [UpdateCustomExercise.v1.json](../../../../codigo/contratos/health/commands/UpdateCustomExercise.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-CustomExerciseDeleted` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [CustomExerciseDeleted.v1.json](../../../../codigo/contratos/health/events/CustomExerciseDeleted.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-CustomExerciseUpdated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [CustomExerciseUpdated.v1.json](../../../../codigo/contratos/health/events/CustomExerciseUpdated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXERCICIO-003` | **Personalizado pertence à família**, não ao membro: todos os membros o veem; adultos criam, editam e excluem; dependente com conta cria e edita só os que ele criou. Nomes podem repetir os da base (aparecem com o selo "Da família"). Ao sair da família, os personalizados que o membro criou ficam com a família. |
| `RN-SAU-EXERCICIO-005` | Excluir um personalizado o tira dos treinos que o usam (com aviso de quantos) e mantém sessões, histórico e recordes com o nome da época. Confirmação simples. Se ele é o único exercício de um treino, a exclusão é recusada e nada muda, porque um treino precisa de pelo menos um exercício (`RN-SAU-TREINO-004`). Exercício base não é editado nem excluído pela família; "Duplicar como personalizado" copia os atributos para a família. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-AGENTE-SEG-007](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Editar | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicio-004.test.ts` |
| C02 Excluir em uso | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicio-004.test.ts` |
| C03 Exercício base não é editável | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicio-004.test.ts` |
| C04 Excluir o único exercício de um treino | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicio-004.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXERCICIO-004] <título do cenário>`, para `grep -r RF-SAU-EXERCICIO-004 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXERCICIO-004.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/exercicios/RF-SAU-EXERCICIO-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXERCICIO-004 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXERCICIO-004` | `923a976aa38d23f3` |
| Cenário | `Editar` | `8f6f0720d6a2cc62` |
| Cenário | `Excluir em uso` | `646dd7cbb7907744` |
| Cenário | `Excluir o único exercício de um treino` | `6295858eb82e1740` |
| Cenário | `Exercício base não é editável` | `3c476fb22ef01e28` |
| RN | `RN-SAU-EXERCICIO-003` | `5f598b980bc66eed` |
| RN | `RN-SAU-EXERCICIO-005` | `83c268add8316e49` |
| Contrato | `codigo/contratos/health/commands/DeleteCustomExercise.v1.json` | `2880b87dbf47fd3c` |
| Contrato | `codigo/contratos/health/commands/UpdateCustomExercise.v1.json` | `69ccebd1562c1fed` |
| Contrato | `codigo/contratos/health/events/CustomExerciseDeleted.v1.json` | `020f394088319d59` |
| Contrato | `codigo/contratos/health/events/CustomExerciseUpdated.v1.json` | `44dba8968fe56eb5` |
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
| 2026-12-24 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/commands/UpdateCustomExercise.v1.json` (c40f681f→69ccebd1) |
| 2026-12-26 | base alterada | Cenário `Excluir o único exercício de um treino` (novo); RN `RN-SAU-EXERCICIO-005` (433f9b2c→83c268ad) |
| 2026-12-28 | status a atualizar → implementada |  |
