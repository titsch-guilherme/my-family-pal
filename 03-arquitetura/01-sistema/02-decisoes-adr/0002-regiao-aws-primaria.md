---
id: ADR-0002
status: aprovado
deriva_de: [00-visao/proposta-de-valor, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, 02-requisitos-nao-funcionais/01-sistema/desempenho, 02-requisitos-nao-funcionais/01-sistema/custos]
afeta: [api-agente, servicos-cqrs, codigo/infra, 06-integracoes]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07): aprovado com a mudança para us-east-1 (PQ-067)
---

# ADR-0002 — Região AWS primária

## Contexto
Todos os recursos regionais (compute, dados, identidade, eventos, LLM) precisam de uma região primária. Alguns recursos de borda **obrigatoriamente** ficam em `us-east-1` (certificados ACM e web ACL do CloudFront, certificado do domínio próprio do Cognito).

A proposta original (iteração 05) recomendava `sa-east-1` (São Paulo) porque o público inicial provável era o Brasil. Na revisão de 2026-12-07 o responsável definiu:

- **Mercado primário: EUA; Brasil secundário** (PQ-001). O responsável mora nos EUA.
- **Região primária: `us-east-1`** (PQ-067, revisão deste ADR).
- **Inferência do LLM na região primária por enquanto** (PQ-053).

## Decisão
Usar **`us-east-1` (N. Virginia)** como **única região** de dados, compute, identidade, eventos e edge em todas as contas de workload. A SCP `region-allowlist` permite apenas `us-east-1` (com `NotAction` para serviços globais). Não há multi-região ativa no início (RTO/RPO no RNF de disponibilidade).

A inferência do LLM (Bedrock/AgentCore, se o ADR-0024 for confirmado) roda em `us-east-1`; perfis de inferência entre regiões só com decisão explícita (PQ-053).

## Alternativas consideradas
| Critério | `us-east-1` (escolhida) | `sa-east-1` (proposta original) |
|---|---|---|
| Latência para o mercado primário (EUA) | Baixa na costa leste, ~60-80 ms na costa oeste | ~110-150 ms por ida e volta |
| Latência para o Brasil (secundário) | ~110-150 ms por ida e volta (aceitável; edge do CloudFront ajuda nos estáticos) | ~10-30 ms |
| Residência de dados | Dados nos EUA; para usuários brasileiros é transferência internacional (LGPD art. 33) | Dados no Brasil |
| Preço | Mais barato (ex.: API Gateway HTTP API US$ 1,00/M vs US$ 1,59/M) | ~30-60% mais caro |
| Serviços e recursos novos | Primeiro a receber (Lambda Web Functions, AgentCore Runtime v2, catálogo completo do Bedrock) | Chegam depois |
| Operação | Uma região só (edge e workload juntos) | Duas regiões no IaC |

Também considerada: `us-east-1` agora e `sa-east-1` depois para usuários brasileiros — fica para quando o Brasil justificar (multi-região ou célula por país), porque o User Pool do Cognito não se move entre regiões e a migração de dados e usuários é cara.

## Consequências
- **Uma região só:** edge (ACM, WAF do CloudFront) e workload ficam em `us-east-1`; o IaC continua tratando região como parâmetro por ambiente, mas o bootstrap do CDK é numa única região.
- **Residência de dados nos EUA.** Para usuários brasileiros, o tratamento passa a ser **transferência internacional** na LGPD (art. 33): exige base legal, mecanismo de transferência (ex.: cláusulas-padrão) e transparência na política de privacidade — ver [`privacidade-e-conformidade`](../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md). Validação jurídica adiada (PQ-050).
- **Menores:** por ser mercado primário, valem **COPPA** e leis estaduais dos EUA sobre dados de crianças e adolescentes, além do ECA/LGPD para o Brasil (PQ-147; ver RNF de privacidade).
- **LLM:** sem inferência entre regiões por padrão; o modelo escolhido precisa estar disponível em `us-east-1` (catálogo mais amplo; risco baixo). Provedor ainda adiado (ADR-0024).
- **Custo:** preços de tabela da documentação (cotados em `us-east-1`) passam a valer diretamente; sai a ressalva de "região mais cara".
- **Latência no Brasil:** API e streaming do assistente ficam ~110-150 ms mais lentos para usuários brasileiros; se as metas do [RNF de desempenho](../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md) não forem atendidas no Brasil, reavaliar (célula regional ou cache).
- Perguntas respondidas: PQ-001 (público), PQ-053 (inferência na região primária), PQ-067 (região).
