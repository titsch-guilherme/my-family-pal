---
status: ativo
data: 2027-01-02
resumo: "No site, recusar um app já permitido em outro aparelho não diz mais que recusou, e o prazo do pedido anda com a tela aberta (DIV-2880)"
pedido: 98-prompt/2027-01-02-pedido-permitido-em-outro-aparelho.md
---

# 2027-01-02: recusar um app já permitido em outro aparelho

- **Causa (`DIV-2880`):** o serviço dá a mesma resposta, `mcp-request-not-found`, para o pedido que acabou e para o que virou conexão. O site tratava as duas como recusa feita.
- **Conserto:** depois dessa resposta, o adaptador lê o acesso. O app que está conectado, ou ainda pedindo, não foi recusado. Sem conseguir ler, a tela diz que não concluiu, porque ninguém sabe. A lista é lida de novo em todos os casos, e o app aparece em "Apps conectados".
- **Prazo com a tela aberta:** a tela é desenhada de novo a cada minuto, sem outra leitura. O dia vira à meia-noite, e o app que passou das 24 horas aparece como parado em até um minuto.
