---
id: RNF-DISP
status: aprovado
deriva_de: [00-visao, 02-requisitos-nao-funcionais/README]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-24
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---
# disponibilidade-e-resiliencia

## Descrição

Quanto tempo o sistema está acessível e como se comporta diante de falhas (de serviços, de dependências como LLM e Google, e de eventos duplicados ou fora de ordem no CQRS). Usa serviços gerenciados multi-AZ; multi-região está fora do escopo inicial.

## Requisitos

| ID | Requisito | Métrica | Meta (proposta) | Verificação | Componentes | Status |
|---|---|---|---|---|---|---|
| RNF-DISP-001 | Disponibilidade mensal da API e dos frontends em `prod` | % de requisições com sucesso (não 5xx) | >= 99,5% mensal (orçamento de erro ~3,6 h) | SLO em CloudWatch; sintético | servicos-cqrs, web-app, web-admin-app, landing-page | proposto |
| RNF-DISP-002 | Disponibilidade do assistente | % de turnos sem erro do sistema | >= 99,0% mensal (depende do provedor de LLM) | Métrica de turnos | api-agente | proposto |
| RNF-DISP-003 | Recuperação de desastre | RPO / RTO | RPO <= 15 min (PITR nos dados); RTO <= 4 h (recriação por IaC) | Exercício semestral de restauração | servicos-cqrs, infra | proposto |
| RNF-DISP-004 | Backups dos dados | Cobertura e teste | PITR habilitado em todos os bancos; backup diário com retenção 35 dias; restauração testada a cada 6 meses | Relatório de restauração | servicos-cqrs | proposto |
| RNF-DISP-005 | Falha de dependência externa não derruba o app | Comportamento | Timeouts, retentativas com backoff e jitter, circuit breaker; app segue funcional (leitura) sem o assistente | Teste de caos/fault injection em `dev` | api-agente, servicos-cqrs | proposto |
| RNF-DISP-006 | Processamento de eventos e commands é idempotente e com DLQ | Mensagens perdidas / em DLQ | 0 perdas; mensagens em DLQ alertadas em <= 5 min | Teste de duplicidade e de falha | servicos-cqrs | proposto |
| RNF-DISP-007 | Os apps toleram offline/rede ruim em leitura básica | Comportamento | Dados recentes em cache legíveis offline; escritas enfileiradas ou erro claro | Teste com rede simulada | app-android, app-ios | proposto |
| RNF-DISP-008 | Deploy sem indisponibilidade | Janela de indisponibilidade | 0 min (blue/green ou versões de função) e rollback em <= 10 min | Exercício de rollback no CI/CD | todos | proposto |
| RNF-DISP-009 | Página de status/degradação clara ao usuário | Comportamento | Mensagem amigável em erro 5xx/manutenção em todos os clientes | Teste manual | apps, web | proposto |
| RNF-DISP-010 | Lembretes saem na hora, uma vez só | Lembretes aceitos pelo FCM em até 60 s do instante marcado; duplicados; enviados depois de cancelados | >= 99% em até 60 s por mês; 0 duplicado por aparelho; 0 enviado com cancelamento feito há mais de 60 s | Métrica própria; teste sintético em dev | servicos-cqrs | aprovado |
| RNF-DISP-011 | Agendas de fora atualizadas e isoladas | Atraso entre a mudança publicada e o calendário da família; efeito da queda de um provedor | Google: <= 5 min p95; link: <= 2 h p95; provedor fora do ar não afeta tarefas nem eventos próprios | Teste com agenda de prova; teste com provedor simulado fora do ar | servicos-cqrs | aprovado |

## Cenários de qualidade

### Cenário 1: indisponibilidade do provedor de LLM
- Fonte: Bedrock (ou provedor escolhido) retorna erro/throttling.
- Resposta: assistente informa indisponibilidade temporária; o restante do app funciona; alerta enviado.
- Medida: RNF-DISP-005, RNF-DISP-002.

### Cenário 2: evento duplicado
- Fonte: EventBridge/SQS entrega o mesmo evento duas vezes.
- Resposta: projeção resulta no mesmo estado; sem efeito duplicado.
- Medida: RNF-DISP-006.

## Estratégia de verificação

SLOs e alarmes (ver [observabilidade](../observabilidade/README.md)), testes de falha em `dev`, exercício de restauração e de rollback, revisão trimestral do orçamento de erro.

## Componentes afetados

Todos; destaque para `servicos-cqrs` (idempotência, DLQ) e `api-agente` (dependência de LLM).

## Perguntas em aberto

- 99,5% é aceitável para o negócio ou deve ser 99,9%?
- Multi-região (DR) é necessário no futuro? A região primária é `us-east-1` (PQ-067); a necessidade de DR em outra região (ex.: `us-west-2`) segue em aberto.
- Quais funções devem funcionar offline nos apps?
