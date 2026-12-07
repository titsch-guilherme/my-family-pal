---
id: RNF-SERVICOS-CQRS
status: proposto
deriva_de: [02-requisitos-nao-funcionais/README, 02-requisitos-nao-funcionais/01-sistema/README]
afeta: [servicos-cqrs]
atualizado: 2026-12-07
---
# servicos-cqrs

Microsserviços separados em commands (escrita) e queries (leitura), atrás de `my-family-pal.com/api`, com eventos via EventBridge/SQS. Dados sensíveis: [privacidade-e-conformidade](../../01-sistema/privacidade-e-conformidade/README.md).

| ID | Requisito | Métrica | Meta (proposta) | Verificação | restringe | Status |
|---|---|---|---|---|---|---|
| RNF-CQRS-DESEMP-001 | Latência de query | p95 / p99 | <= 300 ms / 800 ms (borda, inclui cold start amortizado) | Teste de carga; métricas | RNF-DESEMP-001 | proposto |
| RNF-CQRS-DESEMP-002 | Latência de command | p95 | <= 500 ms para aceite; efeitos assíncronos fora da medida | Idem | RNF-DESEMP-002 | proposto |
| RNF-CQRS-DESEMP-003 | Cold start do app Fastify (init da função, bundle único por função com esbuild, sem SDK não usado) | Duração do init da função | p95 <= 500 ms para a API; medir com o template e ajustar a meta (ver nota abaixo) | Métricas de init (X-Ray/CloudWatch `InitDuration`) no teste de carga | RNF-CQRS-DESEMP-001 | proposto |
| RNF-CQRS-DISP-001 | Idempotência de commands | Duplicatas | Todo command aceita `Idempotency-Key`; repetição em 24 h produz o mesmo resultado sem efeito duplicado | Teste de repetição | RNF-DISP-006 | proposto |
| RNF-CQRS-DISP-002 | Consumidores de eventos idempotentes, com retentativa e DLQ | Perdas | 0 perdas; alerta de DLQ <= 5 min | Teste de falha | RNF-DISP-006 | proposto |
| RNF-CQRS-CONS-001 | Consistência eventual das projeções | Atraso de projeção | p95 <= 2 s e p99 <= 10 s entre o command e a query refletir; alerta se > 30 s | Métrica de lag | | proposto |
| RNF-CQRS-CONS-002 | Experiência com consistência eventual | Comportamento | Clientes mostram estado otimista/atualizam por resposta do command; ordem por versão do agregado; sem leitura "voltando no tempo" para o mesmo usuário (read-your-writes quando exigido) | Teste E2E | | proposto |
| RNF-CQRS-SEG-001 | Autorização no serviço (RBAC por família/papel) em todo command e query, independentemente do cliente (inclusive o agente) | Endpoints sem checagem | 0; testes negativos de acesso entre famílias | Testes de autorização | RNF-SEG-008 | proposto |
| RNF-CQRS-SEG-002 | Validação de tokens Cognito e escopo mínimo; roles de workload com menor privilégio por serviço | Permissões | 1 role por serviço, limitada às suas tabelas/filas | Access Analyzer | RNF-SEG-002 | proposto |
| RNF-CQRS-MANUT-002 | Estrutura hexagonal verificável e template sem envelhecer | Violações das regras de camada; build/testes do template | 0 violações (teste de arquitetura por lado); `_template-servico` passa typecheck, testes e build no CI | CI em cada lado (`command-side`, `query-side`): `pnpm typecheck`, `pnpm test` (inclui `tests/architecture.test.ts`) e `pnpm build` (esbuild); ADR-0033, [`09-modulos-e-camadas` §4](../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#4-como-cada-plataforma-verifica-as-regras) | RNF-MANUT-006, RNF-MANUT-010 | proposto |
| RNF-CQRS-MANUT-001 | Contratos versionados e retrocompatíveis | Compatibilidade | Mudança quebrada só com nova versão; 2 versões suportadas | Testes de contrato no CI | RNF-MANUT-006 | proposto |
| RNF-CQRS-PRIV-001 | Exclusão e exportação por família/titular propagadas aos serviços | Cobertura | Cada serviço implementa os handlers; eventos de exclusão consumidos | Teste ponta a ponta | RNF-PRIV-005/006 | proposto |
| RNF-CQRS-ESCAL-001 | Stateless; escala a zero; leitura e escrita escalam separadamente | Arquitetura | Ver sistema | Revisão | RNF-ESCAL-001/002/006 | proposto |

## Notas

- Cold start: a adoção do Fastify (ADR-0033) acrescenta o custo de inicializar o framework e o Ajv na primeira invocação; o template mitiga com bundle único por função, AWS SDK carregado só no modo DynamoDB e um app criado uma vez por instância. A meta de RNF-CQRS-DESEMP-003 é proposta e deve ser medida no primeiro serviço real em `dev` (um bundle do template com SDK e Fastify pesa ~3 MB sem minificação; minificar é a primeira alavanca).

## Perguntas em aberto

- Aceitar read-your-writes sempre ou só em fluxos específicos?
- Retenção da idempotência (24 h) e do event store.

## Estratégia de verificação

Cada requisito indica a verificação na tabela; resultados vão para `06-qualidade/rastreabilidade`. Ficha operacional do componente em `04-componentes/servicos-cqrs/README.md`; arquitetura em `03-arquitetura/02-por-componente/servicos-cqrs/`.
