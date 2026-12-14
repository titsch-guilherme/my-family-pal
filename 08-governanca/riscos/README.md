---
id: GOV-RISCOS
status: rascunho
deriva_de: [00-visao, 02-requisitos-nao-funcionais, 03-arquitetura/01-sistema/02-decisoes-adr, 08-governanca/backlog/perguntas-em-aberto.md, 03-arquitetura/01-sistema/02-decisoes-adr/0031-apps-mobile-multi-modulares.md, 03-arquitetura/01-sistema/02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md, 03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md, 03-arquitetura/01-sistema/02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md]
afeta: [08-governanca/backlog, 06-qualidade]
atualizado: 2026-12-07
---

# Registro de riscos

Riscos identificados na iteração 5 (2026-12-07), a partir dos documentos de `00` a `07`, e na iteração 6 (RISCO-021 a RISCO-026, a partir da fundação de código e dos ADRs 0031 a 0034) e na iteração 7 (RISCO-027 e RISCO-028, e ajustes após a revisão do responsável de 2026-12-07). Avaliação **inicial e qualitativa** (nenhum dado real ainda); revisar a cada iteração. Donos: **a definir** para todos (o responsável designa).

Escalas: **Probabilidade** e **Impacto** em Baixa / Média / Alta. **Exposição** = combinação (Alta/Alta = crítica). `Perguntas` referencia o [registro de perguntas em aberto](../backlog/perguntas-em-aberto.md) (pelo tema; os IDs `PQ-` são do registro).

## Resumo

| ID | Risco | Prob. | Impacto | Exposição |
|---|---|---|---|---|
| RISCO-001 | Rejeição na App Store (Diretriz 4.8, login só Google); mitigação planejada: e-mail e senha | Média | Alta | Alta |
| RISCO-002 | LGPD: dados de saúde e de dependentes | Média | Alta | Alta |
| RISCO-003 | Inferência de LLM e dados fora do Brasil (transferência internacional) | Média | Alta | Alta |
| RISCO-004 | Custo de LLM acima do previsto | Média | Alta | Alta |
| RISCO-005 | Prompt injection e escalada de privilégio do assistente | Média | Alta | Alta |
| RISCO-006 | Dependência do Bedrock AgentCore (PoC pendente) | Média | Média | Média |
| RISCO-007 | Custos fixos escondidos na AWS | Alta | Média | Alta |
| RISCO-008 | Fluxo de convite sem app instalado (deferred deep link) | Alta | Alta | Crítica |
| RISCO-009 | Lock-in AWS | Média | Média | Média |
| RISCO-010 | Equipe pequena operando multi-conta | Alta | Média | Alta |
| RISCO-011 | Decisões todas em `proposto` (nenhum ADR aprovado) | Alta | Média | Alta |
| RISCO-012 | Região primária indefinida (**mitigado**: `us-east-1` decidida em 2026-12-07) | Baixa | Média | Baixa |
| RISCO-013 | Dependente com conta Google e políticas de público infantil | Média | Alta | Alta |
| RISCO-014 | Cognito: login em navegador e custo por MAU | Média | Média | Média |
| RISCO-015 | Disponibilidade e qualidade da base de alimentos/licença ODbL | Média | Média | Média |
| RISCO-016 | iOS 26 e `minSdk 30` limitam a base instalada | Média | Média | Média |
| RISCO-017 | Hipóteses de produto não validadas | Média | Alta | Alta |
| RISCO-018 | Documentação cresce mais rápido que o código (desatualização) | Alta | Média | Alta |
| RISCO-019 | Dependência de Firebase e conta Google para observabilidade mobile | Baixa | Média | Baixa |
| RISCO-020 | Backoffice com acesso indevido a dados de famílias | Baixa | Alta | Média |
| RISCO-021 | Runtime `nodejs26.x` do Lambda indisponível em `us-east-1` | Média | Alta | Alta |
| RISCO-022 | Complexidade dos microfrontends e de dois bundlers; shell acima do orçamento de bundle | Alta | Média | Alta |
| RISCO-023 | Workaround Hilt × Kotlin 2.5 e dependência de versões muito recentes no Android | Média | Média | Média |
| RISCO-024 | Toolchain Swift local (6.2) diferente do declarado (6.4.3) | Média | Baixa | Baixa |
| RISCO-025 | Versões publicadas no mesmo dia e exceção da idade mínima de pacotes do pnpm | Média | Média | Média |
| RISCO-026 | Três cópias do check de arquitetura dos frontends web | Alta | Baixa | Baixa |
| RISCO-027 | Região `us-east-1`: transferência internacional (LGPD) e COPPA; validação jurídica adiada | Média | Alta | Alta |
| RISCO-028 | Testes de dispositivo fora da CI: regressão em apps mobile | Média | Média | Média |
| RISCO-029 | Login por senha: resposta diferente com o toggle desligado revela conta de senha (risco aceito em 2026-12-14, DEC-354) | Baixa | Baixa | Baixa |

