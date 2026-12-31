---
status: ativo
data: 2026-12-31
resumo: "Android decide se o treino foi editado durante a sessão pela versão dele, e não pelo relógio do aparelho (DIV-2349)"
pedido: 98-prompt/2026-12-31-versao-do-treino-android.md
atualizado: 2026-12-31
---
# 2026-12-31: a versão do treino no Android (`DIV-2349`)

- **Regra:** a sessão guarda a versão do treino que copiou. O treino foi editado quando a versão dele é maior; as horas só valem quando falta uma das versões.
- **Compatível com o serviço de antes:** o app só envia `workoutVersion` em `FinishWorkoutSession` quando `GetWorkout` a devolveu. O rascunho guardado no aparelho antes desta mudança continua abrindo.
- **Testes:** Saúde no Android 1.240, sem falha, em `8366c6a90b`; cinco telas do resumo recapturadas, todas em 95% ou mais.
- **Jornadas** em `8366c6a90b`, emulador Android contra `dev`: 03/07, 47, 53 e 57, 4 de 4 na primeira tentativa. A 03/53 rodou com o relógio do emulador 21,80 s atrasado, a condição em que o defeito apareceu.
- **Fluxos Mock do 03**, também em `8366c6a90b`: 2 de 2 só na terceira rodada. Na primeira falhou o "treino em segundo plano", porque a central de notificações fechou sozinha; na segunda falharam os dois, porque ela ficou aberta da falha anterior. Medições no PR 1042 mostraram o fechamento também sem treino, com o emulador sem processador; por que o Android a fecha não se sabe.
- **iPhone:** em outra branch, `claude/treino-editado-pela-versao-ios`.
