---
status: ativo
---
# 2026-12-24: Testes do Android na CI

- Pedido: rodar na CI os testes de todos os módulos do Android ([prompt](../../98-prompt/2026-12-24-003-testes-do-android-na-ci.md)). Thread na nuvem, PR 518.
- **`ci-app-android.yml` (novo):** testes JVM de `:app`, `:core:*` e `:feature:*`, `verifyArchitecture` e build `devDebug`, nos PRs que tocam o app, os contratos ou os catálogos de `_artefatos`, e em todo push na `main`.
- **`scripts/check-tests-ran.sh` (novo):** falha se um módulo com testes não deixou resultado.
- **Estado da `main` (`2ef794e5`):** nenhum teste quebrado; 2.303 testes, rodados na nuvem com JDK 25.
- **Fica a fazer:** Android Lint (`lintDevDebug`) na CI. O `android-release` não mudou.
