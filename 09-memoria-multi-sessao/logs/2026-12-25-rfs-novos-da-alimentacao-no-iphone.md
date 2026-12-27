---
id: MEM-LOG-2026-12-25-RFS-NOVOS-ALIMENTACAO-IPHONE
iteracao: rfs-novos-da-alimentacao-no-iphone
status: ativo
data: 2026-12-25
executado_por: Claude (MMB000194USA)
pedido: 98-prompt/2026-12-25-005-rfs-novos-da-alimentacao-no-iphone.md
atualizado: 2026-12-25
resumo: "RFs novos da alimentação no iPhone: lista de compras escrita e testada; depois ALIMENTO-018, 019 e 020, MACRO-013, RECEITA-010 e 012 e CARDAPIO-014"
---

# RFs novos da alimentação no iPhone

## Pedido

Levar ao iPhone os RFs do módulo 02 que ainda não têm código nele, um PR por vez. Prompt em [`98-prompt`](../../98-prompt/2026-12-25-005-rfs-novos-da-alimentacao-no-iphone.md).

## Lista de compras (`RF-ALI-COMPRAS-001` a `007`)

- Código em `Packages/Features/Menu`: ícone do carrinho no topo do Cardápio, "Ver lista" depois de aprovar e a tela da lista. Porta própria (`ShoppingGateway`), atendida pelo mesmo `HTTPMenuGateway`.
- Mesmo desenho do Android (PR 601): cada mudança aparece na hora e vai ao serviço em fila; a lista é relida quando a última é respondida. A última lista lida fica no aparelho (`shopping.snapshot.v1`) e abre sem conexão, só para leitura.
- Design system: `MfpCheckboxMark` (só a caixa), `mfpInlineInput` (campo sem rótulo à vista), `MfpAccordionSection` (Accordion com qualquer conteúdo) e larguras próprias no esqueleto.
- Junto: o Cardápio que já estava aberto não lia a semana de novo quando a meta mudava em outro destino (pendência do PR 701). Reproduzido no teste de `RF-ALI-MACRO-004` C01, que falhava sem o conserto; agora ele relê a semana ao voltar, e uma leitura que falha mantém a semana na tela.
- Aviso "A meta de … mudou" no cardápio em rascunho (`RF-ALI-MACRO-004` C02): vem do código `targets-changed` do serviço, com "Gerar cardápio" para quem pode gerar; o dependente só vê o da própria meta. Textos do próprio cenário (`DIV-1991`).
- Depois do PR 402, o aviso com "Desfazer" da lista e os avisos do cardápio saíam alguns pontos fora do protótipo. A altura do aviso voltou a ser por tela, e o `MfpBanner` ganhou `tightBody()` (texto colado ao título, como o protótipo do Cardápio desenha).
- Quantidade de 1.000 ou mais: o app escrevia "1.500" no campo e lia 1,5 ao salvar. O campo passou a sair sem separador de milhar, e o que a pessoa digita segue a `DEC-2011` nos dois idiomas (`TypedNumber`, em `MFPCommon`). O limite de 10.000 vale para a quantidade guardada, também em onças.
- Diário: a leitura do dia publicava só depois dos favoritos, e uma leitura antiga podia substituir a mais nova. As duas coisas foram reproduzidas em teste e corrigidas (`RF-ALI-DIARIO-003`).
- Jornadas do iPhone: a suíte inteira do 02 (8 jornadas) passou com os arquivos da `main` depois do PR 756, com o app deste PR.
- Folha de ações do alimento ajustada ao protótipo. Uma captura fica em 94,3% até o painel "No cardápio" chegar (`DEC-1994`).
