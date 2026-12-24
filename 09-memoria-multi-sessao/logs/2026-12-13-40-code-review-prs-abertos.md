---
status: ativo
resumo: "Code review dos PRs abertos (62, 64, 65, 66, 67, 68): 62, 64, 65 e 66 aprovados com correções nas branches; 67 e 68 ainda não; ordem de merge 62 → 65 → 64 → 66; proposta de CI que rode os testes de código ([ata](../08-governanca/atas-e-decisoes/2026-12-13-code-review-prs-abertos/README.md))"
---
# Iteração 40 · 2026-12-13 · Code review dos PRs abertos

Prompt: `98-prompt/2026-12-13-003-code-review-prs-abertos.md`. Ata: `08-governanca/atas-e-decisoes/2026-12-13-code-review-prs-abertos/`.

- Review separado dos PRs 62, 64, 65, 66, 67 e 68, focado em bugs e em travas para não repetir.
- Aprovados: 62, 64, 65 e 66. Não mergear ainda: 67 (rascunho, gate, 3 bugs médios) e 68 (Android com fakes de saúde em prod, sem stack CDK do `servico-saude`, datas em UTC).
- Correções empurradas nas branches: 62 `d28b990d`, 64 `ef4c0f46`, 65 `8c84b99b`/`d8a4f9e7`, 67 `c6cb958c`, 68 `7f08ea4e`; PR 62 atualizado com a main (`5af26010`).
- Ordem de merge: 62, 65, 64, 66; depois 67 e 68. A `main` tem ruleset que só deixa o responsável atualizá-la (bypass), então o merge depende dele.
- Achado transversal: nenhum workflow de CI roda testes de código (vitest, Gradle, swift test); proposta de `ci-codigo.yml`.
