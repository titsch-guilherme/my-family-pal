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
- **Desenho aprovado:** na letra padrão, nada muda de forma visível: as 92 capturas do Início no iPhone, refeitas, seguem aprovadas, com a mesma aderência ao protótipo, salvo variação mínima.
- **Testes:** `LargeTextLayoutTests`, no Core, só no simulador (o macOS não aumenta o texto).
- **Botões dos passos do guia:** acima de 200%, "Adicionar", "Conversar" e "Registrar" quebravam no meio da palavra. Com letra de acessibilidade, vão para baixo do texto do passo.
- **Visto no simulador:** o Início em 200% e um tamanho acima, com o painel cheio e com o guia (família nova e Saúde), na largura do iPhone 18 Pro.
- **Rodado:** no simulador, Core 57 testes; no Mac, Core 206, Início 153, Cardápio 198 e Alimentos 321 (este antes do ajuste dos botões, que não o toca).
- **Item de lista (`DIV-2640`):** no `MfpListItem`, com a letra acima da padrão, o nome quebra em vez de ser cortado, e o selo desce quando aperta o texto. É o mesmo conserto do Android (`DIV-2620`). Visto em 200% no simulador do iPhone 18 Pro Max: em Família, "Dependente" desce, e "Ativo" e "Pendente" cabem ao lado; em "Personalizar navegação", os três controles de Alimentação descem juntos, e descer e arrastar funcionam. Rodado: Core 62 testes no simulador; no Mac, Família 267, Início 153, Cardápio 198, Alimentos 321, Receitas 73 e Treinos 632.
- **Revisão do PR 1080:** a medida das palavras do item de lista não contava o separador que fica preso à palavra ("Google ·"). Agora a linha e a medida usam o mesmo texto, e todas as palavras contam, com um teste que falha no código anterior.
- **Para a próxima rodada do 07 (`DIV-2393`):** abas do guia, títulos e círculos que ainda cortam texto em 200%; consertar muda o desenho.
- **Rodada final (`5f22bace09`, com a main `5a9cafdd45`):** Core 63 testes no simulador; no Mac, Core 206, Família 267, Objetivos 205, Início 153 e Conta 56; capturas do Início, 23 testes; jornada 01/01-primeiro-acesso no iPhone 18 Pro Max, na primeira tentativa. O cartão de avisos foi visto de novo em 200%: um botão por linha, inteiros.
- **Não refeito:** as capturas das telas do 02 que usam o resumo de energia. O portão não pediu nenhuma captura; as do 07 foram refeitas só para comparar, e os registros delas não mudaram (`DEC-731`).
