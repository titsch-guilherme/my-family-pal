---
id: ADR-0041
status: aprovado
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites (RF-IDF-CONVITE-006, RN-IDF-CONVITE-010), 03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md (pergunta em aberto 1), RNF-PRIV-004, ADR-0014, ADR-0018, ADR-0020, ADR-0023, ADR-0033]
afeta: [servico-identidade-familia, pacotes/service-kit, codigo/infra, web-app, app-android, app-ios]
atualizado: 2026-12-09
aprovado_em: 2026-12-09   # decisão do responsável no thread de implementação de 01-identidade-e-familia
---

# ADR-0041 — Token de convite guardado também cifrado com uma chave KMS do serviço, para compartilhar de novo o mesmo link

> Renumerado de ADR-0038 para ADR-0041 em 2026-12-10: o número 0038 ficou com o ADR de armazenamento local nos apps, criado em paralelo no módulo 03. O conteúdo e a aprovação não mudaram.

## Contexto

- `RN-IDF-CONVITE-010` (decidida em 2026-12-07, PQ-020): compartilhar de novo um convite válido **reutiliza o mesmo link** e não renova a validade (`RF-IDF-CONVITE-006`). O administrador faz isso a partir de "Convites pendentes" (adesão) e o responsável a partir do perfil do dependente (vínculo), em qualquer dispositivo, e o assistente faz o mesmo pela ferramenta `share_invite_again`.
- O token do convite (32 bytes aleatórios, base64url) é guardado **só como hash** (SHA-256) no write model (`INVITETOKEN#<hash>`) e no read model (prévia), para que vazamento da tabela não entregue links válidos (`05-seguranca-e-autenticacao`, ADR-0023). Com só o hash, o serviço não consegue devolver o link depois da criação.
- Os clientes contornavam isso guardando o link em memória na sessão que criou o convite (`knownShareLink`), o que não funciona depois de recarregar a página, em outro dispositivo, nem no assistente.
- O contrato `QRY-GetInviteShareLink` já existia (proposto) e a pergunta em aberto 1 do catálogo ficou pendente até esta decisão.

## Opções consideradas

| Opção | Prós | Contras |
|---|---|---|
| **A. Só hash; o cliente guarda o link** | Nenhum segredo recuperável no servidor | Não atende entre dispositivos nem no assistente; perde o link ao recarregar; contraria o RF |
| **B. Só hash; gerar um novo link a cada compartilhamento** (mudar a regra) | Simples; nada recuperável | Muda `RN-IDF-CONVITE-010` (decidida); o link anterior precisa ser invalidado ou passam a existir vários links válidos; confunde quem já recebeu o primeiro |
| **C. Hash + token cifrado com chave KMS do serviço** (escolhida) | Atende o RF em qualquer dispositivo e no assistente; o hash continua sendo a única chave de busca; a cifra só abre com permissão `kms:Decrypt` e o contexto certo; cada decifração fica no CloudTrail | Um segredo recuperável passa a existir (protegido pela KMS); custo da chave (≈ US$ 1/mês por ambiente) e de chamadas (centavos); a infra precisa criar a chave e as permissões |

## Decisão

Opção **C**.

1. **Chave:** uma KMS customer managed key simétrica por ambiente e serviço, alias `alias/mfp-<env>-identidade-familia-invite-token`, com rotação automática anual. Criada pelo CDK do serviço (ainda não existe `codigo/infra`; entra na stack do serviço quando ela for escrita).
2. **Quem cifra e quem decifra:** só o lado command tem `kms:Encrypt` (na criação do convite: `CMD-CreateInvite`, `CMD-RenewInvite`, `CMD-CreateAccountLinkInvite`); só o lado query tem `kms:Decrypt`, e só a query `QRY-GetInviteShareLink` decifra. Nenhum outro papel recebe acesso à chave.
3. **Contexto de cifra** (`EncryptionContext`, verificado pela KMS e gravado no CloudTrail): `{ service: "identidade-familia", purpose: "invite-token", familyId, tokenHash }`. Uma cifra copiada para outro convite ou outra família não abre. A query confere também que `sha256(token) = tokenHash` antes de devolver o link.
4. **Onde fica:** campo `tokenCiphertext` (prefixo `kms.v1.`, base64url do blob) no `Invite` do agregado `Family` (write model) e no `InviteView` do read model (o projetor copia do write model). **Nunca** em evento (`EVT-InviteCreated` não muda), log, métrica, telemetria, resposta de `ListPendingInvites` ou prévia.
5. **A query** `QRY-GetInviteShareLink` (`familyId`, `inviteId`): administrador para convite de adesão, responsável para convite de vínculo; convite precisa estar aberto e dentro da validade (senão `409 invite-not-open`); devolve `{ inviteId, url, expiresAt }` com a mesma URL e a mesma validade da criação. Convites criados antes deste campo respondem `409 invite-link-unavailable`, e o cliente oferece "Gerar novo convite".
6. **Local e testes:** a mesma porta (`FieldCipher` em `@mfp/service-kit/crypto`) tem um adaptador AES-256-GCM com chave local (prefixo `local.v1.`), aceito **só** em `SERVICE_ENV=local|test` (`TOKEN_CIPHER=local`); em `dev`/`prod`, `TOKEN_CIPHER=kms` e `INVITE_TOKEN_KMS_KEY_ID` são obrigatórios e a configuração recusa o modo local. O compose local não ganha um emulador de KMS.
7. **Fim do convite:** aceito, cancelado, substituído ou expirado, a cifra deixa de ser lida (a query recusa); ela some com o convite quando o agregado o apagar. Excluir a família apaga tudo.

## Consequências

- `RF-IDF-CONVITE-006` passa a ser atendido pelo serviço: os clientes (web-app, Android, iOS) chamam `GetInviteShareLink` em vez do link em memória; o assistente usa a mesma query.
- Um segredo recuperável existe no banco, mas só abre com a KMS: quem copia a tabela sem a chave não obtém links; quem tem `kms:Decrypt` está limitado ao papel do lado query e cada uso aparece no CloudTrail.
- `@mfp/service-kit` ganha `./crypto` (`FieldCipher`, adaptadores KMS e local) e a dependência `@aws-sdk/client-kms`, carregada só em AWS (import dinâmico), reutilizável por outros serviços que precisem cifrar um campo.
- Infra pendente (quando `codigo/infra` existir): chave, alias, rotação, política da chave com `Encrypt` para o papel do command e `Decrypt` para o papel do query, variáveis `TOKEN_CIPHER=kms` e `INVITE_TOKEN_KMS_KEY_ID` nas duas Lambdas.
- Custo: ≈ US$ 1/mês por chave e ambiente, mais US$ 0,03 por 10 mil chamadas (dentro do ADR-0005).

## Perguntas em aberto

Nenhuma. A pergunta em aberto 1 do catálogo de identidade e família fica respondida por este ADR.
