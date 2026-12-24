---
id: ESP-RF-TAR-CHORE-003-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Escrever o módulo de tarefas e calendário da família
rf: RF-TAR-CHORE-003
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: f42891c49372f660
atualizado: 2026-12-24
---

# RF-TAR-CHORE-003 · servico-tarefas-e-calendario — O novo ciclo encerra a pendência anterior

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-CHORE-003](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas/historias-de-usuario/README.md#rf-tar-chore-003--o-novo-ciclo-encerra-a-pendência-anterior) · capacidade `tarefas-domesticas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro da família, quero ter no máximo uma pendência de cada tarefa, para não acumular a mesma cobrança várias vezes.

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
| `RN-TAR-CHORE-008` | Quando começa um novo ciclo, a ocorrência anterior ainda aberta é encerrada como **"Não feita"** e fica só no histórico. |
| `RN-TAR-CHORE-009` | O **ciclo** começa em cada data da repetição, pelo dia do aparelho de quem está olhando. Com vários dias na semana, cada dia é um ciclo. Fazer com atraso não muda as próximas datas. |
| `RN-TAR-CHORE-010` | Cada tarefa tem no máximo **uma ocorrência aberta por membro**. Só a próxima pode ser feita antes da data; feita, ela não reaparece no dia previsto. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-I18N-011](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0087](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0087-recorrencia-e-ocorrencias-calculadas-na-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Começou um novo ciclo | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-chore-003.test.ts` |
| C02 Dois dias na mesma semana | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-chore-003.test.ts` |
| C03 Feita com atraso antes do novo ciclo | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-chore-003.test.ts` |
| C04 Aparelhos em fusos diferentes | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-chore-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-CHORE-003] <título do cenário>`, para `grep -r RF-TAR-CHORE-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-CHORE-003.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/tarefas-domesticas/RF-TAR-CHORE-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-CHORE-003 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-CHORE-003` | `75359a342b11671d` |
| Cenário | `Aparelhos em fusos diferentes` | `d2f4852dc72739ff` |
| Cenário | `Começou um novo ciclo` | `83d4aabff3a4afb2` |
| Cenário | `Dois dias na mesma semana` | `b60259415ef7883a` |
| Cenário | `Feita com atraso antes do novo ciclo` | `89788bb845b8d1e8` |
| RN | `RN-TAR-CHORE-008` | `fb5c1ea4946b589a` |
| RN | `RN-TAR-CHORE-009` | `ddc7582e72399a62` |
| RN | `RN-TAR-CHORE-010` | `6307f32d34620c94` |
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
