---
id: HU-BKO-USOIA
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente]
afeta: [web-admin-app, mcp-backoffice, api-agente]
atualizado: 2026-12-14
---

# historias-de-usuario — uso-do-assistente

Operadores: **Rafa** (administrador da plataforma) e **Bia** (suporte). Família: **Família de Guilherme**. Valores de exemplo; o teto padrão de partida é o do RNF-CUSTOS-006 (USD 3,00 por família por mês).

### RF-BKO-USOIA-001 — Ver os parâmetros de uso do assistente em vigor

**Como** operador, **quero** ver numa tela os limites de uso do assistente que valem agora, **para** saber o que está configurado antes de responder uma família ou mudar um valor.

- Origem: IA-P-17; ADR-0063 §7. Regras: `RN-BKO-USOIA-001`, `-002`.

```gherkin
Cenário: Tela de parâmetros
  Quando "Bia" abre "Uso do assistente" > "Teto e limites"
  Então vê o teto mensal padrão por família "USD 3,00"
  E vê os limites por pedido: 8 chamadas de ferramenta, 6 chamadas ao modelo, 60 segundos, 40 mil tokens de entrada, 1 repetição em erro temporário e 2 correções de proposta
  E vê, em cada valor, a faixa permitida, quem mudou por último e quando
  E vê quantas famílias têm exceção de teto

Cenário: Leitura não pode alterar
  Dado que "Bia" é do Suporte
  Então os valores aparecem sem o botão "Alterar"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Tela de parâmetros | agente, mcp | admin | admin | admin |
| C02 Leitura não pode alterar | agente, mcp | admin | admin | admin |

### RF-BKO-USOIA-002 — Alterar o teto mensal padrão por família

**Como** administrador da plataforma, **quero** mudar o teto mensal padrão sem depender de deploy, **para** ajustar o custo do assistente ao que as famílias realmente usam.

- Origem: IA-P-17 (pedido do responsável na r01 do módulo 04); RNF-CUSTOS-006. Regras: `RN-BKO-USOIA-002` a `-005`.

```gherkin
Cenário: Aumentar o teto
  Quando "Rafa" altera o teto padrão de "USD 3,00" para "USD 4,00" com o motivo "calibração após 30 dias"
  Então vê a prévia "vale a partir de agora para todas as famílias sem exceção; 12 famílias que estavam no limite voltam a usar o assistente"
  E ao confirmar com a passkey o novo teto passa a valer em até 1 minuto, sem deploy
  E a mudança entra na trilha com o valor anterior, o novo, o motivo e o canal

Cenário: Reduzir o teto
  Quando "Rafa" reduz o teto padrão para "USD 2,00"
  Então a prévia mostra quantas famílias já passaram do novo valor neste mês e ficarão sem o assistente até o primeiro dia do mês seguinte
  E só depois de confirmar a redução passa a valer

Cenário: Fora da faixa
  Quando "Rafa" informa "USD 0,00" ou um valor acima de "USD 20,00"
  Então vê "O teto precisa ficar entre USD 0,50 e USD 20,00" e nada muda

Cenário: A família não vê valor em dinheiro
  Dado que o teto foi alterado
  Então o app da família continua mostrando só o aviso do RF-IA-CONVERSA-012, sem valor nem moeda
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Aumentar o teto | agente, mcp | admin | admin | — |
| C02 Reduzir o teto | — | admin | admin | admin |
| C03 Fora da faixa | — | admin | admin | admin |
| C04 A família não vê valor em dinheiro | — | admin | admin | admin |

### RF-BKO-USOIA-003 — Definir uma exceção de teto para uma família

**Como** administrador da plataforma, **quero** dar a uma família um teto diferente do padrão, **para** resolver um caso de atendimento ou um teste sem mudar o valor de todo mundo.

- Origem: IA-P-17. Regras: `RN-BKO-USOIA-003`, `-004`, `-006`.

