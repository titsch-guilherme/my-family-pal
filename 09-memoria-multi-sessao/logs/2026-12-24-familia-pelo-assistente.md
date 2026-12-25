---
status: ativo
resumo: "Convites, vínculo do dependente, idioma e unidades pelo assistente (`RF-IA-CONVERSA-010`): serviço e web"
---
# 2026-12-24: convites, membros e preferências pelo assistente

- Pedido: implementar todo o fluxo do assistente e deixar pendente só o teste com o modelo real ([prompt](../../98-prompt/2026-12-24-003-familia-pelo-assistente.md)). Esta é a frente 4 das que rodam em paralelo no módulo 04; `RF-IA-CONVERSA-010` no serviço e no web.
- Serviço: `create_invite`, `renew_invite`, `create_account_link_invite` e `update_my_preferences`. O convite vem com o cartão e o botão "Compartilhar convite", sem o link, que só é buscado no toque. O leitor de código só é oferecido no Android e no iPhone.
- Web: o botão "Compartilhar convite" só lê o link no toque e abre a janela de copiar; o cartão das preferências abre a tela delas; depois de cada ação, as outras telas leem de novo os dados, e o idioma e as unidades mudam na hora. Uma mensagem leva até 40 partes: em listas longas, os últimos botões ficam de fora.
- Convite recém-criado: a leitura da família pode chegar segundos depois do comando. O toque em "Compartilhar convite" lê de novo sozinho, uma vez, antes de dizer que falhou (achado 1 da revisão do PR 627).
- Decisões a revisar: DEC-1550 (o app diz a plataforma no cabeçalho `X-Client-Platform`), DEC-1551 (só idioma e unidades por enquanto), DEC-1552 (o assistente não substitui um convite de vínculo ainda válido) e DEC-1553 (o leitor de código fora das capturas do web).
- Fica para os apps nativos, no Mac: enviar o cabeçalho, abrir a folha de compartilhamento e o leitor, e devolver o alimento lido como cartão. O atalho para os Ajustes do iPhone espera um destino no contrato.
- Com as ferramentas por papel (PR 512), `create_invite` só é oferecida a quem administra a família.
- Teste com o modelo real: espera a AWS liberar o acesso.
- Faixa desta frente: DEC, DIV e PQ 1550 a 1559. Usadas: DEC-1550 a 1553 e DIV-1550.
