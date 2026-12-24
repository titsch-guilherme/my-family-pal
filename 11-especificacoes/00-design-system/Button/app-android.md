---
id: ESP-DS-Button-app-android
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: Button
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/Button]
afeta: [app-android]
base: 50714c72bb51274e
atualizado: 2026-12-10
---

# Button · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | ⚠️ | `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpButton.kt`: confira contra o README aprovado e complete variantes e estados |

## 2. O que implementar

- **Alvo:** `MfpButton` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/Button/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/Button/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpButton.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-button`: gap 8px · min-height 48px · min-width 48px · padding 0 22px · border 1.5px solid var(--_bd) · border-radius 999px · font 700 15px/1.2 "DM Sans"
- `.mfp-button--text`: padding-inline 16px
- `.mfp-button--google`: gap 12px
- `.mfp-button__google-logo`: width 20px · height 20px
- `.mfp-button--lg`: min-height 54px · font-size 16px · padding-inline 26px
- `.mfp-button--sm`: min-height 40px · font-size 14px · padding-inline 16px
- `.mfp-button--block`: width 100%
- `.mfp-button__icon`: width 20px · height 20px

## 3. Quem depende

- **Telas:** AceitarConvite, AdicionarAlimento, AgendasConectadas, Alimentos, Assistente, AvaliacaoCorporal, BibliotecaExercicios, CaixaTarefas, Calendario, Cardapio, Catalogo, CodigoEmail, Compartilhar, ConexaoMcp, Convite, ConviteWeb, CriarConta, CriarFamilia, Cronometro, DadosEConexao, Dependente, Diario, EmailListaDeEspera, Entrar, EsqueciSenha, Estrelas, ExecucaoTreino, Familia, FamiliaAdaptativa, FichaFamilia, FichaUsuario, FormularioEvento, FormularioTarefa, Habito, HistoricoConversas, Inicio, InicioDependente, InicioPainel, Landing404, LandingExcluirConta, LandingInicio, LandingListaDeEspera, LandingPrivacidade, LandingRecursos, Lembretes, Login, LoginComSenha, Lotes, MembroPendente, MetaNutricional, NavegacaoPrincipal, Objetivos, Operadores, PerfilAdulto, Progresso, QuadroTarefas, Receitas, Recompensas, Restricoes, ResumoTreino, SobreApp, TecladoEFolhas, Termos, TreinosPlano, Trilha, TrocarSenha, UsoDoAssistente.
- **RFs:** RF-ALI-ALIMENTO-001, RF-ALI-ALIMENTO-002, RF-ALI-ALIMENTO-003, RF-ALI-ALIMENTO-004, RF-ALI-ALIMENTO-005, RF-ALI-ALIMENTO-006, RF-ALI-ALIMENTO-007, RF-ALI-ALIMENTO-008, RF-ALI-ALIMENTO-009, RF-ALI-ALIMENTO-010, RF-ALI-ALIMENTO-011, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-013, RF-ALI-ALIMENTO-014, RF-ALI-ALIMENTO-015, RF-ALI-ALIMENTO-016, RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-019, RF-ALI-CARDAPIO-001, RF-ALI-CARDAPIO-002, RF-ALI-CARDAPIO-003, RF-ALI-CARDAPIO-004, RF-ALI-CARDAPIO-005, RF-ALI-CARDAPIO-006, RF-ALI-CARDAPIO-008, RF-ALI-CARDAPIO-009, RF-ALI-CARDAPIO-010, RF-ALI-CARDAPIO-011, RF-ALI-CARDAPIO-012, RF-ALI-CARDAPIO-013, RF-ALI-CARDAPIO-014, RF-ALI-DIARIO-001, RF-ALI-DIARIO-002, RF-ALI-DIARIO-003, RF-ALI-DIARIO-004, RF-ALI-DIARIO-005, RF-ALI-DIARIO-006, RF-ALI-DIARIO-007, RF-ALI-DIARIO-008, RF-ALI-DIARIO-009, RF-ALI-DIARIO-010, RF-ALI-DIARIO-011, RF-ALI-DIARIO-012, RF-ALI-DIARIO-013, RF-ALI-DIARIO-014, RF-ALI-DIARIO-015, RF-ALI-DIARIO-016, RF-ALI-DIARIO-017, RF-ALI-MACRO-001, RF-ALI-MACRO-002, RF-ALI-MACRO-003, RF-ALI-MACRO-004, RF-ALI-MACRO-005, RF-ALI-MACRO-006, RF-ALI-MACRO-007, RF-ALI-MACRO-008, RF-ALI-MACRO-009, RF-ALI-MACRO-010, RF-ALI-MACRO-011, RF-ALI-MACRO-012, RF-ALI-MACRO-013, RF-ALI-RECEITA-001, RF-ALI-RECEITA-002, RF-ALI-RECEITA-003, RF-ALI-RECEITA-004, RF-ALI-RECEITA-005, RF-ALI-RECEITA-008, RF-ALI-RECEITA-009, RF-ALI-RECEITA-010, RF-ALI-RECEITA-012, RF-ALI-RESTRICAO-001, RF-ALI-RESTRICAO-002, RF-ALI-RESTRICAO-003, RF-ALI-RESTRICAO-004, RF-ALI-RESTRICAO-005, RF-ALI-RESTRICAO-006, RF-APP-DADOS-001, RF-APP-DADOS-002, RF-APP-DADOS-003, RF-APP-DADOS-004, RF-APP-DADOS-005, RF-APP-DADOS-006, RF-APP-NAV-001, RF-APP-NAV-002, RF-APP-NAV-003, RF-APP-NAV-004, RF-APP-NAV-005, RF-APP-NAV-006, RF-APP-NAV-007, RF-APP-NAV-008, RF-APP-NAV-009, RF-APP-NAV-010, RF-APP-TELA-001, RF-APP-TELA-002, RF-BKO-ACAO-001, RF-BKO-ACAO-002, RF-BKO-ACAO-003, RF-BKO-ACAO-004, RF-BKO-ACAO-005, RF-BKO-ACAO-006, RF-BKO-ACAO-007, RF-BKO-ACAO-008, RF-BKO-ACAO-009, RF-BKO-ACESSO-001, RF-BKO-ACESSO-002, RF-BKO-ACESSO-003, RF-BKO-ACESSO-004, RF-BKO-ACESSO-005, RF-BKO-ACESSO-006, RF-BKO-ACESSO-007, RF-BKO-ACESSO-008, RF-BKO-AUDIT-001, RF-BKO-AUDIT-002, RF-BKO-AUDIT-003, RF-BKO-CATBASE-001, RF-BKO-CATBASE-002, RF-BKO-CATBASE-003, RF-BKO-CATBASE-004, RF-BKO-CATBASE-005, RF-BKO-CATBASE-006, RF-BKO-CATBASE-007, RF-BKO-CATBASE-008, RF-BKO-MCP-001, RF-BKO-MCP-007, RF-BKO-MCPMEM-001, RF-BKO-MCPMEM-002, RF-BKO-MCPMEM-003, RF-BKO-USOIA-001, RF-BKO-USOIA-002, RF-BKO-USOIA-003, RF-BKO-USOIA-004, RF-BKO-USOIA-005, RF-BKO-USOIA-006, RF-BKO-USOIA-007, RF-BKO-USOIA-008, RF-BKO-VISAO-002, RF-BKO-VISAO-003, RF-BKO-VISAO-004, RF-BKO-VISAO-005, RF-BKO-VISAO-006, RF-IA-CARDAPIO-001, RF-IA-CONVERSA-001, RF-IA-CONVERSA-004, RF-IA-CONVERSA-005, RF-IA-CONVERSA-006, RF-IA-CONVERSA-008, RF-IA-CONVERSA-009, RF-IA-CONVERSA-010, RF-IA-CONVERSA-011, RF-IA-CONVERSA-012, RF-IA-CONVERSA-013, RF-IA-CONVERSA-014, RF-IA-CONVERSA-015, RF-IA-CONVERSA-016, RF-IA-CONVERSA-017, RF-IA-CONVERSA-018, RF-IA-LIMITES-001, RF-IA-LIMITES-004, RF-IA-LIMITES-005, RF-IA-LIMITES-010, RF-IA-LIMITES-011, RF-IA-LIMITES-013, RF-IA-LIMITES-014, RF-IA-LIMITES-015, RF-IA-MCP-001, RF-IA-MCP-002, RF-IA-MCP-003, RF-IA-MCP-007, RF-IA-PLANOS-001, RF-IA-RECEITA-001, RF-IA-REGISTRO-001, RF-IA-TREINO-001, RF-IA-TREINO-002, RF-IA-TREINO-003, RF-IA-TREINO-004, RF-IA-TREINO-005, RF-IA-TREINO-006, RF-IA-TREINO-007, RF-IA-TREINO-008, RF-IDF-AUTH-002, RF-IDF-AUTH-003, RF-IDF-AUTH-004, RF-IDF-AUTH-005, RF-IDF-AUTH-006, RF-IDF-AUTH-007, RF-IDF-AUTH-008, RF-IDF-AUTH-009, RF-IDF-AUTH-010, RF-IDF-AUTH-011, RF-IDF-CONVITE-001, RF-IDF-CONVITE-002, RF-IDF-CONVITE-003, RF-IDF-CONVITE-004, RF-IDF-CONVITE-005, RF-IDF-CONVITE-006, RF-IDF-CONVITE-007, RF-IDF-CONVITE-008, RF-IDF-CONVITE-009, RF-IDF-CONVITE-010, RF-IDF-CONVITE-011, RF-IDF-CONVITE-012, RF-IDF-CONVITE-013, RF-IDF-CONVITE-014, RF-IDF-CONVITE-015, RF-IDF-FAMILIA-001, RF-IDF-FAMILIA-002, RF-IDF-FAMILIA-003, RF-IDF-FAMILIA-004, RF-IDF-FAMILIA-005, RF-IDF-FAMILIA-006, RF-IDF-FAMILIA-007, RF-IDF-FAMILIA-008, RF-IDF-MEMBRO-001, RF-IDF-MEMBRO-002, RF-IDF-MEMBRO-003, RF-IDF-MEMBRO-004, RF-IDF-MEMBRO-005, RF-IDF-MEMBRO-006, RF-IDF-MEMBRO-007, RF-IDF-MEMBRO-008, RF-IDF-MEMBRO-009, RF-IDF-MEMBRO-010, RF-IDF-MEMBRO-011, RF-IDF-MEMBRO-012, RF-IDF-SENHA-001, RF-IDF-SENHA-002, RF-IDF-SENHA-003, RF-IDF-SENHA-004, RF-IDF-SENHA-005, RF-IDF-SENHA-006, RF-IDF-SENHA-007, RF-IDF-SENHA-009, RF-IDF-SOBRE-001, RF-IDF-SOBRE-002, RF-IDF-SOBRE-003, RF-IDF-SOBRE-004, RF-IDF-SOBRE-005, RF-IDF-SOBRE-006, RF-IDF-TESTE-002, RF-INI-ATALHO-001, RF-INI-ATALHO-003, RF-INI-PAINEL-001, RF-INI-PAINEL-002, RF-INI-PAINEL-003, RF-INI-PAINEL-004, RF-INI-PAINEL-005, RF-INI-PAINEL-006, RF-INI-PAINEL-007, RF-INI-PAINEL-008, RF-INI-PAINEL-009, RF-INI-PAINEL-010, RF-INI-PAINEL-011, RF-INI-PAINEL-012, RF-INI-PASSOS-001, RF-INI-PASSOS-002, RF-INI-PASSOS-003, RF-INI-PASSOS-004, RF-INI-RESUMO-001, RF-INI-RESUMO-002, RF-INI-RESUMO-003, RF-INI-RESUMO-004, RF-INI-RESUMO-005, RF-INI-RESUMO-006, RF-INI-RESUMO-007, RF-INI-RESUMO-008, RF-LND-COOKIES-001, RF-LND-COOKIES-002, RF-LND-COOKIES-003, RF-LND-COOKIES-004, RF-LND-COOKIES-005, RF-LND-COOKIES-006, RF-LND-ESPERA-001, RF-LND-ESPERA-002, RF-LND-ESPERA-003, RF-LND-ESPERA-004, RF-LND-ESPERA-005, RF-LND-ESPERA-006, RF-LND-IDIOMA-001, RF-LND-IDIOMA-002, RF-LND-IDIOMA-003, RF-LND-IDIOMA-004, RF-LND-IDIOMA-005, RF-LND-IDIOMA-006, RF-LND-INEXISTENTE-001, RF-LND-INEXISTENTE-002, RF-LND-INICIO-001, RF-LND-INICIO-002, RF-LND-INICIO-003, RF-LND-INICIO-004, RF-LND-INICIO-005, RF-LND-INICIO-006, RF-LND-INICIO-007, RF-LND-INICIO-008, RF-LND-INICIO-009, RF-LND-INICIO-010, RF-LND-INICIO-011, RF-LND-LEGAL-001, RF-LND-LEGAL-002, RF-LND-LEGAL-003, RF-LND-LEGAL-004, RF-LND-LEGAL-005, RF-LND-RECURSOS-001, RF-LND-RECURSOS-002, RF-LND-RECURSOS-003, RF-LND-RECURSOS-004, RF-LND-RECURSOS-005, RF-LND-RECURSOS-006, RF-SAU-EXECUCAO-001, RF-SAU-EXECUCAO-002, RF-SAU-EXECUCAO-003, RF-SAU-EXECUCAO-004, RF-SAU-EXECUCAO-005, RF-SAU-EXECUCAO-006, RF-SAU-EXECUCAO-007, RF-SAU-EXECUCAO-008, RF-SAU-EXECUCAO-009, RF-SAU-EXECUCAO-010, RF-SAU-EXECUCAO-011, RF-SAU-EXECUCAO-012, RF-SAU-EXECUCAO-013, RF-SAU-EXECUCAO-015, RF-SAU-EXERCICIO-001, RF-SAU-EXERCICIO-002, RF-SAU-EXERCICIO-003, RF-SAU-EXERCICIO-004, RF-SAU-EXERCICIO-005, RF-SAU-EXERCICIO-006, RF-SAU-EXERCICIO-007, RF-SAU-OBJETIVO-001, RF-SAU-OBJETIVO-002, RF-SAU-OBJETIVO-003, RF-SAU-OBJETIVO-004, RF-SAU-OBJETIVO-005, RF-SAU-OBJETIVO-006, RF-SAU-OBJETIVO-007, RF-SAU-PROGRESSO-001, RF-SAU-PROGRESSO-002, RF-SAU-PROGRESSO-003, RF-SAU-PROGRESSO-004, RF-SAU-PROGRESSO-005, RF-SAU-PROGRESSO-006, RF-SAU-PROGRESSO-007, RF-SAU-PROGRESSO-008, RF-SAU-PROGRESSO-009, RF-SAU-TREINO-001, RF-SAU-TREINO-002, RF-SAU-TREINO-003, RF-SAU-TREINO-004, RF-SAU-TREINO-005, RF-SAU-TREINO-006, RF-SAU-TREINO-007, RF-SAU-TREINO-008, RF-SAU-TREINO-010, RF-SAU-TREINO-011, RF-SAU-TREINO-012, RF-SAU-TREINO-013, RF-SAU-TREINO-014, RF-SAU-TREINO-015, RF-SAU-TREINO-016, RF-SAU-TREINO-017, RF-SAU-TREINO-018, RF-TAR-AGENDA-001, RF-TAR-AGENDA-002, RF-TAR-AGENDA-003, RF-TAR-AGENDA-004, RF-TAR-AGENDA-005, RF-TAR-AGENDA-006, RF-TAR-CALENDARIO-001, RF-TAR-CALENDARIO-002, RF-TAR-CALENDARIO-003, RF-TAR-CALENDARIO-004, RF-TAR-CALENDARIO-005, RF-TAR-CALENDARIO-006, RF-TAR-CALENDARIO-007, RF-TAR-CHORE-001, RF-TAR-CHORE-002, RF-TAR-CHORE-003, RF-TAR-CHORE-004, RF-TAR-CHORE-005, RF-TAR-CHORE-006, RF-TAR-CHORE-007, RF-TAR-ESTRELA-001, RF-TAR-ESTRELA-002, RF-TAR-ESTRELA-003, RF-TAR-ESTRELA-004, RF-TAR-ESTRELA-005, RF-TAR-ESTRELA-006, RF-TAR-HABITO-001, RF-TAR-HABITO-002, RF-TAR-HABITO-003, RF-TAR-HABITO-004, RF-TAR-LEMBRETE-001, RF-TAR-LEMBRETE-002, RF-TAR-LEMBRETE-003, RF-TAR-LEMBRETE-004, RF-TAR-LEMBRETE-005, RF-TAR-MODELO-001, RF-TAR-MODELO-002, RF-TAR-MODELO-003, RF-TAR-QUADRO-001, RF-TAR-QUADRO-002, RF-TAR-QUADRO-003, RF-TAR-QUADRO-004, RF-TAR-QUADRO-005, RF-TAR-QUADRO-006, RF-TAR-QUADRO-007, RF-TAR-QUADRO-008, RF-TAR-QUADRO-009, RF-TAR-QUADRO-010, RF-TAR-ROTINA-001, RF-TAR-ROTINA-002, RF-TAR-ROTINA-003. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `Button` | `14619664fcc3d575` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
`MfpButton` em `MfpButton.kt`: primário, secundário (`FilledTonalButton`), contorno (1,5 dp `border-strong`), texto (`action-secondary-fg`), perigo (`danger-bg`/`danger-fg` com borda `danger-fg`) e Google (fundo `bg-surface`, borda `text-primary`, "G" colorido); tamanhos `Small` 40 dp (alvo de 48 dp), 48 dp e `Large` 54 dp; desativado com `bg-subtle`, `text-disabled` e borda tracejada; carregando com indicador no lugar do ícone e sem aceitar novo toque. Login e "Entrar com Google e aceitar" passaram a usar a variante Google.
Falta: teste de UI instrumentado.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do componente do design system |
| 2026-12-10 | status a fazer → em implementação |  |
