---
id: RN-IA-CONVERSA
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# regras-de-negocio — conversacao

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IA-CONVERSA-001 | O assistente fica na aba Assistente dos apps e do web-app e exige sessão válida e participação em uma família. O ponto de entrada do serviço é `my-family-pal.com/agent`. A tela mostra sempre em nome de quem o assistente age ("Em nome de {nome}"). | pedido | RF-IA-CONVERSA-001 |
| RN-IA-CONVERSA-002 | O assistente responde no idioma do app (en-US ou pt-BR; PQ-147), de forma curta, e confirma ações com os valores efetivamente usados (nomes, datas, quantidades). Os textos fixos dos cartões e avisos vêm do catálogo de textos, nunca do modelo. | pedido; (decidido em 2026-12-07, PQ-147) | RF-IA-CONVERSA-002 |
| RN-IA-CONVERSA-003 | Antes de executar um command, o assistente obtém todos os parâmetros obrigatórios; o que faltar é perguntado ao usuário, nunca inventado. | derivado | RF-IA-CONVERSA-002 |
| RN-IA-CONVERSA-004 | A identidade da conversa é sempre a do usuário autenticado: "eu", "meu" e "minha família" referem-se a ele. Pedidos para agir como outra pessoa são recusados. | pedido (item 4.1.2) | RF-IA-CONVERSA-003 |
| RN-IA-CONVERSA-005 | Membros são resolvidos por nome dentro da família do usuário e só entre os que ele pode ver. Nome ambíguo ou inexistente nunca é "adivinhado": o assistente pergunta ou informa. A pergunta de escolha traz até 4 opções como botões; tocar em uma equivale a responder com o nome. | protótipo inicial | RF-IA-CONVERSA-004 |
| RN-IA-CONVERSA-006 | Toda ação que cria ou altera algo termina com cartão de resultado (título, estado, atalho "Abrir" para a tela). O cartão é montado pelo sistema a partir do resultado da ferramenta, não do texto do modelo. Registros simples sem confirmação (peso, medida, item do diário) trazem "Desfazer" por 10 minutos, que chama o command de exclusão correspondente com a permissão do usuário. | protótipo inicial; `05-design/conversa-com-assistente` | RF-IA-CONVERSA-005 |
| RN-IA-CONVERSA-007 | As sugestões iniciais são escolhidas pelo sistema entre uma lista fixa, conforme o papel do usuário (`RN-IDF-MEMBRO-012`): só entram ações que ele pode executar. No máximo 4 por vez. | derivado | RF-IA-CONVERSA-006 |
| RN-IA-CONVERSA-008 | Sem ferramenta para o pedido ou sem permissão: o assistente informa, não simula a ação e não procura caminhos alternativos para obter o mesmo efeito. Assunto sem relação com o app recebe resposta breve e uma sugestão do que ele faz. | derivado | RF-IA-CONVERSA-007 |
| RN-IA-CONVERSA-009 | O assistente só afirma sucesso quando a ferramenta confirma sucesso. Em falha, o sistema mostra a mensagem de erro do catálogo e o que foi e o que não foi concluído; "Tentar de novo" repete só o que falhou, com a mesma chave de idempotência. | derivado | RF-IA-CONVERSA-008 |
| RN-IA-CONVERSA-010 | O histórico de conversa é privado de cada usuário; nenhum outro membro o vê. O usuário pode apagar uma conversa ou todas a qualquer momento; retenção de 90 dias sem mensagens novas (`RNF-PRIV-007`). Excluir a conta apaga o histórico (`RN-IDF-AUTH-010`). Apagar a conversa não desfaz ações nem apaga o registro de auditoria (`RN-IA-LIMITES-010`). | (decidido em 2026-12-07, PQ-039) | RF-IA-CONVERSA-009 |
| RN-IA-CONVERSA-011 | Ações que dependem do dispositivo (compartilhar pela folha nativa, ler código de barras, escolher ou tirar foto) são entregues como botão no cartão; o recurso só é acionado pelo toque do usuário. O assistente nunca envia mensagens, e-mails ou SMS. Onde o recurso não existe (web-app sem câmera), o botão não é oferecido. | pedido (iteração 3); [sugestão IA-P-08] | RF-IA-CONVERSA-010 |
| RN-IA-CONVERSA-012 | O título da conversa é o começo do primeiro pedido (até 60 caracteres), definido pelo sistema. Ao reabrir uma conversa, confirmações e propostas pendentes aparecem como encerradas: nada antigo pode ser confirmado. | derivado | RF-IA-CONVERSA-009 |
| RN-IA-CONVERSA-013 | A resposta chega em tempo real. Os estados visíveis são, nesta ordem: enviado, "Pensando…", "Consultando seus dados…" (query), "Salvando…" (command), texto chegando, concluído. Um pedido de cada vez por conversa. | `05-design/conversa-com-assistente`; `RNF-AGENTE-DESEMP-001` | RF-IA-CONVERSA-011 |
| RN-IA-CONVERSA-014 | "Parar" interrompe a geração e impede o início de novas chamadas de ferramenta; chamadas já iniciadas terminam e o resultado delas é mostrado. Nada é desfeito por "Parar". | derivado | RF-IA-CONVERSA-011 |
| RN-IA-CONVERSA-015 | Limites de uso: teto mensal por família (`RNF-CUSTOS-006`), pedidos por minuto por usuário e tamanho do pedido (2.000 caracteres) (`RNF-AGENTE-CUSTOS-001` e `-002`). Ao atingir o teto mensal, o assistente fica indisponível para toda a família até o primeiro dia do mês seguinte; o histórico continua legível e as telas do app não são afetadas. | PQ-038; [sugestão IA-P-17] | RF-IA-CONVERSA-012 |
| RN-IA-CONVERSA-016 | Se o modelo não responde, o assistente mostra o aviso de indisponibilidade e não executa nada pela metade. O resto do app continua funcionando (`RNF-AGENTE-DISP-001`). | `RNF-AGENTE-DISP-001` | RF-IA-CONVERSA-012 |
| RN-IA-CONVERSA-017 | O assistente exige conexão: pedidos não ficam em fila para envio posterior (ADR-0042). Mensagem não enviada fica marcada e só é reenviada pelo toque do usuário. Depois de uma queda, o app recarrega a conversa do servidor, que é a fonte do que foi executado. | ADR-0042 | RF-IA-CONVERSA-013 |

## Sugestões iniciais por papel

| Papel | Sugestões (texto do catálogo) |
|---|---|
| Administrador | "Montar o cardápio da semana", "Registrar o que comi", "Criar um treino", "Convidar alguém" |
| Membro adulto | "Montar o cardápio da semana", "Registrar o que comi", "Criar um treino", "Registrar meu peso" |
| Dependente com conta | "Ver meu treino de hoje", "Registrar o que comi", "Registrar meu peso" |

## Mensagens ao usuário

Os textos estão no [catálogo de textos](../../../../_artefatos/catalogo-de-textos/README.md), com as chaves `assistant.*`.

| Situação | Mensagem |
|---|---|
| Falha ao executar | "Não consegui concluir. Nada foi alterado." |
| Limite mensal | "Limite do mês atingido" e "O assistente volta em {date}. As telas do app continuam funcionando." |
| Muitos pedidos | "Muitos pedidos em pouco tempo. Tente de novo em instantes." |
| Indisponível | "Assistente indisponível no momento" e "Tente de novo em alguns minutos. As telas do app continuam funcionando." |
| Sem conexão | "Sem conexão. O assistente precisa de internet." |
