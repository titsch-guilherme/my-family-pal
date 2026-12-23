---
id: ESP-RF-IA-LIMITES-006-api-agente
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IA-LIMITES-006
componente: api-agente
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [api-agente]
base: 9bf95a4562475207
atualizado: 2026-12-14
---

# RF-IA-LIMITES-006 · api-agente — Ações em nome de dependente só pelo responsável

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-LIMITES-006](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario/README.md#rf-ia-limites-006--ações-em-nome-de-dependente-só-pelo-responsável) · capacidade `confirmacoes-e-limites` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como responsável, quero ser o único a agir sobre os dados do dependente pelo assistente, para manter a gestão que tenho na interface.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ⛔ | Casos de teste com camada: aprovado em 2026-12-13-r04 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (Unitário 2, Mockado 2); ADRs aprovados: ADR-0085 (proposto) |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-03 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (só README: o código nasce com o primeiro RF do assistente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Ferramentas do assistente

Nenhuma ferramenta do assistente cita este RF.

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-LIMITES-008` | Ação com membro-alvo dependente só é executada se o usuário do chat for responsável por ele, pela regra do módulo dono do dado: todo adulto ativo da família, nos módulos 01 e 03 (`RN-IDF-MEMBRO-004`) e no 02 (`RN-ALI-DIARIO-008`), desde a `DIV-015`. O assistente não tem regra própria: quem decide é o serviço. O dependente com conta vinculada age só sobre si, dentro de `RN-IDF-MEMBRO-007`. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-SEG-009](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente/README.md), [RNF-PRIV-003](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-AGENTE-QUAL-007](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (proposto).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Responsável | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-limites-006.test.ts` |
| C02 Quem não é responsável | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-limites-006.test.ts` |
| C03 O próprio dependente com conta vinculada (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08) | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-limites-006.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-LIMITES-006] <título do cenário>`, para `grep -r RF-IA-LIMITES-006 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/04-assistente-ia/confirmacoes-e-limites/RF-IA-LIMITES-006.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-LIMITES-006 --componentes id-fam,agente`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` e `indice 04-assistente-ia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-LIMITES-006` | `c2252cc30cbd5958` |
| Cenário | `O próprio dependente com conta vinculada (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08)` | `a0d728eda0e53fe2` |
| Cenário | `Quem não é responsável` | `416e9e1f8ddc9196` |
| Cenário | `Responsável` | `1ee94fd7ded8d0c6` |
| RN | `RN-IA-LIMITES-008` | `07bfb9f2e1e6d06c` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | RF `RF-IA-LIMITES-006` (6a8ea7f1→c2252cc3) |
| 2026-12-13 | base alterada | Cenário `Outro adulto da família (revisto em 2026-12-13, DIV-015)` (novo); Cenário `Quem não é responsável` (416e9e1f→b9c94c2b) |
| 2026-12-13 | base alterada | Cenário `Outro adulto da família (revisto em 2026-12-13, DIV-015)` (removido); Cenário `Quem não é responsável` (b9c94c2b→416e9e1f) |
| 2026-12-14 | base alterada | RN `RN-IA-LIMITES-008` (081fb7c5→07bfb9f2) |
