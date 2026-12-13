---
id: ADR-0037
status: aprovado
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera, 08-governanca/backlog/perguntas-em-aberto.md (PQ-009, PQ-232), RNF-PRIV-001, RNF-PRIV-004, RNF-PRIV-006, RNF-PRIV-007, RNF-PRIV-016, RNF-LANDING-PRIV-001, RNF-LANDING-ESCAL-001, ADR-0003, ADR-0005, ADR-0006, ADR-0013, ADR-0014, ADR-0018, ADR-0019, ADR-0020, ADR-0023, ADR-0033]
afeta: [landing-page, servicos-cqrs, servico-lista-de-espera, codigo/contratos, codigo/infra, 07-devops/dominio-e-dns]
atualizado: 2026-12-13
aprovado_em: 2026-12-08   # revisão holística (06-landing-page)
---

# ADR-0037 — Lista de espera da landing: serviço próprio (`servico-lista-de-espera`), duplo opt-in com Amazon SES e inscrição sem data de vencimento

> **Ajuste de 2026-12-08 (decisão do responsável na revisão r01 de `06-landing-page`, LND-P-01):** a landing é publicada **antes** do app, no modo lista de espera, e é o primeiro artefato lançado (PQ-009 decidida); o armazenamento segue a arquitetura vigente (esta decisão); a inscrição confirmada **não tem data de vencimento**; o **aviso de lançamento** fica para um requisito futuro (PQ-238). O contexto, as seções 1, 2, 3, 4 e 8, as consequências e as perguntas foram ajustados a isso depois da aprovação; o ADR volta à próxima rodada de revisão para confirmar o ajuste. Capacidade: [`lista-de-espera`](../../../01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/README.md).

## Contexto

- A capacidade `CAP-LND-ESPERA` (RF-LND-ESPERA-001 a -006, decididos em 2026-12-08, LND-P-01) troca os selos das lojas por uma inscrição por e-mail: o visitante deixa o e-mail, confirma pelo link (duplo opt-in, 7 dias, `RN-LND-ESPERA-005`), recebe **um único** aviso de lançamento no idioma em que se inscreveu (`RN-LND-ESPERA-006`) e pode sair a qualquer momento por um link, sem login (`RN-LND-ESPERA-007`). A inscrição confirmada não tem data de vencimento (`RN-LND-ESPERA-008`); o aviso de lançamento é requisito futuro (PQ-238).
- É a **primeira coleta de dado pessoal da landing** e de pessoas **sem conta** no produto. Hoje a landing não tem sessão e só chama uma rota pública: `QRY-GetInvitePreview` ([`02-por-componente/landing-page`](../../02-por-componente/landing-page/README.md), `RNF-LANDING-ESCAL-001`).
- A PQ-232 pergunta onde os e-mails ficam (serviço dono do dado e contrato), por quanto tempo depois do aviso, quem envia os e-mails de confirmação e de lançamento e qual a idade mínima declarada.
- Restrições já decididas: CQRS com contratos RPC sobre HTTP e envelope CloudEvents (ADR-0018), eventos por EventBridge com outbox (ADR-0019), DynamoDB com tabela por serviço (ADR-0020), Lambda + HTTP API (ADR-0006), Fastify hexagonal com template de serviço (ADR-0033), serverless com custo ocioso próximo de zero (ADR-0005), roteamento por path no apex com `/api/*` para a API (ADR-0003), nenhum script de terceiros antes do consentimento (`RN-LND-COOKIES-002`, `RNF-LANDING-PRIV-001`), região única `us-east-1` (ADR-0002), registros DNS de ambiente geridos pelo CDK no Route 53 (`07-devops/dominio-e-dns`).
- E-mail transacional ainda não tem ADR ("Notificações e e-mail transacional" está em aberto em `03-arquitetura/README.md`; `06-integracoes` cita o Amazon SES como candidato). O ADR-0023 recusou envio de convites pelo servidor; a lista de espera é outro caso, porque o e-mail é o próprio canal do RF.
- A lista existe desde a publicação da landing, que é o primeiro artefato lançado, e as inscrições confirmadas não vencem. O que acontece com ela depois do lançamento nas lojas será decidido com o requisito do aviso (PQ-238).

## Decisão

### 1. Dono do dado: serviço novo e pequeno, `servico-lista-de-espera` (slug `waitlist`)

