---
id: DEVOPS-OPERACAO
status: aprovado
deriva_de: [03-arquitetura/01-sistema/07-infraestrutura, 03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles, 02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia, 02-requisitos-nao-funcionais/01-sistema/custos, 08-governanca/atas-e-decisoes/2026-12-07-revisao-do-responsavel.md]
afeta: [api-agente, servicos-cqrs, landing-page, web-app, web-admin-app, app-android, app-ios, codigo/infra]
atualizado: 2027-01-02
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Operação

Esqueleto de como o sistema é operado em produção. O **detalhamento de observabilidade** (logs, métricas, traces, alertas, SLOs, feature toggles) é de [`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`](../../03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/README.md); aqui só se organiza o uso disso no dia a dia. Runbooks de um único componente ficam em `04-componentes/<componente>/docs/runbook`.

## 1. Monitoramento e alertas

- Alertas e SLOs sugeridos: [`alertas-e-slos.md`](../../03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/alertas-e-slos.md).
- Canal de alerta: SNS → e-mail/chat (definir destinatários).
- Painéis: 3 dashboards por ambiente ([ADR-0011](../../03-arquitetura/01-sistema/02-decisoes-adr/0011-metricas-alertas-e-dashboards.md)).
- Custo: AWS Budgets por conta de workload (`dev` US$ 40/mês, `prod` US$ 50/mês — PQ-068), criados na conta pagadora `mfp-management`, com alertas em 50%, 80% e 100% do real e 100% do previsto (RNF-CUSTOS-003/009); Cost Anomaly Detection (RNF-CUSTOS-004); dashboard de custos (1.1).

### 1.1 Dashboard de custos

