# E2E dos canais sem app

Jornadas do MCP para membros contra `dev`, com o SDK oficial como cliente (ADR-0085, suíte A). Tudo é real: login, servidor, serviços e banco. As contas são de teste, criadas no começo e apagadas no fim.

| Jornada | O que percorre |
|---|---|
| `04-assistente-ia/01-conectar-e-perder-o-acesso` | Liberação, aceite, login, token, desconexão e fim do acesso |
| `04-assistente-ia/02-consultar-e-alterar` | Ferramentas, prévia e confirmação, registro das ações, erros e limites |

## Rodar

Precisa de duas variáveis, no ambiente ou no `.env` da raiz:

- `MFP_E2E_TEST_KEY`: a chave das contas de teste ([ambientes](../../07-devops/ambientes/README.md)).
- `MFP_E2E_MEMBER_MCP_CLIENT_ID`: o cliente de teste, que muda se o app client for recriado:

```sh
printf 'MFP_E2E_MEMBER_MCP_CLIENT_ID=%s\n' "$(aws ssm get-parameter --profile mfp-dev --name /mfp/dev/auth/mcp-test-client-id --query Parameter.Value --output text)" >> .env
```

Em `codigo/`: `pnpm --filter @mfp/e2e-channels e2e:mcp`. A porta 4180 precisa estar livre: é o endereço de retorno do login.

No GitHub, o job `e2e-mcp` do `deploy-dev.yml` roda depois de cada publicação em `dev`, com a role `mfp-dev-ci-e2e`, que só lê esses dois valores. Não há captura nem vídeo: a única página é a da senha.

O pré-voo e o cliente MCP são os de [`e2e-web`](../e2e-web/README.md).
