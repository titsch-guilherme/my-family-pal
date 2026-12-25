---
id: ESP-RF-IA-CARDAPIO-001-api-agente
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-CARDAPIO-001
componente: api-agente
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/cardapio-por-pedido/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [api-agente]
base: 55018424c259c067
atualizado: 2026-12-24
---

# RF-IA-CARDAPIO-001 · api-agente — Gerar o cardápio da semana com pedidos

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-CARDAPIO-001](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/cardapio-por-pedido/historias-de-usuario/README.md#rf-ia-cardapio-001--gerar-o-cardápio-da-semana-com-pedidos) · capacidade `cardapio-por-pedido` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como membro adulto, quero pedir o cardápio com as condições da semana, para que o plano reflita o que preciso agora.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-15 |

**Pronta.**

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (código existente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetConversation` | ferramenta consulta | [GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-GenerateWeeklyMenu` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Ferramentas do assistente

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação |
|---|---|---|---|---|
| `search_foods`, `search_recipes` | query |  |  | nenhuma |
| `get_weekly_menu` | query |  |  | nenhuma |
| `generate_weekly_menu` | command |  |  | nenhuma se a semana não tem cardápio; simples se substitui um existente |

Fonte: [uso via assistente da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/cardapio-por-pedido/uso-via-assistente/README.md) (exemplos de pedido e limites). Avaliação: [avaliação do assistente](../../../../06-qualidade/avaliacao-do-assistente/README.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-CARDAPIO-001` | **Tipos de pedido aceitos** (tabela abaixo). O assistente traduz a frase em um ou mais pedidos estruturados e os envia em `options.constraints` de `generate_weekly_menu`. Até 10 pedidos por geração. |
| `RN-IA-CARDAPIO-002` | **Quem gera é o serviço:** o assistente não escolhe receitas nem porções (ADR-0050). Os pedidos valem só para aquela geração; não mudam as restrições permanentes de ninguém. |
| `RN-IA-CARDAPIO-003` | **Pedido impossível:** o cardápio é gerado com o melhor possível e o serviço devolve um aviso por pedido não atendido (`RN-ALI-CARDAPIO-007`). O cartão mostra os avisos. |
| `RN-IA-CARDAPIO-004` | **Pedido que não cabe nos tipos aceitos** (por exemplo "mais leve", "mais barato", "comida de inverno"): o assistente diz que não sabe aplicar e oferece os tipos que existem. Nunca afirma ter aplicado um pedido que não enviou. Receita pedida que não existe na família: avisa e pergunta; nunca cria receita. |
| `RN-IA-CARDAPIO-005` | **Permissão e confirmação:** as de `generate_weekly_menu` (adulto da família; confirmação simples quando substitui um cardápio existente). As restrições permanentes de quem come continuam sendo aplicadas pelo serviço (`RN-ALI-RESTRICAO-004`), e nenhum pedido as desliga. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/cardapio-por-pedido/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-QUAL-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-QUAL-007](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado), [ADR-0056](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Excluir um ingrediente ou uma categoria | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-cardapio-001.test.ts` |
| C02 Fixar uma receita | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-cardapio-001.test.ts` |
| C03 Limitar o tempo de preparo | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-cardapio-001.test.ts` |
| C04 Cartão do cardápio | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-cardapio-001.test.ts` |
| C05 Pedido que não pode ser atendido | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-cardapio-001.test.ts` |
| C06 Receita pedida não existe | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-cardapio-001.test.ts` |
| C07 Pedido que o app não sabe aplicar | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-cardapio-001.test.ts` |
| C08 Substituir um cardápio existente | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-cardapio-001.test.ts` |
| C09 Restrições permanentes continuam valendo | cobre se o pedido vier pelo assistente | Unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-cardapio-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-CARDAPIO-001] <título do cenário>`, para `grep -r RF-IA-CARDAPIO-001 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-CARDAPIO-001.md](../../../../06-qualidade/validacoes/04-assistente-ia/cardapio-por-pedido/RF-IA-CARDAPIO-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-CARDAPIO-001 --componentes ali,agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-CARDAPIO-001` | `37cf93257b2935d6` |
| Cenário | `Cartão do cardápio` | `c3a819b575362991` |
| Cenário | `Excluir um ingrediente ou uma categoria` | `9bfa5c7c042147ed` |
| Cenário | `Fixar uma receita` | `783d3e691ae297fd` |
| Cenário | `Limitar o tempo de preparo` | `eff15fc0d568d6bd` |
| Cenário | `Pedido que não pode ser atendido` | `644b5a823986e959` |
| Cenário | `Pedido que o app não sabe aplicar` | `3892971a8f5ab5fa` |
| Cenário | `Receita pedida não existe` | `1651e371cb3a8787` |
| Cenário | `Restrições permanentes continuam valendo` | `4024ccc8f7f7b86c` |
| Cenário | `Substituir um cardápio existente` | `b35306ee1f069313` |
| RN | `RN-IA-CARDAPIO-001` | `46ddd9de6f2e7648` |
| RN | `RN-IA-CARDAPIO-002` | `542f11ebc2976ef3` |
| RN | `RN-IA-CARDAPIO-003` | `fa476d2d790bf867` |
| RN | `RN-IA-CARDAPIO-004` | `44d0d2598c48c901` |
| RN | `RN-IA-CARDAPIO-005` | `6c21af7fd68e9e5e` |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `7a7d205e10a6f4ef` |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `ef9f23e8cffd8809` |
| Ferramenta | `generate_weekly_menu` | `199af211efc35a48` |
| Ferramenta | `get_weekly_menu` | `6a6e595e3c6dcaf1` |
| Ferramenta | `search_foods`, `search_recipes` | `c4196a3e9febb63d` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (3fa8c3a3→6b54d36f) |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6b54d36f→70963a04); RF `RF-IA-CARDAPIO-001` (2920c2b6→de2dc3b9) |
| 2026-12-13 | base alterada | RF `RF-IA-CARDAPIO-001` (de2dc3b9→37cf9325) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (70963a04→6081e6d6) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (ba89d172→3b1200bd) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (3b1200bd→ef9f23e8) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6081e6d6→7a7d205e) |
| 2026-12-24 | status a fazer → em implementação |  |
