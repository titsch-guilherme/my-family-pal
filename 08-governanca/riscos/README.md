---
id: GOV-RISCOS
status: rascunho
deriva_de: [00-visao, 02-requisitos-nao-funcionais, 03-arquitetura/01-sistema/02-decisoes-adr, 08-governanca/backlog/perguntas-em-aberto.md]
afeta: [08-governanca/backlog, 06-qualidade]
atualizado: 2026-12-07
---

# Registro de riscos

Riscos identificados na iteração 5 (2026-12-07), a partir dos documentos de `00` a `07`. Avaliação **inicial e qualitativa** (nenhum dado real ainda); revisar a cada iteração. Donos: **a definir** para todos (o responsável designa).

Escalas: **Probabilidade** e **Impacto** em Baixa / Média / Alta. **Exposição** = combinação (Alta/Alta = crítica). `Perguntas` referencia o [registro de perguntas em aberto](../backlog/perguntas-em-aberto.md) (pelo tema; os IDs `PQ-` são do registro).

## Resumo

| ID | Risco | Prob. | Impacto | Exposição |
|---|---|---|---|---|
| RISCO-001 | Rejeição na App Store (Diretriz 4.8, login só Google) | Alta | Alta | Crítica |
| RISCO-002 | LGPD: dados de saúde e de menores | Média | Alta | Alta |
| RISCO-003 | Inferência de LLM fora do Brasil | Média | Alta | Alta |
| RISCO-004 | Custo de LLM acima do previsto | Média | Alta | Alta |
| RISCO-005 | Prompt injection e escalada de privilégio do assistente | Média | Alta | Alta |
| RISCO-006 | Dependência do Bedrock AgentCore (PoC pendente) | Média | Média | Média |
| RISCO-007 | Custos fixos escondidos na AWS | Alta | Média | Alta |
| RISCO-008 | Fluxo de convite sem app instalado (deferred deep link) | Alta | Alta | Crítica |
| RISCO-009 | Lock-in AWS | Média | Média | Média |
| RISCO-010 | Equipe pequena operando multi-conta | Alta | Média | Alta |
| RISCO-011 | Decisões todas em `proposto` (nenhum ADR aprovado) | Alta | Média | Alta |
| RISCO-012 | Região primária indefinida | Alta | Média | Alta |
| RISCO-013 | Menor com conta Google e políticas de público infantil | Média | Alta | Alta |
| RISCO-014 | Cognito: login em navegador e custo por MAU | Média | Média | Média |
| RISCO-015 | Disponibilidade e qualidade da base de alimentos/licença ODbL | Média | Média | Média |
| RISCO-016 | iOS 26 e `minSdk 30` limitam a base instalada | Média | Média | Média |
| RISCO-017 | Hipóteses de produto não validadas | Média | Alta | Alta |
| RISCO-018 | Documentação cresce mais rápido que o código (desatualização) | Alta | Média | Alta |
| RISCO-019 | Dependência de Firebase e conta Google para observabilidade mobile | Baixa | Média | Baixa |
| RISCO-020 | Backoffice com acesso indevido a dados de famílias | Baixa | Alta | Média |

## Detalhe

### RISCO-001 — Rejeição na App Store por login exclusivo com Google (Diretriz 4.8)

| | |
|---|---|
| Descrição | A Diretriz 4.8 da App Store provavelmente exige que um app com login só de terceiro ofereça também Sign in with Apple ou login equivalente com proteção de privacidade. A decisão do responsável é "login só Google" (invariante de produto, `RF-IDF-AUTH-003`). A regra vigente precisa ser verificada antes da submissão. |
| Probabilidade / Impacto | Alta / Alta (bloqueia publicação no iOS) |
| Mitigação | Decidir cedo se Apple será segundo IdP federado no Cognito (só iOS ou todas as plataformas); verificar a regra atual nas diretrizes; se aceito, abrir ADR, atualizar RF de autenticação e telas; desenhar o Cognito já com múltiplos IdPs (ADR-0015 permite). |
| Dono | a definir |
| Origem | `03-arquitetura/01-sistema/06-integracoes/README.md` (pergunta 2); `03-arquitetura/02-por-componente/app-ios/README.md` (pergunta 1); índice de ADRs ("decisões ainda sem ADR") |
| Perguntas | Diretriz 4.8 / Sign in with Apple |

### RISCO-002 — LGPD: dados de saúde e de menores

