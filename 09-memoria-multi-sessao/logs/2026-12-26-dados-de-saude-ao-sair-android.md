---
status: ativo
data: 2026-12-26
resumo: "Sair da conta apaga da memória do app Android o que os adaptadores da Saúde guardavam da pessoa (DIV-2090)"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Dados de saúde da conta anterior no Android (DIV-2090)

- `HttpHealthStore` (treinos) e `HttpHealthGateway` (objetivos e medidas) vivem enquanto o app vive e guardavam quem é a pessoa e a família dela. `SessionDataCleanup` apagava o cache do aparelho, mas não essa memória.
- O que eles guardam fica agora num objeto por conta (`Kept`). Sair troca o objeto por um vazio, e cada operação escreve no objeto com que começou: uma resposta que chega depois da saída não traz a conta anterior de volta.
- A limpeza passa pelas portas (`HealthMembers.signedOut`, `HealthGateway.signedOut`), para valer também na variante mock. O histórico lido na execução e a contagem de avaliações salvas saem junto.
- É o mesmo defeito da DIV-1617 (iPhone, PR 797).
- O PR 540 (padrões de série) e o do relógio da série mexem no mesmo arquivo: quem entrar depois passa o que guardar para dentro de `Kept`.
