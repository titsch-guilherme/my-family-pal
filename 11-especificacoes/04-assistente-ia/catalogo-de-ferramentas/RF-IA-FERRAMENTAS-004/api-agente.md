---
id: ESP-RF-IA-FERRAMENTAS-004-api-agente
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IA-FERRAMENTAS-004
componente: api-agente
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [api-agente]
base: 084b9ccf044949ea
atualizado: 2026-12-22
---

# RF-IA-FERRAMENTAS-004 · api-agente — Ferramentas visíveis conforme o papel do usuário

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-FERRAMENTAS-004](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/historias-de-usuario/README.md#rf-ia-ferramentas-004--ferramentas-visíveis-conforme-o-papel-do-usuário) · capacidade `catalogo-de-ferramentas` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como membro, quero que o assistente só considere o que eu posso fazer, para não receber ofertas de ações que vão falhar e para reduzir o risco de abuso.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ⛔ | Casos de teste com camada: aprovado em 2026-12-13-r04 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (Unitário 3, Mockado 3); ADRs aprovados: ADR-0085 (proposto) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (só README: o código nasce com o primeiro RF do assistente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetMyContext` | ferramenta consulta | [GetMyContext.v1.json](../../../../codigo/contratos/family/queries/GetMyContext.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Ferramentas do assistente

Nenhuma ferramenta do assistente cita este RF.

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-FERRAMENTAS-004` | O conjunto de ferramentas oferecido ao assistente em cada pedido é calculado a partir das permissões **atuais** do usuário do chat (`RN-IDF-MEMBRO-012`). Esse filtro reduz exposição, mas não substitui a autorização do serviço (`RF-IA-LIMITES-003`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-SEG-004](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente/README.md), [RNF-AGENTE-QUAL-007](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (aprovado), [ADR-0052](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0052-laco-proprio-do-agente-sobre-a-api-converse.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (proposto).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Membro não vê ferramentas de administrador | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-ferramentas-004.test.ts` |
| C02 Dependente com conta | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-ferramentas-004.test.ts` |
| C03 Mudança de papel durante a conversa | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-ferramentas-004.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-FERRAMENTAS-004] <título do cenário>`, para `grep -r RF-IA-FERRAMENTAS-004 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/04-assistente-ia/catalogo-de-ferramentas/RF-IA-FERRAMENTAS-004.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-FERRAMENTAS-004 --componentes agente`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` e `indice 04-assistente-ia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-FERRAMENTAS-004` | `72f7852e09eb07e7` |
| Cenário | `Dependente com conta` | `b0d0adb6a9f2ff22` |
| Cenário | `Membro não vê ferramentas de administrador` | `aafc428ac713758d` |
| Cenário | `Mudança de papel durante a conversa` | `c1f0e526ec26d69e` |
| RN | `RN-IA-FERRAMENTAS-004` | `f709521a3ca53840` |
| Contrato | `codigo/contratos/family/queries/GetMyContext.v1.json` | `c674cea51bdbff49` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | RF `RF-IA-FERRAMENTAS-004` (7885cfd2→72f7852e) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` (d9f9324f→22df786f) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` (22df786f→90ef4685) |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` (90ef4685→c674cea5) |
