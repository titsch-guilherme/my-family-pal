---
status: ativo
data: 2026-12-31
resumo: "Infraestrutura dos lembretes: função de lembretes no serviço de Tarefas, pilhas do serviço de notificações, ambiente local e a sexta parte da cópia de dados (DEC-1261)"
pedido: 98-prompt/2026-12-31-finalizar-tarefas.md
---

# 2026-12-31: infraestrutura dos lembretes

- Terceira de três partes, em cima do PR 1111. Cria `mfp-<env>-svc-notificacoes-data` e `mfp-<env>-svc-notificacoes` e a função de lembretes do serviço de Tarefas.
- A chave dos títulos é só dos lembretes: o serviço de Tarefas cifra, a função de envio decifra, e mais ninguém tem acesso.
- Nenhum ambiente tem `push` ainda, então nada é enviado a aparelhos.
- Depois do primeiro deploy é preciso reenviar os eventos da família para a regra `mfp-<env>-notificacoes-intake-family`. Em prod, só com um sim específico do Guilherme.
- O serviço novo entrou também na cópia dos dados do titular (DEC-1261).
- Depois da revisão (`pr-1112.md`): a regra da família leva também os bloqueios e o fim das sessões, com um teste que compara a lista com o que a função trata; a pilha de notificações entra antes da de Tarefas; a ficha do serviço tem o segundo reenvio, para os lembretes que já existem; o runbook 3.5 diz o prazo certo do arquivo de eventos (365 dias em prod).
- Entrada na `main` (18:35 UTC): este PR traz o 1111 e o 1110, e a base dele passou a ser a `main`; com a base antiga, o merge ficaria na branch do 1111. O conflito foi só no runbook 3.5: ficou o prazo escrito pela `main`, mais a frase dos dois reenvios das notificações.
