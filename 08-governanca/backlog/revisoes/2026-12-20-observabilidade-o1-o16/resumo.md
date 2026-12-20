---
status: registrado
deriva_de: [08-governanca/backlog/revisoes/2026-12-20-observabilidade-o1-o16/decisoes.json]
afeta: [08-governanca/atas-e-decisoes/2026-12-13-implementacao-observabilidade.md]
atualizado: 2026-12-20
---

# Rodada própria: observabilidade O1 a O16 (2026-12-20)

Revisor: **Guilherme**, exportado às 19:36 UTC. Pedida no P10 da revisão de pendências do open-items.

- **Aprovados como estão (15):** O1 a O12 e O14 a O16. A ata de 2026-12-13 passou a `aprovado`.
- **Mudado (1):** O13. Em vez de adiar os adaptadores Firebase, fazer o setup do Crashlytics no Android e no iOS, com os projetos Firebase de dev e prod que já existem (comentário do Guilherme). O Firebase Performance segue adiado.

Próximo passo: trabalho novo de implementação (Crashlytics nos dois apps, dev e prod, passando pelo `SanitizingTelemetry` do O12 e com o UUID de instalação do O14), a ser distribuído pelo coordenador. A PQ-088 continua aberta nas partes que não são o Crashlytics.
