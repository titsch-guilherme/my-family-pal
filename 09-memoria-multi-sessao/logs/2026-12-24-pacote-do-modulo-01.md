---
status: ativo
resumo: "Módulo 01, pacote antigo, parte 1: 214 de 214 cenários ligados a um estado ou declarados sem captura, itens de roteiro das telas de senha, dados de exemplo do módulo e DEC-1661. Faltam protótipos e textos, que vão em rodada."
---
# 2026-12-24: Pacote do módulo 01, parte 1

- O roteiro de captura ganhou 18 itens das telas do login por e-mail e senha (`LoginComSenha`, `CriarConta`, `CodigoEmail`, `EsqueciSenha`, `TrocarSenha`, `PerfilAdulto`). Elas ainda não existem nos apps: o item diz o que capturar quando existirem, e o `web.rota` entra com o código.
- Cada cenário sem captura está em `cenarios_sem_estado`, e cada estado sem captura em `estados_sem_captura`, com o motivo (DEC-1661, a revisar).
- `dados-de-exemplo/01-identidade-e-familia.json`: respostas das 9 consultas que as telas usam, válidas contra o contrato. O `ART-DADOS-EXEMPLO` foi recarimbado (DIV-1662, DEC-054) e segue aprovado: só entrou o arquivo do 01, tirado das telas aprovadas.
- Faltam para o `pronto 01`, numa rodada para o responsável: README da `Login` sem os RFs de senha e de teste, estados que desenham o mesmo, 12 textos fora do catálogo e 5 telas ou fluxos anteriores a uma mudança do RF.