| | |
|---|---|
| Descrição | Peso, medidas, objetivos e (no futuro) medicação são dados sensíveis (LGPD art. 5 e 11); menores exigem consentimento específico do responsável (art. 14). Falhas de consentimento, retenção, exclusão ou acesso (inclusive do backoffice) geram risco regulatório e de confiança. As interpretações atuais não foram validadas juridicamente. |
| Probabilidade / Impacto | Média / Alta |
| Mitigação | Validação jurídica antes da Fase 0; consentimento versionado e revogável (`RNF-PRIV-002/003`); minimização; retenção por categoria com TTL; exclusão ponta a ponta testada; dados de saúde fora de telemetria e treino de terceiros (`RNF-PRIV-008`); designar DPO; plano de incidentes (`RNF-PRIV-010`). |
| Dono | a definir |
| Origem | `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md`; `03-arquitetura/01-sistema/04-dados/README.md` |
| Perguntas | Validação jurídica, consentimento, retenção, dados de saúde entre adultos |

### RISCO-003 — Inferência de LLM fora do Brasil

| | |
|---|---|
| Descrição | Se o modelo do Bedrock só estiver disponível por inferência entre regiões (ou em outra região), dados de saúde e de menores contidos nas conversas atravessam a fronteira (transferência internacional, LGPD art. 33). |
| Probabilidade / Impacto | Média / Alta |
| Mitigação | Verificar modelos disponíveis em `sa-east-1` antes de escolher o modelo; minimizar dados enviados ao modelo (ferramentas devolvem só o necessário); base legal e cláusulas contratuais; informar o usuário; aceitar ou recusar inferência entre regiões por decisão explícita do responsável. |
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
| Perguntas | Confirmação por botão, lista de ações sensíveis, menor e assistente |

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
| Origem | ADR-0023; `RF-IDF-CONVITE-004`; `05-design/prototipos/1-auth-e-convite/README.md` (ponto 2) |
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
| Descrição | O ADR-0002 propõe `sa-east-1` (com `us-east-1` só para edge), mas não está aprovado. A escolha entre `sa-east-1` e `us-east-1` afeta custo (geralmente maior em `sa-east-1`), disponibilidade de serviços (AgentCore, Bedrock, RUM, Application Signals), latência, LGPD e DR. Decidir tarde exige migrar pilhas e dados. |
| Probabilidade / Impacto | Alta / Média |
| Mitigação | Decidir antes de EP-01; região como parâmetro da IaC; SCP de regiões; validar disponibilidade dos serviços necessários na região. |
| Dono | a definir |
| Origem | ADR-0002 e 10 outros documentos listados no registro de perguntas |
| Perguntas | Região AWS primária |

### RISCO-013 — Menor com conta Google e políticas de público infantil

| | |
|---|---|
| Descrição | Se menores com conta vinculada usam o app, Google Play (Families) e App Store (Kids/privacidade) podem exigir restrições de SDKs, analytics e anúncios; contas Google de menores (Family Link) têm regras próprias. |
| Probabilidade / Impacto | Média / Alta |
| Mitigação | Decidir o que o menor com conta pode fazer; revisar políticas das lojas antes de definir analytics; manter menor sem conta como padrão; coleta mínima. |
| Dono | a definir |
| Origem | `03-arquitetura/01-sistema/06-integracoes/README.md` (pergunta 4); IDF-P-09, IDF-P-16 |
| Perguntas | Menor com conta, políticas de público infantil |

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
| Descrição | A cobertura brasileira de código de barras e a qualidade nutricional variam entre TACO, TBCA e Open Food Facts; ODbL impõe obrigações (atribuição, compartilhamento de derivados). |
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
| Descrição | Operadores do backoffice podem ver dados de saúde, de menores e conversas; vazamento interno ou acesso sem justificativa. |
| Probabilidade / Impacto | Baixa / Alta |
| Mitigação | MFA obrigatório, papéis mínimos, dados de saúde ocultos por padrão, motivo registrado e trilha imutável (`RNF-ADMIN-PRIV-001`, `RNF-PRIV-013`); restrição de rede opcional; revisão periódica de acessos. |
| Dono | a definir |
| Origem | `02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md`; `03-arquitetura/02-por-componente/web-admin-app/README.md`; `01-requisitos-funcionais/05-backoffice/README.md` (BKO-P-07, BKO-P-08) |
| Perguntas | O que o backoffice vê, administradores iniciais (PQ-063, PQ-065, PQ-042) |

## Como manter

1. Revisar probabilidade/impacto a cada iteração e registrar mudanças na ata.
2. Risco mitigado: marcar `mitigado` com a data e o motivo; não apagar.
3. Achado de implementação que revele risco novo segue o fluxo de retorno (`AGENTS.md`, seção 4).
