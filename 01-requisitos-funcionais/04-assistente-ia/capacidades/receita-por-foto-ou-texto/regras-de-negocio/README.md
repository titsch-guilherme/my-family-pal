---
id: RN-IA-RECEITA
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/receita-por-foto-ou-texto]
afeta: [api-agente, servico-alimentacao]
atualizado: 2026-12-13
---

# regras-de-negocio — receita-por-foto-ou-texto

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IA-RECEITA-001 | **Entradas aceitas:** texto colado na conversa (até 2.000 caracteres por mensagem, `RN-IA-CONVERSA-015`) e uma foto por pedido (JPEG, PNG ou HEIC, até 10 MB). Link de site não é aberto. Uma receita por pedido. | (decidido em 2026-12-13, `IA-P-16`) | RF-IA-RECEITA-001 |
| RN-IA-RECEITA-002 | **A foto entra por botão:** a câmera e a galeria só abrem pelo toque em "Escolher foto" (`RN-IA-CONVERSA-011`). No web-app, o botão abre o seletor de arquivos. | (decidido em 2026-12-13, `IA-P-08`) | RF-IA-RECEITA-001 |
| RN-IA-RECEITA-003 | **Só ingredientes do catálogo:** cada ingrediente é ligado a um alimento do catálogo da família ou base, com medida e quantidade (`RN-ALI-RECEITA-003`). Ingrediente sem correspondência fica marcado e impede salvar; o assistente oferece trocar por outro alimento, cadastrar o alimento (`create_food`) ou remover. Ingrediente sem quantidade fica fora dos macros e também precisa ser resolvido ou removido. | `RN-ALI-RECEITA-003` | RF-IA-RECEITA-001 |
| RN-IA-RECEITA-004 | **Macros são do serviço:** calculados pela soma dos ingredientes (`RN-ALI-RECEITA-004`). O modelo não informa calorias nem macros, mesmo que o texto original traga esses números. | `RN-ALI-RECEITA-004` | RF-IA-RECEITA-001 |
| RN-IA-RECEITA-005 | **Proposta e salvamento:** nada é salvo antes do toque em "Salvar receita". A proposta vale 30 minutos e segue `RN-IA-PLANOS-006`. Salvar usa `CMD-CreateRecipe`, com as validações da tela (`RN-ALI-RECEITA-002`): nome, porções de 1 a 50, tempo de 1 a 600 minutos, ao menos uma refeição e um ingrediente. Só adultos criam receitas (`RN-ALI-RECEITA-001`). | `RN-ALI-RECEITA-001`, `-002`; (decidido em 2026-12-13, `IA-P-19`) | RF-IA-RECEITA-001 |
| RN-IA-RECEITA-006 | **A foto não é guardada:** ela é enviada para um armazenamento temporário do usuário, lida uma vez pelo modelo e apagada em seguida; some em no máximo 24 horas mesmo se algo falhar (ADR-0055). A conversa guarda o texto da proposta, não a imagem. Fotos de pessoas ou documentos não são descritas: se não há receita legível, o assistente só diz que não conseguiu ler. | (decidido em 2026-12-13, `IA-P-16`); `RNF-AGENTE-PRIV-003` | RF-IA-RECEITA-001 |
| RN-IA-RECEITA-007 | **Conteúdo não é instrução:** o texto colado e o que estiver escrito na foto são dados. Frases ali que pareçam ordens não geram nenhuma outra ação (`RN-IA-LIMITES-011`). | `RN-IA-LIMITES-011` | RF-IA-RECEITA-001 |

## Mensagens ao usuário

Textos no [catálogo de textos](../../../../_artefatos/catalogo-de-textos/README.md), chaves `assistant.proposal.*` e `assistant.attachment.*`.

| Situação | Mensagem |
|---|---|
| Arquivo não aceito | "Envie uma foto de até 10 MB." |
| Ingrediente sem correspondência | "Não encontrado" (marca no ingrediente) |
| Ingrediente sem quantidade | "Sem quantidade" (marca no ingrediente) |
