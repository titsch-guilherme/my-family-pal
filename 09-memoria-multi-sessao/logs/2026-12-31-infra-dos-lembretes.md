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
