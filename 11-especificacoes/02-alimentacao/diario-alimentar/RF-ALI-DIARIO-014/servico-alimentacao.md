---
id: ESP-RF-ALI-DIARIO-014-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: thread Implementar módulo de alimentação
rf: RF-ALI-DIARIO-014
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 6099411f6bceff47
atualizado: 2026-12-25
---

# RF-ALI-DIARIO-014 · servico-alimentacao — Resumo do dia: consumido, restante e por macro

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-DIARIO-014](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-014--resumo-do-dia-consumido-restante-e-por-macro) · capacidade `diario-alimentar` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro, quero ver no topo do diário quanto comi, quanto falta e como estão os macros, para decidir a próxima refeição.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r03 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-34 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetFoodDiary` | responde no `query-side` (projeção) | [GetFoodDiary.v1.json](../../../../codigo/contratos/nutrition/queries/GetFoodDiary.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-DIARIO-015` | **Resumo do dia:** consumido = soma das calorias dos registros do dia; restante = meta − consumido (só com meta de calorias, `RN-ALI-MACRO-001`); acima da meta mostra a diferença positiva sem cor de erro. Cada macro com meta mostra consumido / meta em gramas. **Calorias gastas em exercício não entram** no restante nem são estimadas nesta fase. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Resumo com meta | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-014.test.ts` |
| C02 Ajustar a meta pelo resumo | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-014.test.ts` |
| C03 Acima da meta | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-014.test.ts` |
| C04 Sem meta | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-014.test.ts` |
| C05 Resumo compacto ao adicionar | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-014.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-DIARIO-014] <título do cenário>`, para `grep -r RF-ALI-DIARIO-014 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-DIARIO-014.md](../../../../06-qualidade/validacoes/02-alimentacao/diario-alimentar/RF-ALI-DIARIO-014.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-DIARIO-014 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-DIARIO-014` | `26c73ee6f4f0236d` |
| Cenário | `Acima da meta` | `75578dff610d3109` |
| Cenário | `Ajustar a meta pelo resumo` | `149227836ec2dfc0` |
| Cenário | `Resumo com meta` | `64e87330fff388cb` |
| Cenário | `Resumo compacto ao adicionar` | `bcc5b7961d7bc1da` |
| Cenário | `Sem meta` | `b520b8dd9feed070` |
| RN | `RN-ALI-DIARIO-015` | `b8319e449e1ccee2` |
| Contrato | `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` | `f958d6b7b83b8491` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` (2cc213c7→22bc1211) |
| 2026-12-13 | status a fazer → em implementação | thread Implementar módulo de alimentação |
| 2026-12-13 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` (22bc1211→422c24fb) |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` (422c24fb→bc16b9b0) |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` (bc16b9b0→e0624327) |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` (e0624327→29cc985d) |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` (29cc985d→dc98131e) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` (29cc985d→f958d6b7) |
| 2026-12-25 | status a atualizar → implementada |  |
