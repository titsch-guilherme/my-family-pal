---
status: ativo
data: 2027-01-01
resumo: "Rodada r46 do 03, aprovada pelo Guilherme: SAU-P-59 (busca sem resultado durante o treino) e SAU-P-60 (nota do treino no resumo já salvo)"
pedido: 98-prompt/2027-01-01-rodada-r46-da-saude.md
---

# 2027-01-01: rodada r46 da Saúde

- **Aprovada pelo Guilherme em 2027-01-01 às 20:48 UTC**, num cartão da thread "Fechar a Saúde no Android" ("Aprovar as duas"); registro na `DEC-2765`. Nenhum app mudou ainda. Duas perguntas, cada uma com a recomendação escrita nas regras, nos cenários e no protótipo.
- `SAU-P-59` (`DIV-2762`): só a frase "Nenhum exercício com esse nome" abaixo do campo, nos três apps. O texto já existe no catálogo.
- `SAU-P-60` (`PQ-2840`, no PR 1223): a nota geral aparece, só para leitura, no resumo do treino já salvo. O limite: esse resumo só abre por "Abrir resumo", no assistente (`RN-SAU-EXECUCAO-018`), então quem salva pelo próprio resumo continua sem reler a nota.
- **Estados do protótipo:** `trocarBuscaVazia` em ExecucaoTreino; cartão "Nota do treino" em `jaSalvo`, `jaSalvoMarcado` e `jaSalvoAtualizado`. `jaSalvoLivre` desenha o treino sem nota.
- **Só registro:** a `DIV-2299` está corrigida, porque a tabela de mensagens já tem o texto da `DEC-2293`.
- Revistas e fora da rodada, por já estarem corrigidas: DIV-1322, 2107, 2117, 2185, 2187, 2417, 2418, 2610, 2615, 2633, 2635, 2638, 2653, 2654, 2731 e 2739.
- Falta: o código dos três apps com os testes; os registros de validação de `RF-SAU-EXECUCAO-005`, `-006` e `-017` precisam ser revalidados.
