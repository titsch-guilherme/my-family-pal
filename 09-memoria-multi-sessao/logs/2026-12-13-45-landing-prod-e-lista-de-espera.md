---
id: MEM-LOG-2026-12-13-45
iteracao: 45
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree unruffled-volhard-1404d8, branch claude/project-thread-3rjyyk)
pedido: thread "Landing em prod e serviço da lista de espera" ([prompt](../../98-prompt/2026-12-13-008-landing-prod-e-lista-de-espera.md))
atualizado: 2026-12-13
---

# Iteração 45 — Landing em prod pelo Amplify e `servico-lista-de-espera`

## Pedido

Publicar a landing em `my-family-pal.com` com a mesma ponte do Amplify usada em dev (o CloudFront segue bloqueado pela verificação da conta) e implementar o serviço da lista de espera (ADR-0037), ligado à landing em dev e prod.

## O que foi feito

| Área | Mudança |
|---|---|
| Serviço | `codigo/servicos/servicos-cqrs/servico-lista-de-espera/command-side`: `JoinWaitlist`, `ConfirmWaitlistEmail`, `LeaveWaitlist` e a saída em um clique (RFC 8058), públicos; reação que envia o e-mail de confirmação pelo SES (en-US e pt-BR); remoção por bounce permanente ou reclamação. 29 testes (cenários de `RF-LND-ESPERA-002` a `-006`, adaptadores, arquitetura) |
| IaC | `mfp-<env>-svc-lista-de-espera-data` e `mfp-<env>-svc-lista-de-espera` (tabela, segredo do HMAC, funções, Pipe do outbox, regra e filas, SES com DKIM e configuration set, rotas públicas com throttling); `envs/_schema.ts` ganhou `mail`, `preview` e `apexZone` |
| Prod | `mfp-prod-preview` no pipeline: Amplify com só a landing, domínio `my-family-pal.com` e `www` por um Provider que grava os registros na zona apex da `mfp-shared` com `mfp-dns-prod-writer` (`lib/functions/amplify-apex-domain`); DKIM do SES de prod pela mesma role (`lib/apex-zone.ts`) |
| Plataforma | `mfp-shared-dns`: a role `mfp-dns-prod-writer` aceita os CNAMEs `*._domainkey.my-family-pal.com` |
| Landing | `config.json` sem `dev.fakeWaitlist`: dev e prod chamam o serviço real |
| CI | `infra-setup` constrói a landing junto dos bundles (o synth de prod precisa dela); `deploy-dev` dispara também por `codigo/apps/landing-page/**` e `codigo/pacotes/**` |
| Docs | Ficha `04-componentes/servicos-cqrs/servico-lista-de-espera`, READMEs do serviço, `codigo/infra/README.md`, AGENTS.md (lista de componentes), DEC-090, DEC-091, PQ-340 |

## Decisões

- DEC-090 (do responsável): landing em prod pelo Amplify, só a landing, pelo pipeline.
- DEC-091 (da thread, DEC-061): só lado command; tokens derivados por HMAC; limite por IP adiado até a borda; sem MAIL FROM próprio; DKIM de prod pela role; textos do e-mail como proposta (PQ-340).

## Pendências

- SES de dev e prod estão no sandbox: só endereços verificados recebem o e-mail de confirmação. O acesso de produção do SES em prod é um pedido à AWS feito pelo responsável.
- Deploy: `mfp-shared-dns` (plataforma) antes do primeiro deploy de prod, depois `deploy-dev` (automático no merge) e `deploy-prod` com o SHA, com aprovação; o `mfp-dev-preview` é refeito à mão.
- `RNF-PRIV-001` (inventário), `RNF-PRIV-007` (retenção) e `RNF-LANDING-ESCAL-001` ainda não citam a lista de espera (consequências do ADR-0037).

## Riscos do review do PR 76 (DEC-092)

- Puxada a correção do review (f1343ae9: lookup de e-mail vencido não bloqueia mais nova inscrição).
- Segredos lidos do Secrets Manager na partida a frio (`src/main/secrets.ts`, adaptador `adapters/outbound/secrets`); teste de infra recusa valor de segredo nas variáveis das funções.
- `acm:DeleteCertificate` removido da função do domínio do Amplify; `acm:RequestCertificate` restrito aos nomes do apex.
- Contador por endereço de origem (20 por 10 minutos, `429`), estágio a 10/s rajada 20; gatilho do WAF no ADR-0037 §6.
- `remove()` só apaga o lookup do e-mail quando ele é da própria inscrição; transação cancelada vira conflito.
- `MFP_AWS_ACCOUNT_SHARED` existe no `MFP_DOTENV`: o job `diff (shared)` do PR assume a role na conta lida dessa chave e passou.
- Fica para depois: teste do repositório contra DynamoDB Local e o build dos bundles no script de teste da infra.
