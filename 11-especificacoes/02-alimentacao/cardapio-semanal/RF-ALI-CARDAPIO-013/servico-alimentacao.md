---
id: ESP-RF-ALI-CARDAPIO-013-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-CARDAPIO-013
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 3e7a272cd895284c
atualizado: 2026-12-24
---

# RF-ALI-CARDAPIO-013 · servico-alimentacao — Guia de primeiro uso do cardápio

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-CARDAPIO-013](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-013--guia-de-primeiro-uso-do-cardápio) · capacidade `cardapio-semanal` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto de uma família que ainda não tem cardápio, quero ver os passos que deixam o cardápio consistente e quanto falta em cada um, para gerar o primeiro cardápio sem refeições vazias nem metas não atendidas.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r18 (2026-12-19) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-37 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-DismissMenuSetupGuide` | trata no `command-side` (handler + agregado + outbox) | [DismissMenuSetupGuide.v1.json](../../../../codigo/contratos/nutrition/commands/DismissMenuSetupGuide.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetMenuSetupGuide` | responde no `query-side` (projeção) | [GetMenuSetupGuide.v1.json](../../../../codigo/contratos/nutrition/queries/GetMenuSetupGuide.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-MenuSetupGuideDismissed` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [MenuSetupGuideDismissed.v1.json](../../../../codigo/contratos/nutrition/events/MenuSetupGuideDismissed.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-CARDAPIO-014` | **Guia de primeiro uso:** aparece no Cardápio, para membros adultos, enquanto a família **nunca gerou nem replicou um cardápio** e o membro não o dispensou. Passos, nesta ordem, cada um com o seu progresso: (1) **Meta de cada adulto**: feito quando todo membro adulto tem meta (`RN-ALI-MACRO-004`); progresso "N de M adultos"; a ação abre a meta do primeiro adulto sem meta. (2) **Receitas de café da manhã**: feito com pelo menos **2** receitas elegíveis (`RN-ALI-RECEITA-007`) que se aplicam ao café da manhã. (3) **Receitas de almoço e jantar**: pelo menos **3**. (4) **Receitas de lanche**: pelo menos **2**. Uma receita conta em cada refeição em que se aplica (`RN-ALI-RECEITA-002`). As quantidades são parâmetros do produto (decidido em 2026-12-19, ALI-P-37). O progresso é lido dos dados da família a cada abertura, sem nada guardado em duplicidade (como `RN-INI-PASSOS-002`). "Gerar cardápio" continua disponível com passos por fazer. **Dispensar** esconde o guia só para quem dispensou, em todos os aparelhos dele (como `RN-INI-PASSOS-003`). Os primeiros passos do Início trocam a parte de alimentação por este guia (`BL-INI-GUIA-01`, módulo 07). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Família sem cardápio vê o guia | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-013.test.ts` |
| C02 Cada passo leva à tela certa | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-013.test.ts` |
| C03 Passo feito fica marcado | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-013.test.ts` |
| C04 Gerar sem terminar o guia | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-013.test.ts` |
| C05 O guia some com o primeiro cardápio | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-013.test.ts` |
| C06 Dispensar o guia | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-013.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-CARDAPIO-013] <título do cenário>`, para `grep -r RF-ALI-CARDAPIO-013 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-CARDAPIO-013.md](../../../../06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-013.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-CARDAPIO-013 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` e `indice 02-alimentacao --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-CARDAPIO-013` | `7550a0976ebfeb5a` |
| Cenário | `Cada passo leva à tela certa` | `ef31e7df779b08cc` |
| Cenário | `Dispensar o guia` | `a55acb0a90ba54b1` |
| Cenário | `Família sem cardápio vê o guia` | `4a7a812301a3a58c` |
| Cenário | `Gerar sem terminar o guia` | `2648ee596048ba43` |
| Cenário | `O guia some com o primeiro cardápio` | `3a71ed3c3764ec52` |
| Cenário | `Passo feito fica marcado` | `7d6be9979af77a97` |
| RN | `RN-ALI-CARDAPIO-014` | `2a3e0f84041b1626` |
| Contrato | `codigo/contratos/nutrition/commands/DismissMenuSetupGuide.v1.json` | `0e5fc468ae5c06e6` |
| Contrato | `codigo/contratos/nutrition/events/MenuSetupGuideDismissed.v1.json` | `c1464bb85f8a7008` |
| Contrato | `codigo/contratos/nutrition/queries/GetMenuSetupGuide.v1.json` | `e6640ed6d9d3c532` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → implementada |  |
