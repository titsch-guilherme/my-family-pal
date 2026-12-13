---
id: ATA-2026-12-13-CODE-REVIEW-RETROATIVO
status: registro
deriva_de: [AGENTS.md, 03-arquitetura/01-sistema/05-seguranca-e-autenticacao, 03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/padroes-obrigatorios.md, 07-devops/ci-cd]
afeta: [servico-identidade-familia, web-app, web-admin-app, landing-page, infra, ci-cd]
atualizado: 2026-12-13
---

# Code review retroativo dos PRs mergeados na `main` (PRs 1 a 57)

Pedido do responsável em 2026-12-13: revisar todos os PRs que entraram na `main`, corrigir os achados numa branch única e abrir um PR. Branch `claude/project-thread-115azc`, a partir da `main` em `70475fe4` (merge do PR 57).

## Escopo e método

- **53 PRs mergeados** (1, 3 a 19, 22, 23, 25 a 57). A maior parte é documentação, revisão de requisitos e protótipos; o código está concentrado nos PRs 3 (fundação), 23, 25, 26 e 41 (módulos 00 e 01 nos apps), 42, 49 a 55 (IaC e CI/CD) e 10, 19, 37, 48 e 56 (ferramentas de qualidade).
- Lido linha a linha: os seis workflows e a action `infra-setup`; todo o `codigo/infra` de ambiente e plataforma (stacks de dados, identidade, API, borda, preview, serviço, DNS, auditoria, guardrails e acesso da CI); `@mfp/service-kit` (auth, rotas, idempotência, cifra, logs, erros); o serviço `servico-identidade-familia` (config, container, regras de domínio, comandos, queries, projetor, gatilhos do Cognito, repositório DynamoDB); a autenticação web (`@mfp/web-auth`, `safeReturnTo`), Android (`core/auth`, manifests, network security config) e iOS (`MFPAuth`, ATS); `@mfp/web-config` e o runtime da landing.
- Rodado na `main` antes das correções: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`, `pnpm -r lint` (arquitetura), `pnpm -r test` (todos verdes), as quatro checagens do `ci-docs.yml` (0 erro) e `pyflakes` nas 11 ferramentas Python (sem nome indefinido nem erro real).
- Não rodado: Android e iOS (Gradle, Xcode, emulador e simulador), por não haver mudança nessas plataformas e o emulador ser compartilhado.

## Achados corrigidos neste PR

| # | Gravidade | Achado | PR de origem | Correção |
|---|---|---|---|---|
| 1 | Alta | As Lambdas HTTP do serviço de identidade (Command e Query) não recebem `PSEUDONYM_SECRET`. Em `prod`, `createServiceApp` recusa subir sem ele, então todo o serviço cairia na primeira implantação de prod (o `envs/prod.ts` existe desde o PR 53 e o `deploy-dev` já sintetiza a montagem de prod). Em `dev`, o HMAC de `actor_hash`/`family_hash` usa a chave de desenvolvimento publicada no repositório, contra `padroes-obrigatorios.md` ("segredo por ambiente") e contra a ficha do `servicos-cqrs`, que diz que a variável vem do IaC | 41, 42 | `mfp-<env>-data` cria o segredo `mfp/<env>/observability/pseudonym-secret` (Secrets Manager, gerado, cifrado com a chave do ambiente); o stack do serviço passa o valor às duas Lambdas por referência dinâmica resolvida pelo CloudFormation |
| 2 | Média | O Pipe do outbox (Stream da tabela de escrita → barramento) não tem fila de mensagens mortas: depois de 10 tentativas o registro é descartado em silêncio e a projeção daquela família fica para trás até a próxima mudança | 41 | Fila `mfp-<env>-identidade-familia-outbox-dlq` (14 dias, SSE, TLS) no `deadLetterConfig` do Pipe, com permissão de envio para o papel do Pipe |
| 3 | Média | O `config.json` da landing é gerado com `auth.mode: "dev"` em todos os ambientes. O `@mfp/web-config` recusa esse modo em `prod`, a landing cai no `catch` e roda com os padrões: em prod nenhuma flag do arquivo (modo lançamento, links das lojas, GA4) teria efeito. Conferido executando o parser com a config antiga (inválida) e a nova (válida) | 42, 53 | A landing usa o mesmo bloco `cognito` do web-app (ela não abre sessão; o bloco só torna o arquivo válido). Hunk distante do que o PR 58 muda em `bin/env.ts` |
| 4 | Média | O papel `mfp-dns-prod-writer` (conta `mfp-shared`) pode alterar qualquer registro da zona apex: as delegações NS de `dev`, o CAA, o MX nulo, o SPF e o DMARC, embora a descrição diga "apex, www, admin, auth" | 42, 52 | `ChangeResourceRecordSets` só para `my-family-pal.com`, `www.`, `admin.` e `auth.` (A, AAAA, CNAME) e para os CNAMEs `_*` de validação do ACM desses nomes |
| 5 | Média | `deploy-dev` aceita `workflow_dispatch` em qualquer branch: o código não revisado da branch vai para `dev` e a montagem de prod sintetizada nessa execução passa na checagem do `deploy-prod`, que só procura uma execução bem-sucedida pelo SHA | 42 | `synth` só em `refs/heads/main`; `deploy-prod` exige o SHA completo (40 caracteres) e uma execução de `main`. O `deploy-dev` também dispara quando mudam os próprios workflows de deploy e a action `infra-setup` |
| 6 | Baixa | O input livre `stacks` do `deploy-platform` chega ao shell por `${{ }}` no `cdk diff` e no `cdk deploy` do `_cdk-deploy.yml` (injeção de comando por quem pode disparar o workflow) | 42 | Valor passado por variável de ambiente e validado (`--all` ou nomes de stack) antes de qualquer comando; o mesmo para o `app` do `synth` |
| 7 | Baixa | A política da `AuditKey` (`mfp-security`) libera `GenerateDataKey`/`Decrypt` ao `events.amazonaws.com` sem condição (risco de *confused deputy*) | 42 | Condição no contexto de cifra `aws:sns:topicArn` do tópico `mfp-security-alerts` |
| 8 | Baixa | `safeReturnTo` (web-app e web-admin-app) aceita `/\evil.com`: o parser de URL trata a barra invertida como `/`, e o caminho vira outro host. Hoje o React Router só lança erro de origem, mas a função é a defesa contra open redirect | 25, 41 | Recusa barra invertida e caracteres de controle; casos novos nos testes das duas aplicações |
| 9 | Baixa | Comentário da rota `GetInvitePreview` diz que o WAF limita a taxa; não existe WAF (API HTTP não aceita WAF, e a borda CloudFront ainda não subiu). O token de 256 bits torna a adivinhação inviável, mas o limite por IP do modelo de segurança ainda não existe | 41 | Comentário corrigido; a pendência fica registrada aqui até a borda subir |
| 10 | Baixa | Bytecode Python versionado (`__pycache__/*.pyc` de `auditoria_dev.py`, `revisao_requisitos.py` e `especificacao.py`), que muda a cada execução das ferramentas e gera diff binário em todo PR | 18, 19, 22, 37, 41 | Arquivos removidos do git; `__pycache__/` e `*.pyc` no `.gitignore` |

Todas as correções foram verificadas com `pnpm -r typecheck`, `pnpm -r lint`, `pnpm -r test`, `cdk synth` de `dev`, `prod`, `org` e `platform` (cdk-nag sem achado novo) e leitura do template gerado (referência dinâmica do segredo, `DeadLetterConfig`, condições do papel de DNS).

## Achados registrados, sem correção neste PR

| # | Achado | PR de origem | Por que não foi corrigido aqui |
|---|---|---|---|
| 11 | Código fora da regra HARD "código em inglês" (`RNF-MANUT-015`, decisão de 2026-12-08): cerca de 450 arquivos de `codigo/` têm comentários, mensagens de erro da API (`detail` dos ProblemDetails) ou logs em português. Os maiores grupos: Packages do iOS (74), features do Android (60), `servico-identidade-familia` (51), `core` do Android (45), módulos do web-app (44), `_template-servico` (41) | 3 (antes da regra) e quase todos os PRs de código depois dela | É uma tradução mecânica que encosta em todas as áreas em que há trabalho em andamento (módulo 03 nos três apps e no serviço de saúde, IaC). Proposta: um PR próprio, por plataforma, depois que o módulo 03 entrar na `main`, começando pelo `_template-servico` e pelo `service-kit` (que se copiam para cada serviço novo). **Atualização (2026-12-13):** primeira leva feita na iteração 40 (466 arquivos fora das branches ativas, [log](../../09-memoria-multi-sessao/logs/2026-12-13-40-traduzir-codigo-para-ingles.md)); os 142 arquivos que as branches ativas alteraram ficam para uma segunda leva depois do merge delas |
| 12 | Iterações sem prompt bruto em `98-prompt` nem log em `09-memoria-multi-sessao` (AGENTS.md, regra 11): os PRs de implementação dos módulos 00 e 01 (22, 23, 25, 26, 41, 43, 47, 48) e os de IaC 49 a 55 não têm log próprio; o índice do `RESUMO.md` para na iteração 36 | vários | O prompt bruto é o texto do responsável; reconstruí-lo seria inventar. Os PRs têm descrição e os registros de decisão (`DEC-NNN`) cobrem as decisões |
| 13 | Numeração repetida: prompts `2026-12-08-005`, `-007`, `2026-12-10-001` e `2026-12-12-001` e logs das iterações 16, 21, 26 e 27 aparecem duas vezes (threads paralelas pegaram o mesmo número) | vários | Renomear quebraria links em logs e PRs. Sugestão para a regra 13 do AGENTS.md: cada thread reserva o número no `RESUMO.md` ao começar |
| 14 | Mensagens de commit e títulos de PR em português até o PR 36, depois da regra de 2026-12-08 | 9 a 36 | Histórico publicado; não se reescreve |
| 15 | iOS libera `NSAllowsLocalNetworking` também no build de prod; o Android só libera texto claro no build de debug | 26 | Só permite hosts locais (loopback, `.local`, IP literal), sem exposição real; alinhar exige variar o Info.plist por configuração no `project.yml`, que a thread do módulo 03 está mexendo |
| 16 | A exclusão de família (sair como último adulto, excluir conta) apaga numa única `TransactWriteItems` o META, cada membro e três itens por convite. Convites encerrados nunca saem da tabela, então uma família com uns 30 convites no histórico passa do limite de 100 itens da transação e a exclusão falha com erro 500 | 41 | Caso de borda que depende de meses de uso; a correção (apagar os convites encerrados fora da transação, depois do commit) muda o repositório do serviço e pede teste de integração com DynamoDB local. Fica como pendência do serviço |
| 17 | O throttle do estágio da API (50 de rajada, 20 por segundo) é um só para todos os usuários: um cliente abusivo esgota a cota de todos | 42 | É configuração de capacidade e custo, não defeito; entra com a borda e o WAF |

## Avisos às threads em andamento

Os fixes que tocam áreas de outras threads foram avisados pelo coordenador do projeto, à medida que foram feitos: IaC e CI/CD (stacks, `bin/env.ts`, workflows; nenhum arquivo do PR 58 tocado além de um hunk distante em `bin/env.ts`), módulo 03 (`safeReturnTo` do shell do web-app e `.gitignore`) e módulo 02 (remoção dos `.pyc` das ferramentas).
