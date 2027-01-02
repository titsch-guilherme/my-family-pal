---
id: CODIGO-SERVICOS-API-AGENTE
status: proposto
deriva_de: [04-componentes/api-agente, ADR-0030, ADR-0033, ADR-0007]
afeta: [api-agente]
atualizado: 2026-12-24
---

# api-agente

Código do assistente. Ficha: [`04-componentes/api-agente`](../../../04-componentes/api-agente/README.md). Arquitetura: [`03-arquitetura/02-por-componente/api-agente`](../../../03-arquitetura/02-por-componente/api-agente/README.md).

- `src/` código ([estrutura interna](src/README.md))
- `tests/` testes ([convenções](tests/README.md))

## Stack

Node 26.14.0, TypeScript 7.0.2 e **Fastify 5.12.8**, arquitetura hexagonal ([ADR-0033](../../../03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md), seção "api-agente"). É um **servidor HTTP em container**, com o contrato do AgentCore (`POST /invocations`, `GET /ping`, porta **8080**), que também sai como pacote Lambda com resposta em streaming, o plano B que roda hoje ([ADR-0007](../../../03-arquitetura/01-sistema/02-decisoes-adr/0007-compute-api-agente.md)). Pacote do workspace pnpm: `@mfp/api-agente`. Fica **isolado**: não importa código de nenhum serviço CQRS e não usa o plugin de autenticação por claims do API Gateway do `@mfp/service-kit`; reutiliza só as partes genéricas (logger, correlação, erros RFC 9457) e `@mfp/contracts`.

## Situação

| Contrato | Situação |
|---|---|
| `QRY-GetAssistantStart` | Pronto. A sessão de treino não vem daqui: o app a lê do serviço de saúde (DEC-1532) |
| `CMD-SendMessage`, `CMD-StopResponse` | Prontos para texto, sugestões e foto, com as consultas e as ações listadas abaixo. Com `sessionContext`, responde em modo treino. Resposta por opções entra com o RF dela |
| `CMD-ResolvePendingAction` | Pronto para confirmações, de uma ação ou de uma lista, e para as propostas de refeição, plano de treino e receita |
| `CMD-UndoAssistantAction` | Pronto para o registro de progresso, o "comi o planejado" e a série registrada, por 10 minutos. O que desfaz fica no registro da ação, com só o id do que foi criado, e o serviço dono decide com a permissão do momento |
| `CMD-ReportSessionAction` | Pronto: o celular conta a ação do treino que não aplicou, ou que a pessoa desfez nele (`DEC-2817`) |
| `QRY-ListConversations`, `QRY-GetConversation`, `CMD-DeleteConversation`, `CMD-DeleteAllConversations` | Prontos |
| `admin/*`: `AdminGetAssistantUsage`, `AdminGetAssistantUsageSettings`, `AdminListAssistantSettingChanges`, `AdminSetAssistantMonthlyCap`, `AdminSetAssistantRequestLimits`, `AdminSetFamilyAssistantCapException`, `AdminRemoveFamilyAssistantCapException`, `AdminSuspendAssistant`, `AdminResumeAssistant`, `AdminListAssistantControls` (pausas e alertas) | Prontos, na API de gestão do backoffice. O registro na trilha do fim por data, o alerta de conteúdo de terceiros (`SIN-IA-04`) e as confirmações ainda não |
| Demais contratos de `codigo/contratos/agent` | A fazer |

Ações: `COMMANDS`, em `scripts/generate-tools.ts`, diz quais commands o assistente usa. Cada um tem o seu cartão em `adapters/outbound/tools`: `confirmations.ts` (o que muda, antes do toque) ou `results.ts` (o que mudou, quando o contrato não pede confirmação). Um command sem cartão impede o serviço de subir. Hoje há:

- **Família**: nome, papéis, convites, dependentes, perfis e, das preferências, o idioma, as unidades, a ordem da navegação e os atalhos do Início (`family.ts`).
- **Saúde**: progresso, avaliação corporal, objetivos, treinos, planos, exercícios próprios, padrões de treino e o treino já feito. Um plano inteiro sai como proposta.
- **Alimentação**: diário, metas, dieta e alergias, favoritos, cardápio da semana, alimentos da família e receitas. Gerar o cardápio da semana com pedidos. Uma refeição dita em palavras livres e uma receita por texto saem como propostas.

