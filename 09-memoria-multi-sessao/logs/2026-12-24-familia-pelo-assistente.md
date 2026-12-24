---
status: ativo
---
# 2026-12-24: convites, membros e preferências pelo assistente

- Pedido: implementar todo o fluxo do assistente e deixar pendente só o teste com o modelo real ([prompt](../../98-prompt/2026-12-24-003-familia-pelo-assistente.md)). Esta é a frente 4 das que rodam em paralelo no módulo 04; `RF-IA-CONVERSA-010` no serviço e no web.
- Serviço: `create_invite`, `renew_invite`, `create_account_link_invite` e `update_my_preferences`. O convite vem com o cartão e o botão "Compartilhar convite", sem o link, que só é buscado no toque. O leitor de código só é oferecido no Android e no iPhone.
- Decisões a revisar: DEC-1550 (o app diz a plataforma no cabeçalho `X-Client-Platform`), DEC-1551 (só idioma e unidades por enquanto) e DEC-1552 (o assistente não substitui um convite de vínculo ainda válido).
- Fica para os apps nativos, no Mac: enviar o cabeçalho, abrir a folha de compartilhamento e o leitor, e devolver o alimento lido como cartão. O atalho para os Ajustes do iPhone espera um destino no contrato.
- Fica para a próxima rodada do 04: um membro sem o papel de administrador ainda recebe a ferramenta de convite, e quem recusa é o serviço (RF-IA-FERRAMENTAS-004).
- Teste com o modelo real: espera a AWS liberar o acesso.
- Faixa desta frente: DEC, DIV e PQ 1550 a 1559. Usadas: DEC-1550 a 1552.