- Os e-mails ficam num serviço CQRS próprio, `servico-lista-de-espera`, gerado pelo template (`node scripts/new-service.ts servico-lista-de-espera waitlist`, ADR-0033), com tabela DynamoDB própria (ADR-0020) e rotas `POST /api/waitlist/v1/commands/<Nome>` na mesma HTTP API, **sem autorizador JWT** (rotas públicas, como `QRY-GetInvitePreview`).
- O `servico-identidade-familia` **não** recebe a lista: ele guarda contas, famílias e dependentes, e uma rota pública de escrita para quem não tem conta aumentaria a superfície de ataque do serviço mais sensível e misturaria um dado de marketing de pessoas sem conta ao agregado de identidade.
- **Vida do serviço:** o serviço fica no ar enquanto houver lista; se e quando ele é retirado depois do lançamento é decisão do requisito futuro do aviso (PQ-238). Nenhum outro serviço consome os eventos dele.
- Contratos: catálogo [`catalogo-lista-de-espera.md`](../03-cqrs-e-eventos/catalogo-lista-de-espera.md) (status `proposto`) e schemas em `codigo/contratos/waitlist/`. Nenhum contrato é exposto ao assistente (`x-assistant.exposed: false`; [`uso-via-assistente`](../../../01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/uso-via-assistente/README.md)).

| Contrato | Quem chama | Uso |
|---|---|---|
| `CMD-JoinWaitlist` | `anon` (formulário da landing) | Inscrição: e-mail, idioma e versão do texto exibido; resposta sempre igual (`RN-LND-ESPERA-009`) |
| `CMD-ConfirmWaitlistEmail` | `anon+token` (link de confirmação) | Duplo opt-in; registra o consentimento (`RF-LND-ESPERA-003`, `-004`) |
| `CMD-LeaveWaitlist` | `anon+token` (link "Sair da lista") | Exclusão imediata e idempotente (`RF-LND-ESPERA-005`) |
| `CMD-StartWaitlistLaunchNotice` | `system` (disparo operacional pela equipe) | **Reservado** para o requisito futuro do aviso de lançamento (PQ-238); não implementado agora |
| `EVT-WaitlistSignupRequested`, `EVT-WaitlistSignupConfirmed`, `EVT-WaitlistEntryRemoved`, `EVT-WaitlistLaunchNoticeStarted`, `EVT-WaitlistLaunchNoticeSent` | Publicados pelo serviço | Disparam as reações de envio de e-mail no próprio serviço; nenhum carrega o e-mail |

### 2. Envio de e-mail: Amazon SES no próprio serviço

- **Amazon SES** em `us-east-1`, identidade de domínio `my-family-pal.com` (prod) e `dev.my-family-pal.com` (dev) com DKIM (Easy DKIM), domínio MAIL FROM próprio (SPF) e DMARC; os registros DNS são criados pelo CDK na zona do Route 53 do ambiente, nunca à mão no GoDaddy (`07-devops/dominio-e-dns`). Remetente sugerido: `no-reply@my-family-pal.com`. Em `dev`, o SES fica no sandbox (só envia a endereços verificados).
- Os e-mails são enviados por **reações** do próprio serviço (consumidores SQS dos eventos acima, ADR-0019), nunca pelo handler do command: o command só grava estado e outbox. O consumidor lê o e-mail da tabela do serviço pelo `entryId` do evento.
- Modelos em en-US e pt-BR: confirmação (`EVT-WaitlistSignupRequested`) e, quando o requisito futuro existir (PQ-238), aviso de lançamento (`EVT-WaitlistLaunchNoticeStarted`/`EVT-WaitlistLaunchNoticeSent`, reservados); nenhum outro (`RN-LND-ESPERA-006`). Todo e-mail tem o link "Sair da lista" (`RN-LND-ESPERA-007`) e os cabeçalhos `List-Unsubscribe` e `List-Unsubscribe-Post` (saída em um clique, RFC 8058); a rota de um clique é um adaptador de entrada do serviço que executa o mesmo `CMD-LeaveWaitlist`.
- **Bounce e reclamação:** configuration set do SES publica bounces e reclamações (SNS → SQS); o serviço exclui a inscrição (mesmo efeito de `CMD-LeaveWaitlist`, `actor.type = system`).
- Custo: SES cobra por mensagem (ordem de US$ 0,10 por mil); sem custo fixo, dentro do ADR-0005.