Quem vê cada ferramenta sai da autorização do contrato: as só de administrador não vão para os outros adultos, e o dependente com conta recebe só as que o contrato abre para ele (`RN-IA-FERRAMENTAS-004`). É uma camada a mais: quem decide é o serviço dono.

O que o cartão mostra vem sempre dos serviços, nunca do modelo. Para achar o registro que o modelo citou, a ferramenta pede dados que não vão no command (`LOOKUP_PARAMS`: de quem é, qual medida, qual dia). Sem `memberId`, a ação é da pessoa que conversa. O valor de saúde aparece só no cartão: o registro de ações guarda o `record` do cartão, sem ele (`RN-IA-LIMITES-015`).

As quantidades dos cartões saem nas unidades da conta de quem conversa (`RN-IDF-MEMBRO-018` e `-019`), também quando o dado é de outra pessoa: peso, medidas, carga e alimentos (g e mL, ou oz e fl oz). A conversão fica em `domain/units.ts` e `labels.ts`. O command leva sempre o valor em kg, cm, g ou mL, e os nutrientes continuam em gramas.

Os alimentos do catálogo base aparecem no idioma do app, e o diário, a receita e a cópia para a família guardam esse nome (`DEC-347`). O sistema manda o idioma, na consulta (`reads.ts`) e no command; o modelo não o escolhe.

Cartões de visualização (`RF-IA-CONVERSA-016`): `view-cards.ts` diz quais consultas têm cartão (dia alimentar, cardápio da semana, treino de hoje, guia do exercício e evolução de uma medida). O cartão nasce da resposta da consulta, nas unidades e no idioma da pessoa, e entra no fim da resposta. O modelo recebe o que o cartão mostra, para não repetir. Ficam só no texto: consulta sem cartão próprio, dado ausente, mais de três cartões num pedido e o que foi lido antes de uma alteração. Depois de uma alteração, a mesma pergunta volta ao serviço em vez de repetir a resposta antiga (DEC-1541), e as leituras de saúde e alimentação esperam a versão que o pedido gravou (ADR-0078). "Treino concluído" sai do command que conclui a sessão (`workout-session.ts`), não de uma consulta.

**Propostas** (ADR-0054): as ferramentas `propose_*` (`PROPOSALS`, em `scripts/generate-tools.ts`) só montam o cartão, com tudo o que será salvo. O toque em salvar, por até 30 minutos, manda os commands do serviço dono. Se um é recusado, os anteriores são desfeitos e o cartão continua lá para outro toque. Se um fica sem resposta, ele pode ter sido gravado: nada é desfeito, o cartão mostra o que ficou salvo e outro toque continua com as mesmas chaves, sem gravar duas vezes. Quando algo fica salvo sem o resto, o serviço escreve o log `proposal.not_undone`, que aciona um alarme.

**Treino em andamento** (`workout-session.ts`, `RF-IA-TREINO-*`): começar, registrar uma série, desfazer, concluir e descartar. Onde a sessão vive decide o que sai (ADR-0065): no web, os commands do serviço de saúde; nos aparelhos, um `session_action` que o app aplica. No Android e no iPhone (`X-Client-Platform`), começar também é do app: sai um `session_action` com `action: start`, nada é gravado no serviço, e a mesma resposta não registra série nem começa outro treino (`DEC-1539`). O `sessionContext` do pedido diz qual sessão está na tela e em que revisão. Se ela mudou, nada é gravado e a resposta traz o aviso `assistant.workout.stale`. Cada pedido registra no máximo uma série. Os parâmetros que o modelo vê (`WORKOUT_PARAMS`) são próprios, porque os commands pedem ids que ele não conhece. O aviso de dor (`domain/pain.ts`) vem de uma lista de palavras, como o de emergência. O `sessionContext` nunca vai para o log.

