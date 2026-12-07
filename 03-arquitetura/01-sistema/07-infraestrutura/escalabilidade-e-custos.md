---
id: ARQ-INFRA-CUSTOS
status: proposto
deriva_de: [98-prompt/2026-12-07-001-initial-review.md (item 4.2), 02-requisitos-nao-funcionais/01-sistema/custos, 02-requisitos-nao-funcionais/01-sistema/escalabilidade, 02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia]
afeta: [api-agente, servicos-cqrs, landing-page, web-app, web-admin-app, codigo/infra]
atualizado: 2026-12-07
---

# Escalabilidade horizontal e custo tendendo a zero sem uso

O responsável pediu (item 4.2): priorizar **escalabilidade horizontal**, **serviços gerenciados** e serviços cujo **custo vai a zero quando não são usados**. Este documento traduz isso em princípios, um catálogo de serviços por camada e uma lista dos custos fixos escondidos que derrubam a meta. Decisão em [ADR-0005](../02-decisoes-adr/0005-serverless-first-e-rede-sem-vpc.md).

Preços citados são de tabela em `us-east-1`, consultados em 2026-12-07, só para ordem de grandeza; `sa-east-1` costuma ser mais cara (ex.: API Gateway HTTP API US$ 1,59 vs US$ 1,00 por milhão). Recalcular quando a região for decidida ([ADR-0002](../02-decisoes-adr/0002-regiao-aws-primaria.md)).

## 1. Princípios

