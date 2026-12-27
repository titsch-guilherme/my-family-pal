---
status: ativo
resumo: Pacote do módulo 01 fechado e carimbado (r34, DEC-1662); a auditoria do protótipo passa a ler o que está digitado nos campos
---
# 2026-12-25: Pacote do módulo 01 fechado

- Pedido: fechar o pacote antigo do módulo 01, que ficou com a thread da tela "Sua conta está bloqueada" (DEC-1660). A primeira parte foi o PR 642.
- **Rodada r34:** 9 itens, aprovados pelo Guilherme no chat em 2026-12-25 01:29 UTC. Os quatro fluxos, o Login e o perfil passaram a dizer o que os RFs aprovados dizem. Nenhum desenho mudou.
- **Ferramenta:** `auditar-prototipo.cjs` compara também o texto digitado nos campos, não trata `&pane=…` como estado, reconhece a parte fixa de um texto com variável e aceita estado repetido com decisão. Quatro dos cinco "estados que desenham o mesmo" eram alarme falso.
- **Capturas:** cinco cenários do Sobre o app voltam a ser cobrados; nove RFs não pedem captura numa segunda tela (DEC-1662, a revisar).
- **Resultado:** `pronto 01` dá PRONTO e o módulo tem `pacote.json`. Daqui em diante, mudança em protótipo, texto, exemplo ou roteiro do 01 pede `pacote 01 --registrar`.