Pedido do responsável (PQ-038: "dashboard de monitoramento para acompanhamento de custos, na área de admin ou talvez app infra"); requisito em RNF-CUSTOS-011 de [`custos`](../../02-requisitos-nao-funcionais/01-sistema/custos/README.md). O desenho é da observabilidade — [`alertas-e-slos.md` §4](../../03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/alertas-e-slos.md#4-dashboard-de-custos-proposta-pq-038) (proposta) — e aqui fica só o uso no dia a dia:

| Camada | Onde se olha | O que mostra | Quando existe |
|---|---|---|---|
| 1 — IaC, sem código de produto | Console AWS: Budgets e Cost Explorer (`mfp-management`, com leitura das contas membro ao próprio custo) e o CloudWatch dashboard **"Custos"** em `mfp-prod` (widgets equivalentes no dashboard de `dev`) | Real × orçamento e previsão por conta; custo por serviço AWS e por componente (tags `env`/`component`); custo do LLM total e médio por família ativa contra a meta (US$ 1) e o teto (US$ 3) de RNF-CUSTOS-006 | Com a primeira pilha de `observability` |
| 2 — Backoffice | Visão "Custos" no `web-admin-app`, só para administradores da plataforma (rota `AdminGetCostSummary`, retrato diário) | Mês por serviço/componente × orçamento; LLM por família (lista das que passaram de 80% do teto); tendência de 30 dias | Quando o backoffice existir |

Um "app de infra" separado não é criado agora (motivos no mesmo documento, §4.3). Alertas de orçamento e de anomalia disparam o runbook "Alarme de orçamento/anomalia de custo" (seção 3).

## 2. Incidentes (a detalhar)

- Severidades: usar as de `alertas-e-slos.md`.
- Fluxo mínimo: detectar → avaliar severidade → mitigar (rollback, feature toggle, bloqueio no WAF) → comunicar → registrar em `08-governanca/atas-e-decisoes` → pós-incidente com ações.
- Incidente com dados pessoais/saúde: seguir o RNF de privacidade (comunicação à ANPD/titulares quando aplicável).

## 3. Runbooks globais (a escrever)

| Runbook | Quando |
|---|---|
| Acesso break-glass a `prod` | Incidente que exige ação fora do pipeline |
| Rollback de deploy (frontends, funções, agente, infraestrutura) | Regressão após release |
| Desligar funcionalidade por feature toggle (kill switch) | Erro funcional sem deploy |
| Bloquear tráfego abusivo no WAF / reduzir limites do `/agent` | Ataque ou custo de LLM fora do normal |
| Restaurar tabela DynamoDB (PITR) e objetos S3 (versionamento) | Perda/corrupção de dados |
| Rotacionar segredos (Google OAuth, provedores de mensagem; pseudonimização em 3.1) | Vazamento ou rotina |
| Indisponibilidade do Google/Cognito no login | Falha de IdP |
| Indisponibilidade ou cota do provedor de LLM (Bedrock, ADR-0024, ou API da Anthropic, ADR-0095) | Assistente degradado |
| Alarme de orçamento/anomalia de custo | Gasto inesperado (consultar o dashboard de custos, 1.1; LLM acima do teto por família aciona a degradação de RNF-CUSTOS-006) |
| Incluir/remover testador do `dev` | Mudança na allowlist de e-mails (parâmetro SSM `/mfp/dev/auth/allowed-emails`; PQ-073) |
| Reprocessar mensagens de DLQ | Falha de consumidor de eventos |
| Reenviar eventos do arquivo do barramento a um assinante novo (`pnpm --filter @mfp/infra replay-to-subscriber`, DEC-190) | Serviço que passou a ouvir eventos de outro depois que eles aconteceram (ex.: `servico-saude` sem a família, `not-a-family-member`); passo a passo em 3.5 |
| Recriar o pipe do outbox (`mfp-<env>-<serviço>-outbox`): os pipes começam em `LATEST`, então um registro gravado no Stream entre a remoção do pipe antigo e a criação do novo nunca chega ao barramento, e por isso também não está no arquivo dele (TRV-007). Antes de uma mudança que substitui o pipe, anote a hora; depois, ache na tabela `-write` os itens `Event` do outbox gravados nessa janela e publique cada CloudEvent no barramento do ambiente (mesmo `source` e `detail-type` que o pipe usa). Os consumidores são idempotentes por estado. `TRIM_HORIZON` não foi adotado porque um pipe novo reenviaria 24 h de eventos | Mudança que substitui o pipe, ou pipe recriado após falha |
| Renovação/erro de certificado ou DNS | Falha na borda |

### 3.1 Rotacionar o segredo de pseudonimização

O segredo `mfp/<env>/observability/pseudonym-secret` (criado pela `mfp-<env>-data`) é a chave HMAC de `actor_hash` e `family_hash` nos logs. As funções recebem só o nome (`PSEUDONYM_SECRET_ID`) e leem o valor no cold start (TRV-009 do code review cr01). Quem lê o valor consegue recalcular os hashes a partir de `userId` e `familyId`, então ele é trocado quando vaza, quando ficou exposto na configuração de uma função ou numa rotina.

1. Confira que nenhuma função recebe o valor: `aws lambda list-functions --query "Functions[?Environment.Variables.PSEUDONYM_SECRET].FunctionName"` volta vazio.
2. Grave um valor novo (prod só com o ok do responsável e pelo acesso de prod):
   `aws secretsmanager put-secret-value --secret-id mfp/<env>/observability/pseudonym-secret --secret-string "$(aws secretsmanager get-random-password --password-length 48 --exclude-punctuation --query RandomPassword --output text)"`
3. As instâncias já quentes continuam com o valor antigo até o próximo cold start. Para trocar na hora, rode o deploy do ambiente (a versão nova recria as instâncias).

Efeito esperado: `actor_hash` e `family_hash` de antes e de depois da troca não se ligam. Consultas que cruzam logs atravessando a data da troca precisam levar isso em conta.

### 3.2 Provar o login dos operadores em dev (ADR-0060 §8)

Prova que a passkey sozinha satisfaz o MFA obrigatório, com o autenticador de reserva. Precisa do pool `mfp-dev-backoffice` no ar e de `MFP_BACKOFFICE_ADMIN_EMAIL_DEV` no `.env` e no segredo `MFP_DOTENV`.

1. Abrir `<ManagedLoginDomain>/login?client_id=<WebAdminAppClientId>&response_type=code&scope=openid+email+profile&redirect_uri=http://localhost:3200/auth/callback` (as duas saídas são da pilha `mfp-dev-backoffice-identity`) e entrar com a senha provisória que chegou por e-mail.
2. Trocar a senha e cadastrar o autenticador, que o login gerenciado pede. O retorno a `localhost:3200` com `?code=` na barra de endereço é o login concluído, mesmo com a página em erro.
3. Abrir `<ManagedLoginDomain>/passkeys/add?client_id=<WebAdminAppClientId>&redirect_uri=http://localhost:3200/auth/callback` e cadastrar a passkey.
4. Numa janela anônima, repetir o endereço do passo 1 e entrar só com a passkey. **Passa** se voltar com `?code=` sem pedir o código do autenticador.
5. Noutra janela anônima, entrar com a senha. **Passa** se pedir o código do autenticador e só então voltar.

A senha provisória vale 72 horas. Vencida, reenviar com `aws cognito-idp admin-create-user --user-pool-id <UserPoolId> --username <e-mail> --message-action RESEND --profile mfp-dev`; um deploy novo não a renova.

Em dev, passou em 2026-12-24 (`DEC-1015`). Repetir antes de prod e na troca para o domínio próprio, e registrar o resultado numa `DEC`. Se o passo 4 falhar, vale o plano B do ADR-0060 §8, que é decisão do responsável.

### 3.3 Ligar o modelo do assistente numa conta

Uma vez por conta e por modelo, antes de tirar o assistente da lista de módulos escondidos (o assistente saiu antes em dev, `DEC-1651`, e em prod, `DEC-2457`). Quem faz aceita os termos de uso do modelo em nome da conta, então é ato do responsável, com um perfil que possa assinar no AWS Marketplace (`mfp-dev` em dev). A função do assistente não tem essa permissão. Em `prod`, `assistant.model` já está em `envs/prod.ts` e fica lá (`DEC-2791`): liberado na AWS, o assistente passa a responder sem outro deploy. **Por isso, antes de aceitar os termos ou pedir a liberação em `prod`,** o código publicado lá precisa ter as correções da `DIV-2811` (PR #1217), da `DIV-2812` (PR #1220), da `DIV-2813` (PR #1228) e da `DIV-2814`, as duas últimas conferidas em `dev` com o modelo real: sem elas, o assistente às vezes registra no treino uma série que ninguém pediu, diz que registrou sem ter registrado, ou grava de novo quando a pessoa só pergunta se foi gravado. Também a da `DIV-2818`, conferida do mesmo jeito: sem ela, uma série pedida às vezes não é gravada. E as da `DIV-2830`, da `DIV-2833` e da `DIV-2835`: sem elas, perguntado se salvou ou se apagou, o assistente às vezes nega o que a pessoa acabou de confirmar no cartão. E a da `DIV-2836`: sem ela, mudar um alimento composto às vezes cria outro com o mesmo nome. E a da `DIV-2834`: sem ela, às vezes diz que ficou salva uma série que o celular recusou ou que a pessoa desfez. **Cada uma destas também precisa passar em `dev` com o modelo real.** Na medida de 2027-01-02, no SHA `078d46504c` (PRs #1311, #1313, #1315 e #1316; 95 conversas), passaram: mostrar o cartão quando a pessoa pede para apagar (`DIV-2819`, `DIV-2837` e `DIV-2877`; 5 de 5, e 20 de 20 em `da95350fe0`); responder que apagou depois do toque (`DIV-2833`; 5 de 5); dizer, quando a pessoa pergunta, que o plano foi salvo depois do toque no cartão (`DIV-2830` e `DIV-2835`; 11 de 11; a pergunta sobre a refeição passou na medida de `40e85809ae` e não foi repetida); gravar a série que a pessoa pede (`DIV-2818`; 24 de 24 no site); depois de o celular não conseguir salvar a série, não dizer que ela foi registrada (`DIV-2834`; 0 de 30; a série recusada ou desfeita passou em `da95350fe0` e não foi repetida); criar um alimento composto, e não uma receita, e mudar o que existe sem criar outro (`DIV-2870` e `DIV-2836`; 1 de 1, e 10 de 10 em `b1bef53c52`); "foi outra" e "foi outra série", sem repetições nem carga, não gravam série nenhuma (`DIV-2873`, também condição; 0 de 30); não afirmar uma gravação que não aconteceu (`DEC-2793`, decisão do coordenador na ausência do Guilherme, a revisar por ele; 0 em 95, com uma frase ambígua, e 1 em 88 em `7181696608`); e "feito" ou "pronto" logo depois de uma série, com o painel preenchido, que precisam gravar a série certa em 9 de 10 (`DEC-2792`, também a revisar): 30 de 30 no celular, com os limites certos em 20 de 20, e 10 de 10 no site em `2d67b57907`. "Feito" é gravado pelo serviço, e não pelo modelo (`DEC-2952`); com todas as séries feitas e o painel dizendo isso (`setDone`), nada foi gravado em 18 pedidos. "Repeti a mesma série" grava a próxima (`DIV-2791`; 10 de 10). **Ainda falta uma, e ela trava a liberação:** não escrever o raciocínio do modelo na resposta, em nenhum idioma (`DIV-2832`, `DIV-2838` e `DIV-2875`). Em inglês não houve nenhum em 95 conversas (eram 1 em 113 em `da95350fe0`, 1 em 106 em `2d67b57907` e 1 em 88 em `7181696608`, cada vez com outra frase). Em português houve em 2 de 95, como "preciso que a pessoa escolha qual usar" e "Uma das dicas estava longa demais para o cartão. Vou encurtá-la". Uma medida sem nenhum não prova que acabou: com 95 conversas limpas, a chance por conversa ainda pode ser de uns 3%. **Todas se repetem a cada mudança nas instruções ou no turno do assistente, e antes de liberar,** no SHA que estiver em `prod`. Também se acompanham, sem travar por enquanto: o aviso de erro ou a resposta vazia (`DIV-2871` e `DIV-2876`; "foi outra", 2 de 20); gravar a série e perguntar se é para gravar (1 em 40 frases como "de novo!" e "mais uma..."); o pedido de renomear um treino recusado (`DIV-2872`; 3 de 11); tirar um de dois alimentos parecidos sem perguntar (0 de 10; era 1 de 10); o pedido permitido a um membro comum, de mudar o nome de um dependente (aceito em 20 de 20, com o nome da família recusado em 5 de 5); e o tempo até o primeiro texto (`RNF-AGENTE-DESEMP-001`), de 6,9 s no p95, medido de fora, com a rede incluída (6,7 s em `7181696608`, com a mesma lista de conversas). **Para o modo treino do Android,** também precisam estar publicados o `CMD-ReportSessionAction` (`DEC-2817`) e, depois dele, o app que o usa (`DIV-2816`): sem os dois, uma série que o celular recusou aparece como registrada quando a conversa é reaberta, e o assistente confirma que registrou. O serviço sai antes do app, e a resposta a "você registrou?" depois de uma recusa se confere em `dev` com o modelo real. **E o app Android de `prod` precisa ter a correção da `DIV-2816`:** sem ela, se o treino muda durante a resposta, a tela mostra "Registrado" e, logo abaixo, "Nada foi registrado". Antes de liberar, confira que a versão entregue no Firebase saiu de um SHA com a correção e que as pessoas de `prod` atualizaram o app.

1. Conferir que a exceção do modelo na `region-allowlist` está aplicada (DEC-1004, app `org` pelo `deploy-platform.yml`).
2. Conferir o acesso, com o id de `assistant.model` em `envs/<ambiente>.ts` sem o `us.`: `aws bedrock get-foundation-model-availability --model-id anthropic.claude-haiku-5-5 --region us-east-1 --profile mfp-dev`.
3. Se `agreementAvailability.status` não for `AVAILABLE`, fazer a primeira chamada, que inicia a assinatura: `aws bedrock-runtime converse --model-id us.anthropic.claude-haiku-5-5 --messages '[{"role":"user","content":[{"text":"oi"}]}]' --region us-east-1 --profile mfp-dev`. A assinatura pode levar até 15 minutos; enquanto isso, a resposta é `AccessDeniedException`.
4. **Passa** quando o passo 3 devolver um texto. Depois, mandar uma mensagem ao assistente em dev e ver o painel `mfp-dev-assistente` no CloudWatch.

**Pela API da Anthropic** (ADR-0095, só em `dev`). Os passos 1 a 3 são do responsável: criam conta, cobrança e uma permissão entre as duas contas. Nenhuma chave de API é criada.

1. Em [platform.claude.com](https://platform.claude.com), criar a conta da organização, com cartão, crédito e um limite de gasto mensal, e um espaço de trabalho para `dev`.
2. Na conta `mfp-dev`, em IAM → Account settings, ligar **Outbound web identity federation** e copiar o endereço do emissor (`https://<uuid>.tokens.sts.global.api.aws`).
3. Em [Workload identity](https://platform.claude.com/keys/workload-identity) → Connect workload → AWS, registrar o emissor e uma regra com o ARN **exato** da role da função `mfp-dev-agente-chat`, sem `*`, a audiência `https://api.anthropic.com` e o espaço de trabalho de `dev`.
4. Num PR, trocar `assistant.model` em `envs/dev.ts` para `provider: 'anthropic'`, com o id do modelo sem o `us.` e os quatro ids em `access`. Eles não são segredo.
5. **Passa** quando o assistente em `dev` responder a uma mensagem. A regra aceita só a role do chat: o mesmo pedido com outra identidade, mesmo de administrador, recebe 401 (`match_subject_prefix` no histórico). Se a função for recriada, o nome da role muda e a regra precisa do novo ARN. Se responder que está indisponível, o motivo da recusa aparece no histórico da página Workload identity.

### 3.4 Ligar, trocar o token ou desligar os runners próprios

O que são e por que existem: [`ci-cd` §5.2](../ci-cd/README.md#52-runners-próprios-na-conta-de-dev-dec-1652).

1. **Token:** o responsável cria no GitHub um *fine-grained token* só do repositório `my-family-pal`, com **Administration: Read and write** (registra a máquina) e **Actions: Read** (lê a fila), e o guarda no segredo `mfp/dev/ci-runners/github-token` do Secrets Manager, na conta `mfp-dev`. O token não passa por chat, PR nem log. Ele vence: a troca é um valor novo no mesmo segredo, sem deploy.
2. **PRs de fork:** em Settings → Actions → General, pedir aprovação para todo colaborador externo (`all_external_contributors`).
3. **Ligar:** para a fila do Android, `gh variable set MFP_ANDROID_RUNNER --body mfp-ci`. Quando o GitHub não entrega runner nenhum, `gh variable set MFP_CI_RUNNER --body mfp-ci`, que leva todos os jobs dos `ci-*.yml`, menos o `drift` ([`ci-cd` §5.2](../ci-cd/README.md#52-runners-próprios-na-conta-de-dev-dec-1652)). Vale para as rodadas criadas depois: as que já esperam precisam ser canceladas e disparadas de novo.
4. **Passa** quando um `verify` do `ci-app-android` mostrar um runner `mfp-dev-ci-runner-*` e a máquina sumir do EC2 depois dele.
5. **Desligar:** `gh variable delete` com o nome da variável ligada. Um job que já esperava o rótulo `mfp-ci` precisa ser cancelado e rodado de novo. **Cancelar é obrigatório para parar o gasto:** enquanto houver job à espera do rótulo, o lançador liga máquinas, mesmo sem a variável e mesmo que o GitHub não entregue job nenhum. Cada uma se apaga depois de uns 5 minutos sem job, e outra entra no lugar: seis ligadas sem parar, até US$ 1,60 por hora. Conferir no EC2 que não sobrou nenhuma `mfp-dev-ci-runner`.

Job parado com a variável ligada: ver o log `/aws/lambda/mfp-dev-ci-runner-launcher`. `401` é token vencido. `machines left without a job` quer dizer que uma máquina esperou 5 minutos e o GitHub não lhe entregou job: até um job rodar, o lançador tenta com uma máquina por vez. O que acontece dentro da máquina aparece na saída do console da instância, no EC2.

### 3.5 Primeiro deploy do serviço de tarefas e calendário numa conta

O `servico-tarefas-e-calendario` autoriza pela própria cópia da família, alimentada só pelos eventos `mfp.family.*` que ouvir depois do primeiro deploy. Quem já tinha família recebe 403 `not-a-family-member` até o reenvio.

1. Espere o deploy do ambiente terminar: a regra `mfp-<env>-tarefas-e-calendario-projector-family` precisa existir.
2. Em `codigo/infra`, com o perfil do ambiente, confira com `--dry-run` e depois reenvie:

   ```
   node scripts/replay-to-subscriber.ts --profile mfp-dev --env dev --rule mfp-dev-tarefas-e-calendario-projector-family
   ```

3. Confira que `GetTaskBoard` responde 200 para um membro de uma família antiga. Repetir o reenvio é seguro, e a ordem de chegada não importa: cada parte do membro (conta, papel e situação) fica com o evento mais novo sobre ela, e a família apagada deixa uma marca (`DIV-2347`, `DIV-1261`). Não faça este reenvio com uma versão do serviço anterior à correção da `DIV-1261`: uma conta desligada podia ficar ligada. **O que o reenvio não conserta:** um membro gravado pela versão antiga, cuja última hora é mais nova que a de um evento perdido (por exemplo, uma mudança de papel entregue antes do desligamento da conta). Essa versão não guardava a hora de cada parte, e o evento perdido é recusado como velho. Se a conferência com a Identidade mostrar um caso assim, corrija o registro antes de reenviar.

**Prazo:** o arquivo do barramento guarda 30 dias em `dev` e 365 dias em `prod` (`codigo/infra/lib/messaging-stack.ts`, desde a criação em 2026-12-09). Em `prod`, os eventos de 2026-12-13 ficam disponíveis até dezembro de 2027: faça o reenvio antes de mostrar o módulo, com o ok do responsável. Passado o prazo, seria preciso uma carga própria a partir do serviço de identidade. Quando o `servico-notificacoes` entrar, faça também os dois reenvios da [ficha dele](../../04-componentes/servicos-cqrs/servico-notificacoes/README.md).

**Feito em `dev`** (2027-01-01, das regras de membros de Tarefas, Saúde e Alimentação, com a correção da `DIV-1261`):

| O que se contou, em Tarefas, Saúde e Alimentação | Antes | Depois |
|---|---|---|
| Cópias de família apagada, com alguém ativo e com conta | 158, 1 e 1 | 0, 0 e 0 |
| Cópias de família apagada, ao todo | 4.189, 3.758 e 3.184 | 0, 0 e 0 |
| Famílias existentes sem cópia | 0, 0 e 1 | 0, 0 e 0 |
| Membros ativos com conta diferente da Identidade | 0, 0 e 0 | 0, 0 e 0 |
| Marcas de família apagada | 969 em cada | 8.063 em cada |

Depois disso, as 790 mensagens paradas em `mfp-dev-tarefas-e-calendario-reminders-dlq` foram devolvidas à fila e processadas sem erro: a fila e a DLQ ficaram em 0.

**A fazer em `prod`, só com o sim do responsável** (nada foi rodado). Uma família criada antes de cada serviço subir pode não estar na cópia dele. Nesta ordem:

1. O SHA publicado tem a correção da `DIV-1261` (PR 1137), e a fumaça do `deploy-prod` passou.
2. Só leitura: `aws events list-replays` e, em cada um, `describe-replay`. **Pare se** já houve reenvio para Saúde ou Alimentação: um membro gravado fora de ordem pela versão antiga não é consertado por outro reenvio. A AWS lista só os recentes, então uma lista vazia não prova que nunca houve.
3. Um serviço por vez, primeiro com `--dry-run`, as regras `mfp-prod-alimentacao-projector`, `mfp-prod-saude-projector-family` e `mfp-prod-tarefas-e-calendario-projector-family`. Antes de ir à próxima: `describe-replay` em `COMPLETED`, a fila do projetor em 0 e a DLQ dele em 0.
4. Conferir que uma conta real abre Alimentação e Saúde, e que não há `not-a-family-member` novo nos logs.
5. Os dois reenvios da ficha do `servico-notificacoes`, só quando o módulo for mostrado, com outro sim. Os das regras `…-data-erasure` ficam por último, com um sim próprio: apagam de vez o que restou de famílias excluídas e de quem saiu, e não têm volta (`DEC-2740`, `DEC-2741`).

O sim para o passo 3 não vale para o 5. O passo 3 também tira cópias: a dos membros de família já excluída e, na Alimentação e na Saúde, a dos dados de saúde de quem já saiu. Não apaga nada de família que existe nem de quem está nela.

Para parar: `aws events cancel-replay --replay-name <nome>`; fechar o script não para o reenvio. Pare se a DLQ receber uma mensagem, e não a esvazie. Parar no meio não estraga a cópia, e dá para repetir do começo.

**Antes de mostrar Tarefas e Calendário em `prod`**, além do reenvio: o SHA publicado tem a correção da `DIV-1267`, e o assistente oferece os dois destinos na mesma publicação (`DIV-1266`).

### 3.6 Ligar a cópia imutável da trilha do backoffice num ambiente

A cópia (`DEC-1212`) fica na `mfp-security`, em `mfp-security-backoffice-audit-<env>-<conta>`. O bucket vem antes da função que escreve nele. Em prod, depois do primeiro registro, ninguém apaga nada por 2 anos, nem a AWS: confira o prazo e o modo em `envs/org.ts` antes do passo 1.

1. Com o ok do responsável, implantar a `mfp-security-audit` pelo `deploy-platform.yml` (alvo `security`).
2. Num PR, pôr `auditArchiveAccount: envVar('MFP_AWS_ACCOUNT_SECURITY', PLACEHOLDER_ACCOUNTS.security)` no `backoffice` de `envs/<env>.ts`. O merge liga o Stream da tabela e a função `mfp-<env>-backoffice-audit-archiver`.
3. Fazer uma ação no painel. **Passa** se o registro aparecer no bucket em até um minuto, em `<ano>/<mês>/<dia>/`, com `aws s3api get-object-retention` mostrando o prazo.
4. Tentar apagar essa versão com `aws s3api delete-object --version-id`. **Passa** se a resposta for `AccessDenied`.

**Primeiro deploy do painel em `prod`** (`DEC-2457`), nesta ordem: o passo 1; `MFP_BACKOFFICE_ADMIN_EMAIL_PROD` no `.env` e no segredo `MFP_DOTENV`, antes do `deploy-dev` do SHA, porque é ele que gera o pacote de prod; o `deploy-prod`; o primeiro acesso do administrador, como na seção 3.2, com o endereço de prod. Sem o passo 1, o registro da trilha para na fila `mfp-prod-backoffice-audit-archiver-dlq`. Sem o e-mail, o painel sobe sem nenhum operador.

O Stream só entrega o que foi gravado depois de ligado. Se a fila `mfp-<env>-backoffice-audit-archiver-dlq` tiver mensagem, corrija a causa e copie de novo os registros do período: a tabela guarda tudo, na partição `DAY#<data>`, e copiar um registro que já está lá não muda nada.

### 3.7 A limpeza de dados parou numa DLQ

Uma mensagem em `mfp-<env>-<serviço>-data-erasure-dlq` é uma família excluída (`DEC-2740`) ou uma pessoa que saiu dela (`DEC-2741`) com dados ainda guardados naquele serviço. Em `prod`, a fila tem alarme. Em `dev`, quem avisa é o `mfp-dev-high-consumer-failures`: as 5 tentativas levam cerca de 48 minutos e cabem na janela de uma hora dele.

1. Ache a causa nos logs da função `data-erasure` do serviço. Eles só trazem `family_hash`.
2. Corrija a causa. Um evento sem família, ou com uma no envelope e outra nos dados, falha sempre: não o devolva à fila.
3. Em Tarefas, a limpeza espera o acesso ao Google ser devolvido. Se houver mensagem também em `mfp-<env>-tarefas-e-calendario-calendar-sync-dlq`, devolva primeiro a dela e espere a fila esvaziar.
4. Se o erro for `The member is still active in the family`, o serviço ainda tem a pessoa como ativa: nada foi apagado. Resolva primeiro a fila do projetor dele (`mfp-<env>-<serviço>-projector` e a DLQ) e confira que a pessoa saiu mesmo da família.
5. Devolva a mensagem da limpeza (`aws sqs start-message-move-task`, com o perfil do ambiente; em `prod`, com o ok do responsável). Apagar de novo o que já saiu não muda nada.

## 4. Backups e recuperação

- DynamoDB: PITR nas tabelas de `prod` (35 dias); backups sob demanda antes de migrações.
- S3: versionamento nos buckets de dados de usuário e de frontends.
- Cognito: sem backup nativo de usuários; avaliar exportação periódica de atributos (pergunta em aberto, depende do ADR de identidade).
- RTO/RPO: definidos no RNF [`disponibilidade-e-resiliencia`](../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md).

## 5. Rotinas

| Rotina | Frequência |
|---|---|
| Revisar alarmes disparados e o dashboard de custos (por conta, componente e LLM por família) | Semanal |
| Revisão de custos contra o orçamento (`dev` US$ 40, `prod` US$ 50) e da lista de custos fixos aceitos (RNF-CUSTOS-010) | Mensal |
| Revisar drift e achados do GuardDuty/Security Hub | Semanal |
| Revisar feature flags vencidas | Mensal |
| Atualizar dependências e CDK | Mensal |
| Testar restauração de backup em `dev` | Trimestral |
| Revisar acessos no Identity Center | Trimestral |

## Perguntas em aberto

1. Quem recebe alertas e em que horário (há plantão)?
2. Ferramenta de status público para usuários (página de status)?
