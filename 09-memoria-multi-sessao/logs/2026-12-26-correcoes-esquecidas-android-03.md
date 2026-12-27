---
status: ativo
resumo: Android mantém o treino aberto e troca o idioma da biblioteca (DIV-1615 e DIV-1622; a DIV-1621 entrou pelo PR 917)
---
# 2026-12-26: Correções do Android que só estavam na máquina de E2E (módulo 03)

- Pedido: levar à main as correções que existiam só na branch local `local/e2e-iphone` da MMB (prompt em `98-prompt/2026-12-26-001-correcoes-esquecidas-android.md`, no PR do módulo 01).
- **DIV-1615:** não tinha correção; feita aqui. **DIV-1621 e DIV-1622:** portadas da branch local. Os testes novos das três falham na main sem as correções.
- **DIV-1622:** a correção original deixava os nomes dos músculos do plano no idioma antigo; o plano agora também relê.
- **2026-12-27:** o PR 917 trouxe a mesma correção da DIV-1621 (lá, DIV-2293) e as três jornadas, agora 03/52, 03/54 e 03/64. Aqui ficaram só a DIV-1615 e a DIV-1622.
- **O que falta:** rodar no Android as jornadas 03/54, já sem o contorno da DIV-1615, e 03/64.
