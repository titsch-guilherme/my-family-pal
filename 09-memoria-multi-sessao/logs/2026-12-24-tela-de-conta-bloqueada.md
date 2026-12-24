---
status: ativo
resumo: "Tela de conta bloqueada (`RF-IDF-AUTH-012`): requisito, textos e protótipo aprovados na r33 do 01; falta implementar"
---
# 2026-12-24: Tela de conta bloqueada (módulo 01)

- Pedido: escrever o requisito da tela "Sua conta está bloqueada", que a BKO-P-23 pedia ao módulo 01 ([prompt](../../98-prompt/2026-12-24-005-tela-de-conta-bloqueada.md)).
- `RF-IDF-AUTH-012`, `RN-IDF-AUTH-013` a `-015`, `FL-IDF-AUTH-06`, grupo `blocked` do catálogo e tela `ContaBloqueada` (aprovada). Nenhum app implementa a tela ainda.
- r33 aprovada em 2026-12-24 17:20 UTC: a tela não mostra o motivo (IDF-P-33) e os dados do aparelho são apagados (IDF-P-34). O estado `bloqueada` saiu da Login (DIV-1660).
- Carimbos: Login e ContaBloqueada (DIV-1660) e catálogo de textos (DIV-1661, soma com o grupo `shopping`). O `RF-IDF-AUTH-006` foi revalidado sem impacto. O `ART-DADOS-EXEMPLO` segue com o PR 554.
- Falta implementar no web, depois no Android e no iPhone.
- Para quem implementar: no login, a recusa vem do gatilho do Cognito, com a mensagem "The account is blocked.", e não como `403`. Os apps já reconhecem "not invited" do mesmo jeito.
- Faixa de DEC, DIV e PQ: 1660 a 1669 (usadas PQ-1660, PQ-1661, DIV-1660 e DIV-1661).