1. **Pague por requisição, não por hora.** Um recurso cobrado por hora (instância, NAT, ALB, cluster, banco provisionado) só entra com ADR justificando por que a alternativa por uso não serve.
2. **Sem estado no compute.** Funções e containers não guardam sessão em memória; estado fica em DynamoDB/S3 (ou na sessão gerenciada do AgentCore). Isso permite escalar horizontalmente sem afinidade.
3. **Escala por concorrência, não por tamanho.** Escalar = mais execuções em paralelo (Lambda, AgentCore), não máquinas maiores.
4. **Assíncrono onde der.** Commands que disparam efeitos (projeções, notificações, convites) publicam eventos; consumidores leem de filas SQS com retentativa e DLQ. Picos viram fila, não erro.
5. **Proteja o que cobra por uso.** Escala infinita também é custo infinito: limites de concorrência reservada por função, throttling no API Gateway, rate limit no WAF, cotas por usuário no assistente (tokens de LLM são o maior custo variável) e alarmes de orçamento.
6. **Sem VPC por padrão.** Ver [`contas-e-isolamento.md`](contas-e-isolamento.md#5-isolamento-de-rede).
7. **Ambientes não produtivos podem desligar o que é opcional** (Synthetics, Config, Security Hub, logs de acesso), configurado por ambiente no IaC.
8. **Custo visível por componente.** Tags obrigatórias (`component`, `env`) ativadas como *cost allocation tags*; Budgets e Cost Anomaly Detection por conta ([ADR-0011](../02-decisoes-adr/0011-metricas-alertas-e-dashboards.md)).

## 2. Catálogo de serviços por camada

| Camada | Serviço escolhido | Modelo de cobrança | Custo ocioso | Como escala | Alternativa descartada (motivo) |
|---|---|---|---|---|---|
| DNS | Route 53 | US$ 0,50/zona/mês + consultas (ALIAS para CloudFront grátis) | ~US$ 0,50 por zona | Gerenciado | - |
| Certificados | ACM público | Gratuito | 0 | - | - |
| Borda / CDN | CloudFront (plano flat-rate Free ou pay-as-you-go) | Free: US$ 0 até 1 M req e 100 GB/mês por distribuição; PAYG: por GB e requisição, com cota gratuita mensal | 0 | Global, gerenciado | - |
| Funções de borda | CloudFront Functions | Incluídas no plano; centavos por milhão no PAYG | 0 | Global | Lambda@Edge (mais caro e lento para reescrita simples) |
| Firewall | AWS WAF | Incluído no plano flat-rate; PAYG: US$ 5/web ACL + US$ 1/regra + US$ 0,60/M req | 0 no plano; ~US$ 10-15/mês por ACL no PAYG | Gerenciado | Shield Advanced (US$ 3.000/mês) |
| Estáticos | S3 | Por GB e requisição | Centavos | Ilimitado | Amplify Hosting (ok, mas menos controle de roteamento por path) |
| Identidade | Cognito (Essentials ou Lite) | 10 mil MAU grátis (login direto e social, inclui Google); depois por MAU | 0 | Gerenciado | Auth0/Clerk (custo e dados fora da AWS) |
| API | API Gateway HTTP API | US$ 1,00/milhão (us-east-1) | 0 | Gerenciado (cotas por conta/região) | ALB (US$ ~16/mês fixo); REST API (US$ 3,50/milhão, só onde precisar de streaming) |
| Compute CQRS | Lambda arm64 | US$ 0,20/milhão + US$ 0,0000133334/GB-s; cota gratuita de 1 M req e 400 mil GB-s/mês (da organização) | 0 | Concorrência por função | Fargate, EKS, App Runner: ver [`analise-compute-microsservicos.md`](analise-compute-microsservicos.md) |
| Compute agente | Bedrock AgentCore Runtime (ou Lambda com streaming) | Por segundo: vCPU ativa + memória da sessão | 0 | MicroVM por sessão | Fargate (custo fixo) |
| LLM | Amazon Bedrock on-demand | Por token | 0 | Cotas de tokens por minuto | *Provisioned throughput* (custo por hora alto) |
| Eventos | EventBridge (barramento por ambiente) | US$ 1/milhão de eventos | 0 | Gerenciado | Kafka/MSK (custo fixo alto) |
| Filas | SQS | US$ 0,40/milhão (1 M grátis) | 0 | Gerenciado | - |
| Orquestração (se precisar) | Step Functions Express ou Lambda durable functions | Por execução/transição | 0 | Gerenciado | - |
| Dados (padrão) | DynamoDB on-demand, tabela por serviço | Por requisição + US$ 0,25/GB-mês | Centavos | Partições automáticas | DynamoDB provisionado (custo fixo) |
| Dados relacionais (exceção) | Aurora Serverless v2 com mínimo 0 ACU + RDS Data API | Por ACU-hora + armazenamento | ~0 com pausa automática; retomar leva ~15 s (30 s+ após 24 h) | Vertical por ACU + réplicas | Aurora/RDS provisionado; mínimo 0,5 ACU ≈ US$ 43/mês |
| Arquivos de usuário | S3 + URLs pré-assinadas | Por GB e requisição | Centavos | Ilimitado | - |
| Configuração e flags | SSM Parameter Store Standard; AppConfig | Gratuito / por configuração recebida | 0 | - | - |
| Segredos | SSM SecureString; Secrets Manager quando houver rotação | Gratuito / US$ 0,40 por segredo | ~US$ 0-2 | - | - |
| Observabilidade | CloudWatch, X-Ray/OTel | Por GB, métrica, alarme | Baixo (ver ADR-0011) | - | Ver [`08-observabilidade-e-feature-toggles`](../08-observabilidade-e-feature-toggles/README.md) |
| Mensageria externa (notificações futuras) | Não usada para convites: o link é compartilhado pelo share nativo do OS (ADR-0023). Se houver notificações, candidatos: SES, AWS End User Messaging | Por mensagem | 0 | - | Ver [`06-integracoes`](../06-integracoes/README.md) |

## 3. Edge: CloudFront flat-rate

Desde novembro de 2025 o CloudFront tem planos de preço fixo que incluem CDN, WAF, proteção DDoS, Route 53 (se a zona estiver na mesma conta), ingestão de logs no CloudWatch, CloudFront Functions e créditos de S3, **sem cobrança por excedente**.

| Plano | Preço | Requisições/mês | Transferência/mês | Comportamentos de cache |
|---|---|---|---|---|
| Free | US$ 0 | 1 M | 100 GB | 5 |
| Pro | US$ 15 | 10 M | 50 TB | 10 |
| Business | US$ 200 | 125 M | 50 TB | 50 |

Restrições relevantes: 1 distribuição e 1 domínio apex por plano; no máximo **3 planos Free por conta**; exige web ACL associada; *rule groups* próprios do WAF e logs em tempo real não são suportados; contas no AWS Free Tier não são elegíveis; políticas de origin request personalizadas só a partir do Business (usar as gerenciadas, como `AllViewerExceptHostHeader`).

Proposta: cada ambiente usa 2 planos Free (distribuição principal e backoffice). Ao passar de ~70% da cota de requisições da distribuição principal, migrar para Pro (US$ 15). Requisições bloqueadas pelo WAF não contam na cota. Comparação: no PAYG, só o WAF custaria ~US$ 10-15/mês por distribuição.

## 4. Custos fixos escondidos e como evitamos

| Item | Custo fixo aproximado (us-east-1) | Como evitamos |
|---|---|---|
| NAT Gateway | ~US$ 33/mês por AZ + US$ 0,045/GB + IPv4 público | Lambda fora da VPC; se houver VPC, gateway endpoints (grátis) para S3/DynamoDB |
| Application Load Balancer | ~US$ 16/mês + LCU (US$ 20-30 com IPv4) | API Gateway HTTP API cobrado por requisição |
| IPv4 público | US$ 3,65/mês por IP | Sem EC2/ALB/NAT; IPv6 onde houver |
| VPC interface endpoints | ~US$ 7,30/mês por AZ por endpoint | Sem VPC por padrão |
| Aurora mínimo | 0,5 ACU ≈ US$ 43/mês; RDS Proxy impede pausar | DynamoDB como padrão; Aurora com 0 ACU e Data API se inevitável |
| EKS | US$ 73/mês por cluster (US$ 438 em suporte estendido) | Não usar Kubernetes |
| WAF PAYG | US$ 5/ACL + US$ 1/regra + US$ 0,60/M | Plano flat-rate do CloudFront |
| KMS (chave do cliente) | US$ 1/mês por chave | Uma chave por conta só para dados sensíveis; chaves gerenciadas pela AWS no resto |
| Route 53 | US$ 0,50/zona | Uma zona por ambiente + apex |
| Secrets Manager | US$ 0,40/segredo | SSM SecureString quando não há rotação |
| Cognito | Plus não tem cota gratuita (US$ 0,02/MAU); federação SAML/OIDC só 50 MAU grátis | Essentials/Lite; Google entra como login social (cota de 10 mil MAU) |
| Lambda Provisioned Concurrency | Cobrado por GB-s parado | Não usar; preferir runtimes de partida rápida ou SnapStart |
| API Gateway cache | Por hora | Não usar; cache no CloudFront ou no cliente |
| CloudWatch | Alarme US$ 0,10/mês; dashboard US$ 3/mês (após 3); métrica customizada US$ 0,30/mês; logs US$ 0,50/GB | Regras de [ADR-0011](../02-decisoes-adr/0011-metricas-alertas-e-dashboards.md) e retenção do [ADR-0014](../02-decisoes-adr/0014-privacidade-retencao-e-amostragem-da-telemetria.md) |
| CloudWatch Synthetics | ~US$ 10/mês por canário a cada 5 min | Só em prod |
| AWS Config / Security Hub | Por item gravado / por verificação | Gravação periódica; ligar em prod; dev opcional |
| CloudTrail eventos de dados | Por evento | Desligados por padrão |
| Bedrock *provisioned throughput* | Por hora, alto | Só on-demand |
| Versões antigas no S3 e imagens no ECR | Armazenamento cresce sem limite | Regras de ciclo de vida |
| Log groups sem retenção | Cresce para sempre | IaC falha se houver log group sem retenção |

## 5. Custo ocioso estimado (sem usuários)

Ordem de grandeza mensal, preços us-east-1:

| Conta | Itens fixos | Estimativa |
|---|---|---|
| `mfp-management` | Organizations, Identity Center, Budgets | ~US$ 0 |
| `mfp-security` | Armazenamento do CloudTrail, GuardDuty (por volume de eventos), chave KMS | ~US$ 1-5 |
| `mfp-shared` | Zona apex | ~US$ 0,50-1 |
| `mfp-dev` | Zona `dev.`, chave KMS, poucos segredos, logs residuais; Config/Security Hub opcionais | ~US$ 2-8 |
| `mfp-prod` | Chave KMS, segredos, alarmes, canário Synthetics (~US$ 10), Config/Security Hub | ~US$ 15-30 |
| **Total** | | **~US$ 20-45/mês**, sendo a maior parte observabilidade e segurança opcionais; o compute contribui com ~US$ 0 |

Para comparação, uma arquitetura equivalente com Fargate + ALB + NAT + Aurora mínimo custaria algo como US$ 150-250/mês **por ambiente** antes de qualquer usuário.

Com o volume de referência do documento de observabilidade (~1.000 usuários ativos/mês, ~300 mil requisições de API/mês), Lambda + API Gateway somam menos de US$ 1/mês; o custo dominante passa a ser **tokens de LLM** do assistente, que é tratado no RNF de custos e no `api-agente`.

## 6. Escalabilidade horizontal: limites a observar

| Limite | Valor típico | Ação |
|---|---|---|
| Concorrência de Lambda por conta/região | 1.000 (contas novas podem começar com menos) | Pedir aumento de cota em `prod` antes do lançamento; concorrência reservada nas funções críticas e teto no `api-agente` |
| Timeout de integração do API Gateway HTTP API | 30 s | Commands rápidos; trabalho longo vira assíncrono (202 + evento) |
| Payload síncrono da Lambda | 6 MB (streaming: até 200 MB) | Uploads por URL pré-assinada do S3 |
| Cotas do Bedrock (tokens/minuto por modelo) | Por conta/região | Pedir aumento; fila e *backoff*; cota por usuário |
| Partições do DynamoDB | ~1.000 WCU / 3.000 RCU por partição | Chave de partição por família/agregado, evitando "chave quente" ([`04-dados`](../04-dados/README.md)) |
| CloudFront plano Free | 1 M req/mês | Migrar para Pro quando passar de ~70% |
| Cognito | Cotas de requisições por segundo por categoria | Monitorar; pedir aumento antes de campanhas |

## Perguntas em aberto

1. Teto de orçamento mensal por ambiente (para Budgets e para o RNF de custos).
2. Cota de uso do assistente por usuário/família (afeta custo de LLM): a definir no RNF de custos/`api-agente`.
3. Synthetics em prod desde o primeiro dia ou só após o lançamento público?
