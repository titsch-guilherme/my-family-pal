---
id: ESP-RF-IA-CONVERSA-018-api-agente
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IA-CONVERSA-018
componente: api-agente
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [api-agente]
base: bbc2abc2b3608e58
atualizado: 2026-12-22
---

# RF-IA-CONVERSA-018 · api-agente — Assistente pausado pela equipe

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-CONVERSA-018](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-018--assistente-pausado-pela-equipe) · capacidade `conversacao` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como membro, quero saber quando o assistente foi pausado para mim ou para a minha família, para usar as telas enquanto isso e saber a quem recorrer.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-14-r07 (2026-12-14) |
| Auditoria de prontidão do RF | ⛔ | Casos de teste com camada: aprovado em 2026-12-14-r07 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (Unitário 5, Mockado 5, Screenshot 2); ADRs aprovados: ADR-0085 (proposto) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (só README: o código nasce com o primeiro RF do assistente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetAssistantStart` | ferramenta consulta | [GetAssistantStart.v1.json](../../../../codigo/contratos/agent/queries/GetAssistantStart.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-SendMessage` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [SendMessage.v1.json](../../../../codigo/contratos/agent/commands/SendMessage.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Ferramentas do assistente

Nenhuma ferramenta do assistente cita este RF.

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-CONVERSA-023` | **Pausa pela equipe:** a equipe pode pausar o assistente de uma pessoa ou de uma família inteira, com prazo ou sem prazo (`RF-BKO-USOIA-007`). Durante a pausa, o pedido termina sem chamar o modelo nem ferramenta e mostra o aviso de pausa; as conversas continuam visíveis e podem ser apagadas. O aviso não diz o motivo da pausa. Pausa de pessoa não afeta os outros membros; pausa de família afeta todos. Vale em até 1 minuto e o mais restritivo entre pausa, limite mensal e assistente indisponível define o aviso (a pausa vem primeiro). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-SEG-017](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-QUAL-007](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0072](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0072-controles-de-plataforma-do-assistente.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (proposto).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `REV-010` ADR-0072 (controles de plataforma do assistente), `RNF-AGENTE-SEG-016` a `-019`, `RNF-AGEN.

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Pausado com data para voltar | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-018.test.ts` |
| C02 Pausado sem data | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-018.test.ts` |
| C03 Pausa só de uma pessoa | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-018.test.ts` |
| C04 Pausa no meio de uma conversa | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-018.test.ts` |
| C05 Fim da pausa | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-018.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-CONVERSA-018] <título do cenário>`, para `grep -r RF-IA-CONVERSA-018 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/04-assistente-ia/conversacao/RF-IA-CONVERSA-018.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-CONVERSA-018 --componentes agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` e `indice 04-assistente-ia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-CONVERSA-018` | `3f7681dbc3de1519` |
| Cenário | `Fim da pausa` | `70d4f5a83052d4e7` |
| Cenário | `Pausa no meio de uma conversa` | `51e3074616984da8` |
| Cenário | `Pausa só de uma pessoa` | `b46cb28fc73d382f` |
| Cenário | `Pausado com data para voltar` | `8a44a8bfa9dfec5a` |
| Cenário | `Pausado sem data` | `54ffb23142db39d0` |
| RN | `RN-IA-CONVERSA-023` | `ebb1feb9e046940e` |
| Contrato | `codigo/contratos/agent/commands/SendMessage.v1.json` | `e8af92d60ec628d3` |
| Contrato | `codigo/contratos/agent/queries/GetAssistantStart.v1.json` | `70fe5addee5e43aa` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-14 | criada | gerada a partir do RF aprovado |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/agent/queries/GetAssistantStart.v1.json` (8a6e3a5b→70fe5add) |
