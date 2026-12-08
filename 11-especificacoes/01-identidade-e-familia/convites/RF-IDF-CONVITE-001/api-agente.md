---
id: ESP-RF-IDF-CONVITE-001-api-agente
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-CONVITE-001
componente: api-agente
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [api-agente]
base: 78d919bef4710064
atualizado: 2026-12-08
---

# RF-IDF-CONVITE-001 · api-agente — Adicionar membro: nome e "É dependente" (com aviso ao marcar, `RF-IDF-MEMBRO-001`)

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-CONVITE-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-001--adicionar-membro-nome-e-é-dependente) · capacidade `convites` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como administrador, quero adicionar um membro informando só o nome e se é dependente (menor de idade), para trazer alguém para a família sem preencher cadastro.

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
| `CMD-CreateInvite` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [CreateInvite.v1.json](../../../../codigo/contratos/family/commands/CreateInvite.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `CMD-AddDependent` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [AddDependent.v1.json](../../../../codigo/contratos/family/commands/AddDependent.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Ferramentas do assistente

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação |
|---|---|---|---|---|
| `create_invite` | command | Cria convite de adulto e membro pendente com o nome informado; devolve cartão com link, validade e botão "Compartilhar convite" | administrador (decidido em 2026-12-07, PQ-024) | nenhuma (o envio depende do toque do usuário) |

Fonte: [uso via assistente da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/uso-via-assistente/README.md) (exemplos de pedido e limites). Avaliação: [avaliação do assistente](../../../../06-qualidade/avaliacao-do-assistente/README.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-CONVITE-001` | Convite é um link que permite **(a)** a um adulto entrar na família como membro, ou **(b)** vincular uma conta Google a um perfil de dependente (convite de vínculo). Só administradores criam, compartilham, cancelam e renovam convites de adulto; convites de vínculo são criados pelo responsável pelo dependente. |
| `RN-IDF-CONVITE-002` | O formulário tem apenas **Nome** (obrigatório, 1 a 60 caracteres após remover espaços nas pontas) e a caixa **É dependente** (desmarcada por padrão; dependente = membro sem maioridade legal). Não se pede e-mail, telefone, papel nem canal. Nomes repetidos na família são permitidos. |
| `RN-IDF-CONVITE-003` | Com "É dependente" marcado, não há convite: o perfil de dependente é criado na hora (`RN-IDF-MEMBRO-003`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-001](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0023](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0023-convites-por-link-universal-e-deferred-deep-link.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Formulário de adicionar membro | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-convite-001.test.ts` |
| C02 Botão principal para adulto | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-convite-001.test.ts` |
| C03 Botão principal para dependente | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-convite-001.test.ts` |
| C04 Aviso ao marcar "É dependente" (proposto, decidido em 2026-12-07, PQ-051) | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-convite-001.test.ts` |
| C05 Nome obrigatório | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-convite-001.test.ts` |
| C06 Membro sem permissão | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-convite-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-CONVITE-001] <título do cenário>`, para `grep -r RF-IDF-CONVITE-001 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> typecheck test lint` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/01-identidade-e-familia/convites/RF-IDF-CONVITE-001.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-CONVITE-001 --componentes agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-CONVITE-001` | `604ce60bb67bef7b` |
| Cenário | `Aviso ao marcar "É dependente" (proposto, decidido em 2026-12-07, PQ-051)` | `802894842d78bfa8` |
| Cenário | `Botão principal para adulto` | `cc8161597ef383cc` |
| Cenário | `Botão principal para dependente` | `1e01be7b0fca3f6a` |
| Cenário | `Formulário de adicionar membro` | `815f03945723ccf3` |
| Cenário | `Membro sem permissão` | `3cb4bdc1e0737a7f` |
| Cenário | `Nome obrigatório` | `4fc2a9ab46bb7365` |
| RN | `RN-IDF-CONVITE-001` | `33d4f34c2e1b4831` |
| RN | `RN-IDF-CONVITE-002` | `34749cc2e5d9d04e` |
| RN | `RN-IDF-CONVITE-003` | `4d55e34b38dfcebe` |
| Contrato | `codigo/contratos/family/commands/AddDependent.v1.json` | `ec0b850ec2956441` |
| Contrato | `codigo/contratos/family/commands/CreateInvite.v1.json` | `d0743132c43a4cd1` |
| Ferramenta | `create_invite` | `09dc5c8939ba6cd3` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
