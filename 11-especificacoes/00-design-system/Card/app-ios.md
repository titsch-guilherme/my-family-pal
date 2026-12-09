---
id: ESP-DS-Card-app-ios
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: Card
componente: app-ios
deriva_de: [05-design/design-system/componentes/3-aprovado/Card]
afeta: [app-ios]
base: ce67b69369a95da7
atualizado: 2026-12-08
---

# Card · app-ios

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | ⚠️ | `codigo/apps/app-ios/Packages/Core/Sources/MFPDesignSystem/Components.swift`: confira contra o README aprovado e complete variantes e estados |

## 2. O que implementar

- **Alvo:** `MfpCard` no target `MFPDesignSystem` (`Packages/Core`) ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/Card/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/Card/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-ios/Packages/Core/Sources/MFPDesignSystem/Components.swift`.

## 3. Quem depende

- **Telas:** Dependente, FamiliaAdaptativa, InicioDependente, MembroPendente, PerfilAdulto.
- **RFs:** RF-IDF-AUTH-008, RF-IDF-AUTH-010, RF-IDF-CONVITE-005, RF-IDF-CONVITE-006, RF-IDF-CONVITE-007, RF-IDF-CONVITE-008, RF-IDF-CONVITE-014, RF-IDF-FAMILIA-002, RF-IDF-FAMILIA-004, RF-IDF-FAMILIA-005, RF-IDF-FAMILIA-006, RF-IDF-FAMILIA-007, RF-IDF-FAMILIA-008, RF-IDF-MEMBRO-001, RF-IDF-MEMBRO-002, RF-IDF-MEMBRO-003, RF-IDF-MEMBRO-004, RF-IDF-MEMBRO-005, RF-IDF-MEMBRO-006, RF-IDF-MEMBRO-007, RF-IDF-MEMBRO-008, RF-IDF-MEMBRO-009, RF-IDF-MEMBRO-010. As specs de tela desses RFs em `app-ios` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR)).
- `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `Card` | `b02205848c0fef54` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do componente do design system |
