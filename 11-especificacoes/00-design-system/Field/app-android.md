---
id: ESP-DS-Field-app-android
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: Field
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/Field]
afeta: [app-android]
base: 24d2ca5dc2fae035
atualizado: 2026-12-10
---

# Field · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpField` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/Field/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/Field/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpField.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-field`: gap 6px · min-width 0
- `.mfp-field__label`: font 700 13px/1.3 "DM Sans"
- `.mfp-field__input`: width 100% · min-height 48px · padding 0 14px · border 1.5px solid var(--mfp-border-control) · border-radius 12px · font 400 16px/1.4 "DM Sans"
- `.mfp-field__leading`: width 20px · height 20px
- `.mfp-field__help`: font 500 12px/1.45 "DM Sans" · margin 0
- `.mfp-field__error`: gap 6px · font 500 12px/1.45 "DM Sans" · margin 0
- `.mfp-field__unit`: font 500 16px/1 "DM Sans"
- `.mfp-field__pair`: gap 8px

## 3. Quem depende

- **Telas:** AvaliacaoCorporal, BibliotecaExercicios, Compartilhar, Convite, CriarFamilia, Dependente, Familia, FamiliaAdaptativa, InicioDependente, LandingInicio, LandingListaDeEspera, LandingRecursos, MembroPendente, Objetivos, PerfilAdulto, Progresso, ResumoTreino, TreinosPlano.
- **RFs:** RF-IDF-AUTH-005, RF-IDF-AUTH-008, RF-IDF-AUTH-010, RF-IDF-CONVITE-001, RF-IDF-CONVITE-002, RF-IDF-CONVITE-003, RF-IDF-CONVITE-005, RF-IDF-CONVITE-006, RF-IDF-CONVITE-007, RF-IDF-CONVITE-008, RF-IDF-CONVITE-014, RF-IDF-CONVITE-015, RF-IDF-FAMILIA-001, RF-IDF-FAMILIA-002, RF-IDF-FAMILIA-003, RF-IDF-FAMILIA-004, RF-IDF-FAMILIA-005, RF-IDF-FAMILIA-006, RF-IDF-FAMILIA-007, RF-IDF-FAMILIA-008, RF-IDF-MEMBRO-001, RF-IDF-MEMBRO-002, RF-IDF-MEMBRO-003, RF-IDF-MEMBRO-004, RF-IDF-MEMBRO-005, RF-IDF-MEMBRO-006, RF-IDF-MEMBRO-007, RF-IDF-MEMBRO-008, RF-IDF-MEMBRO-009, RF-IDF-MEMBRO-010, RF-LND-COOKIES-001, RF-LND-COOKIES-002, RF-LND-COOKIES-003, RF-LND-COOKIES-004, RF-LND-COOKIES-005, RF-LND-COOKIES-006, RF-LND-ESPERA-001, RF-LND-ESPERA-002, RF-LND-ESPERA-003, RF-LND-ESPERA-004, RF-LND-ESPERA-005, RF-LND-ESPERA-006, RF-LND-IDIOMA-001, RF-LND-IDIOMA-002, RF-LND-IDIOMA-003, RF-LND-IDIOMA-004, RF-LND-IDIOMA-005, RF-LND-IDIOMA-006, RF-LND-INICIO-001, RF-LND-INICIO-002, RF-LND-INICIO-003, RF-LND-INICIO-004, RF-LND-INICIO-005, RF-LND-INICIO-006, RF-LND-INICIO-007, RF-LND-INICIO-008, RF-LND-INICIO-009, RF-LND-INICIO-010, RF-LND-INICIO-011, RF-LND-RECURSOS-001, RF-LND-RECURSOS-002, RF-LND-RECURSOS-003, RF-LND-RECURSOS-004, RF-LND-RECURSOS-005, RF-LND-RECURSOS-006, RF-SAU-EXECUCAO-001, RF-SAU-EXECUCAO-007, RF-SAU-EXECUCAO-008, RF-SAU-EXECUCAO-009, RF-SAU-EXERCICIO-001, RF-SAU-EXERCICIO-002, RF-SAU-EXERCICIO-003, RF-SAU-EXERCICIO-004, RF-SAU-EXERCICIO-005, RF-SAU-EXERCICIO-006, RF-SAU-OBJETIVO-001, RF-SAU-OBJETIVO-002, RF-SAU-OBJETIVO-003, RF-SAU-OBJETIVO-004, RF-SAU-OBJETIVO-005, RF-SAU-OBJETIVO-006, RF-SAU-OBJETIVO-007, RF-SAU-PROGRESSO-001, RF-SAU-PROGRESSO-002, RF-SAU-PROGRESSO-003, RF-SAU-PROGRESSO-004, RF-SAU-PROGRESSO-005, RF-SAU-PROGRESSO-006, RF-SAU-PROGRESSO-007, RF-SAU-PROGRESSO-008, RF-SAU-TREINO-001, RF-SAU-TREINO-002, RF-SAU-TREINO-003, RF-SAU-TREINO-004, RF-SAU-TREINO-005, RF-SAU-TREINO-006, RF-SAU-TREINO-007, RF-SAU-TREINO-008, RF-SAU-TREINO-010, RF-SAU-TREINO-011, RF-SAU-TREINO-012, RF-SAU-TREINO-013, RF-SAU-TREINO-014, RF-SAU-TREINO-015, RF-SAU-TREINO-016. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `Field` | `d52ff7b13a7cc200` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
`MfpField` em `MfpFeedback.kt`: rótulo sempre visível acima (13 sp 700) com "(opcional)", 48 dp, `radius-md`, bordas `border-control`/`border-focus`/`danger-fg`, ajuda substituída pelo erro com ícone, somente leitura e desativado, `kind` (texto, inteiro, decimal, e-mail, busca, texto longo), unidade dentro do campo (`unit`, também no nome acessível) e ícone à esquerda.
Falta: variantes data (`DatePicker`) e seleção (`ExposedDropdownMenuBox`), formatação por idioma de números e teste de UI instrumentado.
Envio pelo teclado (2026-12-10): `MfpField(onSubmit, imeAction)`; com `onSubmit`, a tecla mostra "Concluído" (`ImeAction.Done`) e dispara a ação principal; criar família, adicionar membro e o diálogo de nome usam.

<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do componente do design system |
| 2026-12-10 | status a fazer → em implementação |  |
| 2026-12-10 | base alterada; status em implementação → a atualizar | Componente `Field` (d0756c9f→d52ff7b1) |
| 2026-12-10 | status a atualizar → em implementação |  |
