---
id: RN-IA-CONVERSA
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-07
---

# regras-de-negocio — conversacao

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IA-CONVERSA-001 | O assistente fica na aba Assistente dos apps e do web-app e exige sessão válida e participação em uma família. O ponto de entrada do serviço é `my-family-pal.com/agent`. | pedido | RF-IA-CONVERSA-001 |
| RN-IA-CONVERSA-002 | O assistente responde no idioma do app (en-US ou pt-BR; multi-idioma desde o início, PQ-147), de forma curta, e confirma ações com os valores efetivamente usados (nomes, datas, quantidades). | pedido; (decidido em 2026-12-07, PQ-147: multi-idioma) | RF-IA-CONVERSA-002 |
| RN-IA-CONVERSA-003 | Antes de executar um command, o assistente obtém todos os parâmetros obrigatórios; o que faltar é perguntado ao usuário, nunca inventado. | derivado | RF-IA-CONVERSA-002 |
| RN-IA-CONVERSA-004 | A identidade da conversa é sempre a do usuário autenticado: "eu", "meu" e "minha família" referem-se a ele. Pedidos para agir como outra pessoa são recusados. | pedido (item 4.1.2) | RF-IA-CONVERSA-003 |
| RN-IA-CONVERSA-005 | Membros são resolvidos por nome dentro da família do usuário e só entre os que ele pode ver. Nome ambíguo ou inexistente nunca é "adivinhado": o assistente pergunta ou informa. | protótipo | RF-IA-CONVERSA-004 |
| RN-IA-CONVERSA-006 | Toda ação que cria ou altera algo termina com cartão de resultado (título, estado, atalho para a tela). | protótipo | RF-IA-CONVERSA-005 |
| RN-IA-CONVERSA-007 | Sugestões iniciais só mostram ações que o usuário pode executar (`RN-IDF-MEMBRO-012`). | derivado | RF-IA-CONVERSA-006 |
| RN-IA-CONVERSA-008 | Sem ferramenta para o pedido ou sem permissão: o assistente informa, não simula a ação e não procura caminhos alternativos para obter o mesmo efeito. | derivado | RF-IA-CONVERSA-007 |
| RN-IA-CONVERSA-009 | O assistente só afirma sucesso quando a ferramenta confirma sucesso. Em falhas, informa o que foi e o que não foi concluído. | derivado | RF-IA-CONVERSA-008 |
| RN-IA-CONVERSA-010 | O histórico de conversa é privado de cada usuário; nenhum outro membro o vê. O usuário pode apagar o próprio histórico a qualquer momento; retenção padrão de 90 dias (`RNF-PRIV-007`). Exclusão e demais prazos: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. Excluir a conta apaga o histórico (`RN-IDF-AUTH-010`). | (decidido em 2026-12-07, PQ-039) | RF-IA-CONVERSA-009 |
| RN-IA-CONVERSA-011 | Ações que dependem do dispositivo (compartilhar pela folha nativa, ler código de barras, abrir câmera) são entregues como botão no cartão; o recurso só é acionado pelo toque do usuário. O assistente nunca envia mensagens, e-mails ou SMS. | pedido (iteração 3) | RF-IA-CONVERSA-010 |
