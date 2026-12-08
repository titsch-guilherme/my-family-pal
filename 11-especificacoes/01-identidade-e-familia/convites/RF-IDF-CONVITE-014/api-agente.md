---
id: ESP-RF-IDF-CONVITE-014-api-agente
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-CONVITE-014
componente: api-agente
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [api-agente]
base: 5d058998a3d61918
atualizado: 2026-12-08
---

# RF-IDF-CONVITE-014 · api-agente — Convite de vínculo de conta Google a perfil de dependente

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-CONVITE-014](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-014--convite-de-vínculo-de-conta-google-a-perfil-de-dependente) · capacidade `convites` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como responsável, quero enviar um convite para a conta Google do dependente, para que ele entre com a própria conta enquanto eu continuo gerenciando o perfil.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Criar o código da `api-agente` (hoje só README): esqueleto hexagonal como o dos serviços, autenticação própria e o registro de ferramentas (ADR-0017, ADR-0024 adiado: o provedor de LLM fica atrás de uma porta). |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-16 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (só README: o código nasce com o primeiro RF do assistente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateAccountLinkInvite` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [CreateAccountLinkInvite.v1.json](../../../../codigo/contratos/family/commands/CreateAccountLinkInvite.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `CMD-AcceptInvite` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [AcceptInvite.v1.json](../../../../codigo/contratos/family/commands/AcceptInvite.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Ferramentas do assistente

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação |
|---|---|---|---|---|
| `create_dependent_link_invite` | command | Cria convite de vínculo para perfil de dependente sem conta; devolve cartão com botão de compartilhar | responsável pelo dependente | nenhuma |

Fonte: [uso via assistente da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/uso-via-assistente/README.md) (exemplos de pedido e limites). Avaliação: [avaliação do assistente](../../../../06-qualidade/avaliacao-do-assistente/README.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-CONVITE-001` | Convite é um link que permite **(a)** a um adulto entrar na família como membro, ou **(b)** vincular uma conta Google a um perfil de dependente (convite de vínculo). Só administradores criam, compartilham, cancelam e renovam convites de adulto; convites de vínculo são criados pelo responsável pelo dependente. |
| `RN-IDF-CONVITE-016` | Convite de vínculo: criado só pelo responsável e só para perfil de dependente sem conta vinculada; aceito apenas por conta Google que não participa de família. Após o aceite, a conta entra no perfil do dependente, que continua gerenciado (`RN-IDF-MEMBRO-005`). Contas de dependentes (ex.: supervisionadas) só entram por esse caminho. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-003](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-SEG-014](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0023](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0023-convites-por-link-universal-e-deferred-deep-link.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Criar convite de vínculo | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-convite-014.test.ts` |
| C02 Aceitar convite de vínculo | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-convite-014.test.ts` |
| C03 Conta já participa de família | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-convite-014.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-CONVITE-014] <título do cenário>`, para `grep -r RF-IDF-CONVITE-014 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> typecheck test lint` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/01-identidade-e-familia/convites/RF-IDF-CONVITE-014.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-CONVITE-014 --componentes id-fam,agente,and,ios`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-CONVITE-014` | `92be2d952a776cb6` |
| Cenário | `Aceitar convite de vínculo` | `92ef55f542d9b867` |
| Cenário | `Conta já participa de família` | `a2bd61edf0411f2e` |
| Cenário | `Criar convite de vínculo` | `d59575cbdcb33ba8` |
| RN | `RN-IDF-CONVITE-001` | `33d4f34c2e1b4831` |
| RN | `RN-IDF-CONVITE-016` | `71c2322f21dca027` |
| Contrato | `codigo/contratos/family/commands/AcceptInvite.v1.json` | `e1b297f5a9fd0c31` |
| Contrato | `codigo/contratos/family/commands/CreateAccountLinkInvite.v1.json` | `7ce058333fc92f14` |
| Contrato | `codigo/contratos/family/events/AccountLinkedToMember.v1.json` | `3738b24f5a6c202f` |
| Ferramenta | `create_dependent_link_invite` | `4d6d0f6fd7eb6bf7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
