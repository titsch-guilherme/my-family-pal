---
id: ADR-0002
status: proposto
deriva_de: [02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, 02-requisitos-nao-funcionais/01-sistema/desempenho, 02-requisitos-nao-funcionais/01-sistema/custos]
afeta: [api-agente, servicos-cqrs, codigo/infra, 06-integracoes]
atualizado: 2026-12-07
---

# ADR-0002 — Região AWS primária

## Contexto
Todos os recursos regionais (compute, dados, identidade, eventos, LLM) precisam de uma região primária. O produto trata dados de saúde (dados pessoais sensíveis na LGPD), a documentação é em português e o público inicial provável é o Brasil (não confirmado). Alguns recursos de borda **obrigatoriamente** ficam em `us-east-1` (certificados ACM e web ACL do CloudFront, certificado do domínio próprio do Cognito).

## Decisão (proposta; **pergunta em aberto** para o responsável)
Usar **`sa-east-1` (São Paulo)** como região primária para dados e compute, e **`us-east-1`** somente para recursos globais/edge obrigatórios. A SCP de regiões permite apenas essas duas. Não há multi-região ativa no início (RTO/RPO a definir no RNF de disponibilidade).

## Alternativas consideradas
| Critério | `sa-east-1` | `us-east-1` |
|---|---|---|
| Latência para usuários no Brasil | ~10-30 ms | ~110-150 ms por ida e volta (impacta API e streaming do assistente) |
| Residência de dados / LGPD | Dados no Brasil; sem transferência internacional | Transferência internacional (art. 33) exige base legal, cláusulas e transparência na política de privacidade |
| Preço | Mais caro (ex.: API Gateway HTTP API US$ 1,59/M vs US$ 1,00/M; Lambda, DynamoDB e CloudWatch também acima) | Mais barato |
| Serviços e recursos novos | Chegam depois. Ex.: Lambda Web Functions ainda não disponível; AgentCore chegou em mai/2026, Runtime v2 ainda não listado | Primeiro a receber tudo |
| Modelos no Bedrock | Catálogo menor; alguns modelos só via inferência entre regiões (o prompt, com possíveis dados de saúde, sai do país) | Catálogo mais amplo |
| Operação | Edge em `us-east-1` de qualquer forma (duas regiões no IaC) | Uma região só |

Também considerada: `us-east-1` agora e migrar depois — rejeitada porque migrar dados e identidade (User Pool do Cognito não se move entre regiões; usuários teriam de ser migrados) é caro.

## Consequências
- Com `sa-east-1`: menor latência e narrativa de conformidade mais simples; custo por requisição ~30-60% maior (irrelevante no volume inicial, onde o custo é dominado por tokens de LLM); alguns recursos novos ficam indisponíveis por meses.
- A escolha do modelo de LLM precisa respeitar a residência: se o modelo desejado não estiver em `sa-east-1`, decidir explicitamente se a inferência entre regiões é aceitável (pergunta para [`06-integracoes`](../06-integracoes/README.md) e RNF de privacidade).
- O IaC trata região como parâmetro por ambiente; trocar antes do lançamento é barato, depois não.
- Perguntas em aberto: público-alvo geográfico; aceitação de inferência de LLM fora do Brasil.
