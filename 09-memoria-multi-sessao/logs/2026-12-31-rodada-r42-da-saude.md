---
status: ativo
data: 2026-12-31
resumo: "Rodada r42 do 03 proposta: SAU-P-43 a 51, com regras, cenários e quatro telas; aprovada pelo Guilherme em 2026-12-31"
pedido: 98-prompt/2026-12-31-rodada-r42-da-saude.md
---

# 2026-12-31: rodada r42 da Saúde, aprovada em 2026-12-31

- **Nove perguntas** (`SAU-P-43` a `SAU-P-51`), 28 itens ao todo: cada decisão muda a regra, os cenários e a tela dela. Tudo escrito para a resposta recomendada, com a marca "[sugestão SAU-P-NN]". Aprovada em 2026-12-31 (log 2026-12-31-rodadas-r42-r37-r55-aprovadas.md).
- **Telas:** `deitado` em ExecucaoTreino e `buscaDeitada` em BibliotecaExercicios desenham o celular deitado em 800 x 360, em qualquer tamanho escolhido na página; `variasMudancas` em ResumoTreino; "Voltar" e `arquivado` em Objetivos.
- **Deitado em 200% (SAU-P-47):** visto no iPhone 18 Pro Max, "Pular descanso" fica cortado embaixo e rolar não resolve. A regra passou a dizer que, sem espaço, a faixa rola com o conteúdo. A página foi gerada de novo antes de o Guilherme responder.
- **Barra do teclado (DIV-2448):** cabe no 03. A `RN-APP-TELA-008` (00) não muda; muda a `RN-SAU-EXECUCAO-004`, com a exceção escrita nela. O texto do Field ficou como está de propósito: mudar um componente comum tira a aprovação dele e obriga a conferir de novo telas de todos os módulos.
- **Texto trocado sem pergunta:** a tabela de mensagens ainda tinha "O treino mudou depois desta sessão."; agora traz o texto da `SAU-P-39`, que já está nos três apps (DIV-2299).
- **Já resolvidas no código, a fechar no registro em outro PR:** DIV-2111, DIV-2185 e os dois textos da DIV-2187.
- **Não entrou na rodada:** DIV-520 (o web mostra "kg" ao corrigir uma série no resumo, mesmo com libras). É defeito, sem decisão a tomar.
- **Depois do ok:** registrar sem propagar, propagar com o sim dele, trocar as marcas, levar a faixa baixa da `DEC-2413` ao README do RestTimer e só então abrir o trabalho nos apps.