Ação que depende do aparelho sai como botão (`device_action`), e nada acontece sem o toque (`RF-IA-CONVERSA-010`). A ferramenta devolve o botão em `shown`, que vai para a conversa e não para o modelo. O de compartilhar leva só o id do convite: o app pede o link a `QRY-GetInviteShareLink` no toque, e o link nunca passa pelo modelo, pela conversa guardada ou pelo registro de ações. O de abrir o leitor (`lookup_food_by_barcode` sem o número) só sai nos apps Android e iOS. O de escolher a foto (`pick_photo`, que não vem de um contrato) só é oferecido onde há armazenamento de fotos e a quem pode mandar uma: os adultos e, onde `DEPENDENT_PHOTOS` libera, o dependente com conta (`RN-IA-CONVERSA-024`). O app diz qual é no cabeçalho `X-Client-Platform` (`web`, `android` ou `ios`; sem ele, `web`), e é por ele também que o idioma não é gravado a partir do iPhone (ADR-0082 §4, `DEC-1550`).

Em `update_my_preferences`, o modelo diz só o que muda, e o sistema monta o command com o resto como estava (`DEC-2201`): as unidades não citadas, os outros destinos da navegação e os outros atalhos do Início. O quinto atalho é recusado com a lista dos quatro, para a pessoa escolher qual sai, e o dependente não tem atalhos. Os destinos e as seções que existem estão em `domain/navigation.ts`, e um teste os compara com os do web-app. Os avisos e o recorde da sequência não são parâmetros.

Na lista de compras (`shopping.ts`), a consulta entrega ao modelo a quantidade já arredondada para cima, como a tela, e só os 50 comprados mais recentes. Se a família ainda não tem a lista (`ready: false`), o sistema manda `PrepareShoppingList` e lê de novo, como a tela faz ao abrir: o modelo não escolhe isso. "Desfazer" existe para um item adicionado e para itens marcados; vários itens adicionados de uma vez não têm, porque o serviço remove um por vez.

`list_my_assistant_actions` ("O que você fez por mim hoje?") é a única consulta do próprio serviço: usa a mesma leitura de `QRY-ListMyAssistantActions`, traz até 50 ações e mostra o botão que abre a tela "Ações do assistente". O modelo recebe o resumo de cada ação, sem ids nem valores de saúde.

Uma lista de alterações conta como uma chamada no limite de 8 do ADR-0063: ela vira um cartão só, e sem isso o lote de até 20 da `RN-IA-LIMITES-013` nunca caberia num pedido.

Em `dev`, as pilhas `mfp-dev-svc-agente-data` e `mfp-dev-svc-agente` têm a tabela, a função e a API. Falta o modelo: até ele entrar, o assistente responde que está indisponível. O web-app de dev já o mostra (`DEC-1651`). Em `prod` não há nada.

Quem a equipe bloqueou no backoffice (`RF-BKO-ACAO-001` e `-002`) recebe `403 account-blocked` no chat e também ao listar, abrir, avaliar ou apagar conversas, mesmo com o token ainda válido: cada operação lê antes `QRY-GetMyContext`, e a recusa do serviço de identidade é repassada. Se esse serviço não responde, o histórico responde `503`.

## Comandos

```sh
pnpm --filter @mfp/api-agente run "/^(typecheck|test|build)$/"
pnpm local:up --only servico-identidade-familia   # serviços e borda local, num terminal
pnpm --filter @mfp/api-agente generate:tools       # depois de mudar uma query, um command ou o x-assistant deles
pnpm --filter @mfp/api-agente generate:texts       # depois de mudar no catálogo um texto dos cartões
pnpm --filter @mfp/api-agente dev                 # http://localhost:4000/agent/v1/..., noutro (a borda já aponta para a 8080)
```

