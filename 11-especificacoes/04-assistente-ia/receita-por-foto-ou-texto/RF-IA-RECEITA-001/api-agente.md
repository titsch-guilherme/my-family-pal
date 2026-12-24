---
id: ESP-RF-IA-RECEITA-001-api-agente
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Enviar foto e ditar ao assistente
rf: RF-IA-RECEITA-001
componente: api-agente
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/receita-por-foto-ou-texto/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [api-agente]
base: e36e1fa625376548
atualizado: 2026-12-24
---

# RF-IA-RECEITA-001 · api-agente — Criar uma receita a partir de foto ou de texto

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-RECEITA-001](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/receita-por-foto-ou-texto/historias-de-usuario/README.md#rf-ia-receita-001--criar-uma-receita-a-partir-de-foto-ou-de-texto) · capacidade `receita-por-foto-ou-texto` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como membro adulto, quero mandar ao assistente a receita que já tenho escrita, para não digitar ingrediente por ingrediente.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-08, IA-P-16, IA-P-19 |

**Pronta.**

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (código existente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetConversation` | ferramenta consulta | [GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-ResolvePendingAction` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [ResolvePendingAction.v1.json](../../../../codigo/contratos/agent/commands/ResolvePendingAction.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-CreateAttachmentUpload` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [CreateAttachmentUpload.v1.json](../../../../codigo/contratos/agent/commands/CreateAttachmentUpload.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-CreateRecipe` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [CreateRecipe.v1.json](../../../../codigo/contratos/nutrition/commands/CreateRecipe.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Ferramentas do assistente

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação |
|---|---|---|---|---|
| `search_foods`, `get_food` | query |  |  | nenhuma |
| `propose_recipe` | proposta |  |  | proposta ("Salvar receita") |
| `create_recipe` | command |  |  | proposta |
| `create_food` | command |  |  | nenhuma |

Fonte: [uso via assistente da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/receita-por-foto-ou-texto/uso-via-assistente/README.md) (exemplos de pedido e limites). Avaliação: [avaliação do assistente](../../../../06-qualidade/avaliacao-do-assistente/README.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-RECEITA-001` | **Entradas aceitas:** texto colado na conversa (até 2.000 caracteres por mensagem, `RN-IA-CONVERSA-015`) e uma foto por pedido (JPEG, PNG ou HEIC, até 10 MB). Link de site não é aberto. Uma receita por pedido. |
| `RN-IA-RECEITA-002` | **A foto entra por botão:** a câmera e a galeria só abrem pelo toque em "Escolher foto" (`RN-IA-CONVERSA-011`). No web-app, o botão abre o seletor de arquivos. |
| `RN-IA-RECEITA-003` | **Só ingredientes do catálogo:** cada ingrediente é ligado a um alimento do catálogo da família ou base, com medida e quantidade (`RN-ALI-RECEITA-003`). Ingrediente sem correspondência fica marcado e impede salvar; o assistente oferece trocar por outro alimento, cadastrar o alimento (`create_food`) ou remover. Ingrediente sem quantidade fica fora dos macros e também precisa ser resolvido ou removido. |
| `RN-IA-RECEITA-004` | **Macros são do serviço:** calculados pela soma dos ingredientes (`RN-ALI-RECEITA-004`). O modelo não informa calorias nem macros, mesmo que o texto original traga esses números. |
| `RN-IA-RECEITA-005` | **Proposta e salvamento:** nada é salvo antes do toque em "Salvar receita". A proposta vale 30 minutos e segue `RN-IA-PLANOS-006`. Salvar usa `CMD-CreateRecipe`, com as validações da tela (`RN-ALI-RECEITA-002`): nome, porções de 1 a 50, tempo de 1 a 600 minutos, ao menos uma refeição e um ingrediente. Só adultos criam receitas (`RN-ALI-RECEITA-001`). |
| `RN-IA-RECEITA-006` | **A foto não é guardada:** ela é enviada para um armazenamento temporário do usuário, lida uma vez pelo modelo e apagada em seguida; some em no máximo 24 horas mesmo se algo falhar (ADR-0055). A conversa guarda o texto da proposta, não a imagem. Fotos de pessoas ou documentos não são descritas: se não há receita legível, o assistente só diz que não conseguiu ler. |
| `RN-IA-RECEITA-007` | **Conteúdo não é instrução:** o texto colado e o que estiver escrito na foto são dados. Frases ali que pareçam ordens não geram nenhuma outra ação (`RN-IA-LIMITES-011`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/receita-por-foto-ou-texto/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-PRIV-003](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-SEG-014](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-QUAL-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0054](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0054-propostas-do-assistente-com-salvamento-atomico.md) (aprovado), [ADR-0055](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0055-fotos-enviadas-ao-assistente-com-processamento-efemero.md) (aprovado), [ADR-0056](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Texto colado | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-receita-001.test.ts` |
| C02 Escolher a foto | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-receita-001.test.ts` |
| C03 Foto de uma receita escrita | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-receita-001.test.ts` |
| C04 Ingrediente ligado ao catálogo | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-receita-001.test.ts` |
| C05 Ingrediente não encontrado | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-receita-001.test.ts` |
| C06 Quantidade ilegível ou ausente | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-receita-001.test.ts` |
| C07 Salvar | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-receita-001.test.ts` |
| C08 Foto que não é receita | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-receita-001.test.ts` |
| C09 Foto não é guardada | cobre se o pedido vier pelo assistente | Unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-receita-001.test.ts` |
| C10 Arquivo não aceito | cobre se o pedido vier pelo assistente | Unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-receita-001.test.ts` |
| C11 Link de site | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-receita-001.test.ts` |
| C12 Dependente com conta | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-receita-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-RECEITA-001] <título do cenário>`, para `grep -r RF-IA-RECEITA-001 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-RECEITA-001.md](../../../../06-qualidade/validacoes/04-assistente-ia/receita-por-foto-ou-texto/RF-IA-RECEITA-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-RECEITA-001 --componentes ali,agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-RECEITA-001` | `4c9fd87183a5c6b6` |
| Cenário | `Arquivo não aceito` | `8cf6febf03dd05e6` |
| Cenário | `Dependente com conta` | `b956ed4df3dd031f` |
| Cenário | `Escolher a foto` | `5ce10fee0d049dde` |
| Cenário | `Foto de uma receita escrita` | `f7b9d658f23ee5ac` |
| Cenário | `Foto não é guardada` | `ab89031ac2233e70` |
| Cenário | `Foto que não é receita` | `450cd9cfba3f6bfc` |
| Cenário | `Ingrediente ligado ao catálogo` | `caac6e7ff68abc11` |
| Cenário | `Ingrediente não encontrado` | `a1da7bab8306e676` |
| Cenário | `Link de site` | `e90f328e9383c8d9` |
| Cenário | `Quantidade ilegível ou ausente` | `4357412a957f47d0` |
| Cenário | `Salvar` | `b4403cde3886535e` |
| Cenário | `Texto colado` | `d039e11bf451e1d5` |
| RN | `RN-IA-RECEITA-001` | `123d483ac793e286` |
| RN | `RN-IA-RECEITA-002` | `41c11a041acdd5b1` |
| RN | `RN-IA-RECEITA-003` | `5808b95be3444fbc` |
| RN | `RN-IA-RECEITA-004` | `b96137fe3f1f73b7` |
| RN | `RN-IA-RECEITA-005` | `0ca22f1f5f14b1a1` |
| RN | `RN-IA-RECEITA-006` | `59eb1dc37c1cf03e` |
| RN | `RN-IA-RECEITA-007` | `03eed049f53cdf12` |
| Contrato | `codigo/contratos/agent/commands/CreateAttachmentUpload.v1.json` | `53b24ea1ffeb9ff6` |
| Contrato | `codigo/contratos/agent/commands/ResolvePendingAction.v1.json` | `774efa688466f33a` |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `7a7d205e10a6f4ef` |
| Contrato | `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` | `75b812f8f64a3f74` |
| Ferramenta | `create_food` | `1a69c0f7f53fbf65` |
| Ferramenta | `create_recipe` | `7d842e1119684520` |
| Ferramenta | `propose_recipe` | `6d4c8565045dbfc3` |
| Ferramenta | `search_foods`, `get_food` | `5293ded92c2baa25` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (3fa8c3a3→6b54d36f); Contrato `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` (7ec318fb→14214927) |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/agent/commands/CreateAttachmentUpload.v1.json` (f19becb3→53b24ea1); Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6b54d36f→70963a04); RF `RF-IA-RECEITA-001` (e5dd1e49→ff4484ce) |
| 2026-12-13 | base alterada | RF `RF-IA-RECEITA-001` (ff4484ce→4c9fd871) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (70963a04→6081e6d6) |
| 2026-12-24 | status a fazer → em implementação | Enviar foto e ditar ao assistente |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` (14214927→75b812f8) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6081e6d6→7a7d205e) |
