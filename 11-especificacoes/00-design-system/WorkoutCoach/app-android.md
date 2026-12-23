---
id: ESP-DS-WorkoutCoach-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: WorkoutCoach
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/WorkoutCoach]
afeta: [app-android]
base: adac2129df982b88
atualizado: 2026-12-13
---

# WorkoutCoach · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpWorkoutCoach` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/WorkoutCoach/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/WorkoutCoach/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpWorkoutCoach.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-workout-coach`: width 100% · gap 8px · padding 10px 16px 12px · border-radius 20px 20px 0 0
- `.mfp-workout-coach__target`: gap 8px · margin 0 · padding 6px 10px · border-radius 12px · font 700 14px/1.3 "DM Sans"
- `.mfp-workout-coach__top`: gap 8px
- `.mfp-workout-coach__workout`: min-width 0 · margin 0 · font 400 13px/1.3 "DM Sans"
- `.mfp-workout-coach__now`: gap 2px
- `.mfp-workout-coach__exercise`: margin 0 · font 600 22px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- `.mfp-workout-coach__set`: margin 0 · font 700 15px/1.3 "DM Sans"
- `.mfp-workout-coach__values`: gap 8px
- `.mfp-workout-coach__value`: gap 6px · padding 8px · border-radius 16px
- `.mfp-workout-coach__number`: gap 4px · min-width 0 · margin 0 · font 500 13px/1.2 "DM Sans"
- `.mfp-workout-coach__step`: width 100% · min-width 0 · height 48px · padding 0 · border 1.5px solid var(--mfp-border-strong) · border-radius 12px
- `.mfp-workout-coach__bodyweight`: margin 0 · padding 8px · border-radius 16px · font 600 15px/1.3 "DM Sans"
- `.mfp-workout-coach__primary`: width 100% · min-height 56px · font-size 17px
- `.mfp-workout-coach__secondary`: width 100% · min-height 48px
- `.mfp-workout-coach__more`: gap 8px
- `.mfp-workout-coach__compact`: gap 8px
- `.mfp-workout-coach__compact-text`: min-width 0 · margin 0 · font 400 13px/1.3 "DM Sans"
- `.mfp-workout-coach--collapsed`: padding-block 10px · border-radius 0
- `.mfp-workout-coach` (min-width: 600px): border 1px solid var(--mfp-border-default) · border-radius 20px · margin-bottom 8px

## 3. Quem depende

- **Telas:** Assistente.
- **RFs:** RF-IA-CARDAPIO-001, RF-IA-CONVERSA-001, RF-IA-CONVERSA-004, RF-IA-CONVERSA-005, RF-IA-CONVERSA-006, RF-IA-CONVERSA-008, RF-IA-CONVERSA-009, RF-IA-CONVERSA-010, RF-IA-CONVERSA-011, RF-IA-CONVERSA-012, RF-IA-CONVERSA-013, RF-IA-CONVERSA-014, RF-IA-CONVERSA-015, RF-IA-CONVERSA-016, RF-IA-CONVERSA-017, RF-IA-CONVERSA-018, RF-IA-LIMITES-001, RF-IA-LIMITES-004, RF-IA-LIMITES-005, RF-IA-LIMITES-010, RF-IA-LIMITES-011, RF-IA-LIMITES-013, RF-IA-LIMITES-014, RF-IA-LIMITES-015, RF-IA-PLANOS-001, RF-IA-RECEITA-001, RF-IA-REGISTRO-001, RF-IA-TREINO-001, RF-IA-TREINO-002, RF-IA-TREINO-003, RF-IA-TREINO-004, RF-IA-TREINO-005, RF-IA-TREINO-006, RF-IA-TREINO-007, RF-IA-TREINO-008. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `WorkoutCoach` | `9185ee181e1e1f1e` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do componente do design system |
| 2026-12-13 | base alterada | Componente `WorkoutCoach` (6fdf5e5c→9185ee18) |
