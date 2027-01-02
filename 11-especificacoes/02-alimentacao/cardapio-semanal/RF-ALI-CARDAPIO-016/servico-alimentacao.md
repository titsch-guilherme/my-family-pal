---
id: ESP-RF-ALI-CARDAPIO-016-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-CARDAPIO-016
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: e219ad6f32325b0e
atualizado: 2027-01-02
---

# RF-ALI-CARDAPIO-016 · servico-alimentacao — Montar o cardápio passo a passo

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-CARDAPIO-016](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-016--montar-o-cardápio-passo-a-passo) · capacidade `cardapio-semanal` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero escolher as refeições de cada período, dia a dia, com sugestões do app, para montar uma semana do nosso jeito enquanto ele calcula as quantidades de cada um.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-27-r34 (2026-12-27) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-62, ALI-P-63, ALI-P-64 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-GenerateWeeklyMenu` | trata no `command-side` (handler + agregado + outbox) | [GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetWeeklyMenu` | responde no `query-side` (projeção) | [GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-CARDAPIO-021` | **Montar passo a passo:** o caminho principal para criar o cardápio. (1) **Preparar:** a semana (atual ou futura, `RN-ALI-CARDAPIO-011`) e quais refeições planejar (`RN-ALI-CARDAPIO-003`). (2) **Um passo por dia**, de segunda a domingo; na semana atual, a partir de hoje. Em cada refeição o app mostra **3 sugestões** e "Ver todas". A pessoa escolhe uma receita ou um alimento, ou marca "Não planejar". (3) **Resumo** da semana, com a cobertura de cada membro por dia e o que ficou sem escolher. **Sugestões:** só itens que servem para a refeição (`RN-ALI-CARDAPIO-006`) e sem conflito com as restrições de quem come (`RN-ALI-RESTRICAO-004`); em primeiro, os que deixam o dia mais perto da meta de todos e os que ainda não estão na semana. "Ver todas" traz o catálogo inteiro da família, com o aviso de restrição ou de refeição diferente, sem bloquear. **Proporções:** a cada escolha o app calcula sozinho as porções e os flexíveis de cada membro para o dia (`RN-ALI-CARDAPIO-004`, `-017`, `-019`) e mostra a cobertura; as quantidades das refeições já escolhidas no dia podem mudar. Com o dia incompleto, a conta usa a parte da meta que cabe às refeições escolhidas (`RN-ALI-DIARIO-004`), para ninguém receber no café da manhã as calorias do dia inteiro. **Repetir em outros dias** copia a escolha para os dias marcados, sem trocar o que já foi escolhido neles sem perguntar. **Copiar do dia anterior:** em cada refeição aberta, "Copiar de <dia>" mostra as refeições do dia anterior, e a pessoa escolhe qual trazer, inclusive de **outra refeição** (o jantar de ontem no almoço de hoje), da mais recente para a mais antiga: o jantar vem primeiro. "Copiar o dia inteiro" leva cada refeição para a mesma refeição e só preenche as que estão sem escolha. No **primeiro dia** da montagem, a origem é o cardápio da semana anterior, no último dia que tem refeição; na semana atual, é o dia anterior do cardápio que já existe. Sem dia anterior com refeição, a ação não aparece. Copia o que foi escolhido, não as quantidades, que são calculadas para o novo dia; receita excluída não aparece, e a que tem conflito de restrição aparece com o aviso. Copiar conta como escolha. **Completar com o app:** em qualquer passo, o app escolhe o que falta e mantém tudo o que a pessoa escolheu. |
| `RN-ALI-CARDAPIO-022` | **Fim e interrupção da montagem:** só "Criar cardápio", no resumo, grava o cardápio, em **Rascunho** (`RN-ALI-CARDAPIO-002`); até lá, o cardápio que existir na semana não muda. Se a semana já tem cardápio, criar pede a confirmação de `RF-ALI-CARDAPIO-006`. Refeição deixada sem escolha fica vazia, com o aviso (`RN-ALI-CARDAPIO-015`). Sair no meio **guarda a montagem neste aparelho**, para quem começou, por até 7 dias ou até a semana passar; o Cardápio oferece "Continuar" e "Descartar". Ao continuar, a receita excluída ou que ficou com conflito de restrição aparece para escolher de novo, e as proporções são recalculadas com as metas de agora. Sem conexão, dá para ver o que já foi escolhido, mas não para seguir (`RN-ALI-DIARIO-019`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-DESEMP-001](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-DESEMP-008](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-CQRS-CONS-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado), [ADR-0092](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0092-montagem-do-cardapio-previa-do-dia-e-ingredientes-no-diario.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Começar pelo passo a passo | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C02 Gerar direto, sem o passo a passo | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C03 Escolher as refeições de um dia | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C04 Proporções calculadas a cada escolha | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C05 Sugestões respeitam as restrições | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C06 Repetir em outros dias | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C07 Completar com o app | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C08 Criar o rascunho | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C09 Semana que já tem cardápio | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C10 Deixar uma refeição sem planejar | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C11 Parar e continuar depois | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C12 Receita excluída enquanto a montagem estava parada | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C13 Sem permissão | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C14 Copiar o jantar de ontem no almoço | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C15 Copiar no primeiro dia | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C16 Copiar o dia inteiro | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |
| C17 Sem dia anterior | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-CARDAPIO-016] <título do cenário>`, para `grep -r RF-ALI-CARDAPIO-016 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-CARDAPIO-016.md](../../../../06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-016.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-CARDAPIO-016 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-CARDAPIO-016` | `c4568248f8853d10` |
| Cenário | `Começar pelo passo a passo` | `911c2419ba998ac7` |
| Cenário | `Completar com o app` | `9ecd2cbe5f96a229` |
| Cenário | `Copiar no primeiro dia` | `e85de0fb6aa8a1ea` |
| Cenário | `Copiar o dia inteiro` | `994f4b07266d18f5` |
| Cenário | `Copiar o jantar de ontem no almoço` | `eaa53ccabef0fc48` |
| Cenário | `Criar o rascunho` | `9b644f3744a5148d` |
| Cenário | `Deixar uma refeição sem planejar` | `b3992434a7933e50` |
| Cenário | `Escolher as refeições de um dia` | `096502b94f0f0ebd` |
| Cenário | `Gerar direto, sem o passo a passo` | `d885c0b683f3b476` |
| Cenário | `Parar e continuar depois` | `b5cb80a00b5f590f` |
| Cenário | `Proporções calculadas a cada escolha` | `0c6ebd02f455e08b` |
| Cenário | `Receita excluída enquanto a montagem estava parada` | `ee41eea44fea0b15` |
| Cenário | `Repetir em outros dias` | `35bb43f4997ac474` |
| Cenário | `Sem dia anterior` | `a6738140ff69728c` |
| Cenário | `Sem permissão` | `bbb64bbf85cad0df` |
| Cenário | `Semana que já tem cardápio` | `5f53f9ca03473607` |
| Cenário | `Sugestões respeitam as restrições` | `22259e24cd751092` |
| RN | `RN-ALI-CARDAPIO-021` | `e89c753af509e982` |
| RN | `RN-ALI-CARDAPIO-022` | `a0fa2e6190218a10` |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `9fdac01a11e78534` |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `e57a82df85c85cdf` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-27 | criada | gerada a partir do RF aprovado |
| 2026-12-28 | base alterada | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (3a8813e2→9fdac01a); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (d973f4ea→e57a82df); RN `RN-ALI-CARDAPIO-021` (1cc9673d→e89c753a) |
| 2027-01-02 | status a fazer → implementada |  |
