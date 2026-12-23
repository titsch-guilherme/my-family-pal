---
id: ESP-RF-IA-LIMITES-013-api-agente
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-LIMITES-013
componente: api-agente
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [api-agente]
base: d449816acde90f2e
atualizado: 2026-12-23
---

# RF-IA-LIMITES-013 · api-agente — Tela "Ações do assistente"

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-LIMITES-013](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario/README.md#rf-ia-limites-013--tela-ações-do-assistente) · capacidade `confirmacoes-e-limites` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como membro, quero ver o que o assistente fez em meu nome, para conferir e confiar no que ele executa.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-11 |

**Pronta.**

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (código existente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-ListMyAssistantActions` | ferramenta consulta | [ListMyAssistantActions.v1.json](../../../../codigo/contratos/agent/queries/ListMyAssistantActions.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Ferramentas do assistente

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação |
|---|---|---|---|---|
| `list_my_assistant_actions` | query | Lista as ações que o assistente executou em nome do usuário do chat e, para o responsável, sobre os dependentes dele | o próprio usuário; responsável (dependentes) (decidido em 2026-12-13, IA-P-11) | nenhuma |

Fonte: [uso via assistente da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/uso-via-assistente/README.md) (exemplos de pedido e limites). Avaliação: [avaliação do assistente](../../../../06-qualidade/avaliacao-do-assistente/README.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-LIMITES-015` | **Quem vê as ações:** cada usuário vê, na tela "Ações do assistente", as ações feitas em seu nome; o responsável vê também as ações feitas sobre os dependentes dele, por qualquer pessoa, com o nome de quem pediu. A lista cobre 90 dias, mostra a ação em palavras do catálogo de textos, o membro-alvo, a data, se houve confirmação e o resultado, e nunca valores de saúde. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-OBS-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-PRIV-002](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0014](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0014-privacidade-retencao-e-amostragem-da-telemetria.md) (aprovado), [ADR-0056](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Minhas ações | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-limites-013.test.ts` |
| C02 Resultado de cada ação | cobre se o pedido vier pelo assistente | Unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-limites-013.test.ts` |
| C03 Ações sobre os dependentes | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-limites-013.test.ts` |
| C04 Outro adulto não vê | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-limites-013.test.ts` |
| C05 Sem valores de saúde | cobre se o pedido vier pelo assistente | Unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-limites-013.test.ts` |
| C06 Nenhuma ação | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-limites-013.test.ts` |
| C07 Período | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-limites-013.test.ts` |
| C08 Pergunta por conversa | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-limites-013.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-LIMITES-013] <título do cenário>`, para `grep -r RF-IA-LIMITES-013 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-LIMITES-013.md](../../../../06-qualidade/validacoes/04-assistente-ia/confirmacoes-e-limites/RF-IA-LIMITES-013.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-LIMITES-013 --componentes agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` e `indice 04-assistente-ia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-LIMITES-013` | `83192814a945ac36` |
| Cenário | `Ações sobre os dependentes` | `d0cb609ec592e1c6` |
| Cenário | `Minhas ações` | `3482dabbb2dd6470` |
| Cenário | `Nenhuma ação` | `00778cc743290492` |
| Cenário | `Outro adulto não vê` | `bfd9888b0593d72e` |
| Cenário | `Pergunta por conversa` | `f6f568eb9332ebc0` |
| Cenário | `Período` | `c344923c8011e07b` |
| Cenário | `Resultado de cada ação` | `c621eea686c6d9bd` |
| Cenário | `Sem valores de saúde` | `e4ed69d2de7873e9` |
| RN | `RN-IA-LIMITES-015` | `28b2aa4a9231bffe` |
| Contrato | `codigo/contratos/agent/queries/ListMyAssistantActions.v1.json` | `465dea118f2ecddd` |
| Ferramenta | `list_my_assistant_actions` | `95e9d46249637371` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | Ferramenta `list_my_assistant_actions` (95e9d462→e10b0d51); RF `RF-IA-LIMITES-013` (d71964bd→288bb1bc) |
| 2026-12-13 | base alterada | Ferramenta `list_my_assistant_actions` (e10b0d51→95e9d462); RF `RF-IA-LIMITES-013` (288bb1bc→83192814) |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/agent/queries/ListMyAssistantActions.v1.json` (b9f489c8→465dea11) |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/agent/queries/ListMyAssistantActions.v1.json` (465dea11→012e076c) |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/agent/queries/ListMyAssistantActions.v1.json` (012e076c→465dea11) |
| 2026-12-23 | status a fazer → em implementação |  |
