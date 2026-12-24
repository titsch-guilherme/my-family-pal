---
status: ativo
---
# 2026-12-24: Testes do Android na CI

- Pedido: rodar na CI os testes de todos os módulos do Android ([prompt](../../98-prompt/2026-12-24-003-testes-do-android-na-ci.md)). Thread na nuvem, PR 518.
- **`ci-app-android.yml` (novo):** testes JVM de `:app`, `:core:*` e `:feature:*`, `verifyArchitecture` e build `devDebug`, nos PRs que tocam o app, os contratos ou os catálogos de `_artefatos`, e em todo push na `main`.
- **`scripts/check-tests-ran.sh` (novo):** falha se um módulo com testes não deixou resultado.
- **Estado da `main` (`2ef794e5`):** nenhum teste quebrado; 2.303 testes, rodados na nuvem com JDK 25.
- **PRs seguintes:** entradas das tarefas de teste (532), resumo do treino no Android 11 a 13, achado pelo Lint (536), e Android Lint na CI.
- **Lint:** 15 erros antigos em 8 módulos ficaram nos `lint-baseline.xml`: `BoxWithConstraints` sem uso (7) e textos ou idioma lidos sem acompanhar a mudança de configuração (8). Corrigir ao mexer na tela, porque pede captura nova.
- O `android-release` não mudou.
- **Na `main` (mesmo dia):** a `ci-app-android` só roda no push que toca os caminhos do filtro dos PRs, e o grupo de concorrência deixou de ser por commit: uma execução roda e só a mais nova espera. A que está rodando não é cancelada, para que merges seguidos não impeçam que alguma termine. O `android-release` tem gatilho e grupo próprios e não mudou.
