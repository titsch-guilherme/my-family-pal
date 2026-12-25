---
id: ESP-RF-IA-FERRAMENTAS-003-api-agente
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-FERRAMENTAS-003
componente: api-agente
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [api-agente]
base: 24404c2bafc7b50e
atualizado: 2026-12-24
---

# RF-IA-FERRAMENTAS-003 · api-agente — Ferramentas espelham commands e queries

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-FERRAMENTAS-003](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/historias-de-usuario/README.md#rf-ia-ferramentas-003--ferramentas-espelham-commands-e-queries) · capacidade `catalogo-de-ferramentas` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como responsável pela segurança, quero que o assistente só aja por meio dos mesmos commands e queries usados pelas telas, para que as regras e permissões sejam as mesmas.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r17 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |

**Pronta.**

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (código existente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: todos os contratos expostos (`x-assistant`).

## 4. Ferramentas do assistente

Nenhuma ferramenta do assistente cita este RF.

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-FERRAMENTAS-003` | Cada ferramenta corresponde a exatamente um command ou query publicado pelo serviço dono (contratos em `03-arquitetura/01-sistema/03-cqrs-e-eventos`). Não há ferramenta de acesso direto a dados nem de uso genérico ("executar qualquer operação"). As ferramentas de proposta (`propose_*`) não gravam nada: montam o cartão, e a gravação usa os commands do serviço (ADR-0054). As ferramentas de conversa `ask_to_choose` e `pick_photo` não têm contrato: só mostram botões, não leem nem gravam dados, e nada acontece sem o toque da pessoa. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-SEG-005](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente/README.md), [RNF-MANUT-006](../../../../02-requisitos-nao-funcionais/01-sistema/manutenibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0052](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0052-laco-proprio-do-agente-sobre-a-api-converse.md) (aprovado), [ADR-0054](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0054-propostas-do-assistente-com-salvamento-atomico.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Sem atalho de dados | cobre se o pedido vier pelo assistente | Unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-ferramentas-003.test.ts` |
| C02 Ferramenta de proposta não grava | cobre se o pedido vier pelo assistente | Unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-ferramentas-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-FERRAMENTAS-003] <título do cenário>`, para `grep -r RF-IA-FERRAMENTAS-003 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-FERRAMENTAS-003.md](../../../../06-qualidade/validacoes/04-assistente-ia/catalogo-de-ferramentas/RF-IA-FERRAMENTAS-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-FERRAMENTAS-003 --componentes agente`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-FERRAMENTAS-003` | `415f08593d52bc71` |
| Cenário | `Ferramenta de proposta não grava` | `1fabe400f683c249` |
| Cenário | `Sem atalho de dados` | `48e456bedce8aa2b` |
| RN | `RN-IA-FERRAMENTAS-003` | `91c237c8af260ccb` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | RF `RF-IA-FERRAMENTAS-003` (c660c03a→415f0859) |
| 2026-12-24 | base alterada | Cenário `Sem atalho de dados` (bed1548e→48e456be); RN `RN-IA-FERRAMENTAS-003` (a67fe9b4→91c237c8) |
| 2026-12-24 | status a fazer → em implementação |  |
