---
status: ativo
resumo: Android mantém o treino aberto ao voltar da execução ou da biblioteca (DIV-1615)
---
# 2026-12-26: Correções do Android que só estavam na máquina de E2E (módulo 03)

- Pedido: levar à main as correções que existiam só na branch local `local/e2e-iphone` da MMB (prompt em `98-prompt/2026-12-26-001-correcoes-esquecidas-android.md`, no PR do módulo 01).
- **DIV-1615:** não tinha correção; feita aqui. **DIV-1621 e DIV-1622:** portadas da branch local. Os testes novos das três falham na main sem as correções.
- **DIV-1622:** a correção original deixava os nomes dos músculos do plano no idioma antigo; o plano agora também relê.
- **2026-12-27:** a DIV-1621 entrou pelo PR 917 (lá, DIV-2293), com as três jornadas, agora 03/52, 03/54 e 03/64. A DIV-1622 é a mesma DIV-2295, corrigida na branch `claude/idioma-dos-exercicios-android` com a jornada 03/64. Aqui ficou só a DIV-1615.
- **O que falta:** rodar no Android a jornada 03/54, já sem o contorno da DIV-1615.
