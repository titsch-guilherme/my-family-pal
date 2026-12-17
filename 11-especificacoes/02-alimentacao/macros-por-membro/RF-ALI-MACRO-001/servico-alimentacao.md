---
id: ESP-RF-ALI-MACRO-001-servico-alimentacao
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: thread Implementar módulo de alimentação
rf: RF-ALI-MACRO-001
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: d43c5d158a3175fd
atualizado: 2026-12-13
---

# RF-ALI-MACRO-001 · servico-alimentacao — Definir a própria meta de macros

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-MACRO-001](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario/README.md#rf-ali-macro-001--definir-a-própria-meta-de-macros) · capacidade `macros-por-membro` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero definir quantos gramas de proteína, carboidrato e gordura quero por dia, para que o cardápio da família considere a minha meta.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r02 (2026-12-12) |
| Auditoria de prontidão do RF | ⛔ | Componentes aprovados: NavigationRail (alterado depois da aprovação) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-02, ALI-P-15 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-SetMemberMacroTargets` | trata no `command-side` (handler + agregado + outbox) | [SetMemberMacroTargets.v1.json](../../../../codigo/contratos/nutrition/commands/SetMemberMacroTargets.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-MacroTargetsSet` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [MacroTargetsSet.v1.json](../../../../codigo/contratos/nutrition/events/MacroTargetsSet.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-MACRO-001` | A **meta de macros** é a quantidade **diária** de proteína, carboidrato e gordura, em gramas, de **um** membro. Cada membro tem no máximo uma meta ativa. Ela é opcional. |
| `RN-ALI-MACRO-002` | Cada macro é opcional, mas ao menos um deve ser informado. Valores: de 0 a 999 g, inteiros. **Calorias derivadas** = 4 × proteína + 4 × carboidrato + 9 × gordura, mostradas só quando os três macros estão definidos. A cobertura (`RN-ALI-CARDAPIO-005`) considera apenas os macros definidos. |
| `RN-ALI-MACRO-003` | **Quem define:** o próprio membro adulto sobre a própria meta; o **responsável**, que é qualquer membro adulto da família (decidido em 2026-12-12, revisão r01 do 02), sobre a meta do dependente (autonomia total, sem aprovação do dependente, mesmo com conta vinculada: `RN-IDF-MEMBRO-005`). Dependente com conta vinculada vê e altera a própria meta (revisto em 2026-12-08, revisão r01); o responsável continua podendo alterá-la. Um adulto (administrador ou membro) **pode definir e alterar a meta de outro adulto**, sem delegação (`RN-IDF-MEMBRO-012`). |
| `RN-ALI-MACRO-004` | O app não valida metas do ponto de vista nutricional e **nunca calcula nem sugere metas de dependentes**. Para adultos, a única exceção é a meta sugerida de `RF-ALI-MACRO-010`, que a pessoa revisa e aceita (decidido em 2026-12-12, ALI-P-24). Exibe o aviso de que não substitui profissional de saúde na primeira definição, na edição e em toda sugestão calculada. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Meta completa | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-001.test.ts` |
| C02 Meta parcial | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-001.test.ts` |
| C03 Valor inválido | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-MACRO-001] <título do cenário>`, para `grep -r RF-ALI-MACRO-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-MACRO-001.md](../../../../06-qualidade/validacoes/02-alimentacao/macros-por-membro/RF-ALI-MACRO-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-MACRO-001 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` e `indice 02-alimentacao --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-MACRO-001` | `5bb8338bc42ff455` |
| Cenário | `Meta completa` | `ad79660ff1605a66` |
| Cenário | `Meta parcial` | `31303d82d47c8e6a` |
| Cenário | `Valor inválido` | `c2e06a5f7177518c` |
| RN | `RN-ALI-MACRO-001` | `b0162e6faaf278dd` |
| RN | `RN-ALI-MACRO-002` | `fc63a96c93ce5d56` |
| RN | `RN-ALI-MACRO-003` | `99e072aa8f789c9b` |
| RN | `RN-ALI-MACRO-004` | `b4d3843b8172995b` |
| Contrato | `codigo/contratos/nutrition/commands/SetMemberMacroTargets.v1.json` | `b1c6ed0f0d3cc5ba` |
| Contrato | `codigo/contratos/nutrition/events/MacroTargetsSet.v1.json` | `8e40950a16d0fe7f` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | status a fazer → em implementação | thread Implementar módulo de alimentação |
| 2026-12-13 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/commands/SetMemberMacroTargets.v1.json` (b4d8d4a6→b1c6ed0f) |
| 2026-12-13 | status a atualizar → em implementação | thread Implementar módulo de alimentação |
