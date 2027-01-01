---
status: ativo
data: 2027-01-01
resumo: "Rodada r10 de Tarefas aprovada e implementada no serviço e no web: agenda do Google em Só ocupado, fim do cronômetro em qualquer tela e textos das recusas (PR 1144)"
pedido: 98-prompt/2027-01-01-rodada-r10-tarefas.md
---

# 2027-01-01: rodada r10 de Tarefas e calendário

- O Guilherme aprovou os nove itens às 03:16 UTC e confirmou de novo os dois textos da DEC-1265 às 03:18 UTC.
- TAR-P-33: a agenda do Google vista pela primeira vez começa em "Só ocupado". As já conhecidas ficam como estavam, inclusive a que estava na lista, desligada: ela continua em "Tudo" ao ser ligada (só pode existir em dev), e a agenda por link continua em "Tudo".
- TAR-P-34: o fim do cronômetro avisa em qualquer tela do web com a página aberta. O módulo entrega `sessionEffects`, que o shell já desenha para o selo da Família; dentro de Tarefas quem fala é o aviso do próprio módulo, e os dois leem o mesmo cronômetro. Conferido no app local: cronômetro começado, aviso na tela Família, botão abre o cronômetro. Com o módulo escondido, o shell não o carrega e nada aparece.
- TAR-P-35 e TAR-P-28: textos novos nas recusas `event-too-long`, `too-many-exceptions` e `occurrence-handled`, e "Para todos os adultos" no lembrete de tarefa livre. `reminders.askBodyOpen` entra só no catálogo: o pedido de permissão é dos celulares.
- No serviço, quem salva "só esta" numa vez já marcada recebe `occurrence-handled` também quando a marca mudou a versão da tarefa (a que se repete depois de feita e a que não se repete); antes vinha `version-conflict`.
- RF-TAR-QUADRO-008 C04 e C05: os testes da TAR-P-25 passam a citar os casos novos.
- Testes pedidos na revisão do PR 1137: revezamento com quem ainda não entrou, e a contagem de `EventFailed` em ses-notification, food-suggestions e catalog-batch.
- Observado, sem mudar: o cronômetro é do aparelho, não da conta (RN-TAR-HABITO-008). Num navegador dividido, quem entra depois vê o aviso com o nome da tarefa. Agora isso vale em qualquer tela, e pode pedir uma pergunta na próxima rodada.
- Falta: o texto das RN-TAR-AGENDA-006 e RN-TAR-HABITO-009 (TAR-P-33 e -34) na próxima rodada; Android e iPhone depois das filas de Saúde e Alimentação.
- Revisão, passada 1: quando a tarefa foi marcada enquanto alguém a excluía, a janela fecha e o quadro é relido, como ao mudar só uma vez. Entraram os testes das recusas em DeleteTask, MoveTask e DeleteEvent, e as specs do web e do serviço dos quatro RFs que a rodada mudou.
- Para a próxima rodada: o cronômetro não é limpo ao sair da conta. Deve ser?
