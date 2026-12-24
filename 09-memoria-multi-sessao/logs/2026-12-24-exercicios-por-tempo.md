---
status: ativo
---
# 2026-12-24: Exercícios por tempo (módulo 03)

- Pedido: modo de exercício por cronômetro ou contagem regressiva e revisão de toda a lista de exercícios ([prompt](../../98-prompt/2026-12-24-001-exercicios-por-tempo.md)). Thread na nuvem, a partir do PR 443. Faixa DEC, DIV e PQ 1320 a 1339.
- **Catálogo (`ART-EXERCICIOS` 2026-12-24):** campo novo `timerMode` em todo exercício por tempo, vindo de `modo-de-tempo.json`; 182 ativos por contagem regressiva e 33 por cronômetro; 14 exercícios com o tipo de registro corrigido. As cópias dos três apps acompanham.
- **Proposta na rodada r35, à espera do responsável:** `RF-SAU-EXECUCAO-016`, `RN-SAU-EXECUCAO-017`, `RN-SAU-EXERCICIO-010`, componente SetTimer, 11 estados novos (10 na ExecucaoTreino, 1 na BibliotecaExercicios) e textos. Perguntas SAU-P-32 a SAU-P-36 (PQ-1320 a PQ-1324).
- **Depois da aprovação, antes do código:** decisões (DEC-1320 em diante), contratos (`timerMode` nas consultas e comandos de exercício; duração até 21.600 s), specs geradas e critérios novos nos registros de validação de `RF-SAU-EXERCICIO-002` e `-003`. Até lá, `especificacao.py` e `validacao.py verificar` acusam a falta.
- **Fora desta entrega (SAU-P-35):** registrar distância e carga na série por tempo.
