---
id: ESP-DS-ChatBubble-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: ChatBubble
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/ChatBubble]
afeta: [app-android]
base: 1e3b6a09187604c9
atualizado: 2026-12-12
---

# ChatBubble · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpChatBubble` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/ChatBubble/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/ChatBubble/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpChatBubble.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-chat-bubble`: max-width 80% · padding 12px 16px · border-radius 20px · font 400 15px/1.45 "DM Sans"
- `.mfp-chat-bubble--assistant`: max-width 88% · border 1px solid var(--mfp-border-default)
- `.mfp-chat-bubble--error`: max-width 88% · border 1px solid color-mix(in srgb, var(--mfp-danger-fg) 28%, transparent)
- `.mfp-chat-bubble__meta`: margin-top 6px · font 500 12px/1.3 "DM Sans"

## 3. Quem depende

- **Telas:** Assistente, LandingInicio, LandingRecursos.
- **RFs:** RF-IA-CARDAPIO-001, RF-IA-CONVERSA-001, RF-IA-CONVERSA-004, RF-IA-CONVERSA-005, RF-IA-CONVERSA-006, RF-IA-CONVERSA-008, RF-IA-CONVERSA-009, RF-IA-CONVERSA-010, RF-IA-CONVERSA-011, RF-IA-CONVERSA-012, RF-IA-CONVERSA-013, RF-IA-CONVERSA-014, RF-IA-CONVERSA-015, RF-IA-CONVERSA-016, RF-IA-CONVERSA-017, RF-IA-CONVERSA-018, RF-IA-LIMITES-001, RF-IA-LIMITES-004, RF-IA-LIMITES-005, RF-IA-LIMITES-010, RF-IA-LIMITES-011, RF-IA-LIMITES-013, RF-IA-LIMITES-014, RF-IA-LIMITES-015, RF-IA-PLANOS-001, RF-IA-RECEITA-001, RF-IA-REGISTRO-001, RF-IA-TREINO-001, RF-IA-TREINO-002, RF-IA-TREINO-003, RF-IA-TREINO-004, RF-IA-TREINO-005, RF-IA-TREINO-006, RF-IA-TREINO-007, RF-IA-TREINO-008, RF-LND-COOKIES-001, RF-LND-COOKIES-002, RF-LND-COOKIES-003, RF-LND-COOKIES-004, RF-LND-COOKIES-005, RF-LND-COOKIES-006, RF-LND-ESPERA-001, RF-LND-ESPERA-002, RF-LND-ESPERA-003, RF-LND-IDIOMA-001, RF-LND-IDIOMA-002, RF-LND-IDIOMA-003, RF-LND-IDIOMA-004, RF-LND-IDIOMA-005, RF-LND-IDIOMA-006, RF-LND-INICIO-001, RF-LND-INICIO-002, RF-LND-INICIO-003, RF-LND-INICIO-004, RF-LND-INICIO-005, RF-LND-INICIO-006, RF-LND-INICIO-007, RF-LND-INICIO-008, RF-LND-INICIO-009, RF-LND-INICIO-010, RF-LND-INICIO-011, RF-LND-RECURSOS-001, RF-LND-RECURSOS-002, RF-LND-RECURSOS-003, RF-LND-RECURSOS-004, RF-LND-RECURSOS-005, RF-LND-RECURSOS-006. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `ChatBubble` | `67acb76a2d00f116` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do componente do design system |
