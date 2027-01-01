---
id: ESP-DS-Skeleton-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: Skeleton
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/Skeleton]
afeta: [app-android]
base: 659a58e44c717759
atualizado: 2026-12-16
---

# Skeleton · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | ⚠️ | `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpSkeleton.kt`: confira contra o README aprovado e complete variantes e estados |

## 2. O que implementar

- **Alvo:** `MfpSkeleton` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/Skeleton/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/Skeleton/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpSkeleton.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-skeleton`: gap 12px
- `.mfp-skeleton__row`: gap 12px · min-height 56px
- `.mfp-skeleton__lines`: gap 8px
- `.mfp-skeleton__shape`: border-radius 8px
- `.mfp-skeleton__shape--text`: height 12px · width 70%
- `.mfp-skeleton__shape--text-sm`: height 10px · width 45%
- `.mfp-skeleton__shape--title`: height 18px · width 55%
- `.mfp-skeleton__shape--circle`: width 40px · height 40px · border-radius 999px
- `.mfp-skeleton__shape--block`: height 96px · width 100% · border-radius 12px
- `.mfp-skeleton__shape--chip`: height 24px · width 64px · border-radius 999px

## 3. Quem depende

- **Telas:** Calendario, DadosEConexao, InicioDependente, ListaDeCompras, QuadroTarefas.
- **RFs:** RF-ALI-COMPRAS-001, RF-ALI-COMPRAS-002, RF-ALI-COMPRAS-003, RF-ALI-COMPRAS-004, RF-ALI-COMPRAS-005, RF-ALI-COMPRAS-006, RF-ALI-COMPRAS-007, RF-ALI-COMPRAS-008, RF-APP-DADOS-001, RF-APP-DADOS-002, RF-APP-DADOS-003, RF-APP-DADOS-004, RF-APP-DADOS-006, RF-IDF-MEMBRO-005, RF-IDF-MEMBRO-011, RF-IDF-SOBRE-001, RF-TAR-AGENDA-003, RF-TAR-AGENDA-004, RF-TAR-AGENDA-005, RF-TAR-CALENDARIO-001, RF-TAR-CALENDARIO-003, RF-TAR-CALENDARIO-004, RF-TAR-CALENDARIO-005, RF-TAR-CALENDARIO-006, RF-TAR-CALENDARIO-007, RF-TAR-CHORE-002, RF-TAR-CHORE-003, RF-TAR-CHORE-005, RF-TAR-HABITO-001, RF-TAR-LEMBRETE-004, RF-TAR-QUADRO-001, RF-TAR-QUADRO-002, RF-TAR-QUADRO-003, RF-TAR-QUADRO-004, RF-TAR-QUADRO-005, RF-TAR-QUADRO-006, RF-TAR-QUADRO-007, RF-TAR-QUADRO-008, RF-TAR-QUADRO-009, RF-TAR-QUADRO-010, RF-TAR-ROTINA-002. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `Skeleton` | `8c231d77db883013` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-14 | criada | gerada a partir do componente do design system |
| 2026-12-16 | base alterada | Componente `Skeleton` (c8647067→8c231d77) |
