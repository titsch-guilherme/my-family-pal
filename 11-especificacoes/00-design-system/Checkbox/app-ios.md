---
id: ESP-DS-Checkbox-app-ios
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: Checkbox
componente: app-ios
deriva_de: [05-design/design-system/componentes/3-aprovado/Checkbox]
afeta: [app-ios]
base: f74b330d1c97359d
atualizado: 2026-12-10
---

# Checkbox · app-ios

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | ⚠️ | `codigo/apps/app-ios/Packages/Core/Sources/MFPDesignSystem/Components.swift`: confira contra o README aprovado e complete variantes e estados |

## 2. O que implementar

- **Alvo:** `MfpCheckbox` no target `MFPDesignSystem` (`Packages/Core`) ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/Checkbox/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/Checkbox/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-ios/Packages/Core/Sources/MFPDesignSystem/Components.swift`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-checkbox`: gap 12px · min-height 44px
- `.mfp-checkbox__input`: width 100% · height 100% · margin 0
- `.mfp-checkbox__box`: width 24px · height 24px · border 2px solid var(--mfp-border-control) · border-radius 7px
- `.mfp-checkbox__text`: min-width 0
- `.mfp-checkbox__label`: font 500 16px/1.35 "DM Sans"
- `.mfp-checkbox__description`: font 400 13px/1.4 "DM Sans"
- `.mfp-checkbox__error`: gap 6px · margin 0 · font 500 12px/1.45 "DM Sans"
- `.mfp-checkbox--card`: width 100% · min-height 64px · padding 10px 16px · border 1.5px solid var(--mfp-border-default) · border-radius 16px

## 3. Quem depende

