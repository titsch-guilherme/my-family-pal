---
id: ESP-RF-ALI-DIARIO-003-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: thread Implementar módulo de alimentação
rf: RF-ALI-DIARIO-003
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: ead04e1657bbee87
atualizado: 2026-12-25
---

# RF-ALI-DIARIO-003 · servico-alimentacao — Registrar um alimento numa refeição

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-DIARIO-003](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-003--registrar-um-alimento-numa-refeição) · capacidade `diario-alimentar` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro, quero registrar um alimento com a quantidade que comi, para que o diário some as calorias e os macros.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r03 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-LogFood` | trata no `command-side` (handler + agregado + outbox) | [LogFood.v1.json](../../../../codigo/contratos/nutrition/commands/LogFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-DiaryEntriesLogged` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [DiaryEntriesLogged.v1.json](../../../../codigo/contratos/nutrition/events/DiaryEntriesLogged.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-DIARIO-001` | O **diário** pertence a **um membro** e a **um dia** (data local do aparelho de quem registra). Um **registro** tem: tipo (alimento, receita, refeição do cardápio ou calorias rápidas), item de origem, quantidade, medida, refeição, autor e hora. As calorias, os macros e os nutrientes são **copiados no momento do registro**: editar ou excluir o alimento ou a receita depois não muda registros passados. Editar a quantidade de um registro recalcula a partir dos valores copiados. |
| `RN-ALI-DIARIO-002` | **Refeições do diário:** as cinco de `RN-INI-RESUMO-003`, com os mesmos nomes ("Café da manhã", "Almoço", "Lanche da tarde", "Jantar", "Lanche da noite"); o diário mostra sempre as cinco, mesmo quando o cardápio não usa o lanche da noite. Ao registrar no dia de hoje, a refeição já vem escolhida pela **janela do horário** de `RN-INI-RESUMO-003`; em outro dia, vem "Café da manhã". |
| `RN-ALI-DIARIO-006` | **Quantidade e medida:** quantidade maior que 0 e até 9.999, com até duas casas decimais (passo 0,25 sugerido nos controles); medida = uma das medidas do alimento (`RN-ALI-ALIMENTO-013`), gramas, ou mililitros quando o alimento é líquido; em receita, a medida é "porção". Calorias e macros do registro são recalculados a cada mudança, antes de salvar. |
| `RN-ALI-DIARIO-012` | **Avisos de restrição:** registrar um item marcado com um alérgeno ou incompatível com a dieta do membro (`RN-ALI-RESTRICAO-003`) mostra um aviso com o motivo antes de registrar; **não bloqueia**. |
| `RN-ALI-DIARIO-019` | **Sem conexão:** o diário é **só leitura**, com os dias já guardados no aparelho (ADR-0042, offline first só para leitura). Registrar, editar, remover, "Comi o planejado", copiar refeição e cadastrar alimento pedem conexão; o botão mostra o aviso de sem conexão e nada fica em fila. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Registro com a medida do alimento | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-003.test.ts` |
| C02 Trocar a medida | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-003.test.ts` |
| C03 Escolher outra refeição | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-003.test.ts` |
| C04 Cadastrar a partir da busca | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-003.test.ts` |
| C05 Quantidade inválida | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-003.test.ts` |
| C06 Alimento com restrição do membro | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-DIARIO-003] <título do cenário>`, para `grep -r RF-ALI-DIARIO-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-DIARIO-003.md](../../../../06-qualidade/validacoes/02-alimentacao/diario-alimentar/RF-ALI-DIARIO-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-DIARIO-003 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-DIARIO-003` | `e805d44848547f17` |
| Cenário | `Alimento com restrição do membro` | `f008bc0c84190ec5` |
| Cenário | `Cadastrar a partir da busca` | `50581b7be2781057` |
| Cenário | `Escolher outra refeição` | `b467cc5d118e91b8` |
| Cenário | `Quantidade inválida` | `f8c14fa9140a51e4` |
| Cenário | `Registro com a medida do alimento` | `dc8291606ad232ac` |
| Cenário | `Trocar a medida` | `9e2e8932fff36ff0` |
| RN | `RN-ALI-DIARIO-001` | `43da9884d87b2d92` |
| RN | `RN-ALI-DIARIO-002` | `7211a3cb5d688ebe` |
| RN | `RN-ALI-DIARIO-006` | `ba91b933545abcdf` |
| RN | `RN-ALI-DIARIO-012` | `b17f066576f020b6` |
| RN | `RN-ALI-DIARIO-019` | `e8f741a586813586` |
| Contrato | `codigo/contratos/nutrition/commands/LogFood.v1.json` | `3cbc3a0d4493ae13` |
| Contrato | `codigo/contratos/nutrition/events/DiaryEntriesLogged.v1.json` | `8438bf70eb8ab719` |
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
| 2026-12-18 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/commands/LogFood.v1.json` (f8bab0cf→3cbc3a0d) |
| 2026-12-25 | status a atualizar → implementada |  |
