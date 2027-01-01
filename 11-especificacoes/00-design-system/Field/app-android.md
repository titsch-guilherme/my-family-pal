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
- `.mfp-field__unit`: font 500 16px/23px "DM Sans"
- `.mfp-field__pair`: gap 8px

## 3. Quem depende

- **Telas:** AdicionarAlimento, AgendasConectadas, Alimentos, AvaliacaoCorporal, BibliotecaExercicios, Busca, CaixaTarefas, Calendario, Cardapio, Catalogo, CodigoEmail, Compartilhar, ConexaoMcp, Convite, CriarConta, CriarFamilia, Dependente, Diario, Entrar, EsqueciSenha, Estrelas, Familia, FamiliaAdaptativa, FichaFamilia, FichaUsuario, FormularioEvento, FormularioTarefa, LandingInicio, LandingListaDeEspera, LandingRecursos, Lembretes, ListaDeCompras, LoginComSenha, Lotes, MembroPendente, MetaNutricional, Objetivos, Operadores, PerfilAdulto, Preferencias, Progresso, QuadroTarefas, Receitas, Recompensas, ResumoTreino, TecladoEFolhas, TreinosPlano, Trilha, TrocarSenha, UsoDoAssistente.
- **RFs:** RF-ALI-ALIMENTO-001, RF-ALI-ALIMENTO-002, RF-ALI-ALIMENTO-003, RF-ALI-ALIMENTO-004, RF-ALI-ALIMENTO-005, RF-ALI-ALIMENTO-006, RF-ALI-ALIMENTO-007, RF-ALI-ALIMENTO-008, RF-ALI-ALIMENTO-009, RF-ALI-ALIMENTO-010, RF-ALI-ALIMENTO-011, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-013, RF-ALI-ALIMENTO-014, RF-ALI-ALIMENTO-015, RF-ALI-ALIMENTO-016, RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-019, RF-ALI-ALIMENTO-020, RF-ALI-ALIMENTO-021, RF-ALI-ALIMENTO-022, RF-ALI-CARDAPIO-001, RF-ALI-CARDAPIO-002, RF-ALI-CARDAPIO-003, RF-ALI-CARDAPIO-004, RF-ALI-CARDAPIO-005, RF-ALI-CARDAPIO-006, RF-ALI-CARDAPIO-008, RF-ALI-CARDAPIO-009, RF-ALI-CARDAPIO-010, RF-ALI-CARDAPIO-011, RF-ALI-CARDAPIO-012, RF-ALI-CARDAPIO-013, RF-ALI-CARDAPIO-014, RF-ALI-CARDAPIO-015, RF-ALI-CARDAPIO-016, RF-ALI-CARDAPIO-017, RF-ALI-CARDAPIO-018, RF-ALI-CARDAPIO-019, RF-ALI-CARDAPIO-020, RF-ALI-CARDAPIO-021, RF-ALI-COMPRAS-001, RF-ALI-COMPRAS-002, RF-ALI-COMPRAS-003, RF-ALI-COMPRAS-004, RF-ALI-COMPRAS-005, RF-ALI-COMPRAS-006, RF-ALI-COMPRAS-007, RF-ALI-COMPRAS-008, RF-ALI-DIARIO-001, RF-ALI-DIARIO-002, RF-ALI-DIARIO-003, RF-ALI-DIARIO-004, RF-ALI-DIARIO-005, RF-ALI-DIARIO-006, RF-ALI-DIARIO-007, RF-ALI-DIARIO-008, RF-ALI-DIARIO-009, RF-ALI-DIARIO-010, RF-ALI-DIARIO-011, RF-ALI-DIARIO-012, RF-ALI-DIARIO-013, RF-ALI-DIARIO-014, RF-ALI-DIARIO-015, RF-ALI-DIARIO-016, RF-ALI-DIARIO-017, RF-ALI-DIARIO-018, RF-ALI-DIARIO-019, RF-ALI-DIARIO-020, RF-ALI-DIARIO-021, RF-ALI-MACRO-001, RF-ALI-MACRO-002, RF-ALI-MACRO-003, RF-ALI-MACRO-004, RF-ALI-MACRO-005, RF-ALI-MACRO-006, RF-ALI-MACRO-007, RF-ALI-MACRO-008, RF-ALI-MACRO-009, RF-ALI-MACRO-010, RF-ALI-MACRO-011, RF-ALI-MACRO-012, RF-ALI-MACRO-013, RF-ALI-RECEITA-001, RF-ALI-RECEITA-002, RF-ALI-RECEITA-003, RF-ALI-RECEITA-004, RF-ALI-RECEITA-005, RF-ALI-RECEITA-008, RF-ALI-RECEITA-009, RF-ALI-RECEITA-010, RF-ALI-RECEITA-012, RF-ALI-RECEITA-013, RF-ALI-RESTRICAO-004, RF-ALI-RESTRICAO-005, RF-ALI-RESTRICAO-006, RF-APP-TELA-001, RF-APP-TELA-002, RF-BKO-ACAO-001, RF-BKO-ACAO-002, RF-BKO-ACAO-003, RF-BKO-ACAO-004, RF-BKO-ACAO-005, RF-BKO-ACAO-006, RF-BKO-ACAO-007, RF-BKO-ACAO-008, RF-BKO-ACAO-009, RF-BKO-ACESSO-001, RF-BKO-ACESSO-002, RF-BKO-ACESSO-003, RF-BKO-ACESSO-004, RF-BKO-ACESSO-005, RF-BKO-ACESSO-006, RF-BKO-ACESSO-007, RF-BKO-ACESSO-008, RF-BKO-AUDIT-001, RF-BKO-AUDIT-002, RF-BKO-AUDIT-003, RF-BKO-CATBASE-001, RF-BKO-CATBASE-002, RF-BKO-CATBASE-003, RF-BKO-CATBASE-004, RF-BKO-CATBASE-005, RF-BKO-CATBASE-006, RF-BKO-CATBASE-007, RF-BKO-CATBASE-008, RF-BKO-MCP-001, RF-BKO-MCP-004, RF-BKO-MCP-007, RF-BKO-MCPMEM-001, RF-BKO-MCPMEM-002, RF-BKO-MCPMEM-003, RF-BKO-USOIA-001, RF-BKO-USOIA-002, RF-BKO-USOIA-003, RF-BKO-USOIA-004, RF-BKO-USOIA-005, RF-BKO-USOIA-006, RF-BKO-USOIA-007, RF-BKO-USOIA-008, RF-BKO-VISAO-001, RF-BKO-VISAO-002, RF-BKO-VISAO-003, RF-BKO-VISAO-004, RF-BKO-VISAO-005, RF-BKO-VISAO-006, RF-IA-MCP-001, RF-IA-MCP-002, RF-IA-MCP-003, RF-IA-MCP-007, RF-IA-MCP-010, RF-IDF-AUTH-002, RF-IDF-AUTH-005, RF-IDF-AUTH-007, RF-IDF-AUTH-008, RF-IDF-AUTH-010, RF-IDF-CONVITE-001, RF-IDF-CONVITE-002, RF-IDF-CONVITE-003, RF-IDF-CONVITE-005, RF-IDF-CONVITE-006, RF-IDF-CONVITE-007, RF-IDF-CONVITE-008, RF-IDF-CONVITE-014, RF-IDF-CONVITE-015, RF-IDF-FAMILIA-001, RF-IDF-FAMILIA-002, RF-IDF-FAMILIA-003, RF-IDF-FAMILIA-004, RF-IDF-FAMILIA-005, RF-IDF-FAMILIA-006, RF-IDF-FAMILIA-007, RF-IDF-FAMILIA-008, RF-IDF-MEMBRO-001, RF-IDF-MEMBRO-002, RF-IDF-MEMBRO-003, RF-IDF-MEMBRO-004, RF-IDF-MEMBRO-006, RF-IDF-MEMBRO-007, RF-IDF-MEMBRO-008, RF-IDF-MEMBRO-009, RF-IDF-MEMBRO-010, RF-IDF-MEMBRO-011, RF-IDF-MEMBRO-012, RF-IDF-SENHA-001, RF-IDF-SENHA-002, RF-IDF-SENHA-003, RF-IDF-SENHA-004, RF-IDF-SENHA-005, RF-IDF-SENHA-006, RF-IDF-SENHA-007, RF-IDF-SENHA-009, RF-IDF-SOBRE-001, RF-IDF-TESTE-002, RF-LND-COOKIES-001, RF-LND-COOKIES-002, RF-LND-COOKIES-003, RF-LND-COOKIES-004, RF-LND-COOKIES-005, RF-LND-COOKIES-006, RF-LND-ESPERA-001, RF-LND-ESPERA-002, RF-LND-ESPERA-003, RF-LND-ESPERA-004, RF-LND-ESPERA-005, RF-LND-ESPERA-006, RF-LND-IDIOMA-001, RF-LND-IDIOMA-002, RF-LND-IDIOMA-003, RF-LND-IDIOMA-004, RF-LND-IDIOMA-005, RF-LND-IDIOMA-006, RF-LND-INICIO-001, RF-LND-INICIO-002, RF-LND-INICIO-003, RF-LND-INICIO-004, RF-LND-INICIO-005, RF-LND-INICIO-006, RF-LND-INICIO-007, RF-LND-INICIO-008, RF-LND-INICIO-009, RF-LND-INICIO-010, RF-LND-INICIO-011, RF-LND-RECURSOS-001, RF-LND-RECURSOS-002, RF-LND-RECURSOS-003, RF-LND-RECURSOS-004, RF-LND-RECURSOS-005, RF-LND-RECURSOS-006, RF-SAU-EXECUCAO-001, RF-SAU-EXECUCAO-007, RF-SAU-EXECUCAO-008, RF-SAU-EXECUCAO-009, RF-SAU-EXECUCAO-013, RF-SAU-EXECUCAO-014, RF-SAU-EXECUCAO-015, RF-SAU-EXECUCAO-017, RF-SAU-EXERCICIO-001, RF-SAU-EXERCICIO-002, RF-SAU-EXERCICIO-003, RF-SAU-EXERCICIO-004, RF-SAU-EXERCICIO-005, RF-SAU-EXERCICIO-006, RF-SAU-EXERCICIO-007, RF-SAU-OBJETIVO-001, RF-SAU-OBJETIVO-002, RF-SAU-OBJETIVO-003, RF-SAU-OBJETIVO-004, RF-SAU-OBJETIVO-005, RF-SAU-OBJETIVO-006, RF-SAU-OBJETIVO-007, RF-SAU-PROGRESSO-001, RF-SAU-PROGRESSO-002, RF-SAU-PROGRESSO-003, RF-SAU-PROGRESSO-004, RF-SAU-PROGRESSO-005, RF-SAU-PROGRESSO-006, RF-SAU-PROGRESSO-007, RF-SAU-PROGRESSO-008, RF-SAU-PROGRESSO-009, RF-SAU-TREINO-001, RF-SAU-TREINO-002, RF-SAU-TREINO-003, RF-SAU-TREINO-004, RF-SAU-TREINO-005, RF-SAU-TREINO-006, RF-SAU-TREINO-007, RF-SAU-TREINO-008, RF-SAU-TREINO-010, RF-SAU-TREINO-011, RF-SAU-TREINO-012, RF-SAU-TREINO-013, RF-SAU-TREINO-014, RF-SAU-TREINO-015, RF-SAU-TREINO-016, RF-SAU-TREINO-017, RF-SAU-TREINO-018, RF-SAU-TREINO-019, RF-TAR-AGENDA-001, RF-TAR-AGENDA-002, RF-TAR-AGENDA-003, RF-TAR-AGENDA-004, RF-TAR-AGENDA-005, RF-TAR-AGENDA-006, RF-TAR-CALENDARIO-001, RF-TAR-CALENDARIO-002, RF-TAR-CALENDARIO-003, RF-TAR-CALENDARIO-004, RF-TAR-CALENDARIO-005, RF-TAR-CALENDARIO-006, RF-TAR-CALENDARIO-007, RF-TAR-CHORE-001, RF-TAR-CHORE-002, RF-TAR-CHORE-003, RF-TAR-CHORE-004, RF-TAR-CHORE-005, RF-TAR-CHORE-006, RF-TAR-CHORE-007, RF-TAR-ESTRELA-001, RF-TAR-ESTRELA-002, RF-TAR-ESTRELA-003, RF-TAR-ESTRELA-004, RF-TAR-ESTRELA-005, RF-TAR-ESTRELA-006, RF-TAR-HABITO-001, RF-TAR-HABITO-003, RF-TAR-LEMBRETE-001, RF-TAR-LEMBRETE-002, RF-TAR-LEMBRETE-003, RF-TAR-LEMBRETE-004, RF-TAR-LEMBRETE-005, RF-TAR-MODELO-001, RF-TAR-MODELO-002, RF-TAR-MODELO-003, RF-TAR-QUADRO-001, RF-TAR-QUADRO-002, RF-TAR-QUADRO-003, RF-TAR-QUADRO-004, RF-TAR-QUADRO-005, RF-TAR-QUADRO-006, RF-TAR-QUADRO-007, RF-TAR-QUADRO-008, RF-TAR-QUADRO-009, RF-TAR-QUADRO-010, RF-TAR-ROTINA-001, RF-TAR-ROTINA-002, RF-TAR-ROTINA-003. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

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
