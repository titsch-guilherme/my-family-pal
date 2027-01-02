---
id: ESP-RF-SAU-TREINO-014-servico-saude
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-TREINO-014
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: bad7d0c22dc26950
atualizado: 2027-01-02
---

# RF-SAU-TREINO-014 · servico-saude — Trocar um exercício do treino por outro equivalente

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-TREINO-014](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-014--trocar-um-exercício-do-treino-por-outro-equivalente) · capacidade `treinos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro adulto, quero trocar um exercício por outro que trabalhe os mesmos músculos, para adaptar o treino ao equipamento que tenho.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2027-01-02-r48 (2027-01-02) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-62 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateWorkout` | trata no `command-side` (handler + agregado + outbox) | [UpdateWorkout.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkout.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-SearchExercises` | responde no `query-side` (projeção) | [SearchExercises.v1.json](../../../../codigo/contratos/health/queries/SearchExercises.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-TREINO-014` | **Trocar exercício:** as sugestões vêm da biblioteca, sem o próprio exercício e sem os que o treino (ou a sessão) já tem, nesta ordem: (1) mais músculos primários em comum; (2) menos músculos primários que o exercício de origem não tem; (3) os exercícios curados do catálogo antes dos importados e dos personalizados da família; (4) mesmo equipamento; (5) mais músculos secundários em comum; (6) nome, no idioma do app. Exemplo: para "Supino reto com barra", as três primeiras são "Flexão de braços", "Supino inclinado com halteres" e "Crucifixo com halteres". **Com texto digitado,** os apps usam a ordem da busca (`RN-SAU-EXERCICIO-004`), e os exercícios que o treino já tem aparecem com "Já está no treino" e sem ação (decidido em 2027-01-02, SAU-P-62); no assistente, quando o pedido traz um exercício parecido e um texto, a semelhança (mesmo músculo primário, depois mesmo equipamento) vem antes da relevância. O novo exercício herda o número de séries e os alvos de repetição ou duração; a carga alvo é mantida só se o equipamento for o mesmo. Trocar no treino altera o treino; trocar durante a sessão é regido por `RN-SAU-EXECUCAO-006`. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Sugestões de troca | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-014.test.ts` |
| C02 Troca mantém as séries | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-014.test.ts` |
| C03 Buscar na troca um exercício que o treino já tem | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-014.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-TREINO-014] <título do cenário>`, para `grep -r RF-SAU-TREINO-014 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-TREINO-014.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-014.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-TREINO-014 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-TREINO-014` | `d9449b29799ae486` |
| Cenário | `Buscar na troca um exercício que o treino já tem` | `3c32cc8c903a2c00` |
| Cenário | `Sugestões de troca` | `07478a0f831c1053` |
| Cenário | `Troca mantém as séries` | `710f66370e16950f` |
| RN | `RN-SAU-TREINO-014` | `7b51a62dc3f90e21` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkout.v1.json` | `836b0155e6692602` |
| Contrato | `codigo/contratos/health/queries/SearchExercises.v1.json` | `dc3dfa5dbe9c081b` |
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
| 2026-12-15 | base alterada; status implementada → a atualizar | Cenário `Sugestões de troca` (f407ff10→07478a0f); Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` (87ffae86→cc753e7e); RN `RN-SAU-TREINO-014` (d67291d0→b12206f8) |
| 2026-12-16 | status a atualizar → implementada |  |
| 2026-12-17 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` (c4869c53→a7987878) |
| 2026-12-20 | base alterada | Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` (cc753e7e→4edc440f) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` (a7987878→836b0155); Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` (4edc440f→544a27ae) |
| 2026-12-28 | status a atualizar → implementada |  |
| 2026-12-31 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` (544a27ae→dc3dfa5d) |
| 2026-12-31 | status a atualizar → implementada |  |
| 2027-01-02 | base alterada; status implementada → a atualizar | Cenário `Buscar na troca um exercício que o treino já tem` (novo); RN `RN-SAU-TREINO-014` (b12206f8→7b51a62d) |
