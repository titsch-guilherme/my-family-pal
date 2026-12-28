---
status: ativo
resumo: "Cardápio passo a passo, ajuste por barra com o impacto no dia e ingredientes no diário: r34 do 02 aprovada em 2026-12-27 (DEC-2360, ADR-0092); requisitos no PR da rodada, código ainda por fazer"
---
# 2026-12-27: Cardápio passo a passo e ingredientes no diário

- Pedido do Guilherme, com seis partes: ingredientes no diário, barra no registro, impacto no dia ao ajustar o cardápio, montagem passo a passo, gerador que muda o flexível e não a porção, e "Gerar cardápio" como atalho.
- **Escrito:** `RF-ALI-CARDAPIO-015` a `-017`, `RF-ALI-DIARIO-018` e `-019`, com casos de teste e matriz; `RN-ALI-CARDAPIO-019` a `-022`, `RN-ALI-DIARIO-021` e `-022`; o componente `Slider` (em revisão); os protótipos `Cardapio`, `Diario` e `AdicionarAlimento`; o ADR-0092 (proposto).
- **Mudou um aprovado:** o `RF-ALI-CARDAPIO-014` passa a manter 1 porção e a mexer só no flexível, com o limite no triplo; volta para aprovação.
- **Perguntas:** ALI-P-58 a 65 (PQ-2360 a 2367), cada uma com recomendação; os protótipos seguem a recomendação.
- `design_status.py verificar` acusa as três telas por dependerem do `Slider`, que está em revisão. Resolve com a aprovação dele; o PR só abre depois disso.
- **Falta:** o código, na ordem serviço, web, Android e iPhone (ADR-0092). Os textos novos entram no catálogo com o código. As capturas do 02 não foram tocadas (PR 913).
- **r33, 2026-12-27 13:18 UTC:** Guilherme aprovou ALI-P-58, 59, 60, 62, 63, 64 e 65 e o ADR-0092; recusou a ALI-P-61 e a tela `Cardapio`, com ajustes; 19 itens ficaram sem decisão. Registrado sem propagar.
- **Ajustes para a r34:** no registro, qualquer ingrediente pode ser tirado ou mudado, sem mexer no cardápio (`RF-ALI-DIARIO-019`, C09 a C13); "Copiar do dia anterior" no passo a passo (`RF-ALI-CARDAPIO-016`, C14 a C17); "gerando" com a cena da apresentação dos módulos e frases (`RF-ALI-CARDAPIO-018`, `RN-ALI-CARDAPIO-023`, quatro cenas novas no `ModuleScene`). Pergunta nova: ALI-P-66 (PQ-2368).
- `revisao_requisitos.py`: tela rejeitada e refeita que continua em `3-aprovado/` sumia da rodada como já aprovada; agora pede decisão de novo (nos outros módulos nada muda).
- O ADR-0092 já previa a quantidade por ingrediente no registro e não mudou.
- **r34, 2026-12-27 13:45 UTC:** Guilherme aprovou os 24 itens ("Aprovar a r34 inteira"). Registrado e propagado (DEC-2360): RFs em `aprovado`, `Slider` em `3-aprovado`, ADR-0092 aprovado, perguntas decididas (DIV-2360, só o registro na linha), pacote do 02 com as três telas, matriz de E2E e specs dos RFs novos e do `RF-ALI-CARDAPIO-014`.
- **Exceção (DEC-2361), 2026-12-27 14:02 UTC:** Guilherme aceitou o PR 934 com o registro do `RF-ALI-CARDAPIO-014` a revalidar até o código mudar.
- **r35, proposta em 2026-12-27:** `RF-ALI-CARDAPIO-019` (limpar o dia) e `-020` (descartar o cardápio), `RN-ALI-CARDAPIO-024` e `-025`, cinco estados novos na tela `Cardapio`. Junto, o texto da DEC-2363 ("Comi o planejado" só sem registro: `RN-ALI-DIARIO-007`, `RF-ALI-DIARIO-006` C06; DIV-2362) e o da DEC-2362 (um prato por refeição: `RN-ALI-CARDAPIO-003` e `-021`; DIV-2361). Aprovada pelo Guilherme em 2026-12-27 16:20 UTC (DEC-2364). Faltam os contratos dos dois comandos e o código.
- **2026-12-28:** o PR 934 (r34) entrou na `main`. O PR dos documentos da r35 leva o C06 do `RF-ALI-DIARIO-006` ao registro de validação ainda sem teste; a prova entra com o código de cada plataforma. Depois dele, nesta ordem: serviço; diário no web; cardápio no web, com limpar e descartar de ponta a ponta; montagem passo a passo no web. O Android e o iPhone seguem em threads próprias.
- **Serviço, 2026-12-28:** o gerador muda o ingrediente flexível, do mínimo ao triplo, e mantém 1 porção; `PreviewMenuDay` calcula o dia do passo a passo e o ajuste de uma refeição sem gravar; `GenerateWeeklyMenu` recebe o plano montado; o registro do diário guarda os ingredientes. A ferramenta do assistente para limpar e descartar muda textos do web, por isso os dois comandos vão no PR do cardápio no web. **Exceção (DEC-2366), 01:56 UTC:** Guilherme aceitou o PR do serviço e o do cardápio no web com o `RF-ALI-CARDAPIO-014` a revalidar nos celulares.
- Para a próxima rodada do 02 (revisão do PR 961): C01, C02 e C05 do `RF-ALI-DIARIO-006` ainda planejam dois itens no mesmo jantar; a DEC-2362 diz um prato por refeição.
