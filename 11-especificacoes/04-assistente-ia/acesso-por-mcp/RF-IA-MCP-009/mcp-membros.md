---
id: ESP-RF-IA-MCP-009-mcp-membros
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IA-MCP-009
componente: mcp-membros
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [mcp-membros]
base: d9552b065b091496
atualizado: 2026-12-22
---

# RF-IA-MCP-009 · mcp-membros — Entrada de teste do MCP, só em dev

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-MCP-009](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-009--entrada-de-teste-do-mcp-só-em-dev) · capacidade `acesso-por-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/mcp-membros.md](../../_por-componente/mcp-membros.md)

> Como teste automatizado, quero conectar no MCP com uma conta de teste já liberada, para provar o servidor de ponta a ponta sem abrir nenhum caminho novo para os membros.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ⛔ | sem decisão registrada |
| Auditoria de prontidão do RF | ⛔ | Requisito aprovado: status `proposto`; Casos de teste com camada: a aprovar; cenários por camada: Unitário 4, Mockado 4, E2E 2; ADRs aprovados: ADR-0085 (proposto) |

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
| `RN-IA-MCP-012` | **Entrada de teste, só em `dev`:** o E2E do MCP usa um cliente próprio, separado do cliente dos membros, que aceita só conta de teste (`RN-IDF-TESTE-003`). Com a chave de teste, o pré-voo libera ou retira o acesso de uma conta de teste, com as mesmas condições de `RN-IA-MCP-002` e com trilha. O token segue `RN-IA-MCP-003`. Em `prod`, nem o cliente nem essa liberação existem, e o cliente dos membros continua só com o Google. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-MCPMEM-QUAL-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-SEG-019](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0066](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (proposto).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Liberar uma conta de teste | cobre se o pedido vier pelo assistente | E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-009.test.ts` |
| C02 Só conta de teste | cobre se o pedido vier pelo assistente | E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-009.test.ts` |
| C03 Pessoa de verdade não entra pelo cliente de teste | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-009.test.ts` |
| C04 Prod não tem a entrada de teste | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-009.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-MCP-009] <título do cenário>`, para `grep -r RF-IA-MCP-009 codigo/` achar todos.

- **Níveis:** unidade (liberação, confirmação, limites) e servidor com os serviços simulados (token, erros, paridade das ferramentas geradas). Onde roda: CI (a criar com o código) · dev (cliente de IA real, manual) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote do mcp-membros> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-009.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-MCP-009 --componentes id-fam,mcp-mem`. Cada componente preenche as próprias linhas (`Componente` = `mcp-mem`), acrescenta a execução e, no fim, `revalidar` e `indice 04-assistente-ia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/pull_request_template.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-MCP-009` | `9877b237c8b5b4db` |
| Cenário | `Liberar uma conta de teste` | `1c34b83606cce826` |
| Cenário | `Pessoa de verdade não entra pelo cliente de teste` | `a8ae2dcf7ae38d32` |
| Cenário | `Prod não tem a entrada de teste` | `9cb10dbd0db2ea24` |
| Cenário | `Só conta de teste` | `8789396a5bf0bcf1` |
| RN | `RN-IA-MCP-012` | `8cb265142cfe9a10` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-22 | criada | gerada a partir do RF aprovado |
