---
id: ADR-0013
status: aprovado
deriva_de: [02-requisitos-nao-funcionais/01-sistema/manutenibilidade, 02-requisitos-nao-funcionais/01-sistema/custos]
afeta: [app-android, app-ios, web-app, web-admin-app, servicos-cqrs, api-agente]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0013 — Feature toggles

## Contexto
Precisa-se liberar funcionalidades gradualmente e desligar rapidamente (kill switch), em backend, web e mobile, com custo mínimo, nativo AWS primeiro e Firebase no mobile. Risco principal: duas ferramentas com fontes divergentes e flags esquecidas. Detalhes em [`feature-toggles.md`](../08-observabilidade-e-feature-toggles/feature-toggles.md).

## Decisão
1. **AWS AppConfig** (feature flags) é a fonte de verdade das flags de backend e web; web e apps recebem valores avaliados por `GET /api/flags` (o cliente não chama o AppConfig).
2. **Firebase Remote Config** é a fonte de verdade apenas de flags **exclusivas de mobile** (UI, rollout por versão, atualização forçada).
3. **Uma fonte por flag** declarada em catálogo versionado (`codigo/contratos/flags/flags.yaml`), com dono, tipo, data de expiração e valor padrão seguro; flags `release` têm prazo e são removidas após 100% estável.
4. Código de produto usa uma interface `FlagClient`, implementada sobre **OpenFeature** onde houver provider maduro; caso contrário, adaptador próprio com a mesma assinatura (validar em PoC).
5. Flags não substituem autorização; deploys de flag em prod usam estratégia gradual com rollback por alarme CloudWatch.

## Alternativas consideradas
| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| AppConfig + Remote Config, fonte única por flag (escolhida) | Nativo AWS e Firebase, custo ~0 | Duas ferramentas | Mitigado pelo catálogo e por `/api/flags` |
| Somente Remote Config em tudo | Uma ferramenta | Backend dependente do Google; fora da AWS | Rejeitada |
| Somente AppConfig (inclusive mobile) | Uma ferramenta | Mobile exigiria credenciais AWS/endpoint próprio; custo por configuração recebida | Rejeitada para flags só-mobile |
| LaunchDarkly / Unleash | Recursos ricos | Custo por conexão/MAU ou por seat; servidor próprio | Descartadas |
| Variáveis de ambiente / SSM | US$ 0 | Exige deploy | Só para config estática |

## Consequências
- Simples de operar e quase sem custo (AppConfig < US$ 1/mês; Remote Config gratuito até 100 mil fetches/dia).
- Necessário um endpoint `/api/flags` e a rotina de sincronização do catálogo no CI.
- `/api/flags` é um nome provisório: a rota final deve seguir a convenção do ADR-0018 (`/api/<servico>/v1/queries/<Nome>`), e o serviço dono ainda não foi definido (pergunta em aberto em `08-governanca/backlog/perguntas-em-aberto.md`).
- Governança: revisão mensal de flags vencidas; CI avisa flags expiradas.
- Perguntas em aberto: maturidade dos providers OpenFeature; política de experimentos A/B.
