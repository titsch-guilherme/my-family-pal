---
status: ativo
data: 2027-01-01
resumo: "Rodada r45 do 03 proposta: SAU-P-52 e 54 a 58, mais o registro da faixa baixa do descanso (DEC-2413)"
pedido: 98-prompt/2027-01-01-rodada-r45-da-saude.md
---

# 2027-01-01: rodada r45 da Saúde, proposta

- **Só registro:** a forma baixa do `RestTimer` (`DEC-2413`, confirmada pelo Guilherme em 2026-12-30) entra no README e na prévia. Nenhum app muda.
- **Muda o que a pessoa vê:** seis perguntas, cada uma com a recomendação: "Cancelar" em "Excluir objetivo" (`SAU-P-52`), aviso acima do cartão "Continuar" (`SAU-P-54`), cartão com a letra em 200% (`SAU-P-55`), busca do treino com o celular deitado (`SAU-P-56`), rótulo do descanso que não cabe (`SAU-P-57`) e pergunta antes de descartar em "Editar objetivo" (`SAU-P-58`).
- **Estados novos:** `avisoComTreino` e `editarDescartar` em Objetivos; `trocarBuscaDeitada` em ExecucaoTreino.
- A `SAU-P-53` saiu: nenhum toque leva ao resumo com a opção sem linha embaixo.
- A regra do aviso está no `SessionBar`, não no `Snackbar`, para não obrigar a conferir de novo telas de todos os módulos.
- **Falta medir:** o aviso com o cartão no iPhone, no MacBook Air.
- A r44 é de outra thread (menu lateral); esta usa o número r45.
