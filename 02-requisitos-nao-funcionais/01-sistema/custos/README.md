---
id: RNF-CUSTOS
status: aprovado
deriva_de: [00-visao, 02-requisitos-nao-funcionais/README]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-24
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---
# custos

## Descrição

O produto começa com poucos usuários; o custo de infraestrutura deve acompanhar o uso e tender a zero sem uso (serverless/on-demand, decisão 4 da iteração 4). O custo de LLM é o item variável mais relevante e precisa de teto por família. Contas AWS separadas por ambiente permitem orçamento por conta. Orçamento aprovado (PQ-068): **dev US$ 40/mês e prod US$ 50/mês**; os custos fixos inevitáveis são aceitos (PQ-069); custo de LLM com meta de US$ 1 e teto de US$ 3 por família/mês aceitos (PQ-038). Arquitetura em `03-arquitetura/01-sistema/07-infraestrutura/`.

## Requisitos

| ID | Requisito | Métrica | Meta (proposta) | Verificação | Componentes | Status |
|---|---|---|---|---|---|---|
| RNF-CUSTOS-001 | O custo ocioso (sem tráfego) deve tender a zero | USD/mês por ambiente sem tráfego, excluindo itens fixos inevitáveis (zona Route 53, WAF, KMS) | Ambiente `dev` <= USD 10/mês ocioso; `prod` ocioso <= USD 30/mês, sempre dentro do orçamento mensal de RNF-CUSTOS-009 (a soma dos fixos inevitáveis aceitos mais o variável não pode ultrapassá-lo; se o ocioso previsto de um ambiente ficar acima do orçamento, o orçamento vence e o item é reavaliado) | Revisão mensal no Cost Explorer; teste de "ambiente ocioso" por 7 dias | todos | proposto |
| RNF-CUSTOS-002 | Nenhum recurso com custo por hora fixo sem aprovação (ex.: NAT Gateway, instâncias dedicadas, bancos provisionados sempre ligados) | Lista de recursos fixos aprovados | 0 recursos fora da lista aprovada | Política em IaC (policy-as-code) e revisão de PR | infra, servicos-cqrs, api-agente | proposto |
| RNF-CUSTOS-003 | Cada conta AWS deve ter orçamento mensal e alertas | Alertas AWS Budgets | Alertas em 50%, 80% e 100% do orçamento real e 100% previsto, por conta; e-mail para o responsável | Verificação em IaC; teste de disparo | infra | proposto |
| RNF-CUSTOS-004 | Detecção de anomalia de custo | AWS Cost Anomaly Detection | Alerta quando gasto diário > 2x a média de 7 dias e > USD 5 | Configuração em IaC | infra | proposto |
| RNF-CUSTOS-005 | Recursos devem ter tags de custo (`env`, `component`, `owner`) | % de recursos com tags | 100% dos recursos que aceitam tags | Regra AWS Config/lint de IaC | infra | proposto |
| RNF-CUSTOS-006 | O custo de LLM por família ativa deve ter teto | USD/família/mês (tokens de entrada + saída) | Meta USD 1,00/família ativa/mês; teto USD 3,00/família/mês (aceitos, PQ-038), configurável, com degradação (modelo menor ou mensagem de limite) ao atingir | Métrica de tokens por família; relatório mensal; teste de limite | api-agente | proposto |
| RNF-CUSTOS-007 | Telemetria e logs devem ter retenção e amostragem para controlar custo | Retenção; taxa de amostragem de traces | Logs: 14 dias em `dev`, 30 dias em `prod` (auditoria segue [privacidade-e-conformidade](../privacidade-e-conformidade/README.md)); traces com amostragem 100% em `dev`, 10% em `prod` (erros 100%) | Configuração em IaC | todos | proposto |
| RNF-CUSTOS-009 | Orçamento mensal por ambiente (PQ-068, `DEC-1653`) | USD/mês por conta AWS | `dev` USD 40/mês; `prod` USD 50/mês (alertas de RNF-CUSTOS-003 calculados sobre estes valores) | AWS Budgets em IaC; revisão mensal | infra | proposto |
| RNF-CUSTOS-010 | Custos fixos inevitáveis aceitos (PQ-069) | Lista de itens fixos | Zona Route 53, WAF, KMS, Secrets Manager e similares aceitos desde que listados, dentro do orçamento e sem outros recursos fixos (RNF-CUSTOS-002) | Revisão da lista a cada mudança de IaC | infra | proposto |
| RNF-CUSTOS-011 | Dashboard de monitoramento de custos (PQ-038) | Painel | Custo por ambiente, por serviço/componente (tags de RNF-CUSTOS-005) e de LLM por família (tokens e USD, % do teto) visíveis num painel no backoffice ou num app de infra (local a definir, ver perguntas); atualização diária | Painel versionado em IaC/código; revisão mensal | infra, web-admin-app, api-agente | proposto |
| RNF-CUSTOS-012 | Tarefas, calendário e lembretes baratos por família | Custo AWS mensal por família ativa (estimativa, a medir em dev) | <= US$ 0,05 no uso comum; <= US$ 0,20 com um tablet sempre aberto no quadro; nenhum recurso de custo fixo além das chaves KMS | Medição por tag em dev com carga simulada; revisão mensal | servicos-cqrs, infra | aprovado |
| RNF-CUSTOS-008 | Cada feature nova com custo variável deve declarar a estimativa por usuário ativo | Campo na ficha da capacidade | Estimativa registrada antes de aprovar | Revisão de PR | todos | proposto |

## Cenários de qualidade

### Cenário 1: ambiente sem uso
- Fonte: ambiente `dev` sem tráfego por uma semana.
- Resposta: fatura abaixo do limite, sem recursos fixos fora da lista.
- Medida: RNF-CUSTOS-001/002.

### Cenário 2: família com uso intenso do assistente
- Fonte: família envia centenas de mensagens num dia.
- Resposta: ao atingir o teto, assistente informa o limite e não gera novo custo; alerta interno.
- Medida: RNF-CUSTOS-006.

## Estratégia de verificação

AWS Budgets, Cost Explorer, Cost Anomaly Detection; métrica própria de tokens por família no `api-agente`; policy-as-code no CI de IaC; relatório mensal em `08-governanca`.

## Componentes afetados

`api-agente` (maior custo variável), `servicos-cqrs` (modo de capacidade do banco), `codigo/infra`, observabilidade (retenção).

## Perguntas em aberto

- ~~Orçamento mensal por ambiente~~: resolvido (PQ-068): dev US$ 40, prod US$ 50. Se o prod ocioso previsto (RNF-CUSTOS-001) não couber em US$ 50 com WAF/KMS/Route 53, o responsável precisa ajustar uma das metas (nova pergunta registrada no relatório).
- O dashboard de custos (RNF-CUSTOS-011) fica no backoffice (`web-admin-app`) ou num app de infra separado?
- Modelo de monetização (assinatura?) define o teto de custo LLM por família?
- ~~Itens fixos aceitos~~: aceitos (PQ-069), ver RNF-CUSTOS-010.
