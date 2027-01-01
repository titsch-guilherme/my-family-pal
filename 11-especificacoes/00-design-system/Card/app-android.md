---
id: ESP-DS-Card-app-android
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: Card
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/Card]
afeta: [app-android]
base: 06c2df453ef837e6
atualizado: 2026-12-17
---

# Card · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | ⚠️ | `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpCard.kt`: confira contra o README aprovado e complete variantes e estados |

## 2. O que implementar

- **Alvo:** `MfpCard` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/Card/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/Card/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpCard.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-card`: padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- `.mfp-card--brand`: border-radius 28px · padding 20px
- `.mfp-card__danger-item`: gap 8px · margin-top 16px
- `.mfp-card__danger-note`: font 400 12px/1.45 "DM Sans" · margin 0
- `.mfp-card--interactive`: font inherit · width 100%
- `.mfp-card__header`: gap 12px
- `.mfp-card__overline`: font 700 12px/1.3 "DM Sans" · margin 0
- `.mfp-card__title`: font 700 17px/1.3 "DM Sans" · margin 4px 0 0
- `.mfp-card__title--display`: font 600 20px/1.25 "Fraunces", Georgia, "Times New Roman", serif
- `.mfp-card__body`: font 400 14px/1.45 "DM Sans" · margin 6px 0 0
- `.mfp-card__actions`: gap 8px · margin-top 16px

## 3. Quem depende

- **Telas:** BibliotecaExercicios, Cardapio, Catalogo, ConexaoMcp, Dependente, Entrar, FamiliaAdaptativa, FichaFamilia, FichaUsuario, Inicio, InicioDependente, InicioPainel, LandingExcluirConta, LandingInicio, LandingRecursos, Lotes, MembroPendente, Operadores, PerfilAdulto, Progresso, Receitas, ResumoTreino, SobreApp, Trilha, UsoDoAssistente.
- **RFs:** RF-ALI-CARDAPIO-001, RF-ALI-CARDAPIO-002, RF-ALI-CARDAPIO-003, RF-ALI-CARDAPIO-004, RF-ALI-CARDAPIO-005, RF-ALI-CARDAPIO-006, RF-ALI-CARDAPIO-008, RF-ALI-CARDAPIO-009, RF-ALI-CARDAPIO-010, RF-ALI-CARDAPIO-011, RF-ALI-CARDAPIO-012, RF-ALI-CARDAPIO-013, RF-ALI-CARDAPIO-014, RF-ALI-CARDAPIO-015, RF-ALI-CARDAPIO-016, RF-ALI-CARDAPIO-017, RF-ALI-CARDAPIO-018, RF-ALI-CARDAPIO-019, RF-ALI-CARDAPIO-020, RF-ALI-CARDAPIO-021, RF-ALI-COMPRAS-001, RF-ALI-COMPRAS-002, RF-ALI-COMPRAS-008, RF-ALI-MACRO-007, RF-ALI-RECEITA-001, RF-ALI-RECEITA-002, RF-ALI-RECEITA-003, RF-ALI-RECEITA-004, RF-ALI-RECEITA-005, RF-ALI-RECEITA-008, RF-ALI-RECEITA-009, RF-ALI-RECEITA-010, RF-ALI-RECEITA-012, RF-ALI-RECEITA-013, RF-ALI-RESTRICAO-004, RF-ALI-RESTRICAO-005, RF-BKO-ACAO-001, RF-BKO-ACAO-002, RF-BKO-ACAO-003, RF-BKO-ACAO-004, RF-BKO-ACAO-005, RF-BKO-ACAO-006, RF-BKO-ACAO-007, RF-BKO-ACAO-008, RF-BKO-ACAO-009, RF-BKO-ACESSO-001, RF-BKO-ACESSO-002, RF-BKO-ACESSO-003, RF-BKO-ACESSO-004, RF-BKO-ACESSO-005, RF-BKO-ACESSO-006, RF-BKO-ACESSO-007, RF-BKO-ACESSO-008, RF-BKO-AUDIT-001, RF-BKO-AUDIT-002, RF-BKO-AUDIT-003, RF-BKO-CATBASE-001, RF-BKO-CATBASE-002, RF-BKO-CATBASE-003, RF-BKO-CATBASE-004, RF-BKO-CATBASE-005, RF-BKO-CATBASE-006, RF-BKO-CATBASE-007, RF-BKO-CATBASE-008, RF-BKO-MCP-001, RF-BKO-MCP-004, RF-BKO-MCP-007, RF-BKO-MCPMEM-001, RF-BKO-MCPMEM-002, RF-BKO-MCPMEM-003, RF-BKO-USOIA-001, RF-BKO-USOIA-002, RF-BKO-USOIA-003, RF-BKO-USOIA-004, RF-BKO-USOIA-005, RF-BKO-USOIA-006, RF-BKO-USOIA-007, RF-BKO-USOIA-008, RF-BKO-VISAO-002, RF-BKO-VISAO-003, RF-BKO-VISAO-004, RF-BKO-VISAO-005, RF-BKO-VISAO-006, RF-IA-MCP-001, RF-IA-MCP-002, RF-IA-MCP-003, RF-IA-MCP-007, RF-IA-MCP-010, RF-IDF-AUTH-008, RF-IDF-AUTH-010, RF-IDF-CONVITE-005, RF-IDF-CONVITE-006, RF-IDF-CONVITE-007, RF-IDF-CONVITE-008, RF-IDF-CONVITE-014, RF-IDF-FAMILIA-002, RF-IDF-FAMILIA-004, RF-IDF-FAMILIA-005, RF-IDF-FAMILIA-006, RF-IDF-FAMILIA-007, RF-IDF-FAMILIA-008, RF-IDF-MEMBRO-001, RF-IDF-MEMBRO-002, RF-IDF-MEMBRO-003, RF-IDF-MEMBRO-004, RF-IDF-MEMBRO-005, RF-IDF-MEMBRO-006, RF-IDF-MEMBRO-007, RF-IDF-MEMBRO-008, RF-IDF-MEMBRO-009, RF-IDF-MEMBRO-010, RF-IDF-MEMBRO-011, RF-IDF-MEMBRO-012, RF-IDF-SENHA-007, RF-IDF-SOBRE-001, RF-IDF-SOBRE-002, RF-IDF-SOBRE-003, RF-IDF-SOBRE-004, RF-IDF-SOBRE-005, RF-IDF-SOBRE-006, RF-INI-ATALHO-001, RF-INI-ATALHO-003, RF-INI-PAINEL-001, RF-INI-PAINEL-002, RF-INI-PAINEL-003, RF-INI-PAINEL-004, RF-INI-PAINEL-005, RF-INI-PAINEL-006, RF-INI-PAINEL-007, RF-INI-PAINEL-008, RF-INI-PAINEL-009, RF-INI-PAINEL-010, RF-INI-PAINEL-011, RF-INI-PAINEL-012, RF-INI-PASSOS-001, RF-INI-PASSOS-002, RF-INI-PASSOS-003, RF-INI-PASSOS-004, RF-INI-RESUMO-001, RF-INI-RESUMO-002, RF-INI-RESUMO-003, RF-INI-RESUMO-004, RF-INI-RESUMO-005, RF-INI-RESUMO-006, RF-INI-RESUMO-007, RF-INI-RESUMO-008, RF-LND-COOKIES-001, RF-LND-COOKIES-002, RF-LND-COOKIES-003, RF-LND-COOKIES-004, RF-LND-COOKIES-005, RF-LND-COOKIES-006, RF-LND-ESPERA-001, RF-LND-ESPERA-002, RF-LND-ESPERA-003, RF-LND-IDIOMA-001, RF-LND-IDIOMA-002, RF-LND-IDIOMA-003, RF-LND-IDIOMA-004, RF-LND-IDIOMA-005, RF-LND-IDIOMA-006, RF-LND-INICIO-001, RF-LND-INICIO-002, RF-LND-INICIO-003, RF-LND-INICIO-004, RF-LND-INICIO-005, RF-LND-INICIO-006, RF-LND-INICIO-007, RF-LND-INICIO-008, RF-LND-INICIO-009, RF-LND-INICIO-010, RF-LND-INICIO-011, RF-LND-LEGAL-004, RF-LND-LEGAL-005, RF-LND-RECURSOS-001, RF-LND-RECURSOS-002, RF-LND-RECURSOS-003, RF-LND-RECURSOS-004, RF-LND-RECURSOS-005, RF-LND-RECURSOS-006, RF-SAU-EXECUCAO-007, RF-SAU-EXECUCAO-008, RF-SAU-EXECUCAO-009, RF-SAU-EXECUCAO-013, RF-SAU-EXECUCAO-017, RF-SAU-EXERCICIO-001, RF-SAU-EXERCICIO-002, RF-SAU-EXERCICIO-003, RF-SAU-EXERCICIO-004, RF-SAU-EXERCICIO-005, RF-SAU-EXERCICIO-006, RF-SAU-EXERCICIO-007, RF-SAU-OBJETIVO-003, RF-SAU-OBJETIVO-007, RF-SAU-PROGRESSO-001, RF-SAU-PROGRESSO-002, RF-SAU-PROGRESSO-003, RF-SAU-PROGRESSO-004, RF-SAU-PROGRESSO-005, RF-SAU-PROGRESSO-006, RF-SAU-PROGRESSO-009, RF-SAU-TREINO-003, RF-SAU-TREINO-007, RF-SAU-TREINO-014, RF-SAU-TREINO-019. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `Card` | `45548f5420e11dbb` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
`MfpCard` em `MfpCard.kt` com `MfpCardVariant` (contorno, preenchido, elevado com sombra só no claro, marca com 28 dp) e `onClick` para o cartão interativo; partes `MfpCardOverline`, `MfpCardTitle` (com `display`), `MfpCardBody`, `MfpCardActions`.
Falta: teste de UI instrumentado.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do componente do design system |
| 2026-12-10 | status a fazer → em implementação |  |
| 2026-12-17 | base alterada; status em implementação → a atualizar | Componente `Card` (b0220584→45548f54) |
