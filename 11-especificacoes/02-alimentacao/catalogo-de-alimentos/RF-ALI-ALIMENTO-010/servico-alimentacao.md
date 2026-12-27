---
id: ESP-RF-ALI-ALIMENTO-010-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: thread Implementar módulo de alimentação
rf: RF-ALI-ALIMENTO-010
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 750ca712acbe8b20
atualizado: 2026-12-26
---

# RF-ALI-ALIMENTO-010 · servico-alimentacao — Medidas do alimento ("Quanto?")

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-ALIMENTO-010](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-010--medidas-do-alimento-quanto) · capacidade `catalogo-de-alimentos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro, quero usar a medida que conheço (fatia, colher de sopa, unidade), para não ter que pesar o que vou usar ou comer.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r02 (2026-12-12) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-28 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-AddFoodMeasure` | trata no `command-side` (handler + agregado + outbox) | [AddFoodMeasure.v1.json](../../../../codigo/contratos/nutrition/commands/AddFoodMeasure.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetFood` | responde no `query-side` (projeção) | [GetFood.v1.json](../../../../codigo/contratos/nutrition/queries/GetFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-FoodUpdated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [FoodUpdated.v1.json](../../../../codigo/contratos/nutrition/events/FoodUpdated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-ALIMENTO-013` | **Medidas:** todo alimento tem a medida **gramas** (ou **mililitros**, se líquido) e uma **medida padrão**. Pode ter outras medidas nomeadas (fatia, unidade, biscoito…), cada uma com a equivalência em g ou mL. As medidas de volume do artefato `_artefatos/catalogo-de-medidas-de-porcao` (colher de chá, colher de sopa, xícara, fl oz) valem para todo líquido; para sólido, só quando o alimento informa a densidade (g por mL). Itens do catálogo base trazem as medidas da fonte. A conta interna é sempre em g ou mL. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Escolher a medida | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-010.test.ts` |
| C02 Medida de volume do catálogo | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-010.test.ts` |
| C03 Adicionar uma medida a um alimento da família | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-010.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-ALIMENTO-010] <título do cenário>`, para `grep -r RF-ALI-ALIMENTO-010 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-ALIMENTO-010.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-010.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-ALIMENTO-010 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-ALIMENTO-010` | `223ada85f54d0669` |
| Cenário | `Adicionar uma medida a um alimento da família` | `d7b92f43eaaef3ae` |
| Cenário | `Escolher a medida` | `3cbd32d3c6204209` |
| Cenário | `Medida de volume do catálogo` | `b370bdc4d74b3dc5` |
| RN | `RN-ALI-ALIMENTO-013` | `02675badadaf9368` |
| Contrato | `codigo/contratos/nutrition/commands/AddFoodMeasure.v1.json` | `ebc310de4f9215ec` |
| Contrato | `codigo/contratos/nutrition/events/FoodUpdated.v1.json` | `a087d11024ea4bf7` |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `26b293bf63b451fd` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (e0cdf747→b3d20e8d) |
| 2026-12-13 | status a fazer → em implementação | thread Implementar módulo de alimentação |
| 2026-12-13 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (b3d20e8d→7d3a5e7e) |
| 2026-12-13 | status a atualizar → em implementação | thread Implementar módulo de alimentação |
| 2026-12-18 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (7d3a5e7e→89efab50) |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (89efab50→61f9fe8a) |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (7d3a5e7e→17c9e4ec) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (17c9e4ec→2c750c90) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (2c750c90→73d0541b) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (73d0541b→486cb941) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-25 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (486cb941→c549be9b) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-26 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (c549be9b→26b293bf) |
| 2026-12-26 | status a atualizar → implementada |  |
