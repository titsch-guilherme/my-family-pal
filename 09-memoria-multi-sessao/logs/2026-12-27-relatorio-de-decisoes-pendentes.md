---
status: ativo
data: 2026-12-27
resumo: "Relatório com 36 decisões pendentes; todas respondidas pelo Guilherme e registradas"
pedido: 98-prompt/2026-12-27-relatorio-de-decisoes-pendentes.md
atualizado: 2026-12-27
---
# 2026-12-27: Relatório de decisões pendentes

- **Confirmadas:** DEC-2101, 2171, 2291 e 2309.
- **Decisões novas dele:** DEC-2350 (nota geral e nome antigo no Android esperam o assistente) e DEC-2351 (exercício sem grupo muscular se prova por teste de tela e captura no Android e no iPhone).
- **Escolha diferente da recomendada:** corrigir a ferramenta de auditoria antes de fechar o web e o serviço da Saúde, em vez de aceitar a exceção da DEC-2340 (DIV-2088). A DEC-2340 ainda não está na `main`; a thread "Fechar o web e o serviço da Saúde" a registra já com essa escolha.
- **PR 618:** fechar. A thread "Fechar a Saúde no Android" fecha e guarda a branch `claude/modulo-03-som-descanso`.
- **As outras 28:** às 12:50 UTC ele confirmou que valem na opção recomendada.
  - Decisões confirmadas: DEC-2102, 2133 e 2254. Novas: DEC-2353 (rodada do PR 873 e ordem dos PRs de aparelho), 2354 (tamanho do PR 911) e 2355 (24 textos do módulo 08).
  - Perguntas respondidas: PQ-215, 349, 1264 a 1268, 1520, 1531, 1533, 2290 e 2291. A PQ-050 (validação jurídica) foi encerrada: às 12:52 UTC ele mandou remover essa dependência (`DEC-2356`).
  - Divergências decididas: DIV-1254, 2107, 2125, 2185, 2187 e 2224 ("porção" nas três plataformas).
- **Registradas pela thread dona, porque ainda não estão na `main`:** a exceção das 10 capturas de "Excluir conta" com senha no Android (`DEC-2214`, no PR 925, com o ok do Guilherme em cartão às 12:28 UTC), DIV-2330 (igualar o iPhone ao Android) e a rodada r38 do 01 (DIV-2198, 3 itens aprovados).
- **Mudam requisito ou protótipo aprovado, então esperam a próxima rodada do módulo:** no 01, PQ-215; no 03, DIV-2107, 2185, 2187, PQ-1533, 2290 e 2291, e a DEC-2351; no 04, PQ-1520 e 1531; no 08, PQ-1268 e DIV-1254.
