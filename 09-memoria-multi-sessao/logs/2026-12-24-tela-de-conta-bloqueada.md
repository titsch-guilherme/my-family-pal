---
status: ativo
---
# 2026-12-24: Tela de conta bloqueada (módulo 01)

- Pedido: escrever o requisito da tela "Sua conta está bloqueada", que a BKO-P-23 pedia ao módulo 01 ([prompt](../../98-prompt/2026-12-24-005-tela-de-conta-bloqueada.md)).
- `RF-IDF-AUTH-012`, `RN-IDF-AUTH-013` a `-015`, `FL-IDF-AUTH-06`, grupo `blocked` do catálogo e tela `ContaBloqueada` (em revisão). Nenhum app implementa a tela ainda.
- Perguntas para a rodada: IDF-P-33 (mostrar o motivo) e IDF-P-34 (dados guardados no aparelho).
- Ao aprovar: tirar o estado `bloqueada` da Login e a citação na matriz (DIV-1660), registrar as decisões e gerar as specs.
- Para quem implementar: no login, a recusa vem do gatilho do Cognito, com a mensagem "The account is blocked.", e não como `403`. Os apps já reconhecem "not invited" do mesmo jeito.
- Faixa de DEC, DIV e PQ: 1660 a 1669 (usadas PQ-1660, PQ-1661 e DIV-1660).
