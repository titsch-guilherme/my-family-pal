---
status: ativo
data: 2027-01-01
resumo: "ci-api-agente passa a rodar quando mudam os destinos do web-app ou os módulos escondidos de um ambiente, que um teste dele lê"
pedido: 98-prompt/2027-01-01-ci-do-assistente-e-os-modulos.md
---

# 2027-01-01: CI do assistente e os módulos de cada ambiente

- `navigation.test.ts` do api-agente compara os destinos do assistente com `codigo/pacotes/web-navigation` e com os `hiddenModules` de `codigo/infra/envs`. O filtro do `ci-api-agente` não olhava nenhum dos dois: uma mudança só neles passava na CI do PR e falharia no `deploy-dev`, como quase aconteceu no PR 1160.
- O filtro inclui a pasta `codigo/infra/envs` inteira, porque o teste lê `dev.ts` na `main` e `prod.ts` depois do PR 1160.
