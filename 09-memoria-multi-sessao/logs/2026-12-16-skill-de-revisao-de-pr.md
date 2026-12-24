---
status: ativo
resumo: "Skill de revisão de PR (DEC-600)"
---
# 2026-12-16: Skill de revisão de PR

- Pedido: trocar a thread única de revisão por uma skill, um log dentro de cada PR e uma thread nova por revisão ([prompt](../../98-prompt/2026-12-16-001-skill-de-revisao-de-pr.md), `DEC-600`).
- Skill [`/revisar-pr`](../../.claude/skills/revisar-pr/SKILL.md): reúne o que a thread de revisão fazia desde 2026-12-13, inclusive os defeitos que já passaram, e o gate por PR.
- Log em [`revisoes-de-pr/`](../../08-governanca/atas-e-decisoes/revisoes-de-pr/README.md), um arquivo por PR. Escolha da thread: arquivo versionado na branch do PR, e não só comentário, porque a thread seguinte começa sem histórico e precisa achar as pendências no repositório.
- O log é o último commit do PR, então a CI roda de novo depois dele. O merge em si não aparece no log.
- A autorização permanente de merge que o responsável deu à thread antiga **não** foi copiada para a skill: vale a regra 15 (ok por PR) até ele decidir.
