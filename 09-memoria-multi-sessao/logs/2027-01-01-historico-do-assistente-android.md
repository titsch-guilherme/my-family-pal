---
status: ativo
data: 2027-01-01
resumo: "Histórico, ações, Desfazer e avaliação do assistente no Android (RF-IA-CONVERSA-005, -009, -017 e RF-IA-LIMITES-013)"
pedido: 98-prompt/2027-01-01-historico-do-assistente-android.md
---

# 2027-01-01: histórico, ações, "Desfazer" e avaliação do assistente, no Android

- "Conversas" e "Ações do assistente" são telas internas do módulo `feature/assistant`. A lista e a conversa são duas telas: `OpenTalk` (application) leva de uma para a outra a conversa a retomar, só para quem a pediu, e sair da conta a descarta.
- Numa conversa retomada, os cartões que pediam algo ao treino do aparelho ficam como passado: o que já estava respondido não começa nem conclui um treino. Se ela ainda espera uma resposta, o pedido que chegar depois vale como numa conversa aberta.
- "Desfazer" aparece até a hora que o serviço mandou (`undo.until`) e some sozinho com a tela aberta. Sem resposta, a conversa é lida de novo, em vez de o app supor o resultado.
- A avaliação aparece só na última resposta inteira, sem nada a decidir e sem falha. Os toques vão um por vez, e vale o último.
- `MfpDividedList` ganhou `lineInside`: a linha entra na altura do item, como no web. Só as duas listas novas usam.
- Entraram também dois achados da revisão do PR 1123: a resposta interrompida depois de um treino salvo no painel recebe a marca, e a foto da câmera que ficou para trás é apagada.
- A jornada `04-assistente-ia/05-historico-desfazer-e-avaliar` (só Android) cobre 14 casos.
- Da revisão do PR: abrir uma conversa, ou "Nova conversa", vai sempre para a tela do assistente (`replace`), porque ela nem sempre é a que está logo abaixo de Conversas; antes, a pessoa podia cair no Início.
- Numa conversa retomada, a seta volta para Conversas e o voltar do sistema vai para o Início: a aba Assistente é tela principal, e mandar os dois para Conversas prenderia a pessoa entre as duas telas.
- **Fora deste PR:** "Tentar de novo" só para a parte que falhou (`PQ-1910`, sem pedido próprio no serviço nem no web) e a entrada "Conectar outra IA" em Conversas (`RF-IA-MCP-002`).
- **Falta:** histórico privado e pedido de outra pessoa sobre um dependente em aparelho, que pedem uma segunda conta; o iPhone.
