---
status: ativo
data: 2026-12-31
resumo: "iPhone: com a letra em 200%, os macros do Início não se sobrepõem e Dispensar fica numa linha"
pedido: 98-prompt/2026-12-31-letra-grande-no-inicio-do-iphone.md
atualizado: 2026-12-31
---
# 2026-12-31: letra grande no Início do iPhone

- **Macros (`DIV-2392`):** em `MfpEnergySummaryCompact`, o quadro da letra era fixo em 10 pt; agora acompanha o tamanho do texto. Vale também para "Adicionar alimento" e o ajuste do cardápio, que usam o mesmo componente.
- **"Dispensar":** no guia (`MfpSetupGuide`, usado também no Cardápio), vai para baixo do título com letra de acessibilidade. No cartão de avisos, passa para a linha seguinte quando não cabe.
- **Desenho aprovado:** na letra padrão, a intenção é não mudar nada; as capturas do Início vão confirmar.
- **Testes:** `LargeTextLayoutTests`, no Core, só no simulador (o macOS não aumenta o texto).
- **Falta:** compilar, rodar os testes de Core, Home e Cardápio, as capturas do 07 e ver a tela em 200%.
