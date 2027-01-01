---
id: ESP-DS-Snackbar-app-android
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: Snackbar
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/Snackbar]
afeta: [app-android]
base: 38e7b2a37b1199c8
atualizado: 2026-12-24
---

# Snackbar · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpSnackbar` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/Snackbar/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/Snackbar/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpSnackbar.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-snackbar`: gap 12px · min-height 48px · max-width 560px · padding 6px 6px 6px 16px · border-radius 12px · font 400 14px/1.45 "DM Sans"
- `.mfp-snackbar__icon`: width 20px · height 20px
- `.mfp-snackbar__text`: min-width 0 · margin 0 · padding-block 6px
- `.mfp-snackbar__action`: min-height 44px · padding 0 12px · border 0 · border-radius 999px · font 700 14px/1 "DM Sans"

## 3. Quem depende

- **Telas:** AdicionarAlimento, AgendasConectadas, Alimentos, CaixaTarefas, Calendario, Cardapio, Catalogo, Compartilhar, ConexaoMcp, ContaBloqueada, Cronometro, DadosEConexao, Dependente, Diario, Estrelas, Familia, FichaFamilia, FichaUsuario, FormularioEvento, FormularioTarefa, Habito, HistoricoConversas, Inicio, Lembretes, ListaDeCompras, Lotes, MinhaConta, NavegacaoPrincipal, Objetivos, Operadores, Progresso, QuadroTarefas, Receitas, Recompensas, Restricoes, ResumoTreino, SobreApp, TreinosPlano.
- **RFs:** RF-ALI-ALIMENTO-001, RF-ALI-ALIMENTO-002, RF-ALI-ALIMENTO-003, RF-ALI-ALIMENTO-004, RF-ALI-ALIMENTO-005, RF-ALI-ALIMENTO-006, RF-ALI-ALIMENTO-007, RF-ALI-ALIMENTO-008, RF-ALI-ALIMENTO-009, RF-ALI-ALIMENTO-010, RF-ALI-ALIMENTO-011, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-013, RF-ALI-ALIMENTO-014, RF-ALI-ALIMENTO-015, RF-ALI-ALIMENTO-016, RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-019, RF-ALI-ALIMENTO-020, RF-ALI-ALIMENTO-021, RF-ALI-ALIMENTO-022, RF-ALI-CARDAPIO-001, RF-ALI-CARDAPIO-002, RF-ALI-CARDAPIO-003, RF-ALI-CARDAPIO-004, RF-ALI-CARDAPIO-005, RF-ALI-CARDAPIO-006, RF-ALI-CARDAPIO-008, RF-ALI-CARDAPIO-009, RF-ALI-CARDAPIO-010, RF-ALI-CARDAPIO-011, RF-ALI-CARDAPIO-012, RF-ALI-CARDAPIO-013, RF-ALI-CARDAPIO-014, RF-ALI-CARDAPIO-015, RF-ALI-CARDAPIO-016, RF-ALI-CARDAPIO-017, RF-ALI-CARDAPIO-018, RF-ALI-CARDAPIO-019, RF-ALI-CARDAPIO-020, RF-ALI-CARDAPIO-021, RF-ALI-COMPRAS-001, RF-ALI-COMPRAS-002, RF-ALI-COMPRAS-003, RF-ALI-COMPRAS-004, RF-ALI-COMPRAS-005, RF-ALI-COMPRAS-006, RF-ALI-COMPRAS-007, RF-ALI-COMPRAS-008, RF-ALI-DIARIO-001, RF-ALI-DIARIO-002, RF-ALI-DIARIO-003, RF-ALI-DIARIO-004, RF-ALI-DIARIO-005, RF-ALI-DIARIO-006, RF-ALI-DIARIO-007, RF-ALI-DIARIO-008, RF-ALI-DIARIO-009, RF-ALI-DIARIO-010, RF-ALI-DIARIO-011, RF-ALI-DIARIO-012, RF-ALI-DIARIO-013, RF-ALI-DIARIO-014, RF-ALI-DIARIO-015, RF-ALI-DIARIO-016, RF-ALI-DIARIO-017, RF-ALI-DIARIO-018, RF-ALI-DIARIO-019, RF-ALI-DIARIO-020, RF-ALI-DIARIO-021, RF-ALI-MACRO-007, RF-ALI-RECEITA-001, RF-ALI-RECEITA-002, RF-ALI-RECEITA-003, RF-ALI-RECEITA-004, RF-ALI-RECEITA-005, RF-ALI-RECEITA-008, RF-ALI-RECEITA-009, RF-ALI-RECEITA-010, RF-ALI-RECEITA-012, RF-ALI-RECEITA-013, RF-ALI-RESTRICAO-001, RF-ALI-RESTRICAO-002, RF-ALI-RESTRICAO-003, RF-ALI-RESTRICAO-004, RF-ALI-RESTRICAO-005, RF-ALI-RESTRICAO-006, RF-APP-DADOS-001, RF-APP-DADOS-002, RF-APP-DADOS-003, RF-APP-DADOS-004, RF-APP-DADOS-005, RF-APP-DADOS-006, RF-APP-NAV-001, RF-APP-NAV-002, RF-APP-NAV-003, RF-APP-NAV-004, RF-APP-NAV-005, RF-APP-NAV-006, RF-APP-NAV-007, RF-APP-NAV-008, RF-APP-NAV-009, RF-APP-NAV-010, RF-BKO-ACAO-001, RF-BKO-ACAO-002, RF-BKO-ACAO-003, RF-BKO-ACAO-004, RF-BKO-ACAO-005, RF-BKO-ACAO-006, RF-BKO-ACAO-007, RF-BKO-ACAO-008, RF-BKO-ACAO-009, RF-BKO-ACESSO-003, RF-BKO-ACESSO-004, RF-BKO-ACESSO-006, RF-BKO-ACESSO-007, RF-BKO-ACESSO-008, RF-BKO-CATBASE-001, RF-BKO-CATBASE-002, RF-BKO-CATBASE-003, RF-BKO-CATBASE-004, RF-BKO-CATBASE-005, RF-BKO-CATBASE-006, RF-BKO-CATBASE-007, RF-BKO-CATBASE-008, RF-BKO-MCP-007, RF-BKO-MCPMEM-001, RF-BKO-MCPMEM-002, RF-BKO-USOIA-003, RF-BKO-USOIA-005, RF-BKO-USOIA-007, RF-BKO-VISAO-002, RF-BKO-VISAO-003, RF-BKO-VISAO-004, RF-BKO-VISAO-005, RF-BKO-VISAO-006, RF-IA-CONVERSA-009, RF-IA-MCP-001, RF-IA-MCP-002, RF-IA-MCP-003, RF-IA-MCP-007, RF-IA-MCP-010, RF-IDF-AUTH-012, RF-IDF-CONVITE-002, RF-IDF-CONVITE-003, RF-IDF-CONVITE-005, RF-IDF-CONVITE-014, RF-IDF-CONVITE-015, RF-IDF-FAMILIA-002, RF-IDF-FAMILIA-003, RF-IDF-FAMILIA-007, RF-IDF-MEMBRO-001, RF-IDF-MEMBRO-002, RF-IDF-MEMBRO-003, RF-IDF-MEMBRO-004, RF-IDF-MEMBRO-006, RF-IDF-MEMBRO-007, RF-IDF-MEMBRO-009, RF-IDF-SOBRE-001, RF-IDF-SOBRE-002, RF-IDF-SOBRE-003, RF-IDF-SOBRE-004, RF-IDF-SOBRE-005, RF-IDF-SOBRE-006, RF-INI-ATALHO-001, RF-INI-ATALHO-002, RF-INI-ATALHO-003, RF-INI-PASSOS-001, RF-INI-PASSOS-002, RF-INI-PASSOS-003, RF-INI-RESUMO-001, RF-INI-RESUMO-002, RF-INI-RESUMO-003, RF-INI-RESUMO-004, RF-INI-RESUMO-005, RF-INI-RESUMO-006, RF-INI-RESUMO-007, RF-INI-RESUMO-008, RF-SAU-EXECUCAO-001, RF-SAU-EXECUCAO-007, RF-SAU-EXECUCAO-008, RF-SAU-EXECUCAO-009, RF-SAU-EXECUCAO-013, RF-SAU-EXECUCAO-015, RF-SAU-EXECUCAO-017, RF-SAU-EXERCICIO-006, RF-SAU-OBJETIVO-001, RF-SAU-OBJETIVO-002, RF-SAU-OBJETIVO-003, RF-SAU-OBJETIVO-004, RF-SAU-OBJETIVO-005, RF-SAU-OBJETIVO-006, RF-SAU-OBJETIVO-007, RF-SAU-PROGRESSO-001, RF-SAU-PROGRESSO-002, RF-SAU-PROGRESSO-003, RF-SAU-PROGRESSO-004, RF-SAU-PROGRESSO-005, RF-SAU-PROGRESSO-006, RF-SAU-PROGRESSO-009, RF-SAU-TREINO-001, RF-SAU-TREINO-002, RF-SAU-TREINO-003, RF-SAU-TREINO-004, RF-SAU-TREINO-005, RF-SAU-TREINO-006, RF-SAU-TREINO-007, RF-SAU-TREINO-008, RF-SAU-TREINO-010, RF-SAU-TREINO-011, RF-SAU-TREINO-012, RF-SAU-TREINO-013, RF-SAU-TREINO-014, RF-SAU-TREINO-015, RF-SAU-TREINO-016, RF-SAU-TREINO-017, RF-SAU-TREINO-018, RF-SAU-TREINO-019, RF-TAR-AGENDA-001, RF-TAR-AGENDA-002, RF-TAR-AGENDA-003, RF-TAR-AGENDA-004, RF-TAR-AGENDA-005, RF-TAR-AGENDA-006, RF-TAR-CALENDARIO-001, RF-TAR-CALENDARIO-002, RF-TAR-CALENDARIO-003, RF-TAR-CALENDARIO-004, RF-TAR-CALENDARIO-005, RF-TAR-CALENDARIO-006, RF-TAR-CALENDARIO-007, RF-TAR-CHORE-001, RF-TAR-CHORE-002, RF-TAR-CHORE-003, RF-TAR-CHORE-004, RF-TAR-CHORE-005, RF-TAR-CHORE-006, RF-TAR-CHORE-007, RF-TAR-ESTRELA-001, RF-TAR-ESTRELA-002, RF-TAR-ESTRELA-003, RF-TAR-ESTRELA-004, RF-TAR-ESTRELA-005, RF-TAR-ESTRELA-006, RF-TAR-HABITO-001, RF-TAR-HABITO-002, RF-TAR-HABITO-003, RF-TAR-HABITO-004, RF-TAR-LEMBRETE-001, RF-TAR-LEMBRETE-002, RF-TAR-LEMBRETE-003, RF-TAR-LEMBRETE-004, RF-TAR-LEMBRETE-005, RF-TAR-MODELO-001, RF-TAR-MODELO-002, RF-TAR-MODELO-003, RF-TAR-QUADRO-001, RF-TAR-QUADRO-002, RF-TAR-QUADRO-003, RF-TAR-QUADRO-004, RF-TAR-QUADRO-005, RF-TAR-QUADRO-006, RF-TAR-QUADRO-007, RF-TAR-QUADRO-008, RF-TAR-QUADRO-009, RF-TAR-QUADRO-010, RF-TAR-ROTINA-001, RF-TAR-ROTINA-002, RF-TAR-ROTINA-003. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `Snackbar` | `4043294fb5739ed8` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
`MfpSnackbarHost` em `MfpFeedback.kt`: superfície inversa, 12 dp, até 560 dp, ação em `action-inverse`; `MfpSnackbarVisuals(error = true)` mostra ícone de alerta e fechar, e a duração segue o README (curta sem ação, longa com ação, indefinida no erro com ação).
Posição (DEC-751): centro da janela, como o `proto-snackbar` dos protótipos; a altura vem da tela por `wideBottom`: a partir de 600 dp, 84 dp acima da borda de baixo na alimentação, no Início, nos Objetivos, no Progresso e, por analogia, no perfil do adulto, e 156 dp na Família (`Familia.dc.html`); o perfil do dependente fica a 24 dp (`snackbarBottom`); as outras telas ficam com a própria distância. Teste de posição na JVM: `MfpSnackbarHostTest`. Falta: teste de UI instrumentado.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do componente do design system |
| 2026-12-10 | status a fazer → em implementação |  |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Componente `Snackbar` (40edabe7→4043294f) |
