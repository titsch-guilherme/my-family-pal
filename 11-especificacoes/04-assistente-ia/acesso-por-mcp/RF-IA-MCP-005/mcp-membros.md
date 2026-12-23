---
id: ESP-RF-IA-MCP-005-mcp-membros
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IA-MCP-005
componente: mcp-membros
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [mcp-membros]
base: 9e29b30761ca57ee
atualizado: 2026-12-22
---

# RF-IA-MCP-005 · mcp-membros — Prévia e confirmação, e ações que ficam só no app

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-MCP-005](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-005--prévia-e-confirmação-e-ações-que-ficam-só-no-app) · capacidade `acesso-por-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/mcp-membros.md](../../_por-componente/mcp-membros.md)

> Como membro liberado, quero ver o que vai acontecer antes de uma ação sensível, para que um pedido mal entendido não apague dados nem afete alguém.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-22-r09 (2026-12-22) |
| Auditoria de prontidão do RF | ⛔ | Casos de teste com camada: aprovado em 2026-12-22-r09 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (Unitário 6, Mockado 7, E2E 6); ADRs aprovados: ADR-0085 (proposto) |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-28, IA-P-32 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Componente:** `codigo/servicos/mcp-membros/` (a criar com o primeiro RF do MCP); rota `/mcp`.
- **Ferramentas:** geradas dos contratos com `x-assistant.exposed`, as mesmas do [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). Cada chamada confere antes a liberação e o aceite, e fala com os serviços só com o token derivado (ADR-0084).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/mcp-membros](../../../../03-arquitetura/02-por-componente/mcp-membros/README.md) · [04-componentes/mcp-membros](../../../../04-componentes/mcp-membros/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-MCP-006` | **Confirmação simples:** a primeira chamada devolve uma prévia montada pelo sistema (não pelo cliente) e um id de confirmação de uso único, válido por 5 minutos e preso à pessoa, ao cliente, à ferramenta e aos dados. Só a segunda chamada com o id executa, e a permissão é conferida de novo. É uma exceção, só neste canal, à confirmação por botão (`RN-IA-LIMITES-007`, PQ-040). A partir da 6ª alteração da pessoa em 5 minutos, somando os clientes, a ferramenta de confirmação "nenhuma" também passa a exigir a prévia. |
| `RN-IA-MCP-007` | **Só no app:** ação de confirmação reforçada (hoje remover membro, sair da família e converter dependente em adulto) e as que já são só pela interface (`RN-IA-LIMITES-006`) não executam pelo MCP. O nível é o maior entre o do contrato e o exigido pela equipe (`RN-BKO-USOIA-010`); o condicional é resolvido na chamada. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-MCPMEM-SEG-004](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-MCPMEM-QUAL-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0084](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (proposto).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Prévia primeiro | cobre se o pedido vier pelo assistente | Unitário, Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-005.test.ts` |
| C02 Confirmar | cobre se o pedido vier pelo assistente | Unitário, Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-005.test.ts` |
| C03 Confirmação que não vale | cobre se o pedido vier pelo assistente | Unitário, Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-005.test.ts` |
| C04 Só no app | cobre se o pedido vier pelo assistente | Unitário, Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-005.test.ts` |
| C05 Sem confirmação | cobre se o pedido vier pelo assistente | Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-005.test.ts` |
| C06 Exigência a mais da equipe | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-005.test.ts` |
| C07 Muitas alterações seguidas | cobre se o pedido vier pelo assistente | Unitário, Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-005.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-MCP-005] <título do cenário>`, para `grep -r RF-IA-MCP-005 codigo/` achar todos.

- **Níveis:** unidade (liberação, confirmação, limites) e servidor com os serviços simulados (token, erros, paridade das ferramentas geradas). Onde roda: CI (a criar com o código) · dev (cliente de IA real, manual) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote do mcp-membros> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-005.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-MCP-005 --componentes mcp-mem`. Cada componente preenche as próprias linhas (`Componente` = `mcp-mem`), acrescenta a execução e, no fim, `revalidar` e `indice 04-assistente-ia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/pull_request_template.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-MCP-005` | `f1ab575ced83ed8f` |
| Cenário | `Confirmar` | `fca305b35fb1aa0d` |
| Cenário | `Confirmação que não vale` | `4538b7e67f15944e` |
| Cenário | `Exigência a mais da equipe` | `9f3ffbadba62af07` |
| Cenário | `Muitas alterações seguidas` | `6fdf9dfe591afcc5` |
| Cenário | `Prévia primeiro` | `a3da100481820ade` |
| Cenário | `Sem confirmação` | `355a75ce81b39296` |
| Cenário | `Só no app` | `192a5310660272e3` |
| RN | `RN-IA-MCP-006` | `15a73066a55fc9cf` |
| RN | `RN-IA-MCP-007` | `d2e59502fea28124` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-22 | criada | gerada a partir do RF aprovado |