### 3. Dados guardados (minimização, `RNF-PRIV-004`)

| Campo | Para quê | Observação |
|---|---|---|
| `entryId` (ULID) | Chave da inscrição | Nunca exposto ao visitante |
| `emailHash` | Busca e unicidade | HMAC-SHA-256 do e-mail normalizado (minúsculas, sem espaços) com segredo do ambiente; o e-mail em claro nunca é chave |
| `email` | Envio | Só na tabela do serviço (criptografia em repouso do DynamoDB); nunca em evento, log, métrica ou telemetria |
| `locale` | Idioma do e-mail | `en-US` ou `pt-BR` (`RN-LND-ESPERA-003`) |
| `status` | Estado da inscrição | `pending`, `confirmed` (estados de `regras-de-negocio`; descartada e excluída = item apagado; `notified` reservado para o aviso futuro, PQ-238) |
| `confirmTokenHash`, `leaveTokenHash` | Links do e-mail | Tokens aleatórios (≥ 128 bits, URL-safe) guardados só como hash, como no convite |
| `consentTextVersion`, `requestedAt`, `confirmedAt` | Registro do consentimento | Data, idioma e versão do texto exibido (`RF-LND-ESPERA-003`) |
| `expiresAt` (TTL) | Retenção da inscrição pendente | Só em `pending`; removido na confirmação (seção 4). `notifiedAt` fica reservado para o aviso futuro |

Não são guardados nome, idade, dados da família, IP nem user agent. O limite por origem fica no WAF (seção 6), não na tabela. Enquanto o WAF não existe, o paliativo da seção 6 guarda por até 20 minutos um HMAC do endereço, nunca o endereço (DEC-092). O inventário de dados pessoais (`RNF-PRIV-001`) recebe a categoria "e-mail de interessado na lista de espera".

### 4. Retenção (`RNF-PRIV-007`)

| Situação | Retenção |
|---|---|
| Pendente (não confirmada) | Apagada pelo TTL do DynamoDB 7 dias depois do pedido (`RN-LND-ESPERA-005`) |
| Confirmada | **Sem data de vencimento** (sem TTL): fica até a saída, um bounce ou uma reclamação (`RN-LND-ESPERA-008`, decisão de 2026-12-08) |
| Depois do aviso de lançamento | Definido pelo requisito futuro do aviso (PQ-238) |
| Saiu da lista, bounce ou reclamação | Apagada na hora (`RNF-PRIV-006`) |
| Eventos (outbox e arquivo) | Regra geral do sistema (90 dias no outbox, 30 dias no arquivo); como não carregam o e-mail, não prolongam a retenção do dado pessoal |
| Logs de aplicação | 30 dias, sem e-mail e sem token (ADR-0014) |

A PQ-232 foi decidida em 2026-12-08: não há prazo máximo para a inscrição confirmada. A tabela de retenção de `RNF-PRIV-007` deve registrar a lista de espera como "até a saída do titular".

### 5. Consentimento e idade

- O texto junto ao campo (`RF-LND-ESPERA-003`) tem versão; a landing envia `consentTextVersion` em `CMD-JoinWaitlist` e o serviço grava data, idioma e versão quando a inscrição é confirmada.
- A finalidade é única (aviso de lançamento). Outro uso exige outro consentimento, fora deste ADR.
- O formulário declara que a inscrição é para adultos; a idade mínima segue a Política de privacidade (`RN-LND-ESPERA-004`, `RNF-PRIV-016`, PQ-050 adiada). O serviço não pede nem guarda idade.
- O formulário não depende do consentimento de cookies (`RF-LND-ESPERA-002`): a chamada é de primeira parte e só gera, se houver consentimento, um evento de conversão sem o e-mail no GA4.

### 6. Abuso: limite de taxa e WAF