```gherkin
Cenário: Exceção com prazo
  Dado que "Rafa" está na ficha da "Família de Guilherme"
  Quando escolhe "Teto do assistente" > "Definir exceção", informa "USD 6,00" até "31/01/2027" e o motivo "caso 4821: família em teste do modo treino"
  Então a ficha mostra "Teto: USD 6,00 (exceção até 31/01/2027)"
  E a família volta a ter o assistente na hora, se estava no limite

Cenário: Fim da exceção
  Quando a data final passa
  Então a família volta ao teto padrão no dia seguinte
  E a trilha registra o fim da exceção como ação do sistema

Cenário: Remover antes do prazo
  Quando "Rafa" escolhe "Remover exceção" com motivo
  Então a família volta ao teto padrão na hora

Cenário: Suporte não define exceção
  Dado que "Bia" é do Suporte
  Então vê o teto e a exceção da família, sem os botões de alterar
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Exceção com prazo | agente, mcp | admin | admin | admin |
| C02 Fim da exceção | agente, mcp | admin | — | admin |
| C03 Remover antes do prazo | — | admin | — | admin |
| C04 Suporte não define exceção | — | admin | admin | admin |

### RF-BKO-USOIA-004 — Alterar os limites por pedido do agente

**Como** administrador da plataforma, **quero** ajustar os limites de tentativas e de passos por pedido, **para** calibrar o corte do agente pelo sinal de cortes, sem deploy.

- Origem: IA-P-25; ADR-0063 (§2, §3 e §7). Regras: `RN-BKO-USOIA-002`, `-005`, `-007`. Os valores de partida dependem da decisão da IA-P-25 no módulo 04.

```gherkin
Cenário: Ajustar um limite
  Quando "Rafa" altera "Chamadas de ferramenta por pedido" de 8 para 10 com motivo
  Então vê na prévia quantos pedidos dos últimos 7 dias pararam nesse limite (sinal SIN-IA-14)
  E ao confirmar com a passkey o novo valor vale para os próximos pedidos em até 1 minuto

Cenário: Faixa permitida
  Quando "Rafa" informa 0 ou 50 chamadas de ferramenta
  Então vê a faixa permitida do limite e nada muda

Cenário: Erro de permissão continua sem repetição
  Então a tela não oferece repetição para erro de permissão, validação, não encontrado ou conflito, porque o ADR-0063 fixa zero para esses casos
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ajustar um limite | agente, mcp | admin | admin | — |
| C02 Faixa permitida | agente, mcp | admin | admin | admin |
| C03 Erro de permissão continua sem repetição | agente, mcp | admin | admin | admin |

### RF-BKO-USOIA-005 — Ver o consumo do assistente por família

**Como** operador, **quero** ver quanto cada família usou do teto no mês, **para** responder "por que o assistente parou?" e decidir uma exceção.

- Origem: IA-P-17; sinais `SIN-IA-14` e `SIN-IA-15`. Regras: `RN-BKO-USOIA-008`.

```gherkin
Cenário: Na ficha da família
  Quando "Bia" abre a ficha da "Família de Guilherme"
  Então vê "Assistente: 82% do teto do mês", o teto que vale (padrão ou exceção), o dia em que o uso volta a zerar e se a família está no limite agora
  E vê os pedidos do mês encerrados por limite de passos, por limite

Cenário: Famílias perto do teto
  Quando "Bia" abre "Uso do assistente" > "Visão do mês"
  Então vê as famílias ordenadas pelo percentual do teto, com filtro "no limite" e "acima de 80%"
  E vê o custo total do mês e a média por família ativa, comparados com a meta de USD 1,00 do RNF-CUSTOS-006

Cenário: Sem conteúdo de conversa
  Então nenhuma tela de consumo mostra mensagens, fotos ou respostas do assistente, só contagens, tokens e custo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Na ficha da família | agente, mcp | admin | admin | admin |
| C02 Famílias perto do teto | agente, mcp | admin | admin | admin |
| C03 Sem conteúdo de conversa | agente, mcp | admin | admin | admin |

### RF-BKO-USOIA-006 — Histórico das mudanças de parâmetro e volta ao valor anterior

**Como** administrador da plataforma, **quero** ver quem mudou cada parâmetro e voltar a um valor anterior, **para** desfazer uma calibração ruim.

- Origem: IA-P-17 ("com registro de quem mudou"). Regras: `RN-BKO-USOIA-005`.

```gherkin
Cenário: Histórico
  Quando "Rafa" abre o histórico do teto padrão
  Então vê cada mudança com valor anterior, novo valor, operador, canal, motivo, data e hora

Cenário: Voltar ao valor anterior
  Quando "Rafa" escolhe "Voltar a 2,00" na linha do histórico que mudou o teto de "2,00" para "3,00", com motivo
  Então o fluxo é o mesmo de uma alteração: prévia, passkey e novo registro na trilha
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Histórico | — | admin | admin | admin |
| C02 Voltar ao valor anterior | agente, mcp | admin | — | admin |

