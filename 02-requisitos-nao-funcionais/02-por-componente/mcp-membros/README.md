---
id: RNF-MCPMEM
status: aprovado
deriva_de: [02-requisitos-nao-funcionais/README, 02-requisitos-nao-funcionais/01-sistema/README, 01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp, ADR-0084, DEC-948]
afeta: [mcp-membros, servico-identidade-familia]
atualizado: 2026-12-22
---
# mcp-membros

Servidor MCP para membros liberados, em `my-family-pal.com/mcp` (`dev.my-family-pal.com/mcp` em dev). Só igual ou mais restritivo que os RNF de sistema.

| ID | Requisito | Métrica | Meta | Verificação | restringe | Status |
|---|---|---|---|---|---|---|
| RNF-MCPMEM-SEG-001 | Nenhuma chamada sem liberação ativa e aceite vigente | Chamadas atendidas sem liberação | 0; conferência em toda chamada, sem cache; retirada vale na chamada seguinte | Testes de autorização de todas as ferramentas, gerados do catálogo | RNF-SEG-015 | aprovado |
| RNF-MCPMEM-SEG-002 | Só tokens emitidos para este servidor e clientes da lista | Tokens indevidos aceitos | 0: recusa token do app, do backoffice, de cliente fora da lista, vencido ou de outra audiência; 401 com `resource_metadata` | Testes negativos na CI | RNF-SEG-015 | aprovado |
| RNF-MCPMEM-SEG-003 | O token do cliente de IA não vale nos serviços | Chamadas aceitas em `/api` e `/agent` com esse token | 0; os serviços recebem só o token derivado, de até 5 minutos, com `act` e o escopo da ferramenta, que nunca vai para o cliente | Teste negativo nos autorizadores; teste de que o token derivado não aparece em resposta nem em log | RNF-SEG-008 | aprovado |
| RNF-MCPMEM-SEG-004 | Ação sensível nunca executa direto | Escritas de confirmação simples sem prévia; reforçadas executadas | 0 e 0; id de uso único, 5 minutos, preso a pessoa, cliente, ferramenta e dados | Testes de contrato de todas as ferramentas de escrita | RNF-AGENTE-SEG-007 | aprovado |
| RNF-MCPMEM-SEG-005 | Conteúdo da família tratado como dado, e uso limitado | Comportamento e chamadas | Texto da família volta como conteúdo estruturado; 60 chamadas por minuto e 1.000 por dia por pessoa (a calibrar) | Casos de injeção sem modelo; teste de limite | RNF-AGENTE-SEG-006 | aprovado |
| RNF-MCPMEM-PRIV-001 | Aceite informado antes de qualquer dado sair | Chamadas atendidas sem aceite da versão vigente | 0; aceite com data e versão; retirada desconecta os clientes na hora | Teste funcional | RNF-PRIV-002 | aprovado |
| RNF-MCPMEM-PRIV-002 | O token do cliente de IA não leva dado pessoal | Campos do token | 0 campos de e-mail, nome, foto, família ou papel, também depois de renovado; só o identificador da pessoa, o cliente, o escopo e a audiência | Teste do gatilho de geração do token na CI; conferência de um token real em `dev`, com evidência no PR | RNF-PRIV-002 | aprovado |
| RNF-MCPMEM-MANUT-001 | Mesmas ferramentas do assistente | Diferença entre o catálogo e as ferramentas servidas | 0, fora as exclusões da `RN-IA-MCP-005`; ferramentas geradas dos contratos | Teste de paridade na CI | RNF-MANUT-006 | aprovado |
| RNF-MCPMEM-QUAL-001 | Servidor provado de ponta a ponta no ambiente real | Casos com E2E `mcp-mem` sem jornada passando em `dev` | 0 para fechar a capacidade e para promover a `prod`. Roda depois de cada deploy em `dev` que muda o servidor, o serviço de identidade, os contratos ou o login (ADR-0085, suíte A) | `e2e:mcp` contra `dev`; matriz de cobertura | RNF-MANUT-016 | proposto |
| RNF-MCPMEM-DESEMP-001 | Pouco tempo a mais sobre o serviço | Tempo extra | p95 <= 400 ms acima da operação, com a conferência e a troca de token; partida a frio <= 1,5 s | Métricas do Lambda em `dev` | RNF-DESEMP-006 | aprovado |
| RNF-MCPMEM-COMPAT-001 | Protocolo e clientes | Compatibilidade | Streamable HTTP e autorização da especificação MCP 2025-11-25 ou mais nova; claude.ai, Claude Desktop, Claude no celular e Claude Code testados a cada versão | Conexão manual em `dev`, com evidência no PR | — | aprovado |
| RNF-MCPMEM-OBS-001 | Registro sem dado sensível | Campos | Toda chamada com `actor.via = mcp`, cliente e id de correlação; logs sem parâmetros, textos nem valores de saúde | Varredura de logs em `dev` | RNF-OBS-007 | aprovado |
| RNF-MCPMEM-CUSTO-001 | Custo zero sem uso | Custo fixo | Lambda e DynamoDB sob demanda; o único custo fixo é a chave do KMS | AWS Budgets e revisão do IaC | RNF-ESCAL-002 | aprovado |

## Perguntas em aberto

- `PQ-421` (jurídico): a validação ainda está por fazer. `PQ-425` (conta só com e-mail e senha) respondida na r11 do 04 (IA-P-33).
- `PQ-424` (prova do login) respondida em 2026-12-22 (`DEC-947`).

## Estratégia de verificação

Cada requisito indica a verificação na tabela; os resultados vão para `06-qualidade/rastreabilidade`.
