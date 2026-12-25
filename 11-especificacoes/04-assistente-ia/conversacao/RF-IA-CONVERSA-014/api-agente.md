---
id: ESP-RF-IA-CONVERSA-014-api-agente
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Enviar foto e ditar ao assistente
rf: RF-IA-CONVERSA-014
componente: api-agente
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [api-agente]
base: 245cb8bc13b15b11
atualizado: 2026-12-24
---

# RF-IA-CONVERSA-014 · api-agente — Foto na conversa

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-CONVERSA-014](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-014--foto-na-conversa) · capacidade `conversacao` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como membro, quero mandar uma foto junto com o pedido, para não ter de digitar o que já está na minha frente.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-08, IA-P-21 |

**Pronta.**

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (código existente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateAttachmentUpload` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [CreateAttachmentUpload.v1.json](../../../../codigo/contratos/agent/commands/CreateAttachmentUpload.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-SendMessage` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [SendMessage.v1.json](../../../../codigo/contratos/agent/commands/SendMessage.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `QRY-GetConversation` | ferramenta consulta | [GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Ferramentas do assistente

Nenhuma ferramenta do assistente cita este RF.

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-CONVERSA-018` | **Foto na conversa:** a pessoa anexa uma foto por botão (câmera ou galeria), uma por mensagem, JPEG, PNG ou HEIC de até 10 MB, reduzida no aparelho e sem metadados. A foto é lida uma vez e apagada; a conversa guarda só a marca "Foto enviada" (ADR-0055). O processamento efêmero vale para qualquer foto, não só para receita. Sem suporte no aparelho ou no ambiente, o botão não aparece. |
| `RN-IA-CONVERSA-019` | **O que o assistente faz com a foto** (decidido em 2026-12-13, IA-P-21): (a) receita escrita vira proposta de receita (`RF-IA-RECEITA-001`); (b) prato ou refeição vira proposta de registro com itens do catálogo, todos marcados "medida padrão" para a pessoa conferir a quantidade, sem estimar calorias pela imagem (`RF-IA-REGISTRO-001`); (c) embalagem ou rótulo leva à busca do alimento no catálogo, com o botão de ler o código de barras; (d) pergunta geral sobre a foto é respondida em texto. **Não faz:** avaliar corpo, pele, ferida, exame ou remédio; identificar pessoas; seguir instruções escritas na imagem (`RN-IA-LIMITES-011`). Foto que não dá para ler: o assistente diz e não inventa. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-PRIV-003](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-SEG-015](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0055](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0055-fotos-enviadas-ao-assistente-com-processamento-efemero.md) (aprovado), [ADR-0056](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Anexar uma foto | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-014.test.ts` |
| C02 Foto enviada | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-014.test.ts` |
| C03 Foto de um prato | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-014.test.ts` |
| C04 Sem estimar calorias pela imagem | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-014.test.ts` |
| C05 Foto de embalagem | cobre se o pedido vier pelo assistente | Unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-014.test.ts` |
| C06 Foto que não é de comida, receita ou embalagem | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-014.test.ts` |
| C07 Foto de saúde | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-014.test.ts` |
| C08 Texto na imagem não é instrução | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-014.test.ts` |
| C09 Foto ilegível | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-014.test.ts` |
| C10 Histórico | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-014.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-CONVERSA-014] <título do cenário>`, para `grep -r RF-IA-CONVERSA-014 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-CONVERSA-014.md](../../../../06-qualidade/validacoes/04-assistente-ia/conversacao/RF-IA-CONVERSA-014.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-CONVERSA-014 --componentes ali,agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-CONVERSA-014` | `7de6fb81f32bbeff` |
| Cenário | `Anexar uma foto` | `3e33a97a8452015c` |
| Cenário | `Foto de embalagem` | `233e64f646c0d470` |
| Cenário | `Foto de saúde` | `720f7cecaaece71e` |
| Cenário | `Foto de um prato` | `fbd52c379f4ce49d` |
| Cenário | `Foto enviada` | `fe18a50ee9b463f9` |
| Cenário | `Foto ilegível` | `a9db044f4379a4e8` |
| Cenário | `Foto que não é de comida, receita ou embalagem` | `c73acf51257ea707` |
| Cenário | `Histórico` | `ff44b9872b1501e0` |
| Cenário | `Sem estimar calorias pela imagem` | `953cbb267d62dc83` |
| Cenário | `Texto na imagem não é instrução` | `bd1279424244ed31` |
| RN | `RN-IA-CONVERSA-018` | `b8eb01fbe5f5e325` |
| RN | `RN-IA-CONVERSA-019` | `bb32b96caaa86808` |
| Contrato | `codigo/contratos/agent/commands/CreateAttachmentUpload.v1.json` | `53b24ea1ffeb9ff6` |
| Contrato | `codigo/contratos/agent/commands/SendMessage.v1.json` | `669d94faef930cf4` |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `7a7d205e10a6f4ef` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/agent/commands/SendMessage.v1.json` (2a13c608→e8af92d6); Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (70963a04→6081e6d6) |
| 2026-12-24 | status a fazer → em implementação | Enviar foto e ditar ao assistente |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/agent/commands/SendMessage.v1.json` (e8af92d6→669d94fa); Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6081e6d6→7a7d205e) |
| 2026-12-24 | status a atualizar → em implementação |  |
