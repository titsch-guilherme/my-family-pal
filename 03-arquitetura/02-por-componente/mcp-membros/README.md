---
id: ARQ-COMP-MCP-MEMBROS
status: proposto
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp, ADR-0084, DEC-947, ADR-0015, ADR-0017, ADR-0033]
afeta: [mcp-membros, servico-identidade-familia, api-agente]
atualizado: 2026-12-28
---

# Arquitetura — `mcp-membros`

Servidor MCP para membros liberados um a um: expõe as ferramentas do assistente ao cliente de IA da pessoa. Decisão: [ADR-0084](../../01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros.md). Ficha: `04-componentes/mcp-membros/README.md`.

| Item | Definição |
|---|---|
| Endereço | `https://my-family-pal.com/mcp` (dev: `https://dev.my-family-pal.com/mcp`) |
| Stack | Node 26.14.0 + Fastify 5.12.8 num Lambda (ADR-0006, ADR-0033), Streamable HTTP, sem estado entre requisições |
| Estado próprio | Tabela DynamoDB com ids de confirmação (TTL de 5 minutos) e contadores de limite |
| Estado de outro dono | Liberação, aceite e clientes conectados, no `servico-identidade-familia`: o app lê e desconecta por `/api`, e retirar a liberação ou o aceite desconecta tudo na mesma gravação. O `mcp-membros` só informa a conexão e o último uso, na conferência de cada chamada, por uma função daquele serviço sem rota (`mcp-gate`) |
| Código | [`codigo/servicos/mcp-membros`](../../../codigo/servicos/mcp-membros/README.md) |
| Ferramentas | As do assistente, pela entrada pública `@mfp/api-agente/tools`, com os mesmos cartões e o mesmo registro. As de proposta saem; no lugar delas ficam `log_food` e `create_recipe`, criadas na hora (`DEC-2451`) |
| Token para os serviços | A função `mcp-token` do `servico-identidade-familia` confere a liberação de novo e assina com uma chave KMS. Vale 2 minutos, só na API `mfp-<ambiente>-mcp-api`, e só para o que tem contrato exposto ao assistente; escreve só no serviço da ferramenta. O autorizador (`mcp-authorizer`) confere e entrega aos serviços a pessoa, a família e o nome do cliente (`DEC-2453`) |
| Pausa e níveis | A função `mcp-controls` do `api-agente` diz, a cada chamada, se a equipe pausou o assistente para a pessoa ou a família. Sem resposta clara, a chamada não segue. Os níveis vêm vazios: a equipe ainda não tem onde mudar um |
| Registro das ações | Evento `EVT-MemberActionRecorded` ([contratos](../../../codigo/contratos/mcp/README.md)): uma vez antes de a alteração sair e outra com o resultado. Se o primeiro não for aceito, a alteração não sai. O `api-agente` recebe por uma fila (`mcp-actions`) e grava com o nome do cliente (RF-IA-MCP-006) |
| Data de hoje | No fuso do aparelho em que a pessoa aceitou o aviso, porque o cliente de IA não informa o dele (`DEC-2452`) |
| Isolamento | Publicado à parte do `api-agente` e do `mcp-backoffice`: do primeiro usa só o código das ferramentas, nunca a conversa, o modelo ou as tabelas; não chama modelo de linguagem; sem acesso direto a tabelas de serviços |

## Fluxo de uma chamada

