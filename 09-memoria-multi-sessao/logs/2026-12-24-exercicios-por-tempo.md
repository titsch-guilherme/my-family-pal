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
- **PR 493 na `main` (2026-12-24, b58e7106e):** serviço em dev; Android dev 0.1.0-dev (97) distribuído. Falta gerar o app de dev do iPhone com a lista corrigida.
- **Relógio da série no serviço e no web (PR 516):** `timerMode` nos contratos e no serviço, componente `SetTimer` em `@mfp/ui`, relógio na execução, "Como registrar" ao criar exercício e tempos em minutos. As 60 capturas do web das duas telas refeitas; 59 passam de 95%.
- **PR 516 com a `main` depois do 441, do 439 e do 574:** o resumo do treino (também o de um treino já salvo) mostra o tempo da série e a coluna "Tempo"; 73 capturas do web refeitas, todas acima de 95%; portão sem bloqueio. O 516 cobre o `RF-SAU-EXERCICIO-002` C03 no serviço e no web, que a DEC-1030 deixou para ele, e traz os testes do assistente dos casos que o portão passou a pedir.
- **No Android, com o relógio:** a criação de exercício por tempo (`RF-SAU-EXERCICIO-003` C05, DEC-1580) e a DIV-1613.
- **DIV-1322 (aberta):** o protótipo usa ícone de relógio no exercício por tempo e o app usa o do equipamento; decidir na próxima rodada do 03.
- **Próximo:** revisão do PR 516; jornada E2E do web depois do deploy em dev (DEC-673); Android e iOS no Mac (inclui `MAX_DURATION_SECONDS` do Android, ainda em 7.200 s, e o aviso fora do app, C11).
- **Fora desta entrega (SAU-P-35):** registrar distância e carga na série por tempo.
