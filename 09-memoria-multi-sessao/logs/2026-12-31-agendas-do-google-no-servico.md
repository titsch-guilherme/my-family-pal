---
status: ativo
data: 2026-12-31
resumo: "Agendas do Google no serviço de Tarefas (RF-TAR-AGENDA-001 e os casos da conta do Google do 004, 005 e 006), sem ligar o Google em nenhum ambiente"
pedido: 98-prompt/2026-12-31-finalizar-tarefas.md
---

# 2026-12-31: agendas do Google no serviço de Tarefas

- O código de 2026-12-24 foi trazido para cima do PR 1108. Dois conflitos na infra, resolvidos mantendo os dois lados.
- A conexão é separada do login e pede só leitura. O serviço guarda o acesso cifrado e o devolve ao desconectar.
- O Google só funciona no ambiente que tiver `googleCalendar` em `envs`. Nenhum tem ainda: falta conferir o segredo de dev.
- Da revisão do 1109: aviso por conta, "Precisa reconectar" mantido, última página sem token aceita, cópia de dados sem segredos e sem a conta de outra pessoa, devolução do acesso (DEC-1259) e segredo ausente (DEC-1260).
