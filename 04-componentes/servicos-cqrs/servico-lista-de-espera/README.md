---
id: COMP-servico-lista-de-espera
status: implementado
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera, 03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md, 03-arquitetura/02-por-componente/servicos-cqrs]
afeta: [landing-page, codigo/infra]
atualizado: 2026-12-13
---

# servico-lista-de-espera

Lista de espera da landing (`CAP-LND-ESPERA`, [ADR-0037](../../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md)): guarda o e-mail e o idioma de quem quer ser avisado do lançamento, com duplo opt-in, saída em um toque e exclusão por bounce ou reclamação. Trata dado pessoal de pessoas sem conta: ver `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

| Item | Valor |
|---|---|
| Parte de | [servicos-cqrs](../README.md) |
| Rotas | `POST /api/waitlist/v1/commands/{JoinWaitlist,ConfirmWaitlistEmail,LeaveWaitlist}` e `POST /api/waitlist/v1/unsubscribe` (RFC 8058), públicas, sem autorizador JWT (prod: `https://my-family-pal.com/api/waitlist/...`; dev: `https://dev.my-family-pal.com/api/waitlist/...`) |
| RF | `RF-LND-ESPERA-002` a `-006` |
| Código | [`codigo/servicos/servicos-cqrs/servico-lista-de-espera`](../../../codigo/servicos/servicos-cqrs/servico-lista-de-espera/README.md) (só o lado command: a lista não tem contrato de query) |
| Contratos | [`catalogo-lista-de-espera.md`](../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md) e `codigo/contratos/waitlist/`; nenhum exposto ao assistente |
| Infra | `mfp-<env>-svc-lista-de-espera-data` (tabela `-write`, segredo do HMAC) e `mfp-<env>-svc-lista-de-espera` (funções, Pipe do outbox, SES, filas), em `codigo/infra/lib/services/` |
| E-mail | Amazon SES, identidade `dev.my-family-pal.com` (dev) e `my-family-pal.com` (prod) com Easy DKIM; remetente `no-reply@` do domínio |
| Dono / status | Guilherme / implementado em 2026-12-13 (DEC-161) |

## Como funciona

1. `JoinWaitlist` grava a inscrição pendente, a busca por hash do e-mail, as buscas por hash dos tokens e o evento `WaitlistSignupRequested` no outbox, numa transação. A resposta é sempre `200 accepted` (`RN-LND-ESPERA-009`).
2. O Pipe do outbox publica o evento no barramento; a regra `mfp.waitlist.WaitlistSignupRequested.*` entrega numa fila; a função `mailer` lê a inscrição e manda o e-mail de confirmação pelo SES no idioma da inscrição, com "Sair da lista" e os cabeçalhos `List-Unsubscribe`/`List-Unsubscribe-Post`.
3. `ConfirmWaitlistEmail` confirma no prazo de 7 dias e registra data, idioma e versão do texto; tira o TTL (a inscrição confirmada não vence, `RN-LND-ESPERA-008`). Link vencido ou desconhecido: `422 waitlist-link-unavailable`.
4. `LeaveWaitlist` (e a rota de um clique) apaga a inscrição e as buscas na hora; repetir dá o mesmo sucesso.
5. Bounce permanente ou reclamação: configuration set do SES → SNS → fila → função `notifications`, que apaga a inscrição (`actortype = system`).

Os tokens dos links são HMACs do `entryId` e de um nonce guardado na inscrição, com o segredo do ambiente (`mfp/<env>/waitlist/hmac-secret`); a tabela guarda só o nonce e o SHA-256 do token, e o e-mail só aparece na tabela e no envio ao SES (nunca em evento, log ou métrica).

## Diferenças em relação ao ADR-0037 (DEC-161)

- **Limite por IP no WAF (§6):** depende da borda (CloudFront), que continua bloqueada. Enquanto isso (DEC-162):
  - o serviço conta 20 pedidos por endereço de origem a cada 10 minutos e responde `429` acima disso. O endereço é o último salto do `X-Forwarded-For`; o item `RATE#<hmac>#<janela>` guarda só o HMAC e vence em 20 minutos;
  - o estágio limita as rotas da lista a 10 pedidos/s (rajada de 20) no total;
  - os e-mails continuam limitados por endereço de e-mail (um a cada 10 minutos, três por dia).
  O gatilho do WAF está no ADR-0037 §6.
- **Segredos (DEC-162):** as funções recebem só os nomes (`WAITLIST_SECRET_ID`, `PSEUDONYM_SECRET_ID`) e leem os valores do Secrets Manager na partida a frio. Nenhum valor fica na configuração da Lambda. O serviço de identidade ainda usa o padrão antigo.
- **MAIL FROM próprio (§2):** não configurado; o envelope usa o domínio do SES e o DMARC passa pelo DKIM alinhado (`adkim=s`). A zona apex mantém o MX nulo e o SPF que não autoriza ninguém.
- **`familyid` opcional no `CloudEvent`:** o serviço usa um tipo local sem `familyid` em vez de mudar o núcleo de `@mfp/contracts`.
- **SES em sandbox:** dev e prod começam no sandbox (só endereços verificados recebem). O acesso de produção do SES em prod é um pedido à AWS feito pelo responsável.

## Operação

- Alarmes: erros e throttles das quatro funções, mensagens nas DLQs (`mailer`, `notifications`, `outbox`), idade da fila do `mailer`, falhas da regra e da tabela.
- Reprocessar a DLQ do `mailer`: redrive para a fila principal; o e-mail sai com o link atual da inscrição (ou não sai, se ela foi confirmada ou apagada).
