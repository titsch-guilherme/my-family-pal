---
id: ESP-DS-SegmentedControl-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: SegmentedControl
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/SegmentedControl]
afeta: [app-android]
base: c248e85084645702
atualizado: 2026-12-12
---

# SegmentedControl · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpSegmentedControl` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/SegmentedControl/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/SegmentedControl/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpSegmentedControl.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- Sem regra de medida no CSS do design system.

## 3. Quem depende

- **Telas:** AgendasConectadas, Alimentos, AvaliacaoCorporal, BibliotecaExercicios, CaixaTarefas, Calendario, Cardapio, Catalogo, Cronometro, Diario, Estrelas, FichaUsuario, FormularioEvento, FormularioTarefa, Habito, InicioPainel, Lembretes, MetaNutricional, NavegacaoPrincipal, Objetivos, Operadores, Preferencias, Progresso, QuadroTarefas, Recompensas, TreinosPlano, UsoDoAssistente.
- **RFs:** RF-ALI-ALIMENTO-001, RF-ALI-ALIMENTO-003, RF-ALI-ALIMENTO-004, RF-ALI-ALIMENTO-005, RF-ALI-ALIMENTO-006, RF-ALI-ALIMENTO-007, RF-ALI-ALIMENTO-009, RF-ALI-ALIMENTO-010, RF-ALI-ALIMENTO-011, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-013, RF-ALI-ALIMENTO-014, RF-ALI-ALIMENTO-015, RF-ALI-ALIMENTO-016, RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-019, RF-ALI-ALIMENTO-020, RF-ALI-ALIMENTO-021, RF-ALI-ALIMENTO-022, RF-ALI-CARDAPIO-001, RF-ALI-CARDAPIO-002, RF-ALI-CARDAPIO-003, RF-ALI-CARDAPIO-004, RF-ALI-CARDAPIO-005, RF-ALI-CARDAPIO-006, RF-ALI-CARDAPIO-008, RF-ALI-CARDAPIO-009, RF-ALI-CARDAPIO-010, RF-ALI-CARDAPIO-011, RF-ALI-CARDAPIO-012, RF-ALI-CARDAPIO-013, RF-ALI-CARDAPIO-014, RF-ALI-CARDAPIO-015, RF-ALI-CARDAPIO-016, RF-ALI-CARDAPIO-017, RF-ALI-CARDAPIO-018, RF-ALI-CARDAPIO-019, RF-ALI-CARDAPIO-020, RF-ALI-CARDAPIO-021, RF-ALI-COMPRAS-001, RF-ALI-COMPRAS-002, RF-ALI-COMPRAS-008, RF-ALI-DIARIO-001, RF-ALI-DIARIO-002, RF-ALI-DIARIO-006, RF-ALI-DIARIO-008, RF-ALI-DIARIO-010, RF-ALI-DIARIO-011, RF-ALI-DIARIO-012, RF-ALI-DIARIO-013, RF-ALI-DIARIO-014, RF-ALI-DIARIO-015, RF-ALI-DIARIO-016, RF-ALI-DIARIO-018, RF-ALI-DIARIO-019, RF-ALI-DIARIO-020, RF-ALI-MACRO-001, RF-ALI-MACRO-002, RF-ALI-MACRO-003, RF-ALI-MACRO-004, RF-ALI-MACRO-005, RF-ALI-MACRO-006, RF-ALI-MACRO-007, RF-ALI-MACRO-008, RF-ALI-MACRO-009, RF-ALI-MACRO-010, RF-ALI-MACRO-011, RF-ALI-MACRO-012, RF-ALI-MACRO-013, RF-ALI-RESTRICAO-004, RF-ALI-RESTRICAO-005, RF-ALI-RESTRICAO-006, RF-APP-DADOS-005, RF-APP-NAV-001, RF-APP-NAV-002, RF-APP-NAV-003, RF-APP-NAV-004, RF-APP-NAV-005, RF-APP-NAV-006, RF-APP-NAV-007, RF-APP-NAV-008, RF-APP-NAV-009, RF-APP-NAV-010, RF-BKO-ACAO-001, RF-BKO-ACAO-003, RF-BKO-ACAO-007, RF-BKO-ACAO-008, RF-BKO-ACAO-009, RF-BKO-ACESSO-004, RF-BKO-ACESSO-006, RF-BKO-ACESSO-007, RF-BKO-ACESSO-008, RF-BKO-CATBASE-001, RF-BKO-CATBASE-005, RF-BKO-CATBASE-006, RF-BKO-CATBASE-008, RF-BKO-MCP-007, RF-BKO-MCPMEM-001, RF-BKO-MCPMEM-002, RF-BKO-MCPMEM-003, RF-BKO-USOIA-001, RF-BKO-USOIA-002, RF-BKO-USOIA-004, RF-BKO-USOIA-005, RF-BKO-USOIA-006, RF-BKO-USOIA-007, RF-BKO-USOIA-008, RF-BKO-VISAO-002, RF-BKO-VISAO-006, RF-IDF-MEMBRO-011, RF-IDF-MEMBRO-012, RF-INI-ATALHO-002, RF-INI-PAINEL-001, RF-INI-PAINEL-002, RF-INI-PAINEL-003, RF-INI-PAINEL-004, RF-INI-PAINEL-005, RF-INI-PAINEL-006, RF-INI-PAINEL-007, RF-INI-PAINEL-008, RF-INI-PAINEL-009, RF-INI-PAINEL-010, RF-INI-PAINEL-011, RF-INI-PAINEL-012, RF-INI-PASSOS-004, RF-INI-RESUMO-001, RF-INI-RESUMO-002, RF-INI-RESUMO-005, RF-INI-RESUMO-006, RF-INI-RESUMO-007, RF-SAU-EXECUCAO-001, RF-SAU-EXECUCAO-013, RF-SAU-EXECUCAO-014, RF-SAU-EXECUCAO-015, RF-SAU-EXERCICIO-001, RF-SAU-EXERCICIO-002, RF-SAU-EXERCICIO-003, RF-SAU-EXERCICIO-004, RF-SAU-EXERCICIO-005, RF-SAU-EXERCICIO-006, RF-SAU-EXERCICIO-007, RF-SAU-OBJETIVO-001, RF-SAU-OBJETIVO-002, RF-SAU-OBJETIVO-003, RF-SAU-OBJETIVO-004, RF-SAU-OBJETIVO-005, RF-SAU-OBJETIVO-006, RF-SAU-OBJETIVO-007, RF-SAU-PROGRESSO-001, RF-SAU-PROGRESSO-002, RF-SAU-PROGRESSO-003, RF-SAU-PROGRESSO-004, RF-SAU-PROGRESSO-005, RF-SAU-PROGRESSO-006, RF-SAU-PROGRESSO-007, RF-SAU-PROGRESSO-008, RF-SAU-PROGRESSO-009, RF-SAU-TREINO-001, RF-SAU-TREINO-002, RF-SAU-TREINO-003, RF-SAU-TREINO-004, RF-SAU-TREINO-005, RF-SAU-TREINO-006, RF-SAU-TREINO-007, RF-SAU-TREINO-008, RF-SAU-TREINO-010, RF-SAU-TREINO-011, RF-SAU-TREINO-012, RF-SAU-TREINO-013, RF-SAU-TREINO-014, RF-SAU-TREINO-015, RF-SAU-TREINO-016, RF-SAU-TREINO-017, RF-SAU-TREINO-018, RF-SAU-TREINO-019, RF-TAR-AGENDA-001, RF-TAR-AGENDA-002, RF-TAR-AGENDA-003, RF-TAR-AGENDA-004, RF-TAR-AGENDA-005, RF-TAR-AGENDA-006, RF-TAR-CALENDARIO-001, RF-TAR-CALENDARIO-002, RF-TAR-CALENDARIO-003, RF-TAR-CALENDARIO-004, RF-TAR-CALENDARIO-005, RF-TAR-CALENDARIO-006, RF-TAR-CALENDARIO-007, RF-TAR-CHORE-001, RF-TAR-CHORE-002, RF-TAR-CHORE-003, RF-TAR-CHORE-004, RF-TAR-CHORE-005, RF-TAR-CHORE-006, RF-TAR-CHORE-007, RF-TAR-ESTRELA-001, RF-TAR-ESTRELA-002, RF-TAR-ESTRELA-003, RF-TAR-ESTRELA-004, RF-TAR-ESTRELA-005, RF-TAR-ESTRELA-006, RF-TAR-HABITO-001, RF-TAR-HABITO-002, RF-TAR-HABITO-003, RF-TAR-HABITO-004, RF-TAR-LEMBRETE-001, RF-TAR-LEMBRETE-002, RF-TAR-LEMBRETE-003, RF-TAR-LEMBRETE-004, RF-TAR-LEMBRETE-005, RF-TAR-MODELO-001, RF-TAR-MODELO-002, RF-TAR-MODELO-003, RF-TAR-QUADRO-001, RF-TAR-QUADRO-002, RF-TAR-QUADRO-003, RF-TAR-QUADRO-004, RF-TAR-QUADRO-005, RF-TAR-QUADRO-006, RF-TAR-QUADRO-007, RF-TAR-QUADRO-008, RF-TAR-QUADRO-009, RF-TAR-QUADRO-010, RF-TAR-ROTINA-001, RF-TAR-ROTINA-002, RF-TAR-ROTINA-003. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do componente do design system |
