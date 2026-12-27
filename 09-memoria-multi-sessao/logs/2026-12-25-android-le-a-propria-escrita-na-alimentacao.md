---
status: ativo
resumo: Android espera a versão gravada em Alimentos, Receitas, Cardápio e Início (ADR-0078, DIV-1723)
---
# 2026-12-25: Android lê a própria escrita na alimentação

- Achado: na jornada 02/01 do Android, depois de "Adicionar ao catálogo da família", a lista ficou sem o item em 1 de 9 rodadas. O app recarregava na hora e 1 s depois, sem mandar `versions`.
- Correção (DIV-1723): `NutritionApi`, em `:core:networking`, guarda as versões que cada comando da alimentação devolve e as manda nas leituras dos mesmos tipos de documento (`nutrition/read-scopes.json`, copiado em `NutritionReadScopes` e conferido por teste). Usam-no Alimentos, Receitas, Cardápio e Início. É o que a web faz desde o PR 556.
- Ao excluir um alimento ou uma receita, a tela de detalhe, já saindo, não é mais relida: com a versão, a resposta seria "não encontrado".
- `Adr0078FoodsTest` falha com o `HttpFoodsGateway` da main e passa com o novo.
- O iPhone recebe a mesma correção no PR dele, com a mesma DIV.
- **Falta:** a jornada 02/01 no emulador com este código.