## Detalhe

### RISCO-001 — Rejeição na App Store por login exclusivo com Google (Diretriz 4.8)

| | |
|---|---|
| Descrição | A Diretriz 4.8 da App Store (texto conferido em 2026-12-14, atualização de 16/10/2026) exige que um app que usa login de terceiro para a conta principal ofereça **outro serviço de login equivalente** que (1) limite a coleta a nome e e-mail, (2) deixe a pessoa manter o e-mail privado ao criar a conta e (3) não colete interações para anúncios sem consentimento. Hoje o app só tem Google. |
| Probabilidade / Impacto | Média / Alta (bloqueia publicação no iOS); era Alta / Alta antes da mitigação planejada em 2026-12-07 |
| Mitigação | **Em andamento (2026-12-14, `DEC-350`, ADR-0071):** login por e-mail e senha do produto, atrás de toggle (`RF-IDF-SENHA-001` a `-009`), a partir do login de teste. Atende os critérios (1) e (3); o (2) depende de o revisor aceitar o "Ocultar meu e-mail" do iCloud+ no campo de e-mail, então o risco **cai, mas não some**. Sign in with Apple ficou como `BL-IDF-AUTH-04`, a decidir antes da primeira submissão (PQ-221). **Planejada antes (2026-12-07, PQ-059):** oferecer **e-mail e senha** como login equivalente (criar usuário com e-mail e senha, vincular a conta Google a usuário existente e criar senha para quem entrou pelo Google; épico no [backlog](../backlog/README.md)). **O risco segue aberto**: a App Store ainda pode exigir Sign in with Apple; por isso verificar a regra vigente antes da submissão e, se exigido, adicionar Apple como IdP federado no Cognito (ADR-0015 permite múltiplos IdPs; abrir ADR e atualizar RF de autenticação e telas). Só marcar `mitigado` após a aprovação da revisão da loja. |
| Dono | a definir |
| Origem | `03-arquitetura/01-sistema/06-integracoes/README.md` (pergunta 2); `03-arquitetura/02-por-componente/app-ios/README.md` (pergunta 1); índice de ADRs ("decisões ainda sem ADR") |
| Perguntas | Diretriz 4.8 / Sign in with Apple |

### RISCO-002 — LGPD: dados de saúde e de dependentes

| | |
|---|---|
| Descrição | Peso, medidas, objetivos e (no futuro) medicação são dados sensíveis (LGPD art. 5 e 11); dependentes exigem consentimento específico do responsável (art. 14). Falhas de consentimento, retenção, exclusão ou acesso (inclusive do backoffice) geram risco regulatório e de confiança. As interpretações atuais não foram validadas juridicamente. |
| Probabilidade / Impacto | Média / Alta |
| Mitigação | Validação jurídica antes da Fase 0 (**adiada pelo responsável em 2026-12-07, PQ-050**: retomar antes do lançamento; ver RISCO-027); termos de uso, política de privacidade e aviso ao adicionar dependente (PQ-051); consentimento versionado e revogável (`RNF-PRIV-002/003`); minimização; retenção por categoria com TTL; exclusão ponta a ponta testada; dados de saúde fora de telemetria e treino de terceiros (`RNF-PRIV-008`); designar DPO; plano de incidentes (`RNF-PRIV-010`). |
| Dono | a definir |
| Origem | `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md`; `03-arquitetura/01-sistema/04-dados/README.md` |
| Perguntas | Validação jurídica, consentimento, retenção, dados de saúde entre adultos |

### RISCO-003 — Inferência de LLM e dados fora do Brasil

