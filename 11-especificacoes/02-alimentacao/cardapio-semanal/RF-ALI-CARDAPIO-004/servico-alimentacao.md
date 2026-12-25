---
id: ESP-RF-ALI-CARDAPIO-004-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Thread Implementar módulo de alimentação
rf: RF-ALI-CARDAPIO-004
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 7b4a8687c3d5b3b1
atualizado: 2026-12-25
---

# RF-ALI-CARDAPIO-004 · servico-alimentacao — Ajustar uma refeição

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-CARDAPIO-004](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-004--ajustar-uma-refeição) · capacidade `cardapio-semanal` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero trocar a receita de uma refeição, remover ou ajustar porções, para adaptar o plano à semana.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r18 (2026-12-19) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-05 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateMenuMeal` | trata no `command-side` (handler + agregado + outbox) | [UpdateMenuMeal.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-WeeklyMenuUpdated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WeeklyMenuUpdated.v1.json](../../../../codigo/contratos/nutrition/events/WeeklyMenuUpdated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-CARDAPIO-003` | O cardápio tem, por dia, as refeições **café da manhã, almoço, lanche da tarde e jantar** (nomes de `RN-INI-RESUMO-003`; corrigido em 2026-12-12, `DIV-011`) e, opcional, o **lanche da noite** (en-US "Late-night snack"); uma refeição tem uma ou mais receitas. As refeições em que a receita se aplica (uma ou mais, `RN-ALI-RECEITA-002`) definem onde ela entra: Café da manhã → café da manhã; Almoço e jantar → almoço e jantar; Lanches → lanche da tarde e lanche da noite. Ao gerar, o usuário pode escolher quais refeições planejar (padrão: as quatro primeiras; o lanche da noite só quando escolhido). |
| `RN-ALI-CARDAPIO-004` | **Porções por membro:** cada membro **com meta** recebe uma fração de porção por refeição, calculada pelo app em passos de 0,25 entre 0,5 e 3. Membro sem meta come 1 porção e não entra no cálculo. O usuário pode alterar a porção manualmente; gerar de novo descarta as porções manuais (`RN-ALI-CARDAPIO-002`). |
| `RN-ALI-CARDAPIO-009` | Ajustar uma refeição (trocar receita, adicionar, remover, mudar porções) recalcula a cobertura do dia. **Trocar uma receita** sugere, para cada membro, a porção da nova receita que **mantém as calorias** da porção que ele tinha da receita trocada, arredondada aos passos de `RN-ALI-CARDAPIO-004`; a porção sugerida pode ser mudada e conta como automática até o membro mudá-la. Adicionar uma receita usa as porções automáticas. Receita de categoria incompatível com a refeição é permitida com aviso. (troca que mantém as calorias decidida em 2026-12-16, DEC-526) |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-CQRS-CONS-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Trocar a receita | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-004.test.ts` |
| C02 Ajustar porção manualmente | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-004.test.ts` |
| C03 Receita de categoria incompatível | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-004.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-CARDAPIO-004] <título do cenário>`, para `grep -r RF-ALI-CARDAPIO-004 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-CARDAPIO-004.md](../../../../06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-CARDAPIO-004 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-CARDAPIO-004` | `a3aa467054ee6680` |
| Cenário | `Ajustar porção manualmente` | `93411381724af695` |
| Cenário | `Receita de categoria incompatível` | `4aacca37539b30e9` |
| Cenário | `Trocar a receita` | `e214f69df7efead6` |
| RN | `RN-ALI-CARDAPIO-003` | `5c931e970310a599` |
| RN | `RN-ALI-CARDAPIO-004` | `620dd7cd6ce6f044` |
| RN | `RN-ALI-CARDAPIO-009` | `518088d7764cb1c5` |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `1bfd143954422b0b` |
| Contrato | `codigo/contratos/nutrition/events/WeeklyMenuUpdated.v1.json` | `f5bce5987cfa1fcc` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Cenário `Receita de categoria incompatível` (2d9cbe8c→4aacca37) |
| 2026-12-13 | status a fazer → em implementação | Thread Implementar módulo de alimentação |
| 2026-12-22 | base alterada; status em implementação → a atualizar | Cenário `Trocar a receita` (e04cb96c→e214f69d); RF `RF-ALI-CARDAPIO-004` (f03d36fc→a3aa4670); RN `RN-ALI-CARDAPIO-009` (be72b102→518088d7) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` (2f932aa7→ea8f8908) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` (ea8f8908→ed6de08a) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` (ed6de08a→1bfd1439) |
| 2026-12-25 | status a atualizar → implementada |  |