`main/lambda.ts` é a entrada da Lambda (`dist/lambda`), a que está na AWS, e `main/runtime.ts` a do container do AgentCore (`dist/container`). `main/account-erasure-lambda.ts` (`dist/account-erasure`) apaga o histórico de quem excluiu a conta, e `main/data-export-lambda.ts` (`dist/data-export`) grava a parte do assistente na exportação pedida pelo titular (RF-BKO-ACAO-007). `main/mcp-actions-lambda.ts` (`dist/mcp-actions`) grava o que o MCP para membros fez, e `main/mcp-controls-lambda.ts` (`dist/mcp-controls`) diz a ele se há pausa (RF-IA-MCP-006). `main/admin-commands-lambda.ts` e `main/admin-queries-lambda.ts` (`dist/admin-commands`, `dist/admin-queries`) atendem os operadores do backoffice, com o login deles e o `@mfp/admin-kit`; não têm acesso às conversas. `main/server.ts` e `main/local.ts` são só da máquina local: o `build` falha se algo deles chegar ao pacote (ADR-0067).

## Configuração

| Variável | Uso |
|---|---|
| `SERVICE_ENV`, `SERVICE_VERSION`, `LOG_LEVEL`, `PSEUDONYM_SECRET`, `PORT` (8080) | Como nos serviços |
| `TABLE_NAME` | Tabela `mfp-<env>-agente` |
| `SHARED_TABLE_NAME` | Tabela `mfp-<env>-agente-shared`: a conversa que a pessoa envia à equipe ao avaliar, por 30 dias (ADR-0053, item 5) |
| `PHOTO_BUCKET` | Bucket `mfp-<env>-agente-photos-<conta>`, onde a foto espera a leitura única (ADR-0055). Sem ele, o assistente não oferece foto |
| `DEPENDENT_PHOTOS` | `true`: o dependente com conta também manda foto. Desligada por padrão, e a infraestrutura não a aceita em `prod` antes da PQ-050 (`RN-IA-CONVERSA-024`) |
| `API_BASE_URL` | Origem dos serviços: único endereço que recebe o token do usuário |
| `COGNITO_USER_POOL_ID`, `COGNITO_CLIENT_IDS` (separados por vírgula) | Validação do token de acesso |
| `REQUIRED_SCOPE` | `mfp-agent/chat` na AWS. Vazia, o escopo não é cobrado |
| `ALLOWED_ORIGINS` (separadas por vírgula) | Só na Lambda: origens do web-app que podem ler as respostas |
| `MODEL_PROVIDER` | Quem opera o modelo (ADR-0095): `bedrock` (padrão) ou `anthropic` (API direta da Anthropic) |
| `MODEL_ID` | No Bedrock, perfil de inferência `us.…`; na API da Anthropic, id sem prefixo (`claude-…`). Outro valor impede o serviço de subir. Vazio: assistente indisponível |
| `MODEL_ORGANIZATION_ID`, `MODEL_FEDERATION_RULE_ID`, `MODEL_SERVICE_ACCOUNT_ID`, `MODEL_WORKSPACE_ID` | Ids da conta da Anthropic, obrigatórios com `anthropic`. Não são segredos: a função troca a identidade da sua role por um token curto, e não há chave guardada |
| `MODEL_PRICES` | US$ por milhão de tokens: entrada, saída, leitura e escrita de cache. Obrigatória com um modelo |
| `MODEL_FIELDS` | JSON com opções próprias do modelo (quanto ele raciocina, por exemplo) |
| `GUARDRAIL_ID`, `GUARDRAIL_VERSION` | Filtro de conteúdo: lê o pedido atual e a resposta, não o histórico. Obrigatório com um modelo fora do ambiente local |
| `TURN_OUTPUT_TOKENS` | Tamanho máximo de uma resposta do modelo. Padrão: 4000 (`DEC-2533`); em `dev`, 8000 (`DEC-2956`) |
| `REQUESTS_PER_MINUTE`, `REQUESTS_PER_DAY` | Cota por pessoa (`RNF-AGENTE-CUSTOS-002`). Padrão: 10, 200 |

O teto mensal da família (`RNF-CUSTOS-006`) e os limites de um pedido (ADR-0063) não são variáveis: a equipe os muda no backoffice, e o serviço os lê da tabela a cada pedido. Os padrões e as faixas estão em `src/domain/usage-settings.ts`; um valor fora da faixa vale como o padrão.

As duas Lambdas de gestão recebem também as variáveis do `@mfp/admin-kit`, postas pelo CDK ([README do pacote](../../pacotes/admin-kit/README.md)).
