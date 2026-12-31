---
status: ativo
data: 2026-12-31
resumo: "Agendas por link no serviço de Tarefas (RF-TAR-AGENDA-002 a 006, parte dos links) e o caso de agenda conectada do RF-TAR-CALENDARIO-003"
pedido: 98-prompt/2026-12-31-finalizar-tarefas.md
---

# 2026-12-31: agendas por link no serviço de Tarefas

- O código de 2026-12-24 foi trazido para cima do PR 1107 e juntado com a infra atual.
- O serviço abre o link só por HTTPS e só em endereço público, também nos redirecionamentos, com limite de tempo e de tamanho.
- O link fica cifrado e não sai em resposta, evento nem log. Em "Só ocupado", título, local e notas não são guardados.
- Os casos que dependem da conta do Google (`RF-TAR-AGENDA-005` C01 e C02, `RF-TAR-AGENDA-006` C01) vêm no PR seguinte do serviço.
- Da revisão do 1108: a leitura marca a tentativa antes de começar, então a que morre no meio espera como qualquer falha; um arquivo tem no máximo 100 mil horários de repetição; o aviso de conexão com problema sai uma vez por conta, e a falha passageira não esconde o "Precisa reconectar".
