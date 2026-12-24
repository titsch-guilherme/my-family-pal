---
status: ativo
---
# 2026-12-24: Exercícios por tempo (módulo 03)

- Pedido: modo de exercício por cronômetro ou contagem regressiva e revisão de toda a lista de exercícios ([prompt](../../98-prompt/2026-12-24-001-exercicios-por-tempo.md)). Thread na nuvem, a partir do PR 443. Faixa DEC, DIV e PQ 1320 a 1339.
- **Catálogo (`ART-EXERCICIOS` 2026-12-24):** campo novo `timerMode` em todo exercício por tempo, vindo de `modo-de-tempo.json`; 182 ativos por contagem regressiva e 33 por cronômetro; 14 exercícios com o tipo de registro corrigido. As cópias dos três apps acompanham.
- **Aprovado na rodada r35 (02:47 UTC):** `RF-SAU-EXECUCAO-016`, `RN-SAU-EXECUCAO-017`, `RN-SAU-EXERCICIO-010`, componente SetTimer, 11 estados novos (10 na ExecucaoTreino, 1 na BibliotecaExercicios) e textos. Perguntas SAU-P-32 a SAU-P-36 (PQ-1320 a PQ-1324).
- **Registro da aprovação:** 22 itens aprovados, com as cinco sugestões (DEC-1320 a DEC-1324); DIV-1320; specs geradas. O rótulo "(proposta, 2026-12-24)" ficou no texto dos RFs e das regras, porque a ferramenta não aceita correção mecânica em requisito; sai na próxima rodada que mexer neles.
- **Contratos vão com o serviço (DEC-1325):** `timerMode` opcional nos schemas que têm `logType` (e nos espelhos Admin*) e duração da série até 21.600 s, menos em SetTrainingDefaults e GetTrainingDefaults, que ficam em 7.200 s. No Android, `MAX_DURATION_SECONDS` também muda.
- **Exceção do PR 493 (DEC-1326):** `RF-SAU-EXERCICIO-002`, `-003`, `RF-SAU-TREINO-002` e `-015` ficam "a revalidar"; a etapa "Validation records" do `ci-docs` fica vermelha neste PR por isso, e só por isso.
- **Próximo:** revisão e entrada do PR 493 depois do PR 443; serviço e web na nuvem; Android e iOS no Mac.
- **Fora desta entrega (SAU-P-35):** registrar distância e carga na série por tempo.
