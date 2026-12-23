---
id: ADR-0084
status: aprovado
deriva_de: [98-prompt/2026-12-22-001-mcp-para-membros.md, DEC-940, DEC-941, DEC-942, DEC-943, 01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp, 01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros, ADR-0003, ADR-0015, ADR-0017, ADR-0052, ADR-0061, ADR-0062]
afeta: [mcp-membros, servico-identidade-familia, servico-alimentacao, servico-saude, api-agente, web-admin-app, mcp-backoffice, app-android, app-ios, web-app, codigo/contratos, codigo/infra]
atualizado: 2026-12-22
aprovado_em: 2026-12-22   # revisão holística (04-assistente-ia)
---

# ADR-0084 — Servidor MCP para membros: componente próprio, acesso liberado membro a membro e token derivado

## Contexto

- Até aqui, MCP existia só no backoffice (ADR-0062), para operadores. O ADR-0052 deixou um servidor MCP com as ferramentas da família "como evolução". Em 2026-12-22 o responsável mudou a decisão: haverá um serviço de MCP também para membros, sem liberação geral, com o acesso dado **membro a membro** (`DEC-940`).
- Ele também decidiu quem libera e o que se pode fazer (`DEC-940` a `DEC-943`): a liberação é do operador, no backoffice; as ferramentas são as do assistente, para consultar e alterar; a confirmação simples vira prévia seguida de confirmação, e a reforçada fica só no app; dependente não pode ser liberado.
- O modelo de linguagem é o do cliente de IA que a pessoa escolhe. O servidor não chama modelo, então o uso não gasta o teto mensal do assistente (`RNF-CUSTOS-006`).
- **O que mudou desde o ADR-0062:** o Cognito passou a aceitar Client ID Metadata Documents (CIMD) em 2026-11-19, nos planos Essentials e Plus, com políticas que aceitam só os endereços de cliente permitidos. Ele também emite token com a audiência do recurso pedido (RFC 8707). Os clientes Claude usam CIMD com PKCE quando o servidor de autorização anuncia o suporte.
- **Risco central:** o token fica com um cliente de IA de terceiros. Se esse token também valesse em `/api`, o cliente poderia chamar os serviços direto e pular a liberação, a confirmação e o registro.

## Decisão (proposta)

1. **Componente novo `mcp-membros`** (`codigo/servicos/mcp-membros`), Node 26 + Fastify num Lambda, transporte Streamable HTTP, sem estado entre requisições. Endereço: `https://my-family-pal.com/mcp` (dev: `https://dev.my-family-pal.com/mcp`). Não é o `api-agente` (invariante 4) nem o `mcp-backoffice`, e não compartilha token, tabela nem código de autorização com eles.
2. **Liberação como dado do membro.** O `servico-identidade-familia` guarda `McpAccess` por membro da família (`granted` ou `revoked`, quem mudou, quando e o motivo). Sem registro, não há acesso.
   - Só um adulto ativo com conta pode ser liberado. Não existe liberação por família nem em lote.
   - Sair da família, ser removido, ter a conta excluída ou bloqueada encerra o acesso. Entrar em outra família não o traz junto.
   - Contratos administrativos: `CMD-AdminGrantMemberMcpAccess`, `CMD-AdminRevokeMemberMcpAccess` e `QRY-AdminListMemberMcpAccess` (nomes provisórios até o catálogo administrativo, ADR-0061).
3. **Conferência em toda chamada, sem cache.** O servidor confere a liberação e o aceite do aviso antes de executar qualquer ferramenta. Retirar o acesso vale na chamada seguinte.
4. **Login.** O servidor é recurso protegido OAuth do **pool das famílias** (ADR-0015).
   - Publica `/.well-known/oauth-protected-resource/mcp` e responde 401 com `resource_metadata`.
   - Um app client próprio (`mcp-members`), com uma política CIMD que aceita só os documentos dos clientes Claude. Cliente fora da lista não se autoriza.
   - O token tem só o escopo `mfp-mcp/use` e a audiência do servidor. O autorizador de `/api` e o de `/agent` **não aceitam** esse app client.
5. **Token derivado para falar com os serviços.** É a opção B de [`assistente-com-capacidades-do-usuario.md`](../05-seguranca-e-autenticacao/assistente-com-capacidades-do-usuario.md) §4, cujo gatilho 2 se cumpre aqui: o canal precisa ficar **abaixo** das capacidades da pessoa de forma verificável. Um emissor próprio (Lambda e chave KMS assimétrica) troca o token do cliente por um de até 5 minutos, com o `sub` da pessoa, `act: mcp-membros` e só os escopos da ferramenta chamada, e só se a liberação estiver ativa. Esse token nunca sai para o cliente. O `api-agente` continua na opção A.
6. **Ferramentas.** Geradas dos mesmos contratos do assistente (`x-assistant.exposed`), filtradas pelo papel. O serviço de destino continua dando a autorização final (`RN-IA-LIMITES-004`). Ficam de fora:
   - as de proposta (`propose_*`), que dependem do modelo do `api-agente`: o cliente monta o conteúdo e usa as de criação;
   - as de confirmação reforçada, que respondem `open_in_app` com o caminho no app;
   - as que dependem do aparelho (compartilhar convite, abrir o leitor): devolvem o caminho no app, e nunca o link do convite.
