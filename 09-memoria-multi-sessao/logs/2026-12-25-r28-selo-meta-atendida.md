---
status: ativo
resumo: "Rodada r28 do 02 aprovada pelo Guilherme (DEC-1954): ✓ em cada macro na faixa e selo 'Meta atendida' no Cardápio só quando calorias e macros fecham"
---
# 2026-12-25: Rodada r28, o selo "Meta atendida"

- Pedido: a ALI-P-57, decidida na r27, pedia o protótipo e a regra antes do código.
- **Aprovação:** Guilherme, 2026-12-25: opção B às 12:39 UTC e os dois itens da rodada (capacidade `cardapio-semanal` e tela `Cardapio`) às 12:43 UTC.
- **Aplicado:** DEC-1954; `RN-ALI-CARDAPIO-005` diz quando o selo aparece; o protótipo `Cardapio` marca os macros em todos os painéis de cobertura e ganha o estado `semanaAtendida`.
- **Falta:** o código nos três apps (web, Android e iPhone), com os textos "Meta atendida" e "Atendido" no catálogo, os testes do CARDAPIO-003 C01 e as capturas do estado novo.
- **Próxima rodada do 02:** dois achados da revisão do PR 744 mudam texto de capacidade aprovada, e a ferramenta não aceita carimbo mecânico nesse caso. São os fluxos `FL-ALI-ALIMENTO-01`, `-02` e `FL-ALI-RECEITA-01`, que ainda descrevem as telas antigas, e a marca "(ALI-P-56, sugestão)" da `RN-ALI-ALIMENTO-022`. O texto novo está pronto em `alimentacao-fechamento/proxima-rodada/textos-dos-fluxos-r27.patch`, na pasta do projeto. Até lá vale o cenário aprovado.
