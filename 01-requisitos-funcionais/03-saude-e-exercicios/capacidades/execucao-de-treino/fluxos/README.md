---
id: FL-SAU-EXECUCAO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# fluxos — execucao-de-treino

Design: [`02-fazer-treino-guiado`](../../../../../05-design/fluxos/3-aprovado/saude-e-exercicios/02-fazer-treino-guiado/README.md).

### FL-SAU-EXECUCAO-01 — Fazer um treino guiado

- Ator principal: o membro (ou o responsável pelo dependente).
- Requisitos: RF-SAU-EXECUCAO-001 a -008, -011, -012, -016.
- Gatilho: "Iniciar treino" no plano ou num treino.

**Caminho feliz**
0. O app abre a execução parada no exercício tocado, com "Iniciar treino". "Iniciar treino" no plano pula este passo.
1. O app abre a execução no primeiro exercício: barra de progresso (um segmento por exercício), nome, 1RM estimado da última vez, Chip "Descanso 1:30", tabela de séries com os valores sugeridos e a série atual em destaque.
2. O usuário confere carga e repetições e toca em "Registrar série".
3. A série fica feita; o painel de descanso aparece com contagem regressiva, "−15 s", "+15 s" e "Pular descanso".
4. No fim do descanso, a próxima série fica pronta. Repete 2 e 3.
5. Depois da última série, o app avança para o próximo exercício.
6. Depois da última série do treino, o app vai para a última página da execução, o resumo (`FL-SAU-EXECUCAO-02`, DEC-560). "Concluir treino", no rodapé do último exercício, leva à mesma página.

**Alternativos**
- A1 — toca num segmento da barra: vai para aquele exercício.
- A2 — na tela: "Pular exercício"; no menu do exercício: "Trocar", "Adicionar exercício", "Superset", "Som do fim do descanso".
- A3 — superset: depois da série do primeiro, vai direto ao segundo sem descanso.
- A4 — sai da execução pelo "Voltar": a sessão continua em andamento; o plano mostra a faixa "Treino em andamento · Continuar".
- A5 — desliza para o lado ou usa "Anterior" e "Próximo": troca de exercício; depois do último, o resumo.
- A6 — toca no relógio: pausa os dois relógios; "Retomar" ou registrar uma série continua.
- A7 — ajusta o descanso e toca em "Usar {tempo} sempre": vale para as próximas séries da sessão.
- A8 — toca no nome do exercício: vê o detalhe e volta à mesma série.
- A9 — exercício por contagem regressiva: toca em "Iniciar contagem", 5 s de preparo, e a série se registra sozinha no fim; o descanso começa.
- A10 — exercício por cronômetro: toca em "Iniciar cronômetro" e, ao terminar, em "Concluir série".

**Erros**
- E1 — app fechado ou sem rede: `FL-SAU-EXECUCAO-03`.

### FL-SAU-EXECUCAO-02 — Conferir o resumo e salvar

- Requisitos: RF-SAU-EXECUCAO-007, -008.

**Caminho feliz**
1. A última página da execução mostra o nome do treino, duração, volume, séries e recordes, o mapa muscular e os exercícios com as séries.
2. Opcional: escreve uma nota geral; marca "Atualizar o treino com essas mudanças" e/ou "Usar as cargas de hoje como alvo".
3. Toca em "Salvar treino": Snackbar "Treino salvo"; volta ao plano com o próximo dia em destaque. "Voltar" não reabre o treino salvo.

**Alternativos**
- A1 — desliza para a direita, toca num segmento ou em "Voltar ao treino": volta ao exercício, sem perder nada.
- A3 — toca numa série: corrige carga ou repetições ali mesmo.
- A4 — com séries por fazer, "Salvar treino" pede confirmação.
- A2 — "Descartar": confirmação simples; nada fica.

### FL-SAU-EXECUCAO-03 — Retomar sessão interrompida

- Requisitos: RF-SAU-EXECUCAO-009.

**Caminho feliz**
1. Ao abrir o app com uma sessão em andamento, a execução reabre no mesmo ponto.
2. Se a sessão está sem atividade há 6 horas, o app pergunta "Concluir com o que foi registrado" ou "Descartar".

**Erros**
- E1 — sem rede ao salvar: Snackbar "Treino salvo no aparelho"; o dia mostra "Não sincronizado" até o envio.