7. **Confirmação por canal.**

   | Nível no contrato | No assistente | No MCP para membros |
   |---|---|---|
   | Nenhuma | Executa | Executa |
   | Simples | Botão no app | Prévia montada pelo sistema e `confirmation_id` de uso único, válido por 5 minutos e preso à pessoa, ao cliente, à ferramenta e aos parâmetros |
   | Reforçada | Botão com o impacto | Não executa: `open_in_app` |
   | Condicional | Depende do estado | O nível é resolvido no momento da chamada e segue as linhas acima |

   Isso cria uma exceção, só neste canal, à regra de confirmar por botão (`PQ-040`). A exigência a mais do `RF-BKO-USOIA-008` também vale aqui: se ela subir uma ferramenta para "reforçada", a ferramenta deixa de executar pelo MCP.
8. **Registro.** Os serviços gravam `actor.type = user`, `actor.via = mcp` e o cliente, a partir da claim assinada `act`. O `mcp-membros` publica um evento de ação sem valores de saúde, e o `api-agente` o projeta em "Ações do assistente".
9. **Aviso e aceite.** Antes da primeira conexão, a pessoa lê e aceita no app o aviso de que os dados, inclusive de saúde e dos dependentes que ela vê, vão para o cliente de IA escolhido. O aceite guarda a versão do texto e a data (`RNF-PRIV-002`).

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| Ferramentas MCP dentro do `api-agente` | Rejeitada: abre a fronteira do agente para clientes de terceiros e mistura dois modelos de confiança |
| Reaproveitar o `mcp-backoffice` | Rejeitada: outro pool, outros papéis e contrato administrativo. Um erro ali daria a um membro poder de operador |
| Repassar o token do cliente para `/api` (opção A do ADR-0017) | Rejeitada: o cliente de IA teria um token que vale direto nos serviços e poderia pular liberação, confirmação e registro |
| Liberação como claim no token | Rejeitada: a retirada só valeria quando o token vencesse |
| Liberação por toggle no AppConfig | Rejeitada: é dado de uma pessoa, precisa de trilha, motivo e fim automático quando ela sai da família |
| Liberação pelo administrador da família | Não escolhida pelo responsável (`DEC-940`) |
| Só consulta na primeira versão | Não escolhida pelo responsável (`DEC-941`) |
| Aceitar qualquer cliente MCP | Rejeitada no início: a lista fechada limita para onde os dados vão. Abrir a lista é uma mudança na política CIMD |

## Consequências

- (+) A pessoa liberada usa o app a partir do cliente de IA dela, com as mesmas permissões.
- (+) Retirar o acesso é imediato e fica na trilha.
- (+) Não há custo de LLM para o produto. O custo é Lambda, KMS e DynamoDB sob demanda.
- (−) Um componente e um emissor de token a mais, e os serviços passam a aceitar um segundo emissor. É a parte mais cara da mudança.
- (−) **A confirmação simples depende do cliente mostrar a prévia.** O servidor garante as duas etapas, mas não consegue provar que a pessoa leu. Por isso a reforçada não executa neste canal.
- (−) O que o cliente de IA faz com os dados depois de recebê-los segue o contrato da pessoa com ele. O aviso informa, mas não controla.
- (−) Duas superfícies novas para desenhar: a do membro (aviso, conexão e clientes) e a do operador (liberar e retirar).
- O MCP do backoffice (ADR-0062) não muda.

## Relação com outras decisões

- **Substitui**, no ADR-0052, a linha "Ferramentas expostas por um servidor MCP próprio", que ficava como evolução.
- **Complementa** o ADR-0062 (MCP dos operadores), o ADR-0003 (caminho `/mcp` no domínio principal) e o ADR-0017 (primeiro uso da opção B).

## Perguntas em aberto

1. `PQ-424`: prova de conceito em dev do login. Falta confirmar, juntos, CIMD, login federado com o Google e audiência do recurso no mesmo pool. Se o CIMD falhar, a alternativa é um app client pré-registrado por cliente Claude.
2. `PQ-421`: validação jurídica do envio de dados de saúde e de dependentes a um cliente de terceiros, antes de liberar alguém fora da equipe em `prod`.
3. `PQ-422` e `PQ-423`: alcance da pausa do assistente e limite de alterações em sequência.

## Fontes

- [Amazon Cognito com Client ID Metadata Documents (2026-11-19)](https://aws-news.com/article/2026-11-19-amazon-cognito-now-supports-client-id-metadata-documents) e [`AWS::Cognito::CIMDPolicy`](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-resource-cognito-cimdpolicy.html)
- [Amazon Cognito com indicadores de recurso](https://aws.amazon.com/about-aws/whats-new/2025/10/amazon-cognito-resource-indicators-protection-oauth-2-0-resources)
- [Autenticação de conectores nos clientes Claude](https://claude.com/docs/connectors/building/authentication.md)
- [MCP: Authorization (2025-11-25)](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization)