| | |
|---|---|
| Descrição | Com a região primária `us-east-1` (decisão de 2026-12-07), dados de usuários brasileiros (mercado secundário) ficam fora do Brasil, e o mesmo vale para as conversas enviadas ao Bedrock (transferência internacional, LGPD art. 33). Se o modelo só estiver disponível por inferência entre regiões, dados de saúde e de dependentes atravessam a fronteira de novo. Decisão atual (PQ-053): inferência na região primária por enquanto. Ver também RISCO-027. |
| Probabilidade / Impacto | Média / Alta |
| Mitigação | Verificar modelos disponíveis em `us-east-1` antes de escolher o modelo (ADR-0024 adiado); minimizar dados enviados ao modelo (ferramentas devolvem só o necessário); base legal e cláusulas contratuais; informar o usuário; aceitar ou recusar inferência entre regiões por decisão explícita do responsável. |
| Dono | a definir |
| Origem | ADR-0002, ADR-0024; `03-arquitetura/01-sistema/07-infraestrutura/README.md` (pergunta 3); `03-arquitetura/01-sistema/04-dados/README.md` (pergunta 4) |
| Perguntas | Bedrock entre regiões, região primária |

### RISCO-004 — Custo de LLM acima do previsto

| | |
|---|---|
| Descrição | O custo variável do assistente pode superar a receita por família; a meta de referência (USD 1,00/família/mês; teto USD 3,00, `RNF-CUSTOS-006`) é proposta, sem modelo de negócio definido. Laços longos de ferramentas ou abuso multiplicam tokens. |
| Probabilidade / Impacto | Média / Alta |
| Mitigação | Cotas por turno, usuário e família (`RNF-AGENTE-CUSTOS-001`); limite de iterações; modelo menor como degradação; métrica de tokens por família e alerta; avaliar custo na suíte de avaliação do assistente; definir modelo de monetização antes do lançamento. |
| Dono | a definir |
| Origem | `02-requisitos-nao-funcionais/01-sistema/custos/README.md`; ADR-0024; `00-visao/README.md` (VIS-PQ-03) |
| Perguntas | Modelo de negócio, modelo/orçamento de LLM |

### RISCO-005 — Prompt injection e escalada de privilégio do assistente

| | |
|---|---|
| Descrição | Conteúdo não confiável (nomes de membros, receitas, convites) ou entradas do usuário podem induzir o assistente a executar ações fora do que o usuário pode, vazar dados de outra família ou burlar confirmações. É o risco de segurança mais específico do produto (invariante 4 e princípio "capacidades do usuário"). |
| Probabilidade / Impacto | Média / Alta |
| Mitigação | Token do usuário (nunca credencial ampla) e autorização final no serviço (ADR-0017); ferramentas filtradas por permissão; confirmação imposta pelo `api-agente`, não pelo modelo; dados tratados como não confiáveis; filtros de saída; suíte de ataques versionada com **zero falhas** como portão ([`avaliacao-do-assistente`](../../06-qualidade/avaliacao-do-assistente/README.md)); red team antes do lançamento. |
| Dono | a definir |
| Origem | `RF-IA-LIMITES-001/003/009`; `RNF-AGENTE-SEG-006`; ADR-0017 |
| Perguntas | Confirmação por botão, lista de ações sensíveis, dependente e assistente |

### RISCO-006 — Dependência do Bedrock AgentCore (PoC pendente)

| | |
|---|---|
| Descrição | O ADR-0007 propõe AgentCore Runtime condicionado a PoC. Serviço novo: risco de maturidade, mudanças de preço/API, integração com CloudFront por path, repasse de token e streaming nos três clientes. |
| Probabilidade / Impacto | Média / Média |
| Mitigação | Executar a PoC com critérios de saída antes de depender dela; manter plano B (Lambda com response streaming atrás de API Gateway) com o mesmo contrato HTTP em container; isolar o provedor atrás de uma camada própria no `api-agente`. |
| Dono | a definir |
| Origem | ADR-0007; `03-arquitetura/01-sistema/07-infraestrutura/analise-compute-microsservicos.md` |
| Perguntas | Aceitar lock-in moderado do AgentCore |

### RISCO-007 — Custos fixos escondidos na AWS

