---
id: ADR-0095
status: aprovado
deriva_de: [DEC-2530, DEC-2531, ADR-0024, ADR-0052, DEC-1001, DEC-1004, 02-requisitos-nao-funcionais/02-por-componente/api-agente (RNF-AGENTE-SEG-015, RNF-AGENTE-CUSTOS-001 a -003), 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade (RNF-PRIV-009)]
afeta: [api-agente, codigo/infra]
atualizado: 2026-12-30
---

# ADR-0095 — Modelo do assistente pela API da Anthropic, com a identidade da função e o filtro do Bedrock à parte

> A direção é do responsável (`DEC-2530`): API direta da Anthropic, só em `dev`. O desenho abaixo foi aprovado por ele em 2026-12-30 (`DEC-2531`). Nada está ligado: `dev` segue configurado no Bedrock até a conta da Anthropic existir.

## Contexto

- A conta `mfp-dev` não consegue chamar nenhum modelo do Bedrock. Toda chamada responde `Error 002: Access to Bedrock models is not allowed for this account`, também com modelos que têm cota (Nova, Llama, GPT OSS, Ministral e Qwen, testados em 2026-12-28). A AWS negou em definitivo a cota do Claude Haiku 5.5, e o chamado sobre o bloqueio da conta segue sem resposta.
- A Claude Platform on AWS, que manteria o acesso e a cobrança na AWS, recusou o cadastro da conta em 2026-12-28.
- O filtro de conteúdo (Bedrock Guardrails) funciona na mesma conta quando é chamado à parte, por `ApplyGuardrail`.
- O modelo escolhido, Claude Haiku 5.5, é o mesmo nos dois provedores.

## Decisão

1. **O provedor é configuração.** `MODEL_PROVIDER` aceita `bedrock` e `anthropic`. A porta do modelo e o laço (ADR-0052) não mudam: entra um adaptador para a Messages API ao lado do adaptador da Converse. Voltar ao Bedrock é trocar a configuração do ambiente.
2. **Sem chave guardada.** A função pede à AWS um token assinado que diz qual é a sua role (`sts:GetWebIdentityToken`) e o troca na Anthropic por um token curto (*Workload Identity Federation*). A role só pode pedir token para `https://api.anthropic.com`, e a regra na Anthropic aceita só a role do chat daquele ambiente. Os quatro ids da conta da Anthropic ficam na configuração; não são segredo.
3. **O mesmo filtro, chamado por nós.** O Guardrails confere o pedido antes de ele ir ao modelo e a resposta antes de ela chegar à pessoa, em partes: a primeira de até 200 caracteres, as seguintes de até 1.000. Se o filtro falhar, a resposta não sai. O serviço não sobe sem o filtro fora de `local` e `test`.
4. **Só nos Estados Unidos.** Toda chamada leva `inference_geo: "us"`, posto pelo adaptador por último, para nenhuma configuração o trocar. Mantém a `DEC-1001`, com 10% a mais no preço.
5. **Só `dev`.** Em `prod`, o provedor continua o Bedrock, ainda bloqueado, até a retenção zero estar confirmada com a Anthropic, que passa a ser um novo operador de dados.

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| Esperar o Bedrock | Sem prazo, e a cota do modelo escolhido foi negada em definitivo. O chamado do bloqueio continua aberto, em paralelo |
| Claude Platform on AWS | Era a primeira escolha do responsável; a AWS recusou o cadastro da conta |
| Outra conta da AWS | O contrato da AWS não permite usar outra conta para contornar um limite |
| Vertex AI ou migrar para o Google Cloud | Segunda nuvem para operar, e há relatos da mesma cota zero para o Claude em contas novas |
| Chave de API no Secrets Manager | Um segredo de longa duração para guardar e trocar; a troca de identidade o dispensa |
| GPT-6 Luna, no mesmo preço de tabela | Nota menor nos testes públicos e outro adaptador para escrever. Fica como plano B se o Haiku não passar na avaliação do assistente |

## Consequências

- (+) O assistente pode ser testado com um modelo de verdade em `dev` sem depender da AWS.
- (+) O laço, as ferramentas, os limites e as telas não mudam.
- (−) Novo operador de dados: as conversas de `dev` passam pela Anthropic, com a retenção padrão dela. Até a retenção zero, só contas de teste e da equipe.
- (−) O filtro à parte acrescenta idas à AWS em cada resposta, e o texto chega à pessoa em pedaços maiores. O efeito no tempo do primeiro texto só pode ser medido com o modelo ligado.
- (−) As métricas do modelo saem do CloudWatch: uso e erros ficam nos registros do serviço e no console da Anthropic. O painel mostra os gráficos do modelo só com o Bedrock.
- (−) Uma cobrança a mais para acompanhar, fora do AWS Budgets. O teto por família (`RNF-CUSTOS-006`) continua contado pelo serviço.

## Relação com outros ADRs

**Substitui**, em `dev`, o provedor do ADR-0024. **Complementa** o ADR-0052 (segundo adaptador da porta do modelo). Mantém a `DEC-1001`; a exceção de regiões da `DEC-1004` continua valendo para o filtro.

## Referências

- [Workload Identity Federation com a AWS](https://platform.claude.com/docs/en/manage-claude/wif-providers/aws)
- [Condições de `sts:GetWebIdentityToken`](https://docs.aws.amazon.com/service-authorization/latest/reference/list_sts.html)

## Perguntas em aberto

- Retenção zero com a Anthropic, condição para `prod`.