- **WAF** (o mesmo da distribuição do apex): regra baseada em taxa por IP só para `/api/waitlist/*` (proposta: 10 pedidos por 5 minutos), mais as regras gerenciadas já previstas. Bloqueio vira `429`, que a landing trata como a mensagem de erro E2/E3 do fluxo `FL-LND-ESPERA-01`.
- **Paliativo enquanto a borda não existe (DEC-092):** sem CloudFront não há onde pôr o WAF (a HTTP API não aceita WAF). Até lá, o serviço conta os pedidos por endereço de origem: 20 pedidos a cada 10 minutos, acima disso `429`. O endereço é o último salto do `X-Forwarded-For` posto pela CDN do Amplify, e a tabela guarda só um HMAC dele, que vence em 20 minutos. O estágio limita as rotas no total (10/s, rajada 20) como teto global. Quem chama a API direto pode forjar o cabeçalho, então o paliativo segura abuso casual, não um ataque distribuído.
- **Gatilho do WAF:** a regra por IP desta seção entra no mesmo PR que puser a distribuição CloudFront do apex no ar (fim do bloqueio da conta). Ela entra antes disso se os alarmes de throttle das rotas da lista dispararem ou se a contagem de `429` mostrar abuso. Quando o WAF entrar, o contador por endereço sai do serviço.
- **Limite por e-mail** no serviço: no máximo um e-mail de confirmação por endereço a cada 10 minutos e 3 por dia (evita usar a lista para bombardear a caixa de terceiros); acima disso, o command responde igual e não envia nada.
- Corpo pequeno e validado pelo schema (e-mail com até 254 caracteres, campos desconhecidos rejeitados).
- Sem CAPTCHA no início: o desafio do AWS WAF exige um script externo na página, o que conflita com `RN-LND-COOKIES-002`. Fica como reforço se houver abuso medido.

### 7. Idempotência e anti-enumeração

- Todo command mantém o cabeçalho `Idempotency-Key` (convenção do catálogo). Como não há usuário, o escopo da chave é o `emailHash` (`CMD-JoinWaitlist`) ou o hash do token (`CMD-ConfirmWaitlistEmail`, `CMD-LeaveWaitlist`) no lugar do `userId`.
- Os commands também são **idempotentes por natureza**: inscrever de novo um e-mail pendente reenvia o link (dentro do limite da seção 6) e um e-mail confirmado não muda nada; confirmar de novo devolve o mesmo sucesso; sair de novo, ou com token desconhecido, devolve o mesmo sucesso (`RF-LND-ESPERA-005`).
- `CMD-JoinWaitlist` responde sempre `200` com `CommandAccepted { status: "accepted" }`, sem `aggregateId` (`RN-LND-ESPERA-009`). `CMD-ConfirmWaitlistEmail` com token vencido, desconhecido ou de inscrição já apagada devolve um único erro, `422 waitlist-link-unavailable`.
- Os tokens viajam no **fragmento** do link (`https://my-family-pal.com/waitlist/confirm#t=...`), lido pela landing depois da hidratação e enviado no corpo do command. Assim não aparecem em logs de acesso, em `Referer` nem na telemetria, e uma pré-visualização automática do link pelo cliente de e-mail (GET) não confirma nem exclui nada.

### 8. Modo da landing e fim da lista

- O modo lista de espera ou lançamento é configuração do ambiente (`RN-LND-ESPERA-002`, ADR-0013). Trocar para o modo lançamento só tira o formulário da landing; a lista continua guardada (`RN-LND-ESPERA-008`). Fechar a lista no serviço (`CMD-StartWaitlistLaunchNotice`, `422 waitlist-closed`) fica para o requisito futuro do aviso (PQ-238).
- Quando existir, o disparo será operacional (runbook do serviço, invocação com credencial IAM da equipe; não é rota pública nem do backoffice). Se o backoffice existir antes, pode virar `CMD-AdminStartWaitlistLaunchNotice` na API administrativa (seção 2.2 do catálogo), sem mudar o resto.

## Alternativas consideradas

