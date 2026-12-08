---
id: ESP-RF-IDF-CONVITE-003-api-agente
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-CONVITE-003
componente: api-agente
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [api-agente]
base: 120bd6f01bf41f2b
atualizado: 2026-12-08
---

# RF-IDF-CONVITE-003 · api-agente — Membro pendente após compartilhar

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-CONVITE-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-003--membro-pendente-após-compartilhar) · capacidade `convites` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como administrador, quero ver quem eu convidei e ainda não entrou, para acompanhar e reenviar se preciso.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Criar o código da `api-agente` (hoje só README): esqueleto hexagonal como o dos serviços, autenticação própria e o registro de ferramentas (ADR-0017, ADR-0024 adiado: o provedor de LLM fica atrás de uma porta). |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (só README: o código nasce com o primeiro RF do assistente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-ListFamilyMembers` | ferramenta consulta | [ListFamilyMembers.v1.json](../../../../codigo/contratos/family/queries/ListFamilyMembers.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `QRY-ListPendingInvites` | ferramenta consulta | [ListPendingInvites.v1.json](../../../../codigo/contratos/family/queries/ListPendingInvites.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Ferramentas do assistente

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação |
|---|---|---|---|---|
| `create_invite` | command | Cria convite de adulto e membro pendente com o nome informado; devolve cartão com link, validade e botão "Compartilhar convite" | administrador (decidido em 2026-12-07, PQ-024) | nenhuma (o envio depende do toque do usuário) |
| `list_pending_invites` | query | Lista membros pendentes e o estado de cada convite (válido até / expirado) | administrador | nenhuma |

Fonte: [uso via assistente da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/uso-via-assistente/README.md) (exemplos de pedido e limites). Avaliação: [avaliação do assistente](../../../../06-qualidade/avaliacao-do-assistente/README.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-CONVITE-004` | Ao tocar "Compartilhar convite", o convite e o membro **Pendente** (papel Membro, nome digitado) são criados antes de abrir a folha de compartilhamento, e permanecem mesmo que a folha seja fechada sem envio. Motivo: o sistema operacional não informa de forma confiável se a mensagem foi enviada. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-CQRS-CONS-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0020](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Membro pendente aparece na lista | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-convite-003.test.ts` |
| C02 Folha de compartilhamento fechada sem enviar | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-convite-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-CONVITE-003] <título do cenário>`, para `grep -r RF-IDF-CONVITE-003 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> typecheck test lint` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/01-identidade-e-familia/convites/RF-IDF-CONVITE-003.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-CONVITE-003 --componentes id-fam,agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-CONVITE-003` | `42e94672eae2ae16` |
| Cenário | `Folha de compartilhamento fechada sem enviar` | `04b0cfe52752cc0b` |
| Cenário | `Membro pendente aparece na lista` | `85fd0cebaab88d7f` |
| RN | `RN-IDF-CONVITE-004` | `81931f5f10babfea` |
| Contrato | `codigo/contratos/family/queries/ListFamilyMembers.v1.json` | `0f942220e7b67379` |
| Contrato | `codigo/contratos/family/queries/ListPendingInvites.v1.json` | `89ce610bb419de8f` |
| Ferramenta | `create_invite` | `09dc5c8939ba6cd3` |
| Ferramenta | `list_pending_invites` | `28aeb2bc37577f58` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
