---
id: ESP-DS-EventItem-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: EventItem
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/EventItem]
afeta: [app-android]
base: 888c2a7578f0314e
atualizado: 2026-12-24
---

# EventItem · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpEventItem` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/EventItem/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/EventItem/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpEventItem.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-event-item`: gap 12px · min-height 56px · padding 10px 12px · min-width 0 · border 1px solid var(--mfp-border-default) · border-radius 12px
- `.mfp-event-item__time`: width 52px · font 700 14px/1.35 "DM Sans"
- `.mfp-event-item__content`: min-width 0 · gap 2px
- `.mfp-event-item__title`: font 700 15px/1.3 "DM Sans"
- `.mfp-event-item__meta`: gap 4px · font 400 13px/1.35 "DM Sans"
- `.mfp-event-item--all-day`: min-height 48px
- `.mfp-event-item--stacked`: gap 4px · padding 8px
- `.mfp-event-item--chip`: min-height 0 · padding 2px 6px · border 0 · border-radius 8px · font 500 12px/1.35 "DM Sans"

## 3. Quem depende

- **Telas:** Calendario.
- **RFs:** RF-TAR-AGENDA-003, RF-TAR-AGENDA-004, RF-TAR-AGENDA-005, RF-TAR-CALENDARIO-001, RF-TAR-CALENDARIO-003, RF-TAR-CALENDARIO-004, RF-TAR-CALENDARIO-005, RF-TAR-CALENDARIO-006, RF-TAR-CALENDARIO-007, RF-TAR-LEMBRETE-004. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `EventItem` | `8f0b1cf7c3e7b123` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do componente do design system |