| Opção | Prós | Contras | Por que não |
|---|---|---|---|
| **A. Rota no `servico-identidade-familia`** (`/api/family/v1/commands/JoinWaitlist`) | Nenhum serviço novo; reaproveita a HTTP API, o pipeline e o padrão de rota pública de `QRY-GetInvitePreview` | Rota pública de **escrita** no serviço que guarda contas e dependentes; dado de pessoas sem conta no mesmo agregado e tabela; ciclo de vida curto misturado a dados permanentes; retirar depois exige mexer no serviço principal | Superfície de ataque e mistura de domínios. Continua viável se o responsável preferir menos serviços: os contratos e schemas deste ADR mudariam só de slug (`family`) |
| **B. `servico-lista-de-espera` próprio (recomendada)** | Isolamento do dado e das permissões; tabela e stack próprias, fáceis de apagar; não toca o serviço de identidade; custo ocioso perto de zero | Mais um serviço para gerar, configurar no CDK, no CI e no ambiente local; novo slug em `@mfp/contracts` | Escolhida |
| C. Ferramenta de e-mail marketing de terceiros (formulário embutido) | Pronta, com gestão de lista, modelos e descadastro | Script de terceiros na landing antes do consentimento (contraria `RN-LND-COOKIES-002`); dado pessoal com outro controlador; custo mensal; idioma e retenção fora do nosso controle | Contraria a regra de privacidade da landing |
| D. Função Lambda avulsa ligada direto à landing, fora do CQRS | Menos código | Foge da invariante 3 (CQRS) e das convenções de contrato, erro e observabilidade | Contraria as invariantes |
| E. Só guardar e enviar o aviso à mão (planilha, envio manual) | Zero infraestrutura | Sem duplo opt-in automático, sem saída em um toque, risco de vazamento | Não atende `RF-LND-ESPERA-004` e `-005` |

## Consequências

- (+) A primeira coleta de dado pessoal da landing fica isolada e mínima (e-mail e idioma); a exclusão é imediata e sem login.
- (−) Sem data de vencimento, a inscrição confirmada fica guardada enquanto a pessoa não sair: o inventário (`RNF-PRIV-001`) e a tabela de retenção (`RNF-PRIV-007`) precisam dizer isso, e o texto junto ao campo informa que a saída é a qualquer momento.
- (+) O padrão de envio de e-mail (SES + reação por evento + DNS pelo CDK) fica pronto para quando o e-mail transacional for decidido no resto do produto.
- (−) A landing passa a ter **duas** chamadas à API: `RNF-LANDING-ESCAL-001` precisa ser revisto (com a API fora do ar, a inscrição mostra a mensagem de erro e o resto da página continua servido pelo CDN).
- (−) Um serviço a mais, sem data para sair, com stack, workflow `ci-servico-lista-de-espera.yml` e perfil no ambiente local (ADR-0035, ADR-0036).
- (−) O envelope de eventos tem `familyid` obrigatório no tipo `CloudEvent` de `@mfp/contracts`; os eventos deste serviço não têm família e exigirão `familyid` opcional (ou ausente) no núcleo.
- Componentes (ADR aprovado e PQ-009 decidida pela lista de espera em 2026-12-08):
  - `servico-lista-de-espera`: código a partir do template, ficha em `04-componentes/servicos-cqrs/servico-lista-de-espera`, arquitetura em `03-arquitetura/02-por-componente/servicos-cqrs`, registro no mapa do `AGENTS.md` e no contexto (`01-contexto-e-visao-geral`).
  - `@mfp/contracts`: `ServiceSlug` com `waitlist`; `familyid` opcional no `CloudEvent`.
  - `landing-page`: módulo de domínio novo (ex.: `waitlist`) com porta e adaptador HTTP, rotas `/waitlist/confirm` e `/waitlist/leave` (em inglês, como todas as rotas, `RNF-I18N-010`), catálogo de módulos em `09-modulos-e-camadas`.
  - `codigo/infra`: tabela, filas, identidade e configuration set do SES, registros DNS de DKIM/MAIL FROM/DMARC no Route 53, regra de taxa do WAF.
  - `02-requisitos-nao-funcionais`: inventário (`RNF-PRIV-001`), tabela de retenção (`RNF-PRIV-007`) e `RNF-LANDING-ESCAL-001`.

## Perguntas em aberto

1. PQ-009: decidida em 2026-12-08 (há lista de espera; a landing é lançada antes do app).
2. PQ-232: decidida em 2026-12-08 (sem data de vencimento; armazenamento conforme este ADR). Seguem abertos a idade mínima declarada (PQ-050) e o remetente dos e-mails.
3. Serviço próprio (opção B) ou rota no `servico-identidade-familia` (opção A): serviço próprio, aprovado com o ADR em 2026-12-08.
4. PQ-238: aviso de lançamento, fechamento da lista e destino do serviço depois do lançamento (requisito futuro).
