---
id: ESP-RF-ALI-DIARIO-001-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: thread Implementar módulo de alimentação
rf: RF-ALI-DIARIO-001
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: f1690b2b0e176862
atualizado: 2026-12-25
---

# RF-ALI-DIARIO-001 · servico-alimentacao — Ver o diário do dia

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-DIARIO-001](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-001--ver-o-diário-do-dia) · capacidade `diario-alimentar` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro, quero ver o que comi hoje em cada refeição e quanto falta para a minha meta, para decidir o que comer no resto do dia.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r03 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-35 |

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
| `RN-ALI-DIARIO-001` | O **diário** pertence a **um membro** e a **um dia** (data local do aparelho de quem registra). Um **registro** tem: tipo (alimento, receita, refeição do cardápio ou calorias rápidas), item de origem, quantidade, medida, refeição, autor e hora. As calorias, os macros e os nutrientes são **copiados no momento do registro**: editar ou excluir o alimento ou a receita depois não muda registros passados. Editar a quantidade de um registro recalcula a partir dos valores copiados. |
| `RN-ALI-DIARIO-002` | **Refeições do diário:** as cinco de `RN-INI-RESUMO-003`, com os mesmos nomes ("Café da manhã", "Almoço", "Lanche da tarde", "Jantar", "Lanche da noite"); o diário mostra sempre as cinco, mesmo quando o cardápio não usa o lanche da noite. Ao registrar no dia de hoje, a refeição já vem escolhida pela **janela do horário** de `RN-INI-RESUMO-003`; em outro dia, vem "Café da manhã". |
| `RN-ALI-DIARIO-003` | **Totais do dia:** consumido = soma dos registros; **restante** = meta − consumido, por calorias e por macro definido na meta (`RN-ALI-MACRO-002`, `-011`). Quando o consumido passa da meta, o app mostra "Acima" e "+{n} kcal", sem cor de erro (não é falha do usuário). Sem meta: só o consumido. |
| `RN-ALI-DIARIO-014` | **Retenção e exclusão:** os registros seguem a retenção de dados de saúde de `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`; saem com o membro conforme `RN-IDF-FAMILIA-008` e `-011` e são apagados na exclusão da conta (`RN-IDF-AUTH-010`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Dia com registros e meta completa | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-001.test.ts` |
| C02 Acima da meta | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-001.test.ts` |
| C03 Membro sem meta | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-001.test.ts` |
| C04 Dia vazio | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-DIARIO-001] <título do cenário>`, para `grep -r RF-ALI-DIARIO-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-DIARIO-001.md](../../../../06-qualidade/validacoes/02-alimentacao/diario-alimentar/RF-ALI-DIARIO-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-DIARIO-001 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-DIARIO-001` | `b792dec729e17357` |
| Cenário | `Acima da meta` | `f9e79ed8e1cf01d0` |
| Cenário | `Dia com registros e meta completa` | `e3378be6a3c91f1a` |
| Cenário | `Dia vazio` | `80db95982f32312c` |
| Cenário | `Membro sem meta` | `31287ce8dc092bbf` |
| RN | `RN-ALI-DIARIO-001` | `43da9884d87b2d92` |
| RN | `RN-ALI-DIARIO-002` | `7211a3cb5d688ebe` |
| RN | `RN-ALI-DIARIO-003` | `e4dc7efe030b94d2` |
| RN | `RN-ALI-DIARIO-014` | `3e4a4864c759ef7a` |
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
