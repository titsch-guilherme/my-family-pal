---
status: ativo
resumo: "Módulo 02 por capacidade: Receitas (PR 133)"
---
# 2026-12-14 — Corrigir o módulo 02 por capacidade: Receitas

- Prompt: [98-prompt/2026-12-14-003-corrigir-modulo-02-por-capacidade.md](../../98-prompt/2026-12-14-003-corrigir-modulo-02-por-capacidade.md).
- Ordem das capacidades em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/capacidades-para-correcao.md`; um PR por capacidade, com capturas acima de 95%, testes e G0 parcial (`gate --rfs <RFs da capacidade>`).
- Capacidade 1, `catalogo-de-receitas`: protótipo sincronizado e reaprovado na r10 (DEC-331, PR 122); web 36/36, Android 54/54 (sem `large`, DEC-332) e iOS 72/72 capturas acima de 95%; PR 133 (rascunho).
- G0 da capacidade bloqueado por: camadas mockado e E2E dos casos de teste (decisão do responsável, como a DEC-266 do 01), capturas velhas depois do merge da main (recapturar antes do merge), screenshot de RF-ALI-RECEITA-002 C02 e 008 C02 sem estado no roteiro, `adicionar-alimento-cadastrar` (capacidade de alimentos) e Maestro.
- Armadilhas: o gate sem `--rfs` cita todos os RFs porque os relatórios gerados entram no diff; `testes --componentes app-ios/snapshots` reimporta capturas de outras capacidades sem comparação (guarde o `capturas.json` antes); saídas antigas do Roborazzi (`*-large`) continuam na pasta e voltam no import.
- Próximo: capacidade 2, `cardapio-semanal`, com a correção de "data futura"/"semana passada" pela data local do membro.