| | |
|---|---|
| Descrição | A meta "custo ~zero sem uso" (`RNF-CUSTOS-001`) pode ser violada por itens com custo fixo: WAF, zonas hospedadas, KMS (CMKs), Secrets Manager, Cognito acima do nível gratuito, Config/Security Hub/GuardDuty em várias contas, NAT Gateway, CloudWatch Logs/RUM, provisioned concurrency. Com 5 contas, o piso se multiplica. |
| Probabilidade / Impacto | Alta / Média |
| Mitigação | Aceitar explicitamente a lista de itens fixos (pergunta em aberto); `cdk-nag` e policy-as-code contra recursos de custo fixo (`RNF-CUSTOS-002`); Budgets e anomalia por conta; teste de ambiente ocioso por 7 dias; ligar serviços de segurança em `dev` só se o custo for aceito. |
| Dono | a definir |
| Origem | `02-requisitos-nao-funcionais/01-sistema/custos/README.md`; `03-arquitetura/01-sistema/07-infraestrutura/escalabilidade-e-custos.md`; ADR-0005 |
| Perguntas | Orçamento por ambiente, custos fixos aceitos, Control Tower, Security Hub em dev |

### RISCO-008 — Fluxo de convite sem app instalado (deferred deep link)

| | |
|---|---|
| Descrição | O convite por link compartilhado é o caminho principal de entrada de novos membros (`VIS-HIP-06`). Se o app não está instalado, o deep link se perde na instalação; no iOS e no Android a recuperação do convite após a instalação é limitada sem SDKs de terceiros (ADR-0023 propõe solução própria). Falha aqui derruba a adesão. |
| Probabilidade / Impacto | Alta / Alta |
| Mitigação | Página `my-family-pal.com/invite/{token}` com lojas e "Continuar no navegador" (web-app) como caminho garantido; recuperação pós-instalação como melhoria (portapapéis/referrer, quando permitido); App Links e Universal Links verificados em release; testes E2E do fluxo sem app (jornada 3 da estratégia de testes); medir taxa de aceite. |
| Dono | a definir |
| Origem | ADR-0023; `RF-IDF-CONVITE-004`; `05-design/telas/identidade-e-familia.md` (ponto 2) |
| Perguntas | Convite sem app instalado, validade do convite |

### RISCO-009 — Lock-in AWS

| | |
|---|---|
| Descrição | Serverless-first com Cognito, Lambda, DynamoDB, EventBridge, Bedrock e CloudFront acopla o produto à AWS; migrar custaria alto. |
| Probabilidade / Impacto | Média / Média |
| Mitigação | Aceitar conscientemente o lock-in em troca de custo ocioso zero e menos operação; manter contratos (JSON Schema, CloudEvents), domínio puro (sem SDK AWS no núcleo) e servidor HTTP em container no agente; documentar o custo de saída; registrar no ADR de cada serviço o equivalente portátil. |
| Dono | a definir |
| Origem | ADR-0005, ADR-0006, ADR-0020, ADR-0007 |
| Perguntas | — |

### RISCO-010 — Equipe pequena operando multi-conta

| | |
|---|---|
| Descrição | Cinco contas, IAM Identity Center, SCPs, pipelines OIDC e observabilidade exigem operação desproporcional para uma equipe muito pequena; risco de erro humano, configuração divergente e falta de plantão. |
| Probabilidade / Impacto | Alta / Média |
| Mitigação | Tudo como código (CDK) e ambiente como parâmetro; começar sem Control Tower; automatizar drift e alertas; runbooks curtos; limitar acessos humanos a `prod`; adiar contas e controles não essenciais; definir quem recebe alertas. |
| Dono | a definir |
| Origem | ADR-0001, ADR-0008, ADR-0009; `07-devops/operacao/README.md` |
| Perguntas | Control Tower, acesso a prod, plantão |

### RISCO-011 — Nenhum ADR aprovado

| | |
|---|---|
| Descrição | Todos os 30 ADRs estão `proposto`. Código e componentes dependem de decisões aprovadas (`AGENTS.md`, critérios de passagem); começar a construir antes pode gerar retrabalho. |
| Probabilidade / Impacto | Alta / Média |
| Mitigação | Revisão do responsável por ordem de dependência (região, identidade, compute, IaC, linguagem primeiro); a [ata da iteração 5](../atas-e-decisoes/2026-12-07-iteracao-05.md) lista todos. |
| Dono | a definir |
| Origem | `03-arquitetura/01-sistema/02-decisoes-adr/README.md` |
| Perguntas | Todas as de arquitetura |

### RISCO-012 — Região primária indefinida

