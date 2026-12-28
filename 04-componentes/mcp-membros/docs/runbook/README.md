---
id: COMP-mcp-membros-runbook
status: rascunho
deriva_de: [04-componentes/mcp-membros]
afeta: [mcp-membros]
atualizado: 2026-12-28
---

# Runbook — mcp-membros

Publicado só em `dev`: pilha `mfp-dev-mcp-membros`, em `https://dev.my-family-pal.com/mcp`. Ninguém entra sem ser liberado pelo backoffice e aceitar o aviso no app.

## Conectar um cliente

- **claude.ai, Claude Desktop e celular:** conector personalizado com o endereço do MCP, sem id nem segredo.
- **Claude Code:** `claude mcp add --transport http mfp-dev https://dev.my-family-pal.com/mcp`, e depois `/mcp` para entrar.

O login é o Google da conta do app. Quem usa e-mail e senha entra com o Google do mesmo e-mail (`DEC-948`).

## Aceitar um cliente de IA novo

1. Em `codigo/infra/envs/<ambiente>.ts`, acrescente em `auth.memberMcp.clients` o endereço exato do documento do cliente e o nome que a pessoa lê. São cinco no máximo, sem curinga.
2. O deploy muda a lista no Cognito e no servidor. Para retirar um cliente, apague a linha: os tokens dele param no deploy.

## Entrada de teste, só em `dev`

O E2E entra pelo app client `mcp-e2e`, com a senha de uma conta de teste, e volta para `http://localhost:4180/callback`. O id dele está no parâmetro `/mfp/dev/auth/mcp-test-client-id`. Conta que não é de teste é recusada no login e no servidor. A liberação é o `CMD-SetTestAccountMcpAccess`, com a chave de teste, e o aviso continua a ser aceito pela API da pessoa. Em `prod`, ligar isso faz o `synth` falhar.

## Retirar o acesso de um membro

No backoffice, na ficha da pessoa. Vale na chamada seguinte. O token já entregue para os serviços vale por mais 2 minutos no máximo.

## Trocar a chave do token derivado

A chave só assina tokens de 2 minutos e não sai do KMS. Para trocar, mude o id do recurso `McpTokenKey` em `identidade-familia-stack.ts` e publique: as chamadas em andamento falham uma vez, e a chave antiga é apagada pelo prazo do KMS.

## A pessoa recebe um erro

| Código | O que é | O que fazer |
|---|---|---|
| 401 em toda chamada | Token vencido, de outro cliente ou emitido para outro endereço, ou acesso que terminou | Conectar o cliente de novo; se continuar, conferir `RESOURCE_URL` e `MCP_CLIENTS` |
| `access_not_granted` | Sem liberação, conta ou família bloqueada, ou a pessoa não é mais adulto ativo | Conferir a ficha no backoffice |
| `consent_required` | Falta aceitar o aviso, ou o texto dele mudou | Aceitar no app |
| `assistant_paused` | A equipe pausou o assistente para a pessoa ou a família | Conferir as pausas no backoffice |
| `rate_limited` | Chamadas demais no minuto ou no dia | Esperar o tempo que veio no erro |

## Uma ação não aparece em "Ações do assistente"

O registro chega por evento à fila `mfp-<ambiente>-agente-mcp-actions`. Veja a DLQ `mfp-<ambiente>-agente-mcp-actions-dlq` e os logs da função `mfp-<ambiente>-agente-mcpactions`; depois de corrigir, devolva as mensagens à fila. Repetir não duplica o registro.
