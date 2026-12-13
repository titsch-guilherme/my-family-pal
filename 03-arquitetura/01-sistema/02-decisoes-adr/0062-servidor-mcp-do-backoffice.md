---
id: ADR-0062
status: aprovado
deriva_de: [01-requisitos-funcionais/05-backoffice (RF-BKO-MCP-001 a -008; BKO-P-20), 98-prompt/2026-12-13-007-backoffice-v1.md, ADR-0003, ADR-0005, ADR-0006, ADR-0017, ADR-0033, ADR-0060, ADR-0061, 01-requisitos-funcionais/04-assistente-ia (IA-P-12)]
afeta: [mcp-backoffice, web-admin-app, codigo/contratos, codigo/infra]
atualizado: 2026-12-13
aprovado_em: 2026-12-13   # revisão holística (05-backoffice)
---

# ADR-0062 — Servidor MCP do backoffice: componente próprio, recurso OAuth do pool do backoffice e ferramentas geradas do contrato administrativo

## Contexto

- Pedido de 2026-12-13: "uma interface para realizar todas as ações de Backoffice via MCP, também com login via SSO e MFA, tudo que puder ser feito no backoffice o MCP deve suportar".
- A especificação de autorização do MCP (revisões 2025-11-25 e 2026-07-28) trata o servidor MCP como **recurso protegido OAuth 2.1**: o servidor publica os metadados do recurso protegido (RFC 9728) apontando o servidor de autorização, o cliente usa Authorization Code + PKCE e o parâmetro `resource` (RFC 8707), e o servidor valida a audiência do token. Para registrar clientes, a ordem é cliente pré-registrado, depois Client ID Metadata Document (CIMD); o cadastro dinâmico (RFC 7591) ficou obsoleto na revisão de 2026-07-28. Não encontramos suporte do Cognito a CIMD nem a cadastro dinâmico (pesquisa de 2026-12-13).
- Invariante 4: o `api-agente` é isolado e age com as capacidades do usuário da família; o assistente da família não é usado por operadores (IA-P-12). O canal de IA do backoffice precisa de outra fronteira de confiança.
- O ADR-0061 faz da API de gestão o contrato único, com schemas em `codigo/contratos/*/admin`.
- O Amazon Bedrock AgentCore Gateway transforma uma API OpenAPI em ferramentas MCP com autorização de entrada pelo Cognito, mas usa uma credencial própria para chamar o alvo (provedor de credenciais), o que apagaria a identidade do operador na API de gestão.

## Decisão

1. **Componente novo `mcp-backoffice`** (`codigo/servicos/mcp-backoffice`), Node 26 + Fastify num Lambda (ADR-0006, ADR-0033), com o transporte **Streamable HTTP** do MCP, sem estado entre requisições (o estado de confirmação fica numa tabela DynamoDB com TTL). Publicado em `https://admin.my-family-pal.com/mcp` (dev: `admin.dev.my-family-pal.com/mcp`), na mesma distribuição do backoffice (ADR-0003).
2. **Recurso protegido OAuth.**
   - `GET /.well-known/oauth-protected-resource/mcp` publica o recurso e o emissor do pool do backoffice (ADR-0060).
   - Sem token válido, responde 401 com `WWW-Authenticate: Bearer resource_metadata=...`.
   - Aceita só tokens de acesso do pool do backoffice com o escopo `admin-api/mcp` e emitidos para um app client `mcp-<cliente>` cadastrado; recusa tokens do pool das famílias e de outros clientes.
   - **Clientes pré-registrados** (BKO-P-20): um app client público por cliente MCP aceito (Claude Code com retorno em `localhost`; Claude Desktop/claude.ai com o endereço de retorno do conector), configurado no IaC. Cadastro dinâmico e CIMD ficam fora até o Cognito oferecer.
3. **Identidade do operador até o fim.** O servidor chama a API de gestão (ADR-0061) com o **próprio token do operador**, que foi emitido para o resource server `admin-api` com os escopos do backoffice; nenhuma credencial própria do servidor acessa dados. Assim a API reverifica papel, motivo e revelação, e a trilha registra `actor.channel = mcp` e `actor.clientId`.
4. **Ferramentas geradas.** Um gerador lê os schemas `admin` de `codigo/contratos` e produz uma ferramenta por operação (nome em `snake_case`, `inputSchema` e `outputSchema` do contrato, descrição do catálogo, anotações `readOnlyHint`/`destructiveHint`/`idempotentHint`). A lista de ferramentas é filtrada pelos grupos do token. Um **teste de paridade** na CI compara o catálogo administrativo com as ferramentas geradas e falha se faltar alguma (`RN-BKO-MCP-002`).
5. **Confirmação em duas etapas.** Ferramenta de escrita sem `confirmation_id` devolve a prévia (vinda de um modo `dryRun` do command administrativo) e um id de uso único (5 min, preso a operador, operação e hash dos parâmetros). Com o id, executa. Irreversíveis respondem `reauth_required` com um link para o managed login (`prompt=login`); depois da passkey, a confirmação vale.
6. **Respostas longas e arquivos.** Paginação com cursor (até 100 itens); relatórios e exportações voltam como recurso MCP (link pré-assinado de curta duração), com o resumo no texto.
7. **Conteúdo de usuário.** Texto vindo dos dados das famílias volta como conteúdo estruturado, marcado como dado; o servidor não interpreta instruções nem dispara ações fora do par prévia/confirmação.
8. **Sem modelo de linguagem no servidor.** Quem interpreta o pedido é o cliente do operador; o servidor não chama LLM e não depende do ADR-0024.

## Alternativas consideradas

- **AgentCore Gateway com alvo OpenAPI da API de gestão:** menos código, mas a chamada ao alvo usa credencial do Gateway (API key ou OAuth de máquina), perdendo o operador na API e na trilha; custo e região a mais. Rejeitado na v1; reavaliar se o Gateway passar a repassar o token do usuário.
- **Ferramentas MCP dentro do `api-agente`:** viola a invariante 4 e mistura fronteiras de confiança. Rejeitado.
- **Servidor MCP local (stdio) que roda na máquina do operador:** simples para o Claude Code, mas exige distribuir binário, não funciona no claude.ai e espalharia a lógica de confirmação. Rejeitado.
- **Ferramentas escritas à mão:** cada operação nova exigiria código no MCP; a paridade dependeria de disciplina. Rejeitado.

## Consequências

- (+) Paridade total por construção, verificada na CI.
- (+) O operador usa o cliente de IA que preferir, com o mesmo login e a mesma trilha.
- (−) Componente novo para operar (ficha, arquitetura, RNF, pipeline).
- (−) Cada cliente MCP novo exige um app client no pool e um deploy de IaC.
- (−) O modo `dryRun` precisa existir em todo command administrativo de escrita.

## Perguntas em aberto

1. O claude.ai aceita um conector com client id pré-registrado e PKCE sem segredo, ou exige segredo (app client confidencial só para ele)?
2. Expor também prompts MCP prontos (ex.: "atender um pedido de exclusão") ou só ferramentas na v1?

## Fontes

- [MCP — Authorization (2025-11-25)](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization)
- [MCP Authorization Spec 2026-07-28: What Changed — SSOJet](https://ssojet.com/blog/mcp-authorization-spec-2026-07-28-what-changed)
- [Client ID Metadata Documents — WorkOS](https://workos.com/blog/client-id-metadata-documents-cimd-oauth-client-registration-mcp)
- [Set up inbound authorization for your gateway — Amazon Bedrock AgentCore](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-inbound-auth.html)