| | |
|---|---|
| Descrição | **Mitigado em 2026-12-07:** o responsável aprovou o ADR-0002 com a região primária `us-east-1` (PQ-067), que substitui a proposta `sa-east-1`. Risco residual: mudar de região depois exige migrar pilhas e dados; as consequências de LGPD e COPPA estão em RISCO-003 e RISCO-027. (Descrição original: a escolha entre `sa-east-1` e `us-east-1` afeta custo, serviços, latência, LGPD e DR.) |
| Probabilidade / Impacto | Alta / Média |
| Mitigação | Decidida; região como parâmetro da IaC; SCP de regiões; validar disponibilidade dos serviços necessários em `us-east-1` (PQ-148). |
| Dono | a definir |
| Origem | ADR-0002 e 10 outros documentos listados no registro de perguntas |
| Perguntas | Região AWS primária |

### RISCO-013 — Dependente com conta Google e políticas de público infantil

| | |
|---|---|
| Descrição | Se dependentes com conta vinculada usam o app, Google Play (Families) e App Store (Kids/privacidade) podem exigir restrições de SDKs, analytics e anúncios; contas Google de dependentes (Family Link) têm regras próprias. |
| Probabilidade / Impacto | Média / Alta |
| Mitigação | Permissões do dependente com conta decididas (PQ-026). **A revisão das políticas de público infantil das lojas foi adiada (PQ-054, 2026-12-07)**: retomar antes da submissão e antes de ligar analytics (GA4 nos frontends web exige consentimento; nenhum SDK de analytics para dependentes sem essa revisão); manter dependente sem conta como padrão; coleta mínima. |
| Dono | a definir |
| Origem | `03-arquitetura/01-sistema/06-integracoes/README.md` (pergunta 4); IDF-P-09, IDF-P-16 |
| Perguntas | Dependente com conta, políticas de público infantil |

### RISCO-014 — Cognito: login em navegador e custo por MAU

| | |
|---|---|
| Descrição | O Cognito managed login abre aba de navegador (UX menos nativa que o seletor de contas Google); o plano Essentials tem custo por MAU e é necessário para claims de família no access token. |
| Probabilidade / Impacto | Média / Média |
| Mitigação | Validar UX em protótipo; confirmar custo; manter o IdP isolado atrás da camada de autenticação dos clientes. |
| Dono | a definir |
| Origem | `03-arquitetura/01-sistema/05-seguranca-e-autenticacao/README.md`; `03-arquitetura/01-sistema/06-integracoes/README.md` |
| Perguntas | UX de login, plano do Cognito |

### RISCO-015 — Base de alimentos e licença ODbL

| | |
|---|---|
| Descrição | O catálogo inicial é o **dos EUA** (PQ-147): a cobertura de código de barras e a qualidade nutricional variam entre USDA FoodData Central e Open Food Facts; TACO e TBCA (Brasil) ficam como fonte secundária. ODbL impõe obrigações (atribuição, compartilhamento de derivados). |
| Probabilidade / Impacto | Média / Média |
| Mitigação | Pesquisa antecipada (ver [`pesquisas`](../pesquisas/README.md)); catálogo base separado do catálogo da família; permitir cadastro manual. Impacta a Fase 1. |
| Dono | a definir |
| Origem | `03-arquitetura/01-sistema/06-integracoes/README.md` (pergunta 3) |
| Perguntas | Fonte da base de alimentos |

### RISCO-016 — Versões mínimas limitam a base instalada

| | |
|---|---|
| Descrição | iOS 26 (muito recente) e Android 11 excluem aparelhos antigos; o público-alvo (famílias) pode ter dispositivos mais velhos. |
| Probabilidade / Impacto | Média / Média |
| Mitigação | Decisão do responsável (item 6 do pedido); medir base de dispositivos do público-alvo; revisar o mínimo antes do lançamento; web-app como alternativa. |
| Dono | a definir |
| Origem | ADR-0022; `RNF-COMPAT-001/002` |
| Perguntas | Público-alvo e dispositivos de referência |

### RISCO-017 — Hipóteses de produto não validadas

| | |
|---|---|
| Descrição | As hipóteses `VIS-HIP-01..09` ainda não foram testadas com famílias; construir sem validar pode gerar produto sem adesão. |
| Probabilidade / Impacto | Média / Alta |
| Mitigação | Pesquisa com famílias (ver [`pesquisas`](../pesquisas/README.md)); lançar a Fase 0 para um grupo pequeno; metas numéricas de sucesso definidas. |
| Dono | a definir |
| Origem | `00-visao/proposta-de-valor/README.md` |
| Perguntas | Metas de sucesso, família-alvo |

