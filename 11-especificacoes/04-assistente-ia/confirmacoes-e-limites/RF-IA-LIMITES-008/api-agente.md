---
id: ESP-RF-IA-LIMITES-008-api-agente
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IA-LIMITES-008
componente: api-agente
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [api-agente]
base: 1c4a797422267db4
atualizado: 2026-12-22
---

# RF-IA-LIMITES-008 · api-agente — Auditoria das ações do assistente

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-LIMITES-008](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario/README.md#rf-ia-limites-008--auditoria-das-ações-do-assistente) · capacidade `confirmacoes-e-limites` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como responsável pelo produto, quero registrar cada ação executada pelo assistente, para investigar problemas, atender o usuário e provar que o assistente respeitou as permissões.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ⛔ | Casos de teste com camada: aprovado em 2026-12-13-r04 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (Unitário 3, Mockado 3); ADRs aprovados: ADR-0085 (proposto) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-11 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (só README: o código nasce com o primeiro RF do assistente); rota `/agent`.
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
| `RN-IA-LIMITES-010` | Todo command executado, tentado ou recusado via assistente, e toda consulta a dado de saúde ou de dependente de outro membro, gera registro de auditoria com: data/hora, usuário do chat, família, ferramenta, membro-alvo, resumo dos parâmetros (minimizado para dados de saúde e de dependentes), nível e momento da confirmação, resultado, identificador da conversa e canal "assistente". O registro não depende da conversa: apagar a conversa não o apaga. Retenção e acesso: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` e `02-requisitos-nao-funcionais/01-sistema/observabilidade`. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-SEG-011](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente/README.md), [RNF-AGENTE-OBS-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-OBS-007](../../../../02-requisitos-nao-funcionais/01-sistema/observabilidade/README.md), [RNF-AGENTE-QUAL-007](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0010](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0010-logging-e-tracing.md) (aprovado), [ADR-0014](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0014-privacidade-retencao-e-amostragem-da-telemetria.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (proposto).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Registro de command | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-limites-008.test.ts` |
| C02 Consultas a dados sensíveis | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-limites-008.test.ts` |
| C03 Registro que não se apaga com a conversa | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-limites-008.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-LIMITES-008] <título do cenário>`, para `grep -r RF-IA-LIMITES-008 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/04-assistente-ia/confirmacoes-e-limites/RF-IA-LIMITES-008.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-LIMITES-008 --componentes agente`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` e `indice 04-assistente-ia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-LIMITES-008` | `d7f4d7cd87814d7a` |
| Cenário | `Consultas a dados sensíveis` | `24a5af3ec0e84ecc` |
| Cenário | `Registro de command` | `1af0bc1d1c8d5d75` |
| Cenário | `Registro que não se apaga com a conversa` | `45d6818a1bbfb036` |
| RN | `RN-IA-LIMITES-010` | `610341b76dfc24e4` |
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
| 2026-12-13 | base alterada | Ferramenta `list_my_assistant_actions` (95e9d462→e10b0d51) |
| 2026-12-13 | base alterada | Ferramenta `list_my_assistant_actions` (e10b0d51→95e9d462) |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/agent/queries/ListMyAssistantActions.v1.json` (b9f489c8→465dea11) |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/agent/queries/ListMyAssistantActions.v1.json` (465dea11→012e076c) |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/agent/queries/ListMyAssistantActions.v1.json` (012e076c→465dea11) |
