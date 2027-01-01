---
status: ativo
data: 2027-01-01
resumo: "Rodada r45 do 03 aprovada por delegação e confirmada pelo Guilherme: SAU-P-52 e 54 a 58, mais o registro da faixa baixa do descanso (DEC-2413)"
pedido: 98-prompt/2027-01-01-rodada-r45-da-saude.md
---

# 2027-01-01: rodada r45 da Saúde, aprovada por delegação

- **Só registro:** a forma baixa do `RestTimer` (`DEC-2413`, confirmada pelo Guilherme em 2026-12-30) entra no README e na prévia. Nenhum app muda.
- **Muda o que a pessoa vê:** seis perguntas, cada uma com a recomendação: "Cancelar" em "Excluir objetivo" (`SAU-P-52`), aviso acima do cartão "Continuar" (`SAU-P-54`), cartão com a letra em 200% (`SAU-P-55`), busca do treino com o celular deitado (`SAU-P-56`), rótulo do descanso que não cabe (`SAU-P-57`) e pergunta antes de descartar em "Editar objetivo" (`SAU-P-58`).
- **Estados novos:** `avisoComTreino` e `editarDescartar` em Objetivos; `trocarBuscaDeitada` em ExecucaoTreino.
- A `SAU-P-53` saiu: nenhum toque leva ao resumo com a opção sem linha embaixo.
- A regra do aviso está no `SessionBar`, não no `Snackbar`, para não obrigar a conferir de novo telas de todos os módulos.
- **Medido no iPhone:** o aviso fica 18 pt acima do cartão no celular e 6 pt na tela larga.
- A r44 é de outra thread (menu lateral); esta usa o número r45.
- **Decisão:** o coordenador aprovou os sete itens na opção recomendada, em 2027-01-01 06:26 UTC, por delegação do Guilherme (03:44 UTC), e o Guilherme confirmou às 12:09 UTC ("Aprovados", no chat do projeto; `DEC-2762`). Duas condições: no cartão em 200%, "Continuar" segue tocável e lido pelo leitor de tela; no descanso, o tempo segue visível. As duas valem na regra, e o cartão do Android e o do iPhone já são um botão só, lido com "Continuar".
- Os cenários novos entram como `pendente` nos registros de validação; quem faz o código troca as linhas pelos testes.
- **Código junto (`DEC-2761`):** o PR 1159 leva também o Android, o web e o iPhone. Assim os cenários novos entram com os testes, sem exceção. É decisão do coordenador, a revisar pelo Guilherme.
- No Android, leva também a inicial inteira nos filtros de pessoa (`DIV-2673`) e o aviso acima do botão no resumo já salvo, com letra grande.
