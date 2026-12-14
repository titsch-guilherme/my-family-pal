# Corpos de comando gerados pelos apps

Cada arquivo `<Comando>.<plataforma>.json` é o corpo que o app envia para uma sessão de exemplo fixa: o teste do
gateway HTTP do app gera o corpo e falha se ele for diferente do arquivo (para atualizar, o teste explica como), e o
teste `rf-sau-execucao-contrato.test.ts` do `servico-saude` passa cada arquivo pelo comando de verdade. Assim, um
corpo que os apps montam e o serviço recusa não chega à `main` (cr01 SAU-001 e SAU-017).

- `body`: o corpo sem `familyId`, como o app envia.
- `expect.setCount`: séries que o serviço deve contar como feitas.
