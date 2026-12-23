---
id: RN-BKO-USOIA
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente]
afeta: [web-admin-app, mcp-backoffice, api-agente]
atualizado: 2026-12-14
---

# regras-de-negocio — uso-do-assistente

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-BKO-USOIA-001 | **Quais parâmetros:** teto mensal padrão por família; exceção de teto por família; os limites por pedido do ADR-0063 (chamadas de ferramenta, chamadas ao modelo, duração, tokens de entrada, repetições em erro temporário, correções de argumento e de proposta). Os casos em que o ADR-0063 fixa zero tentativa (permissão, validação, não encontrado, conflito) não são parâmetros. | IA-P-17; ADR-0063 | RF-BKO-USOIA-001, RF-BKO-USOIA-004 |
| RN-BKO-USOIA-002 | **Quem altera:** só o Administrador da plataforma; Suporte e Leitura consultam; o Curador não vê. Alterar é ação irreversível no sentido do `RN-BKO-ACESSO-*`: pede passkey e motivo. |; BKO-P-22 | RF-BKO-USOIA-002, RF-BKO-USOIA-003, RF-BKO-USOIA-004 |
| RN-BKO-USOIA-003 | **Unidade e faixa do teto:** o teto é em dólares por família por mês (custo de LLM, como no RNF-CUSTOS-006), entre USD 0,50 e USD 20,00; valor de partida USD 3,00. A família nunca vê o valor, só o aviso do `RF-IA-CONVERSA-012`. | RNF-CUSTOS-006; | RF-BKO-USOIA-002, RF-BKO-USOIA-003 |
| RN-BKO-USOIA-004 | **Quando vale:** a mudança vale em até 1 minuto, sem deploy, para o mês corrente. Subir o teto devolve o assistente na hora às famílias que estavam no limite; baixar deixa sem assistente, até o primeiro dia do mês seguinte, as famílias que já passaram do novo valor, e a prévia mostra quantas são antes de confirmar. O mês é o do calendário no fuso de referência do RF-IA-CONVERSA-012. | IA-P-17; RF-IA-CONVERSA-012 | RF-BKO-USOIA-002, RF-BKO-USOIA-003 |
| RN-BKO-USOIA-005 | **Registro:** cada mudança (inclusive a volta a um valor anterior e o fim automático de uma exceção) entra na trilha com valor anterior, novo valor, operador ou "sistema", canal, motivo e data e hora. | IA-P-17; `RN-BKO-AUDIT-001` | RF-BKO-USOIA-002, RF-BKO-USOIA-003, RF-BKO-USOIA-004, RF-BKO-USOIA-006 |
| RN-BKO-USOIA-006 | **Exceção por família:** tem valor, motivo e data final opcional; sem data final, aparece na lista de exceções para revisão mensal. Uma família tem no máximo uma exceção. Quando a exceção acaba, vale o teto padrão do momento. | | RF-BKO-USOIA-003 |
| RN-BKO-USOIA-007 | **Faixas dos limites por pedido:** chamadas de ferramenta 1 a 20; chamadas ao modelo 1 a 12; duração 10 a 120 s; tokens de entrada 5 mil a 100 mil; repetições em erro temporário 0 a 2; correções 0 a 3. Fora da faixa, o `api-agente` rejeita a leitura e usa o valor padrão do repositório (ADR-0063 §7). | ADR-0063 §7; | RF-BKO-USOIA-004 |
| RN-BKO-USOIA-008 | **Consumo:** vem dos eventos do agente (`turn.completed` e `turn.limited`, sinais `SIN-IA-15` e `SIN-IA-14`), agregados por família e por mês. Nunca mostra conteúdo de conversa (IA-P-12, `RN-BKO-VISAO-*`). Ver o consumo de uma família é leitura registrada na trilha, como abrir a ficha. | ADR-0053; `sinais.json` | RF-BKO-USOIA-005 |
| RN-BKO-USOIA-009 | **Pausa do assistente:** por pessoa ou por família inteira, com motivo obrigatório e data final opcional; uma pessoa ou família tem no máximo uma pausa ativa. Só o Administrador da plataforma pausa e retoma, com passkey (`RN-BKO-USOIA-002`); Suporte e Leitura veem a pausa e o motivo. Vale em até 1 minuto, também para o MCP de membros (`RN-IA-MCP-001`). Pausas sem data aparecem numa lista para revisão semanal. A família vê só o aviso do `RF-IA-CONVERSA-018`, nunca o motivo. Nesta fase, nenhum alerta pausa sozinho (`PQ-349`). | ADR-0072 §2 e §4; DEC-500; IA-P-31 | RF-BKO-USOIA-007 |
| RN-BKO-USOIA-010 | **Confirmação a mais por ferramenta:** o nível só sobe em relação ao contrato (`none` < `simple` < `reinforced`); o nível condicional do contrato só pode virar `reinforced`. Tem motivo e data final opcional; ao terminar, vale o contrato. Baixar abaixo do contrato não existe na tela nem na API: exige mudar o contrato, com revisão e deploy. A tela mostra, por ferramenta, a proporção de cartões confirmados em 30 dias e marca para revisão as com 20 ou mais cartões e mais de 95% confirmados (`RNF-AGENTE-QUAL-005`). | ADR-0072 §3 e §5; DEC-500 | RF-BKO-USOIA-008 |