- **Telas:** AgendasConectadas, Alimentos, Assistente, AvaliacaoCorporal, BibliotecaExercicios, CaixaTarefas, Calendario, Cardapio, Catalogo, Convite, CriarConta, Diario, FormularioEvento, FormularioTarefa, Landing404, LandingExcluirConta, LandingInicio, LandingListaDeEspera, LandingPrivacidade, Lembretes, ListaDeCompras, MetaNutricional, NavegacaoPrincipal, Objetivos, Operadores, Preferencias, QuadroTarefas, Receitas, Restricoes, ResumoTreino, TecladoEFolhas, TreinosPlano.
- **RFs:** RF-ALI-ALIMENTO-001, RF-ALI-ALIMENTO-003, RF-ALI-ALIMENTO-004, RF-ALI-ALIMENTO-005, RF-ALI-ALIMENTO-006, RF-ALI-ALIMENTO-007, RF-ALI-ALIMENTO-009, RF-ALI-ALIMENTO-010, RF-ALI-ALIMENTO-011, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-013, RF-ALI-ALIMENTO-014, RF-ALI-ALIMENTO-015, RF-ALI-ALIMENTO-016, RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-019, RF-ALI-ALIMENTO-020, RF-ALI-ALIMENTO-021, RF-ALI-ALIMENTO-022, RF-ALI-CARDAPIO-001, RF-ALI-CARDAPIO-002, RF-ALI-CARDAPIO-003, RF-ALI-CARDAPIO-004, RF-ALI-CARDAPIO-005, RF-ALI-CARDAPIO-006, RF-ALI-CARDAPIO-008, RF-ALI-CARDAPIO-009, RF-ALI-CARDAPIO-010, RF-ALI-CARDAPIO-011, RF-ALI-CARDAPIO-012, RF-ALI-CARDAPIO-013, RF-ALI-CARDAPIO-014, RF-ALI-CARDAPIO-015, RF-ALI-CARDAPIO-016, RF-ALI-CARDAPIO-017, RF-ALI-CARDAPIO-018, RF-ALI-CARDAPIO-019, RF-ALI-CARDAPIO-020, RF-ALI-CARDAPIO-021, RF-ALI-COMPRAS-001, RF-ALI-COMPRAS-002, RF-ALI-COMPRAS-003, RF-ALI-COMPRAS-004, RF-ALI-COMPRAS-005, RF-ALI-COMPRAS-006, RF-ALI-COMPRAS-007, RF-ALI-COMPRAS-008, RF-ALI-DIARIO-001, RF-ALI-DIARIO-002, RF-ALI-DIARIO-006, RF-ALI-DIARIO-008, RF-ALI-DIARIO-010, RF-ALI-DIARIO-011, RF-ALI-DIARIO-012, RF-ALI-DIARIO-013, RF-ALI-DIARIO-014, RF-ALI-DIARIO-015, RF-ALI-DIARIO-016, RF-ALI-DIARIO-018, RF-ALI-DIARIO-019, RF-ALI-DIARIO-020, RF-ALI-MACRO-001, RF-ALI-MACRO-002, RF-ALI-MACRO-003, RF-ALI-MACRO-004, RF-ALI-MACRO-005, RF-ALI-MACRO-006, RF-ALI-MACRO-007, RF-ALI-MACRO-008, RF-ALI-MACRO-009, RF-ALI-MACRO-010, RF-ALI-MACRO-011, RF-ALI-MACRO-012, RF-ALI-MACRO-013, RF-ALI-RECEITA-001, RF-ALI-RECEITA-002, RF-ALI-RECEITA-003, RF-ALI-RECEITA-004, RF-ALI-RECEITA-005, RF-ALI-RECEITA-008, RF-ALI-RECEITA-009, RF-ALI-RECEITA-010, RF-ALI-RECEITA-012, RF-ALI-RECEITA-013, RF-ALI-RESTRICAO-001, RF-ALI-RESTRICAO-002, RF-ALI-RESTRICAO-003, RF-ALI-RESTRICAO-004, RF-ALI-RESTRICAO-005, RF-ALI-RESTRICAO-006, RF-APP-DADOS-005, RF-APP-NAV-001, RF-APP-NAV-002, RF-APP-NAV-003, RF-APP-NAV-004, RF-APP-NAV-005, RF-APP-NAV-006, RF-APP-NAV-007, RF-APP-NAV-008, RF-APP-NAV-009, RF-APP-NAV-010, RF-APP-TELA-001, RF-APP-TELA-002, RF-BKO-ACESSO-006, RF-BKO-ACESSO-007, RF-BKO-ACESSO-008, RF-BKO-CATBASE-001, RF-BKO-CATBASE-005, RF-BKO-CATBASE-006, RF-BKO-CATBASE-008, RF-BKO-MCP-007, RF-IA-CARDAPIO-001, RF-IA-CONVERSA-001, RF-IA-CONVERSA-004, RF-IA-CONVERSA-005, RF-IA-CONVERSA-006, RF-IA-CONVERSA-008, RF-IA-CONVERSA-009, RF-IA-CONVERSA-010, RF-IA-CONVERSA-011, RF-IA-CONVERSA-012, RF-IA-CONVERSA-013, RF-IA-CONVERSA-014, RF-IA-CONVERSA-015, RF-IA-CONVERSA-016, RF-IA-CONVERSA-017, RF-IA-CONVERSA-018, RF-IA-LIMITES-001, RF-IA-LIMITES-004, RF-IA-LIMITES-005, RF-IA-LIMITES-010, RF-IA-LIMITES-011, RF-IA-LIMITES-013, RF-IA-LIMITES-014, RF-IA-LIMITES-015, RF-IA-PLANOS-001, RF-IA-RECEITA-001, RF-IA-REGISTRO-001, RF-IA-TREINO-001, RF-IA-TREINO-002, RF-IA-TREINO-003, RF-IA-TREINO-004, RF-IA-TREINO-005, RF-IA-TREINO-006, RF-IA-TREINO-007, RF-IA-TREINO-008, RF-IDF-CONVITE-001, RF-IDF-CONVITE-002, RF-IDF-MEMBRO-001, RF-IDF-MEMBRO-011, RF-IDF-MEMBRO-012, RF-IDF-SENHA-001, RF-IDF-SENHA-005, RF-IDF-SENHA-009, RF-INI-ATALHO-002, RF-LND-COOKIES-001, RF-LND-COOKIES-002, RF-LND-COOKIES-003, RF-LND-COOKIES-004, RF-LND-COOKIES-005, RF-LND-COOKIES-006, RF-LND-ESPERA-001, RF-LND-ESPERA-002, RF-LND-ESPERA-003, RF-LND-ESPERA-004, RF-LND-ESPERA-005, RF-LND-ESPERA-006, RF-LND-IDIOMA-001, RF-LND-IDIOMA-002, RF-LND-IDIOMA-003, RF-LND-IDIOMA-004, RF-LND-IDIOMA-005, RF-LND-IDIOMA-006, RF-LND-INEXISTENTE-001, RF-LND-INEXISTENTE-002, RF-LND-INICIO-001, RF-LND-INICIO-002, RF-LND-INICIO-003, RF-LND-INICIO-004, RF-LND-INICIO-005, RF-LND-INICIO-006, RF-LND-INICIO-007, RF-LND-INICIO-008, RF-LND-INICIO-009, RF-LND-INICIO-010, RF-LND-INICIO-011, RF-LND-LEGAL-001, RF-LND-LEGAL-002, RF-LND-LEGAL-003, RF-LND-LEGAL-004, RF-LND-LEGAL-005, RF-SAU-EXECUCAO-001, RF-SAU-EXECUCAO-007, RF-SAU-EXECUCAO-008, RF-SAU-EXECUCAO-009, RF-SAU-EXECUCAO-013, RF-SAU-EXECUCAO-014, RF-SAU-EXECUCAO-015, RF-SAU-EXECUCAO-017, RF-SAU-EXERCICIO-001, RF-SAU-EXERCICIO-002, RF-SAU-EXERCICIO-003, RF-SAU-EXERCICIO-004, RF-SAU-EXERCICIO-005, RF-SAU-EXERCICIO-006, RF-SAU-EXERCICIO-007, RF-SAU-OBJETIVO-001, RF-SAU-OBJETIVO-002, RF-SAU-OBJETIVO-004, RF-SAU-OBJETIVO-005, RF-SAU-OBJETIVO-006, RF-SAU-OBJETIVO-007, RF-SAU-PROGRESSO-007, RF-SAU-PROGRESSO-008, RF-SAU-PROGRESSO-009, RF-SAU-TREINO-001, RF-SAU-TREINO-002, RF-SAU-TREINO-003, RF-SAU-TREINO-004, RF-SAU-TREINO-005, RF-SAU-TREINO-006, RF-SAU-TREINO-007, RF-SAU-TREINO-008, RF-SAU-TREINO-010, RF-SAU-TREINO-011, RF-SAU-TREINO-012, RF-SAU-TREINO-013, RF-SAU-TREINO-014, RF-SAU-TREINO-015, RF-SAU-TREINO-016, RF-SAU-TREINO-017, RF-SAU-TREINO-018, RF-SAU-TREINO-019, RF-TAR-AGENDA-001, RF-TAR-AGENDA-002, RF-TAR-AGENDA-003, RF-TAR-AGENDA-004, RF-TAR-AGENDA-005, RF-TAR-AGENDA-006, RF-TAR-CALENDARIO-001, RF-TAR-CALENDARIO-002, RF-TAR-CALENDARIO-003, RF-TAR-CALENDARIO-004, RF-TAR-CALENDARIO-005, RF-TAR-CALENDARIO-006, RF-TAR-CALENDARIO-007, RF-TAR-CHORE-001, RF-TAR-CHORE-002, RF-TAR-CHORE-003, RF-TAR-CHORE-004, RF-TAR-CHORE-005, RF-TAR-CHORE-006, RF-TAR-CHORE-007, RF-TAR-ESTRELA-001, RF-TAR-HABITO-001, RF-TAR-HABITO-003, RF-TAR-LEMBRETE-001, RF-TAR-LEMBRETE-002, RF-TAR-LEMBRETE-003, RF-TAR-LEMBRETE-004, RF-TAR-LEMBRETE-005, RF-TAR-MODELO-001, RF-TAR-MODELO-002, RF-TAR-MODELO-003, RF-TAR-QUADRO-001, RF-TAR-QUADRO-002, RF-TAR-QUADRO-003, RF-TAR-QUADRO-004, RF-TAR-QUADRO-005, RF-TAR-QUADRO-006, RF-TAR-QUADRO-007, RF-TAR-QUADRO-008, RF-TAR-QUADRO-009, RF-TAR-QUADRO-010, RF-TAR-ROTINA-001, RF-TAR-ROTINA-002, RF-TAR-ROTINA-003. As specs de tela desses RFs em `app-ios` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR)).
- `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `Checkbox` | `ea5728feccf3b51b` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
`MfpCheckboxStyle` (`.mfpCheckbox`, caixa própria de 20 pt, linha inteira com 44 pt), `MfpCheckboxCardStyle` (`.mfpCheckboxCard`, cartão de 64 pt) e `MfpCheckbox` (descrição e erro com ícone e dica de acessibilidade) em `Components.swift`; `accessibilityRepresentation` como `Toggle`.
Falta: teste de UI.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do componente do design system |
| 2026-12-10 | status a fazer → em implementação |  |