### RISCO-018 — Documentação cresce mais rápido que o código

| | |
|---|---|
| Descrição | Muitos documentos `rascunho`/`proposto` e inconsistências entre eles (ver ata) aumentam o custo de manter a fonte da verdade; a doc pode divergir do código. |
| Probabilidade / Impacto | Alta / Média |
| Mitigação | Regra de rastreabilidade (`AGENTS.md`); revisão holística a cada iteração; links em vez de cópias; aging da memória multi-sessão; checagem de consistência no CI de documentação (a avaliar). |
| Dono | a definir |
| Origem | `AGENTS.md`; observações de inconsistência na ata da iteração 5 |
| Perguntas | — |

### RISCO-019 — Dependência de Firebase e conta Google

| | |
|---|---|
| Descrição | Crashlytics/Remote Config exigem Google Play Services e projeto Firebase por ambiente; usuários sem Play Services e a política de privacidade em apps com dados de saúde precisam ser tratados. |
| Probabilidade / Impacto | Baixa / Média |
| Mitigação | Telemetria sem PII/saúde; Analytics só se aprovado; camada própria (`FlagClient`) e provider substituível; definir dono do projeto Firebase. |
| Dono | a definir |
| Origem | `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/README.md`; ADR-0012, ADR-0013 |
| Perguntas | Firebase Analytics, dono do projeto Firebase |

### RISCO-020 — Acesso indevido do backoffice a dados de famílias

| | |
|---|---|
| Descrição | Operadores do backoffice podem ver dados de saúde, de dependentes e conversas; vazamento interno ou acesso sem justificativa. |
| Probabilidade / Impacto | Baixa / Alta |
| Mitigação | MFA obrigatório, papéis mínimos, dados de saúde ocultos por padrão, motivo registrado e trilha imutável (`RNF-ADMIN-PRIV-001`, `RNF-PRIV-013`); restrição de rede opcional; revisão periódica de acessos. |
| Dono | a definir |
| Origem | `02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md`; `03-arquitetura/02-por-componente/web-admin-app/README.md`; `01-requisitos-funcionais/05-backoffice/README.md` (BKO-P-07, BKO-P-08) |
| Perguntas | O que o backoffice vê, administradores iniciais (PQ-063, PQ-065, PQ-042) |

### RISCO-021 — Runtime `nodejs26.x` do Lambda indisponível em `us-east-1`

| | |
|---|---|
| Descrição | Toda a stack (ADR-0033, ADR-0034) assume Node.js 26.14.0 em Lambda. O runtime gerenciado `nodejs26.x` foi anunciado em 20/11/2026 sem lista de regiões; pode não existir em `us-east-1`, ou chegar com patch diferente do fixado no workspace (`.nvmrc`, `engines`). Sem ele, os bundles esbuild do template não rodam como estão. |
| Probabilidade / Impacto | Média / Alta (bloqueia o primeiro deploy; plano B muda empacotamento e custo de cold start) |
| Mitigação | Verificar na conta `dev` antes do primeiro deploy (PQ-148); plano B do ADR-0033: imagem de container Lambda com a versão exata; manter o alvo do esbuild em `node26` e o bundle independente do mecanismo de implantação; se necessário, ajustar a versão do Node do workspace e registrar em ADR. |
| Dono | a definir |
| Origem | ADR-0033 (pergunta 1); `03-arquitetura/02-por-componente/servicos-cqrs/README.md` (pergunta 3) |
| Perguntas | PQ-148, PQ-067 |

### RISCO-022 — Complexidade dos microfrontends, dois bundlers e shell acima do orçamento

