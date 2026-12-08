---
id: ESP-RF-IDF-CONVITE-002-api-agente
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-CONVITE-002
componente: api-agente
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [api-agente]
base: a69fb6b34692edf4
atualizado: 2026-12-08
---

# RF-IDF-CONVITE-002 · api-agente — Compartilhar convite pela folha nativa

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-CONVITE-002](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-002--compartilhar-convite-pela-folha-nativa) · capacidade `convites` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como administrador, quero enviar o convite pelo app que eu escolher no menu de compartilhamento do celular, para usar o canal que a pessoa já usa (WhatsApp, SMS, e-mail ou outro).

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Criar o código da `api-agente` (hoje só README): esqueleto hexagonal como o dos serviços, autenticação própria e o registro de ferramentas (ADR-0017, ADR-0024 adiado: o provedor de LLM fica atrás de uma porta). |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-14 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (só README: o código nasce com o primeiro RF do assistente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateInvite` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [CreateInvite.v1.json](../../../../codigo/contratos/family/commands/CreateInvite.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Ferramentas do assistente

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação |
|---|---|---|---|---|
| `create_invite` | command | Cria convite de adulto e membro pendente com o nome informado; devolve cartão com link, validade e botão "Compartilhar convite" | administrador (decidido em 2026-12-07, PQ-024) | nenhuma (o envio depende do toque do usuário) |

Fonte: [uso via assistente da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/uso-via-assistente/README.md) (exemplos de pedido e limites). Avaliação: [avaliação do assistente](../../../../06-qualidade/avaliacao-do-assistente/README.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-CONVITE-004` | Ao tocar "Compartilhar convite", o convite e o membro **Pendente** (papel Membro, nome digitado) são criados antes de abrir a folha de compartilhamento, e permanecem mesmo que a folha seja fechada sem envio. Motivo: o sistema operacional não informa de forma confiável se a mensagem foi enviada. |
| `RN-IDF-CONVITE-005` | O app entrega ao mecanismo de compartilhamento do sistema um texto e o link; o usuário escolhe o destino. O app nunca envia mensagens, e-mails ou SMS por conta própria e não pede acesso aos contatos. |
| `RN-IDF-CONVITE-006` | O link tem o formato `https://my-family-pal.com/invite/{token}` em produção (`https://dev.my-family-pal.com/invite/{token}` em dev). O token é opaco, aleatório, não adivinhável e não contém dados pessoais nem da família. Requisitos de entropia e de limite de tentativas: `02-requisitos-nao-funcionais/01-sistema/seguranca`. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-SEG-014](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0023](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0023-convites-por-link-universal-e-deferred-deep-link.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Abrir a folha de compartilhamento | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-convite-002.test.ts` |
| C02 O app não escolhe canal | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-convite-002.test.ts` |
| C03 Falha ao criar o convite | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-convite-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-CONVITE-002] <título do cenário>`, para `grep -r RF-IDF-CONVITE-002 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> typecheck test lint` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/01-identidade-e-familia/convites/RF-IDF-CONVITE-002.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-CONVITE-002 --componentes id-fam,agente,and,ios`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-CONVITE-002` | `db894629ccfdd193` |
| Cenário | `Abrir a folha de compartilhamento` | `6d68b4e32b5a3ff2` |
| Cenário | `Falha ao criar o convite` | `fcd70856f79d2997` |
| Cenário | `O app não escolhe canal` | `74e9c57fa6f213c2` |
| RN | `RN-IDF-CONVITE-004` | `81931f5f10babfea` |
| RN | `RN-IDF-CONVITE-005` | `f731c2078bb1d55e` |
| RN | `RN-IDF-CONVITE-006` | `731fdeb4cbf85be1` |
| Contrato | `codigo/contratos/family/commands/CreateInvite.v1.json` | `d0743132c43a4cd1` |
| Contrato | `codigo/contratos/family/events/InviteCreated.v1.json` | `df66881664bfc5c7` |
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
