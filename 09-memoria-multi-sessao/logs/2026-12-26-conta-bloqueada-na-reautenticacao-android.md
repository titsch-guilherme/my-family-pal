---
status: ativo
data: 2026-12-26
resumo: "Android: reautenticar com outra conta bloqueada não encerra a sessão atual (DIV-2143)"
pedido: 98-prompt/2026-12-26-003-conta-bloqueada-na-reautenticacao.md
atualizado: 2026-12-26
---
# 2026-12-26: Conta bloqueada na reautenticação do Android (DIV-2143)

- Na reautenticação, a recusa por bloqueio não diz de qual conta é. O app trata como falha e mantém a sessão e os dados locais.
- Se a conta bloqueada for a atual, o próximo pedido a um serviço responde `account-blocked` e a tela aparece como antes.
- Depende do PR 827 (mesmo arquivo) e da rodada r36 do 01, que muda `RN-IDF-AUTH-013` e `FL-IDF-AUTH-06`.
- Rodada r36 aprovada pelo coordenador em 2026-12-26 05:23 UTC, pela delegação do Guilherme. **A revisar pelo Guilherme.**