| | |
|---|---|
| Descrição | O `web-app` usa webpack 5 e Module Federation 2 com um shell e nove remotes; o `web-admin-app` e a `landing-page` usam Vite. São dois bundlers, uma config compartilhada fora de pacote (`apps/web-app/tooling`) e um contrato shell ↔ remote a versionar. O JS inicial do shell mede ~230 a 260 KB gzip, acima da meta de 200 KB de `RNF-WEB-DESEMP-002`; o CSS injetado como JS impede remover `'unsafe-inline'` da CSP. Para uma equipe pequena, o custo de manutenção e de depuração pode superar o ganho de isolamento. |
| Probabilidade / Impacto | Alta / Média |
| Mitigação | Medir o shell a cada PR (orçamento no CI); extrair o CSS (PQ-184); decidir a granularidade e o versionamento dos remotes cedo (PQ-150, PQ-151); revisar o custo dos remotes após a Fase 0 e agrupar se o ganho não aparecer; reavaliar Rspack ou MF com Vite (PQ-149). |
| Dono | a definir |
| Origem | ADR-0032; `03-arquitetura/02-por-componente/web-app/README.md` (perguntas 3 a 6) |
| Perguntas | PQ-149, PQ-150, PQ-151, PQ-183, PQ-184 |

### RISCO-023 — Workaround Hilt × Kotlin 2.5 e versões recentes no Android

| | |
|---|---|
| Descrição | O Hilt 2.61 não lê os metadados do Kotlin 2.5; a fundação força `kotlin-metadata-jvm` 2.5.0. Junto, AGP 9.5.3, KSP 2.3.15 e `compileSdk` 37.1 (exigido pelos AARs) formam uma combinação muito nova: uma atualização isolada pode quebrar o build ou o runtime do Hilt de forma sutil, e o teste de arquitetura é uma task própria (sem Konsist, que não suporta Kotlin 2.5). |
| Probabilidade / Impacto | Média / Média |
| Mitigação | Manter o workaround documentado em um único ponto do build; fixar versões exatas e atualizar em bloco por PR dedicado; testes de instrumentação e `assemble` dev/prod no CI; revisar o workaround a cada versão do Hilt (PQ-172) e migrar para Konsist quando houver suporte (PQ-155). |
| Dono | a definir |
| Origem | `03-arquitetura/02-por-componente/app-android/README.md` (pergunta 0); ADR-0031 |
| Perguntas | PQ-155, PQ-171, PQ-172 |

### RISCO-024 — Toolchain Swift local (6.2) diferente do declarado (6.4.3)

| | |
|---|---|
| Descrição | Os manifestos `Package.swift` usam `swift-tools-version: 6.2` porque o Xcode local traz Swift 6.2, enquanto o projeto declara 6.4.3 (`.swift-version`) e o pedido fixa 6.4.3. Recursos da 6.4 podem passar despercebidos localmente, ou código que compila no CI (6.4.3) pode não compilar nas máquinas de desenvolvimento. |
| Probabilidade / Impacto | Média / Baixa |
| Mitigação | Decidir se o CI compila também com 6.2 (PQ-153); atualizar o Xcode local e subir os manifestos para 6.4; o `.xcodeproj` gerado por XcodeGen e as builds Dev/Prod no simulador fazem parte da verificação (PQ-165). |
| Dono | a definir |
| Origem | ADR-0031 (pergunta 3); `03-arquitetura/02-por-componente/app-ios/README.md` (perguntas 3 a 5) |
| Perguntas | PQ-153, PQ-165 |

### RISCO-025 — Versões publicadas no mesmo dia e exceção da idade mínima do pnpm

| | |
|---|---|
| Descrição | A política do workspace é versão exata (`save-exact`) e idade mínima de publicação do pnpm (ADR-0034, RNF-MANUT-012) para reduzir o risco de cadeia de suprimentos. Duas versões pedidas (webpack-cli 7.3.2 e webpack-dev-server 6.2.0) foram publicadas no mesmo dia e entraram por exceção (`minimumReleaseAgeExclude`). Cada exceção reabre a janela de pacote comprometido e relaxa a regra. |
| Probabilidade / Impacto | Média / Média |
| Mitigação | Manter a lista de exceções curta, com data e motivo, e removê-las quando a idade mínima passar; auditoria de dependências e `allowBuilds` explícito para scripts de instalação (já restrito a `@swc/core`); lockfile único commitado e `engine-strict`; decidir a ferramenta de atualização (PQ-160). |
| Dono | a definir |
| Origem | ADR-0034; `codigo/pnpm-workspace.yaml` |
| Perguntas | PQ-160 |

### RISCO-026 — Três cópias do check de arquitetura dos frontends web