### RF-BKO-USOIA-007 — Pausar e retomar o assistente de uma pessoa ou de uma família

**Como** administrador da plataforma, **quero** pausar o assistente de uma pessoa ou de uma família, com motivo e prazo, **para** conter abuso, custo fora da curva ou um incidente sem desligar o assistente de todo mundo.

- Origem: pedido do responsável (2026-12-14, DEC-500); ADR-0072 §2 e §4; `RNF-AGENTE-SEG-017`, `-018`. Regras: `RN-BKO-USOIA-002`, `-005`, `-009`. O que a pessoa vê: `RF-IA-CONVERSA-018`.

```gherkin
Cenário: Pausar uma família com prazo
  Dado que "Rafa" está na ficha da "Família de Guilherme"
  Quando escolhe "Assistente" > "Pausar", marca "Toda a família", informa até "20/12" e o motivo "caso 4907: pedidos em série recusados pelo serviço"
  E confirma com a passkey
  Então a ficha mostra "Assistente pausado até 20/12"
  E em até 1 minuto os membros da família veem o aviso de pausa

Cenário: Pausar só uma pessoa
  Quando "Rafa" pausa o assistente só de "Guilherme", sem data final
  Então só "Guilherme" fica sem assistente
  E a pausa aparece na lista "Pausas sem data" para revisão semanal

Cenário: Retomar antes do prazo
  Quando "Rafa" escolhe "Retomar" com motivo
  Então o assistente volta na hora para quem estava pausado

Cenário: Fim do prazo
  Quando a data final passa
  Então a pausa acaba sozinha
  E a trilha registra o fim como ação do sistema

Cenário: Vindo de um alerta
  Dado um alerta de segurança do assistente sobre uma pessoa (sinal SIN-IA-17)
  Quando "Rafa" abre o alerta
  Então vê as contagens que dispararam o alerta, sem conteúdo de conversa, e o atalho "Pausar esta pessoa"

Cenário: Suporte não pausa
  Dado que "Bia" é do Suporte
  Então vê se há pausa, até quando e o motivo, sem os botões de pausar e retomar
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Pausar uma família com prazo | agente, mcp | admin | admin | admin |
| C02 Pausar só uma pessoa | agente, mcp | admin | — | admin |
| C03 Retomar antes do prazo | agente, mcp | admin | — | admin |
| C04 Fim do prazo | agente | — | — | — |
| C05 Vindo de um alerta | — | admin | admin | — |
| C06 Suporte não pausa | — | admin | admin | admin |

### RF-BKO-USOIA-008 — Exigir confirmação a mais numa ferramenta do assistente

**Como** administrador da plataforma, **quero** passar a exigir confirmação, ou uma confirmação mais forte, numa ferramenta do assistente, **para** reagir rápido a um risco nela sem desligá-la e sem esperar um deploy.

- Origem: pedido do responsável (2026-12-14, DEC-500); ADR-0072 §3; `RNF-AGENTE-SEG-019`. Regras: `RN-BKO-USOIA-002`, `-005`, `-010`. Níveis: `RF-IA-LIMITES-004`.

```gherkin
Cenário: Subir o nível
  Dado que a ferramenta "log_food" não pede confirmação no contrato
  Quando "Rafa" escolhe "Exigir confirmação simples" até "31/12", com motivo, e confirma com a passkey
  Então em até 1 minuto o assistente passa a mostrar o cartão de confirmação antes de registrar
  E a lista de ferramentas mostra "log_food: confirmação simples (exigida pela equipe até 31/12; contrato: nenhuma)"

Cenário: Não dá para baixar
  Dado que "remove_member" exige confirmação reforçada no contrato
  Então a tela não oferece nível abaixo de "reforçada" para essa ferramenta

Cenário: Fim da exigência
  Quando "Rafa" retira a exigência, ou a data final passa
  Então a ferramenta volta ao nível do contrato
  E a trilha registra a volta

Cenário: Cartões que viraram rotina
  Quando "Rafa" abre "Assistente" > "Confirmações"
  Então vê, por ferramenta, a proporção de cartões confirmados em 30 dias (sinal SIN-IA-03)
  E as ferramentas com mais de 95% confirmados aparecem marcadas para revisão
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Subir o nível | agente, mcp | admin | admin | admin |
| C02 Não dá para baixar | agente, mcp | admin | admin | — |
| C03 Fim da exigência | agente, mcp | admin | — | — |
| C04 Cartões que viraram rotina | — | admin | admin | — |

