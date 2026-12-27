# 2026-12-26 — Conta bloqueada na reautenticação (DIV-2143)

Pedido do coordenador (05:20 UTC), resumido:

> DIV-2143, achada na revisão do 827: no Android, se a pessoa reautentica com outra conta e essa outra está bloqueada pelo backoffice, o app encerra a sessão da conta atual, mostra "Sua conta está bloqueada" e apaga os dados locais, inclusive treino não enviado. Decido, a revisar: na reautenticação, isso conta como falha e a sessão se mantém. Corrija num PR pequeno depois do 827, com teste. A mudança no FL-IDF-AUTH-06 é de requisito: prepare uma rodada curta com o texto novo, e eu aprovo pela delegação do Guilherme.