| | |
|---|---|
| Descrição | A checagem das regras hexagonais roda em Vitest (o TypeScript 7 nativo não oferece API para o typescript-eslint) e existe em três cópias (`web-app/tooling`, `web-admin-app/tooling`, `landing-page/scripts`). As cópias podem divergir e relaxar uma regra sem ninguém perceber; o mobile tem as próprias verificações (`verifyArchitecture` no Android). |
| Probabilidade / Impacto | Alta / Baixa |
| Mitigação | Extrair o núcleo comum para um pacote do workspace (PQ-176); até lá, tratar uma mudança de regra como mudança nas três cópias e cobrir com teste de contrato do próprio check; manter as regras documentadas em `03-arquitetura/01-sistema/09-modulos-e-camadas`. |
| Dono | a definir |
| Origem | `03-arquitetura/02-por-componente/web-admin-app/README.md` (pergunta 6); ADR-0032 |
| Perguntas | PQ-176 |

### RISCO-027 — Região `us-east-1`: transferência internacional (LGPD) e COPPA

| | |
|---|---|
| Descrição | Com a região primária `us-east-1` e o mercado primário nos EUA (PQ-001, PQ-067), (a) dados de usuários brasileiros são tratados fora do Brasil (transferência internacional, LGPD art. 33) e (b) dependentes nos EUA entram no escopo da **COPPA** e de leis estaduais (consentimento verificável do responsável, minimização, retenção). A validação jurídica foi **adiada** (PQ-050). |
| Probabilidade / Impacto | Média / Alta |
| Mitigação | Retomar PQ-050 antes do lançamento (LGPD e COPPA); termos de uso, política de privacidade e aviso ao adicionar dependente (PQ-051); consentimento do responsável versionado (`RNF-PRIV-002`); coleta mínima de dados de dependentes; exclusão de conta ponta a ponta (PQ-030); lançar primeiro só nos EUA se a validação não estiver pronta. |
| Dono | a definir |
| Origem | Revisão do responsável de 2026-12-07 (PQ-001, PQ-050, PQ-053, PQ-067); ADR-0002 |
| Perguntas | PQ-050 (adiada), PQ-053 |

### RISCO-028 — Testes de dispositivo fora da CI

| | |
|---|---|
| Descrição | Por decisão do responsável, testes com emulador/simulador rodam só localmente e a CI roda só o que não depende de Mac nem de emulador (ADR-0036). Regressões de UI e de integração com a plataforma podem chegar ao `main` se o desenvolvedor não rodar ou não anexar as evidências. |
| Probabilidade / Impacto | Média / Média |
| Mitigação | **Evidência obrigatória no PR** (logs, screenshots, vídeos, relatórios) conforme o template `.github/PULL_REQUEST_TEMPLATE/<componente>.md` (ADR-0036); MCP do Xcode para iOS; ambiente local completo (ADR-0035); revisão do PR confere as evidências; reavaliar CI com dispositivo (nuvem de dispositivos) se houver regressões. |
| Dono | a definir |
| Origem | Revisão do responsável de 2026-12-07 (item 06 e item 09); ADR-0036 |
| Perguntas | — |

### RISCO-029 — Login por senha: resposta diferente com o toggle desligado

| | |
|---|---|
| Descrição | Com o toggle de servidor `auth.password-sign-in.enabled` desligado, os gatilhos do Cognito recusam o login por senha de uma conta que existe ("login por senha desligado"), enquanto um e-mail sem conta recebe o "e-mail ou senha incorretos" do próprio Cognito. Quem chama a API direto consegue, nesse estado, saber se um e-mail tem conta de senha (ADR-0071). |
| Probabilidade / Impacto | Baixa / Baixa |
| Mitigação | **Risco aceito pelo responsável em 2026-12-14 (r26 do 01, DEC-354).** O toggle só fica desligado com contas de senha existentes por decisão do responsável (`RN-IDF-SENHA-015`); os apps não mostram o formulário com ele desligado; o bloqueio por tentativas e o WAF limitam a varredura. Igualar as respostas exigiria recusar no PreAuthentication sem saber se a senha está certa, o que esconde do suporte o motivo real. |
| Dono | responsável pelo produto |
| Origem | Revisão do PR 126 (login por e-mail e senha) |
| Perguntas | — |

## Como manter

1. Revisar probabilidade/impacto a cada iteração e registrar mudanças na ata.
2. Risco mitigado: marcar `mitigado` com a data e o motivo; não apagar.
3. Achado de implementação que revele risco novo segue o fluxo de retorno (`AGENTS.md`, seção 4).