```mermaid
sequenceDiagram
  participant C as Cliente de IA (membro)
  participant M as mcp-membros
  participant P as Pool das famílias (Cognito)
  participant I as servico-identidade-familia
  participant T as Emissor de token derivado
  participant S as Serviço de destino (/api)
  C->>M: chamada sem token
  M-->>C: 401 + resource_metadata
  C->>P: Authorization Code + PKCE (conta do app)
  P-->>C: token (aud: endereço do MCP, escopo endereço/use)
  C->>M: tools/call delete_recipe
  M->>I: liberação ativa e aceite vigente?
  I-->>M: sim
  M-->>C: prévia + confirmation_id
  C->>M: tools/call delete_recipe + confirmation_id
  M->>I: liberação ativa e aceite vigente?
  M->>T: troca (sub da pessoa, escopo da ferramenta)
  T-->>M: token derivado (até 5 min, act: mcp-membros)
  M->>S: CMD-DeleteRecipe (token derivado, Idempotency-Key)
  S-->>M: resultado (actor.via = mcp)
  M-->>C: resultado
```

## Login no pool das famílias

Provado em `dev` em 2026-12-22 (`PQ-424`), com um pool separado e já apagado. Precisa o item 4 do ADR-0084 (`DEC-947`).

| Item | Definição |
|---|---|
| Páginas de login | Gerenciadas (*managed login*, `auth.loginPages: 'managed'`). Nas clássicas, o Cognito não aceita o cadastro automático e descarta o destino pedido |
| Recurso | *Resource server* do pool cujo identificador é o endereço do MCP, com o escopo `<endereço do MCP>/use`. Escopo de outro recurso é recusado |
| Clientes aceitos | Qualquer um, por cadastro automático (DCR, `ADR-0093`), sempre com PKCE. Não há política CIMD: com ela, os clientes a prefeririam, e os de fora da lista seriam recusados. A pessoa permite cada cliente no app (`RN-IA-MCP-013`) |
| Claims do token | `aud` = endereço do MCP, `scope` = `<endereço do MCP>/use`, `client_id` = o id que o Cognito deu ao cliente. A renovação mantém o `aud` |
| Sem dados pessoais | O gatilho `preTokenGeneration` trata como cliente de IA todo app client que não é o do web, do Android ou do iPhone (ids em `/mfp/<ambiente>/auth/app-client-ids`; sem eles, o login falha), e não põe nada no token: nem dados do Google, nem famílias, nem `mfp:uid`, nem o escopo do assistente. Tira também `cognito:groups` e os escopos pessoais. Conta que só tem senha é recusada. O Cognito não deixa tirar o `username` (`DEC-2450`) |
| Onde está | `codigo/infra/lib/member-mcp-login.ts`, ligado por `auth.memberMcp` em `codigo/infra/envs` (exige as páginas gerenciadas) |
| Nome e site do cliente | O servidor lê o cadastro no Cognito (`DescribeUserPoolClient`, guardado por 10 minutos). O site são os domínios de retorno |
| Ainda não provado | O cadastro automático com conta Google, na conexão e na renovação, e o Muse por ele: é a primeira conferência em `dev` |

## Camadas (hexagonal, como os serviços)

- `domain`: ferramenta, nível de confirmação efetivo, prévia, confirmação, limite.
- `application`: listar ferramentas por papel, executar (leitura, escrita direta, escrita em duas etapas, só no app).
- `adapters/inbound`: `POST /mcp`, `GET /.well-known/oauth-protected-resource/mcp`, validação do JWT.
- `adapters/outbound`: consulta de liberação, emissor de token derivado, cliente HTTP de `/api`, DynamoDB, evento de ação.
- Ferramentas: geradas dos contratos com `x-assistant.exposed` no `api-agente`; o teste de paridade daqui confere que todas estão servidas, com o nível de confirmação do contrato.

## Segurança

- Valida emissor, assinatura, validade, audiência, `client_id` e escopo (RNF-MCPMEM-SEG-002).
- O token do cliente nunca é repassado; o derivado nunca é devolvido nem registrado em log (RNF-MCPMEM-SEG-003).
- Os autorizadores de `/api` e `/agent` não aceitam o app client do MCP.

## Observabilidade

Logs pino com os campos obrigatórios, sem parâmetros das ferramentas. Métricas por ferramenta: chamadas, recusas por falta de liberação, prévias não confirmadas e respostas `open_in_app`.
