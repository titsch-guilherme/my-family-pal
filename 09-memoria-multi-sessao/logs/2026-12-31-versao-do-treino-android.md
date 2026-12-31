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
- **iPhone:** em outra branch, `claude/treino-editado-pela-versao-ios`.
