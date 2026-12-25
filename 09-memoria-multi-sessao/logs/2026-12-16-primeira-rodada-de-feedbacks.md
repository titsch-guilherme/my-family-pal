---
status: ativo
resumo: "Plano da primeira rodada de feedbacks: 69 itens em threads por módulo (DEC-522 a DEC-528)"
---
# 2026-12-16: Plano da primeira rodada de feedbacks

- Pedido: consolidar os 69 itens e dividir em threads por módulo ([prompt](../../98-prompt/2026-12-16-001-primeira-rodada-de-feedbacks.md)). Plano no [relatório](../../08-governanca/backlog/revisoes/2026-12-16-primeira-rodada-de-feedbacks/index.html), aprovado no mesmo dia (DEC-522 a DEC-528).
- `auditoria_dev.py pronto` na main (86cdad6e9): nenhum módulo pronto. Bloqueios: 00 tem 20, 01 tem 26, 02 tem 13, 03 tem 9 e 07 tem 7.
- Causas achadas por leitura do código Android, sem executar o app: registrar ou corrigir série consulta o histórico no serviço antes de mudar a tela (`SessionUseCases.previousOf`); a execução e o resumo não desenham nada enquanto carregam; falha ao salvar o resumo não mostra mensagem (`WorkoutSummaryViewModel.save`); a notificação de descanso acabado nunca é cancelada; não há vibração com o app na frente; a carga tem uma casa decimal na tela, no envio e no contrato.
- Treino de 15/12 que não fecha em dev: nenhuma conclusão chegou ao serviço naquele dia depois do treino, e nenhuma foi recusada. Causa exata não confirmada; o bloqueio parece estar no aparelho.
- Pendências com o responsável: r22 do módulo 03 (PR 244), três arquivos do catálogo de exercícios, Crashlytics de 15/12 e a planilha de receitas.
