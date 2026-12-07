---
id: ARQ-COMP-SERVICOS-CQRS
status: proposto
deriva_de: [AGENTS.md, 03-arquitetura/01-sistema/03-cqrs-e-eventos, 03-arquitetura/01-sistema/04-dados, ADR-0006, ADR-0016, ADR-0018, ADR-0019, ADR-0020]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-07
---

# Arquitetura — `servicos-cqrs`

Microsserviços de domínio com separação de commands e queries. Ficha operacional: `04-componentes/servicos-cqrs/README.md`.

| Serviço | Módulo de origem | Slug no path | Dados principais |
|---|---|---|---|
| `servico-identidade-familia` | `01-requisitos-funcionais/01-identidade-e-familia` | `/api/family/` | Conta, família, membro, menor, convite; gatilho de pre-token generation |
| `servico-alimentacao` | `01-requisitos-funcionais/02-alimentacao` | `/api/nutrition/` | Alimentos, catálogo base, receitas, metas de macros, cardápio |
| `servico-saude` | `01-requisitos-funcionais/03-saude-e-exercicios` | `/api/health/` | Treinos, objetivos, progresso (**sensível**) |

| Item | Definição |
|---|---|
| Compute | AWS Lambda arm64 atrás de API Gateway HTTP API (ADR-0006); análise em `03-arquitetura/01-sistema/07-infraestrutura/analise-compute-microsservicos.md` |
| Linguagem | TypeScript / Node.js LTS + Powertools (ADR-0016) |
| Contratos | `codigo/contratos/<servico>/` (ADR-0018); catálogo em `03-arquitetura/01-sistema/03-cqrs-e-eventos/` |
| Eventos | Outbox → DynamoDB Streams → EventBridge Pipes → barramento → SQS por consumidor (ADR-0019) |
| Dados | DynamoDB on-demand, tabelas `-write` e `-read` por serviço, chave por família (ADR-0020) |
| Código | `codigo/servicos/servicos-cqrs/<servico>/` (a partir de `_template-servico`) |

## Estrutura de um serviço (portas e adaptadores)

```
codigo/servicos/servicos-cqrs/<servico>/
├── command-side/
│   └── src/
│       ├── domain/          agregados, regras, eventos de domínio (sem AWS)
│       ├── application/     um handler por command; autorização; idempotência
│       ├── adapters/
│       │   ├── http/        entrada API Gateway (pública e administrativa)
│       │   ├── persistence/ repositório DynamoDB (estado + outbox + idempotência em uma transação)
│       │   └── reactions/   consumidores SQS que reagem a eventos de outros serviços emitindo commands locais
│       └── functions/       pontos de entrada Lambda (command-api, admin-command-api, reações)
├── query-side/
│   └── src/
│       ├── projections/     projetores idempotentes (SQS → tabela de leitura)
│       ├── queries/         um handler por query; autorização
│       ├── adapters/http/
│       └── functions/       query-api, admin-query-api, projetores (+ pre-token generation no serviço de identidade)
└── tests/                   unidade (domínio), contrato (schemas), integração (DynamoDB local/emulado), autorização por papel
```

Regras:
- O domínio não importa SDKs da AWS (permite trocar o compute de um serviço sem reescrever regras — ADR-0006).
- Cada função tem **role IAM própria**: command escreve só na tabela `-write` do serviço; query/projetores leem/escrevem só a `-read`; ninguém acessa tabela de outro serviço.
- Autorização em todo handler (pertença à família, papel, responsável), mesmo com o autorizador JWT na borda (ver `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`).
- Rotas administrativas são funções separadas, ligadas à **API administrativa** (`admin.D/api`, ADR-0003), com `actor.type=admin` e motivo obrigatório.
- Operações que passem do timeout de integração do HTTP API (30 s) viram assíncronas (command aceita, evento conclui) — candidato: `CMD-GenerateWeeklyMenu`.

## Particularidades por serviço

| Serviço | Particularidade |
|---|---|
| identidade-familia | Gatilho **pre-token generation** do Cognito (lê a projeção `UserMembershipsView`); `QRY-GetInvitePreview` é a única rota sem login (exceção a registrar no API Gateway e no WAF); agendamento de expiração de convites (EventBridge Scheduler ou TTL + Streams) |
| alimentacao | Integração com a base de alimentos/código de barras (`03-arquitetura/01-sistema/06-integracoes`), cache no `FoodBase`; projeção de membros vinda de eventos de identidade; geração do cardápio possivelmente assíncrona e, se usar LLM, via chamada própria ao Bedrock (pergunta 2) |
| saude | Tabelas com CMK; eventos sem valores de medidas (por referência); acesso a dados individuais restrito (pergunta em `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`) |

## Comunicação

- Entrada: HTTP (commands/queries) e SQS (eventos). Saída: eventos pelo outbox.
- Nenhuma chamada síncrona entre serviços (exige ADR).
- O `api-agente` é tratado como cliente comum, com o token do usuário.

## Observabilidade

Powertools Logger/Metrics/Tracer, `traceparent` e `correlationid` propagados para eventos, alarmes de DLQ e de erro por função (ADR-0010, ADR-0011). Ver [`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`](../../01-sistema/08-observabilidade-e-feature-toggles/README.md).

## Perguntas em aberto

1. Novos módulos da visão de longo prazo (calendário, tarefas, finanças...) viram novos serviços ou cabem nos existentes? Critério proposto: um serviço por módulo de `01-requisitos-funcionais`.
2. O planejamento do cardápio semanal usa otimização determinística, LLM ou ambos? Se usar LLM fora do `api-agente`, exige ADR (outro ponto de envio de dados ao modelo).
