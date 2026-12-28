---
status: ativo
resumo: "MCP para membros (RF-IA-MCP-001 a 009): começa pelo login dos clientes Claude e pelo token sem dados pessoais; o servidor, a checagem do acesso, as telas e o E2E vêm nos PRs seguintes"
---
# 2026-12-28: Implementar o MCP para membros

- Pedido do Guilherme: implementar os dois MCPs. Tudo do lado dos membros já estava aprovado (RFs, ADR-0084, telas, perguntas).
- **Combinado com a thread do backoffice:** ela entrega primeiro a liberação (`mcpAccess` na conta, eventos, painel). A conexão é o `origin_jti` do token, e o fim do acesso guarda as conexões que caíram em `mcpClosedConnections`, por 30 dias.
- **PR 965 (login):** servidor de recurso, cliente `mcp-members` e política CIMD no pool das famílias, só em `dev`; o gatilho de token não põe dado nenhum no token desses clientes. DEC-2450: o `username` do Cognito não pode ser tirado.
- **Falta conferir em `dev`, antes de liberar alguém:** o login com uma conta Google e o conteúdo do token na conexão e na renovação.
- **Servidor (PR seguinte):** `codigo/servicos/mcp-membros` com 99 ferramentas do assistente, por `@mfp/api-agente/tools` (DEC-2451), e testes com o cliente MCP oficial sobre os serviços reais em memória. "Hoje" vem do fuso do aparelho que aceitou o aviso (DEC-2452). Sem entrada de Lambda até existirem a conferência real do acesso, a pausa, o token derivado e o registro.
- **Decisões:** o Guilherme confirmou as DEC-2450, DEC-2451 e DEC-2452 em 2026-12-28 02:31 UTC.
- **Revisão do PR 967:** a ferramenta que pede confirmação só às vezes pede o token de leitura quando já sabe que vai mostrar a prévia; o acesso vale só na família em que foi dado; `tools/list` conta no limite. Com o PR 966, `log_food` ganhou `ingredientAmounts`.
- **Conferência do acesso, aviso e conexões (mesmo PR do token):** o servidor pergunta ao serviço de família a cada chamada, por uma função sem rota (`mcp-gate`), que lê a tabela de escrita. Recusa login anterior à liberação ou à retirada do aviso, conta ou família bloqueada e quem deixou de ser adulto ativo. A primeira chamada de um login põe o cliente na lista (20 no máximo); o último uso vai direto para a tabela de leitura.
- **Token para os serviços (mesmo PR):** `mcp-token` e `mcp-authorizer` no serviço de família (DEC-2453); o `service-kit` lê o cliente de IA do autorizador e os eventos levam `actorvia` e `actorclient`. A infraestrutura entra no PR que publica o servidor.
- **Pausa e ações (PR seguinte):** `mcp-controls` e `mcp-actions` no `api-agente`, e o evento `EVT-MemberActionRecorded`. O registro de validação do RF-IA-MCP-006 nasce no PR das telas web; as linhas de `api-agente` e `mcp-membros` são completadas depois dele.
- **Publicação em `dev` (PR seguinte):** pilha `mfp-dev-mcp-membros`, com a tabela, o servidor e a API `mfp-dev-mcp-api`, cujo autorizador não guarda resposta, porque ela vale para uma operação e não para a rota. Em `prod` nada muda.
- **Entrada de teste (PR seguinte, RF-IA-MCP-009):** app client `mcp-e2e`, só em `dev`, com a senha da conta de teste. O id vai por parâmetro do SSM, porque o pool não pode apontar para um cliente dele mesmo. Recusam conta de verdade o gatilho do token, a conferência do acesso e o emissor do token. `SetTestAccountMcpAccess` libera e retira com a chave de teste.
- **Revisão do PR 972:** login sem horário é recusado, e a conexão encerrada fica guardada por 31 dias, para cobrir o último token de acesso. A coluna de requisitos citados da `CAP-IA-FERRAMENTAS` mudou com o PR 966; a rodada r24 espera o Guilherme.
- **Pré-voo das jornadas em `dev`:** o assistente responde num endereço próprio, que as jornadas leem do `config.json` público do app.
- **E2E (PR seguinte):** `codigo/e2e-channels` com duas jornadas, o cliente MCP e o pré-voo de `e2e-web`, e o job `e2e-mcp` no `deploy-dev` com a role `mfp-dev-ci-e2e` (DEC-2454). Rodaram em `dev` em 2026-12-28, depois da publicação do PR 980, e passaram: cobrem os 36 casos E2E do servidor (`mcp-mem`) dos RF-IA-MCP-001 a 009. A única correção foi no teste: o Cognito também põe `amr` e `acr` no token (como foi o login, nada da pessoa).
- **`McpGate` (pendência do `pr-980.md`):** só lê pela chave e grava na tabela de escrita; não apaga, não varre a tabela nem lê o stream.
- **Jornada web `04-assistente-ia/03-conectar-outra-ia`:** passou em `dev` e cobre RF-IA-MCP-002 C03, 003 C03 e C04 e 007 C03. Prova também que o aceite leva o fuso do aparelho (DEC-2452).
- **Restrição ao registrar comida (DIV-2450, DEC-2456):** com conflito, `log_food` mostra a prévia com o motivo e espera a confirmação; sem conflito, registra direto. A leitura das restrições que falha recusa o registro. `log_planned_meal`, `copy_diary_meal` e `update_diary_entry` seguem sem aviso, como nas telas.
- **Prévia sobre outra pessoa (DIV-2451):** entra no registro de ações como consulta, uma por pessoa citada, sem a restrição; se o registro falha, a prévia não é entregue.
- **Catálogo de ferramentas reaprovado:** r24 (12:02 UTC) e r25 (12:05 UTC), por cartão. A r25 cobre `clear_menu_day` e `discard_weekly_menu`, que entraram pelo PR 983 depois de a r24 ser gerada.
- **Login em `dev` conferido pelo Guilherme (12:43 e 12:49 UTC):** MCP pelo Claude no web, e entrada com Google no Android. O iPhone ainda não é publicado.
- **Configuração de `prod` (DEC-2457):** login gerenciado, backoffice, assistente e servidor do MCP em `envs/prod.ts`. O endereço do painel precisou do papel que grava na zona da `mfp-shared`: `AWS::Amplify::Domain` só escreve numa zona da própria conta.
- **Próximos:** implantar a `mfp-security-audit`, pôr o e-mail do administrador no segredo, `deploy-prod` e liberar as contas no painel. Android e iPhone depois: `ConexaoMcp`, a entrada em `HistoricoConversas` e "pelo Claude" em `AcoesDoAssistente`.
