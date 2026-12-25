---
status: ativo
resumo: "O assistente conduz o treino em andamento (`RF-IA-TREINO-001` a `-008`): serviço e painel no web"
---
# 2026-12-24: o assistente conduz o treino (módulo 04)

- Pedido: implementar todo o fluxo do assistente e deixar só o teste com o modelo pendente ([prompt](../../98-prompt/2026-12-24-003-assistente-modo-treino.md)). Esta frente é `RF-IA-TREINO-001` a `-008`, na nuvem. Faixa DEC, DIV e PQ 1530 a 1539.
- PR do serviço (branch `claude/assistente-treino-andamento`): começar, registrar uma série, desfazer, concluir e descartar, com aviso quando o treino mudou, quando a carga passa do limite e quando a pessoa cita dor.
- PR do web (branch `claude/assistente-treino-andamento-web`): o painel de treino. É o último da fila das telas do assistente.
- PR das unidades (branch `claude/project-thread-57c91z`): carga, peso e medidas na unidade da pessoa (DIV-1531, DEC-1533). Entra depois do PR do serviço.
- DEC-1530 a DEC-1532, DIV-1530 (999 ou 1.000 kg) e PQ-1530 (começar pelo assistente nos apps nativos).
- Dependem de outras frentes: os cartões do guia e do treino de hoje, o botão "Abrir treino completo" e a escolha do treino por botões. Até lá, o assistente pergunta em texto.
- Falta: rodar com o modelo real (bloqueio da AWS) e Android e iOS, no Mac.
