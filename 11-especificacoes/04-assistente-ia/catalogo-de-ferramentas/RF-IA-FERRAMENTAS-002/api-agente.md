---
id: ESP-RF-IA-FERRAMENTAS-002-api-agente
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-FERRAMENTAS-002
componente: api-agente
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [api-agente]
base: 33d969f1c29d7783
atualizado: 2026-12-24
---

# RF-IA-FERRAMENTAS-002 · api-agente — Ficha obrigatória de cada ferramenta

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-FERRAMENTAS-002](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/historias-de-usuario/README.md#rf-ia-ferramentas-002--ficha-obrigatória-de-cada-ferramenta) · capacidade `catalogo-de-ferramentas` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como quem mantém o assistente, quero que cada ferramenta tenha uma ficha completa, para saber o que ela faz, quem pode usá-la e se pede confirmação.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |

**Pronta.**

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (código existente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Ferramentas do assistente

Nenhuma ferramenta do assistente cita este RF.

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-FERRAMENTAS-002` | A ficha da ferramenta tem: nome (`snake_case`, inglês, verbo + objeto), tipo (query/command), capacidade e RF de origem, descrição para o modelo, parâmetros, quem pode usar (referência à matriz), membro-alvo (sim/não), confirmação (nenhuma/simples/reforçada), ação de dispositivo (sim/não). A ficha fica no schema do contrato (`x-assistant`: `exposed`, `tool`, `confirmation`, `description`; `x-contract`: autorização e requisitos). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-MANUT-008](../../../../02-requisitos-nao-funcionais/01-sistema/manutenibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (aprovado), [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Ficha completa | cobre se o pedido vier pelo assistente | Unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-ferramentas-002.test.ts` |
| C02 Ficha vem do contrato | cobre se o pedido vier pelo assistente | Unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-ferramentas-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-FERRAMENTAS-002] <título do cenário>`, para `grep -r RF-IA-FERRAMENTAS-002 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-FERRAMENTAS-002.md](../../../../06-qualidade/validacoes/04-assistente-ia/catalogo-de-ferramentas/RF-IA-FERRAMENTAS-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-FERRAMENTAS-002 --componentes agente`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-FERRAMENTAS-002` | `725f2641240e1ccb` |
| Cenário | `Ficha completa` | `113d367943cb2bc2` |
| Cenário | `Ficha vem do contrato` | `09d24d7df2885520` |
| RN | `RN-IA-FERRAMENTAS-002` | `620eb68039797b99` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | RF `RF-IA-FERRAMENTAS-002` (d473ec15→725f2641) |
| 2026-12-24 | status a fazer → em implementação |  |
