---
id: ESP-RF-ALI-CARDAPIO-003-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Thread Implementar módulo de alimentação
rf: RF-ALI-CARDAPIO-003
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: e9fc4b8aed09ed9c
atualizado: 2026-12-26
---

# RF-ALI-CARDAPIO-003 · servico-alimentacao — Ver a cobertura das metas por membro e por dia

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-CARDAPIO-003](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-003--ver-a-cobertura-das-metas-por-membro-e-por-dia) · capacidade `cardapio-semanal` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero ver quanto das metas de cada pessoa o cardápio atende em cada dia, para saber se o plano é bom.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r02 (2026-12-12) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-03, ALI-P-17, ALI-P-57 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetWeeklyMenu` | responde no `query-side` (projeção) | [GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-CARDAPIO-005` | **Cobertura** de um macro, para um membro e um dia = soma, nas refeições do dia, de (porções do membro × macro por porção da receita) ÷ alvo diário do macro × 100. Considera só os macros definidos na meta. O macro é "atendido" quando a cobertura está entre **90% e 110%** (parâmetro do produto). A tela marca com ✓ cada macro atendido e mostra o selo **"Meta atendida"** ao membro só quando as calorias e todos os macros da meta dele estão nessa faixa. Cobertura da semana: média dos dias. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-AGENTE-SEG-008](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0020](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Cobertura do dia | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-003.test.ts` |
| C02 Valores da meta não aparecem | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-003.test.ts` |
| C03 Membro sem meta | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-CARDAPIO-003] <título do cenário>`, para `grep -r RF-ALI-CARDAPIO-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-CARDAPIO-003.md](../../../../06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-CARDAPIO-003 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-CARDAPIO-003` | `2609de0368c2b592` |
| Cenário | `Cobertura do dia` | `77b73924cb785f05` |
| Cenário | `Membro sem meta` | `6da7fffac44b7398` |
| Cenário | `Valores da meta não aparecem` | `67daacfb8fbbe91f` |
| RN | `RN-ALI-CARDAPIO-005` | `036bbe3eb0ab8045` |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `d973f4eabe4f64a3` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (a3d5e345→9668c9a1) |
| 2026-12-13 | status a fazer → em implementação | Thread Implementar módulo de alimentação |
| 2026-12-13 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (9668c9a1→f039e7e4) |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (f039e7e4→5f0b5fcb) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (f039e7e4→8648b815) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (8648b815→02a8cf1e) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (02a8cf1e→cf00d232) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-26 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (cf00d232→d973f4ea); RN `RN-ALI-CARDAPIO-005` (bac8c640→036bbe3e) |
| 2026-12-26 | status a atualizar → implementada |  |
