---
id: ADR-0017
status: aprovado
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente, 02-requisitos-nao-funcionais/01-sistema/seguranca, ADR-0015]
afeta: [api-agente, servico-identidade-familia, servico-alimentacao, servico-saude, app-android, app-ios, web-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0017 — O assistente age com as capacidades do usuário (repasse do token no MVP)

## Contexto

- Decisão do responsável: o assistente executa ações **com as capacidades do usuário que está no chat**, nunca mais que isso, usando Cognito (ADR-0015).
- Invariantes: `api-agente` isolada, só chega aos serviços por contratos CQRS; ações destrutivas/sensíveis exigem confirmação.
- A saída do LLM não é confiável (prompt injection direta e indireta).
- O Cognito não oferece token exchange (RFC 8693) nativo.

## Decisão

1. O `api-agente` **valida o JWT** do usuário em toda requisição a `/agent` (em código, independente da borda).
2. Oferece ao modelo **apenas as ferramentas** permitidas pelo catálogo ∩ escopos do token ∩ papel do usuário.
3. Um **executor determinístico** valida os parâmetros, fixa o contexto (usuário, família) a partir do token e chama `/api` **repassando o access token do próprio usuário** (opção A). O agente não tem credencial própria para `/api` nem acesso a tabelas de domínio.
4. **Autorização final sempre no serviço** de destino.
5. Ações sensíveis passam por **confirmação estruturada na UI** (`PendingAction`), inclusive qualquer escrita após leitura de conteúdo de terceiros no mesmo turno.
6. **Auditoria** de toda chamada de ferramenta; o token nunca vai ao prompt, a logs ou ao armazenamento.
7. **Evolução planejada**: token derivado com escopo reduzido e claim de ator (`act`) emitido por um *token broker* próprio (opção B) quando houver ações assíncronas, restrições específicas para o agente ou exigência de prova criptográfica do ator.

Detalhes e comparação: `03-arquitetura/01-sistema/05-seguranca-e-autenticacao/assistente-com-capacidades-do-usuario.md`.

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| B. Token exchange com escopo reduzido (broker Lambda + KMS) | Melhor privilégio mínimo e ator verificável, mas adiciona componente de confiança, segundo emissor e testes. Adiada até um dos gatilhos |
| C. Credencial de serviço do agente (client credentials do Cognito ou IAM/SigV4) + ID do usuário em cabeçalho | Rejeitada: viola "nunca mais que o usuário" (confused deputy; agente comprometido age por qualquer usuário) |
| Segundo token pedido pelo cliente só para o agente | Dois logins/consentimentos; ganho pequeno frente à opção B |
| Amazon Verified Permissions | Complementar (políticas nos serviços), não resolve a delegação |
| Bedrock AgentCore Identity | Avaliar com a decisão de compute do agente; não muda o princípio |

## Consequências

- (+) Requisito atendido por construção, sem novos componentes de confiança nem custo adicional.
- (+) Serviços não precisam saber que existe um agente para serem seguros.
- (−) Durante a requisição, o agente segura um token com todas as capacidades do usuário (mitigado: validade de 15 min, só em memória, executor sem ferramenta genérica, lista permitida de hosts).
- (−) Não suporta ações sem o usuário presente; o serviço não distingue o agente de forma criptográfica (só por cabeçalho de auditoria).
- Componentes: `api-agente` implementa validação, filtro, executor, `PendingAction` e auditoria; serviços exigem escopo por rota e registram `actor.via`; clientes implementam o cartão de confirmação; schemas ganham `x-assistant.*`.
