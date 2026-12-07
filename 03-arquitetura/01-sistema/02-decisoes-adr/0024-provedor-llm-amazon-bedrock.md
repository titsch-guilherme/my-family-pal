---
id: ADR-0024
status: proposto
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, 02-requisitos-nao-funcionais/01-sistema/custos]
afeta: [api-agente, codigo/infra]
atualizado: 2026-12-07
---

# ADR-0024 — Provedor de LLM: Amazon Bedrock (proposto)

> **Decisão adiada (2026-12-07):** retomar ao iniciar a implementação do `api-agente`; ver `09-memoria-multi-sessao/decisoes-adiadas.md`. O responsável aceitou só as **metas de custo do LLM** (PQ-038: meta US$ 1,00/família/mês, teto US$ 3,00 — RNF-CUSTOS-006) e decidiu que a **inferência fica na região primária `us-east-1` por enquanto** (PQ-053, [ADR-0002](0002-regiao-aws-primaria.md)). A escolha entre laço de agente próprio e framework (PQ-046) também foi adiada. Até lá, este ADR é só a proposta registrada.

## Contexto

- O assistente é central (AI Native) e trata dados pessoais e, às vezes, de saúde.
- Preferência por serviços gerenciados AWS, custo por uso e isolamento por conta/ambiente.
- A escolha do provedor é pergunta em aberto do responsável; este ADR registra a proposta para decisão.

## Decisão (proposta)

Usar **Amazon Bedrock** na conta de cada ambiente, com acesso por **IAM** (sem chaves de API), **Amazon Bedrock Guardrails** e logs/métricas no CloudWatch. O modelo específico **não é fixado aqui**: o `api-agente` isola a chamada ao modelo atrás de uma interface própria, e a escolha (e troca) do modelo é configuração, validada pelo conjunto de avaliação do assistente (`06-qualidade`).

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| API direta de um fornecedor de modelo | Acesso imediato a novos modelos e recursos | Chave de API como segredo; novo operador de dados (contrato/LGPD); guardrails a construir; faturamento separado |
| Google Vertex AI / Azure OpenAI | Catálogos amplos | Segunda nuvem para operar e auditar |
| Modelo aberto autohospedado | Controle total dos dados | GPU com custo fixo; incompatível com scale-to-zero e equipe pequena |

## Consequências

- (+) Dados ficam na conta/região; IAM por ambiente; custo por token sem custo fixo; vários fornecedores de modelo sem novo contrato.
- (−) Disponibilidade de modelos varia por região. Com a região primária `us-east-1` ([ADR-0002](0002-regiao-aws-primaria.md)) o catálogo é o mais amplo; a inferência fica na região primária (PQ-053) e perfis de inferência entre regiões só entram com decisão explícita.
- (−) Cotas de throughput por conta precisam ser acompanhadas e, se necessário, ampliadas.
- Perguntas: modelo(s) inicial(is) e o próprio provedor (adiados com este ADR); região e inferência entre regiões respondidas (PQ-067, PQ-053: `us-east-1`); orçamento por família respondido (PQ-038).
