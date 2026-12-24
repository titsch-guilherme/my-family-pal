---
id: REV-TAR-2026-12-24-r01
status: registrado
deriva_de: [10-revisoes-de-requisitos/08-tarefas-e-calendario/revisoes/2026-12-24-r01/decisoes.json]
afeta: [01-requisitos-funcionais/08-tarefas-e-calendario]
atualizado: 2026-12-24
---

# Rodada 2026-12-24-r01 — 08-tarefas-e-calendario

Revisor: **—** · exportado em 2026-12-24T01:30:31.753Z · registrado em 2026-12-24T01:50:05

Resultado: **3 aprovados**, **2 rejeitados (retrabalho)**, 106 sem decisão, de 111 itens.

## Retrabalho (rejeitados)

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Pergunta em aberto | TAR-P-04 | Em que fuso o dia vira para a família? Hoje a família não tem fuso guardado no app | Armazene sempre as informações em UTC, os eventos não tem horário, trate essa informação ao carregar os eventos do dia, o "hoje" é definido pelo cliente, que busca os eventos de "2026-12-23" Já há uma deficinão de Manha tarde e noite pelo cardapio, vamos usar a mesma |
| Pergunta em aberto | TAR-P-16 | Entram estrelas, recompensas, acompanhamento de hábito e cronômetro, vistos na referência? | Sim adicionar eventos e uma animação ao concluir todas as tarefas |

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Pergunta em aberto | TAR-P-01 | A família vê um módulo só ou dois? O pedido junta tarefas e calendário | — |
| ADR | ADR-0088 | Agendas externas somente leitura, por conta Google e por link | Adicione a referencia de  integração com o iCloud quando o login com ID da apple for revisto na adr que tratou disso |
| ADR | ADR-0089 | Lembretes e notificações como recurso comum | A minha conta apple ainda nao está resolvida, adicione a parte de notificação na pendencia existente da conta apple |

## Atenção

Estes itens mudaram entre a geração da página e o registro; a decisão vale para a versão revisada e a próxima auditoria os marca como alterados:

- PQ:TAR-P-01
- PQ:TAR-P-04
- PQ:TAR-P-16

