---
status: ativo
resumo: "Módulo 02 por capacidade: Cardápio semanal (PR 135)"
---
# 2026-12-14 — Corrigir o módulo 02 por capacidade: Cardápio semanal

- Prompt: [98-prompt/2026-12-14-003-corrigir-modulo-02-por-capacidade.md](../../98-prompt/2026-12-14-003-corrigir-modulo-02-por-capacidade.md).
- Capacidade 2, `cardapio-semanal`: "hoje" do diário e do cardápio no fuso de quem chama, no serviço e nos três apps (DEC-333). Telas de web, Android e iOS mais perto do protótipo; PR 135 (rascunho).
- Aderência no claro: web 23 de 52, Android 13 de 39 (antes 0; sem `large`, DEC-332), iOS 20 de 52 (antes 4). Testes: serviço 141 + 98, web menu 31, Android unit-jvm 1.573, iOS menu 29 e snapshots 13, todos passando. `gate --rfs RF-ALI-CARDAPIO-001..012`: BLOQUEADO (217).
- O que falta depende do protótipo Cardapio (aviso sem ação, rascunho e aprovar sem os avisos, "gerar" com a caixa de substituir sobre semana vazia, folhas sem o botão de fechar, dados das porções): a rodada curta do `/sincronizar-prototipo` aguarda a liberação do Guilherme para editar `3-aprovado`. Depois dela: chips de dia também na semana passada, roteiro de "gerar" de volta ao fluxo de substituir, recaptura nas três plataformas.
- Achado no iOS: `MfpBanner` com `glyph` e ações em fecho final sem `onDismiss: nil` mostrava um X no lugar das ações. Corrigido no cardápio; o Diário (`DiaryViews.swift`) tem o mesmo erro, para a capacidade `diario-alimentar`.
- Armadilhas: `testes --componentes app-ios/snapshots` reimporta capturas sem comparação (guardar `capturas.json` e `aderencia-design.json` antes e restaurar); simulador próprio criado e apagado no fim; Roborazzi com `kspCaches` apagado antes.
