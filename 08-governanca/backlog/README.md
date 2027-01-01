---
id: GOV-BACKLOG
status: rascunho
deriva_de: [00-visao/roadmap/README.md, 08-governanca/backlog/revisoes/2026-12-13-situacao-dos-requisitos.md, 03-arquitetura/01-sistema/02-decisoes-adr/README.md, 01-requisitos-funcionais/01-identidade-e-familia, 01-requisitos-funcionais/04-assistente-ia, 01-requisitos-funcionais/05-backoffice, 07-devops]
afeta: [08-governanca/riscos, 06-qualidade/rastreabilidade, 09-memoria-multi-sessao/decisoes-adiadas.md, 10-revisoes-de-requisitos]
atualizado: 2027-01-01
---

# Backlog

## O que entra no backlog

| Entra | Não entra |
|---|---|
| Trabalho derivado de RF, RNF ou ADR **aprovado** (ou de ADR `proposto` cuja aprovação é pré-condição declarada) | Requisitos novos sem origem (vão primeiro para `01`/`02` ou para [`perguntas-em-aberto.md`](perguntas-em-aberto.md)) |
| Épicos de fundação e infraestrutura (sem RF próprio, mas exigidos por RNF/ADR) | Detalhe de implementação de um componente (fica em `04-componentes/<c>/docs`) |
| Pesquisas e PoCs com critério de saída (referenciadas em [`../pesquisas`](../pesquisas/README.md)) | Estimativas: esta iteração **não estima** |
| Mitigações de risco de [`../riscos`](../riscos/README.md) | Itens de fases 1 em diante sem especificação (ver roadmap) |

Regras: cada item cita sua origem (RF/RNF/ADR/PQ/RISCO), tem um épico `EP-NN` e uma definição de pronto que inclui **atualização da rastreabilidade** ([`06-qualidade/rastreabilidade`](../../06-qualidade/rastreabilidade/README.md)). Prioridade e sequência são do responsável; abaixo está só uma ordem de dependência. Perguntas **Alta** do registro bloqueiam os épicos indicados.

## Como o backlog está organizado

O backlog não é um arquivo só: são cinco registros com papéis diferentes, todos em pt-BR e versionados no repositório. Um item vive em **um** deles e os outros só apontam para ele.

| Registro | O que guarda | ID | Quem muda o estado |
|---|---|---|---|
| Este arquivo | Trabalho a fazer, em épicos (`EP-NN`), com origem e dependências | `EP-NN` | Quem abre ou fecha o trabalho |
| [`perguntas/`](perguntas), regras em [`perguntas-em-aberto.md`](perguntas-em-aberto.md) | Perguntas ao responsável (aberta, encaminhada, respondida, adiada) | `PQ-NNN` | O responsável, numa revisão ou ata |
| [`divergencias/`](divergencias), regras em [`divergencias.md`](divergencias.md) | Divergências entre artefatos aprovados (requisito × protótipo × catálogo × configuração da auditoria × código), da descoberta até a correção na casa do artefato | `DIV-NNN` | Quem acha cadastra; o responsável decide o lado (`DEC-NNN`) |
| [`09-memoria-multi-sessao/decisoes-adiadas.md`](../../09-memoria-multi-sessao/decisoes-adiadas.md) | Decisões que o responsável **adiou de propósito** (`ADI-NNN`), com gatilho de retomada, e revisões pendentes (`REV-NNN`) | `ADI-NNN`, `REV-NNN` | O responsável |
| [`revisoes/`](revisoes/README.md) | **Revisão do backlog**: fotografia datada de tudo o que está em aberto (decisões, ADRs `proposto`, rodadas de revisão, auditorias e PRs abertos), agrupada para o responsável | data | Gerada a cada revisão do backlog |

Regra prática: uma decisão pendente vira `PQ` (ou `ADI`, se adiada); um trabalho a fazer vira item de épico; a revisão do backlog cruza os registros e aponta inconsistências, sem decidir nada.

## Situação da implementação (2026-12-13)

Revisão geral de todos os RFs, RNFs e ADRs contra o código da `main`, os PRs abertos (62, 64 a 68), as auditorias de desenvolvimento e os registros de validação: [revisão completa, item a item](revisoes/2026-12-13-situacao-dos-requisitos.md) (e a [versão HTML](revisoes/2026-12-13-situacao-dos-requisitos.html) para ler no celular). Os critérios de cada situação estão na revisão; o RF só conta como implementado com veredito `completo` na auditoria do módulo.

| | Total | Implementado | Em progresso | A fazer |
|---|---:|---:|---:|---:|
| RF | 286 | 103 (47 deles no PR 68) | 63 | 120 |
| RNF | 219 | 60 | 89 | 70 |
| ADR | 50 | 26 | 16 | 7 (+1 rejeitado) |

| Módulo | RFs | Implementado | Em progresso | A fazer | Épico |
|---|---:|---:|---:|---:|---|
| 00 Compartilhado | 15 | 13 | 2 (adiados: DEC-034, DEC-035) | 0 | EP-07, EP-26 |
| 01 Identidade e família | 44 | 43 | 0 | 1 (adiado: DEC-020) | EP-04 a EP-07, EP-26 |
| 02 Alimentação | 71 | 0 | 17 (catálogo de alimentos, PR 67) | 54 | EP-23 |
| 03 Saúde e exercícios | 47 | 47 (PR 68, aguarda merge) | 0 | 0 | EP-24 |
| 04 Assistente | 30 | 0 | 0 | 30 | EP-09 |
| 05 Backoffice | 57 | 0 | 0 (esqueleto da versão anterior) | 57 | EP-11 |
| 06 Landing page | 42 | 0 | 42 (revalidação) | 0 | EP-08, EP-26 |
| 07 Início | 14 | 0 | 0 | 14 | EP-25 |

### Situação por épico

| Épico | Situação | O que falta |
|---|---|---|
| EP-01 Contas AWS | em progresso | SCPs e RCPs saem de `detached`; Security Hub e Config com o primeiro workload de `prod` |
| EP-02 IaC e pipeline | em progresso | CI por componente (apps e serviços), testes de contrato e gitleaks no CI |
| EP-03 Borda e hospedagem | em progresso | WAF e limite de taxa na rota de convite; apex de `prod` |
| EP-04 Identidade | feito em `dev` | segundo IdP (EP-14); pool do backoffice com MFA (EP-11) |
| EP-05 Serviço identidade-família | feito | exportação de dados do titular; exclusão propagada aos outros serviços (EP-12) |
| EP-06 Convites | feito | WAF na rota pública; deferred deep link e ids das lojas |
| EP-07 App shells | feito para 00 e 01 | itens da revisão de 2026-12-11 abaixo; revalidações no EP-26 |
| EP-08 Landing | em progresso | revalidar 40 registros (EP-26) e criar o `servico-lista-de-espera` (ADR-0037) |
| EP-09 Assistente | a fazer | requisitos do módulo 04 em rascunho (rodada r01 aguardando) |
| EP-10 Observabilidade | em progresso | PR 64; feature toggles (ADR-0013) não começaram |
| EP-11 Backoffice | a fazer | requisitos da v1 aprovados em 2026-12-13 (57 RFs); só o esqueleto do `web-admin-app` |
| EP-12 Privacidade | em progresso | exportação, exclusão propagada, consentimento de saúde e do assistente, privacy manifest do iOS, COPPA |
| EP-13 Pesquisa | ver [`pesquisas`](../pesquisas/README.md) | — |
| EP-14 E-mail e senha | em progresso: o login por e-mail e senha saiu do épico e está implementado no serviço (`RF-IDF-SENHA-*`, ADR-0071, `DEC-350`); as telas seguem pelos RFs | criar senha para quem entrou com Google; Sign in with Apple |
| EP-15 Custos | em progresso | Budgets e anomalia feitos; dashboard de custos a fazer |
| EP-16 i18n e unidades | em progresso | unidade configurável geral; catálogo dos EUA no PR 67 |
| EP-17 Perfil e termos | em progresso | "Sair da família", "Excluir conta" e aviso de dependente feitos no 01; textos legais finais (PQ-179, PQ-205) |
| EP-18 Replicar refeição | a fazer | entra no EP-23 (`RF-ALI-DIARIO`/cardápio) |
| EP-19 Ambiente local e workflows | em progresso | workflows `ci-<componente>.yml` (ADR-0036 ainda `proposto`) |
| EP-20 GA4 | em progresso | landing feita; `web-app` e `web-admin-app` sem GA4 e consentimento |
| EP-21 Ferramentas | em progresso | ver itens; status dos RNF a partir de `validacoes/rnf/` continua sem registro |
| EP-22 Fluxo de implementação | quase todo feito | BKL-033 a BKL-035 propostos |
| EP-23 a EP-26 | novos | ver abaixo |

## Backlog inicial — Fase 0 (`VIS-FASE-0`)

Sem estimativas e sem datas. A coluna "Depende de" indica ordem lógica; "Bloqueado por" lista perguntas em aberto do [registro](perguntas-em-aberto.md) (IDs `PQ-`).

### EP-01 — Contas AWS e fundação de organização

| Item | Origem |
|---|---|
| Criar organização AWS e contas `mfp-management`, `mfp-security`, `mfp-shared`, `mfp-dev`, `mfp-prod` e OUs | ADR-0001, `03-arquitetura/01-sistema/07-infraestrutura/contas-e-isolamento.md` |
| IAM Identity Center (acesso humano sem chaves longas), permission sets, MFA | RNF-SEG-003, RNF-SEG-004 |
| SCPs (regiões permitidas, proteção do trilho de auditoria) | ADR-0001, ADR-0002 |
| Auditoria na conta de segurança: CloudTrail organizacional, GuardDuty, Security Hub, Config | RNF-SEG-013 |
| Orçamentos (Budgets), detecção de anomalia e tags de custo por conta | RNF-CUSTOS-003/004/005 |
| Registrar domínio/zona Route 53 `my-family-pal.com` na conta `mfp-shared` e delegar `dev.` | ADR-0003 |

Região primária (`us-east-1`) e orçamento (dev US$ 40 desde a `DEC-1653`, prod US$ 50) decididos em 2026-12-07. Bloqueado por: Control Tower sim/não, e-mails raiz, acesso a `prod` (ver PQ de infraestrutura na seção 6 do registro).

### EP-02 — Infraestrutura como código e pipeline

| Item | Origem |
|---|---|
| Estrutura de `codigo/infra/` com ambiente como parâmetro (`dev`, `prod`; `test` e `performance-test` sem retrabalho) | ADR-0008, ADR-0030, RNF-MANUT-002, RNF-ESCAL-007 |
| Bootstrap do CDK e roles OIDC por conta (`mfp-ci-plan`, `mfp-ci-deploy`) | ADR-0009 |
| Pipeline: PR (lint, testes, `cdk synth`, `cdk-nag`, gitleaks), merge → deploy `dev` → aprovação → `prod` | `07-devops/ci-cd`, ADR-0009, [`estrategia-de-testes`](../../06-qualidade/estrategia-de-testes/README.md) |
| Política de custo em IaC (sem NAT/recurso fixo sem aprovação) | RNF-CUSTOS-002 |
| Pacote de contratos `codigo/contratos/` com validação e retrocompatibilidade no CI | ADR-0018, RNF-MANUT-006 |

Depende de: EP-01. Bloqueado por: aprovação do ADR-0008 (CDK) e do ADR-0016 (TypeScript).

Atualização (revisão geral, 2026-12-13): CDK, OIDC por conta e deploy de infraestrutura (`deploy-dev`, `deploy-prod`, `deploy-platform`) feitos. Faltam:

| Item | Origem |
|---|---|
| Workflows de CI por componente (apps, serviços, `web-app`, landing) rodando testes e checagens de arquitetura | ADR-0036, RNF-MANUT-004/005 |
| Testes de contrato e de retrocompatibilidade no CI | RNF-MANUT-006, RNF-COMPAT-005, RNF-CQRS-MANUT-001 |
| Varredura de segredos (gitleaks) e de dependências (Dependabot ou Renovate) | RNF-SEG-012, RNF-MANUT-007 |

### EP-03 — Borda, domínio e hospedagem dos frontends

| Item | Origem |
|---|---|
| Distribuição CloudFront por ambiente com comportamentos por path (`/`, `/app*`, `/api/*`, `/agent/*`) e distribuição de `admin.` | ADR-0003, ADR-0004 |
| Certificados ACM em `us-east-1`, WAF, S3 privado com OAC, redirecionamento `www` → apex | ADR-0003, ADR-0004, RNF-SEG-010 |
| `/.well-known/` (App Links/Universal Links) e rota `/invite/{token}` no apex | ADR-0003, ADR-0023 |
| Domínio `auth.` do Cognito | ADR-0003, ADR-0015 |

Depende de: EP-01, EP-02. Bloqueado por: `dev` aberto ou restrito.

Atualização (revisão geral, 2026-12-13): CloudFront por path, cabeçalhos de segurança, `.well-known` e domínio `auth.` feitos em `dev`. **WAF não existe** em nenhuma distribuição: a rota pública de convite não tem limite de taxa (RNF-SEG-010, RNF-SEG-014, RNF-ESCAL-005; só há o throttling geral do API Gateway). O apex de `prod` espera a troca dos servidores de nome.

### EP-04 — Identidade (Cognito) e autenticação

| Item | Origem |
|---|---|
| User Pool por ambiente, Google como IdP federado, Authorization Code + PKCE | ADR-0015 |
| Lambda de pre-token generation com claims de família/papel | ADR-0015 |
| App clients por cliente (apps, web-app) e pool/app client do backoffice com MFA | ADR-0015, RNF-ADMIN-SEG-001/002 |
| Decisão e implementação do segundo IdP (Sign in with Apple), se aprovado | PQ da Diretriz 4.8 |
| RF `RF-IDF-AUTH-001..009` | `01-identidade-e-familia/capacidades/autenticacao-google` |

Depende de: EP-01/02/03. Bloqueado por: Diretriz 4.8, plano Cognito, UX de login em navegador, administradores do backoffice.

### EP-05 — Serviço identidade-família (CQRS)

| Item | Origem |
|---|---|
| Esqueleto do serviço: command-side, query-side, projeções, outbox, consumidores (Lambda arm64, DynamoDB, EventBridge, SQS) | ADR-0006, ADR-0016, ADR-0019, ADR-0020 |
| Contratos de `catalogo-identidade-familia.md` publicados em `codigo/contratos/` (CMD/QRY/EVT) | ADR-0018 |
| Família e membros: `RF-IDF-FAMILIA-001..008`, `RF-IDF-MEMBRO-001..010` | `capacidades/gestao-de-familia`, `capacidades/cadastro-de-membros` |
| Autorização por papel (`admin`, `member`, `dependent`, `guardian`) em todo command/query | RNF-CQRS-SEG-001, RNF-SEG-008 |
| Exclusão e exportação por família/titular propagadas | RNF-CQRS-PRIV-001, RNF-PRIV-005/006 |
| Lacunas de contrato: converter dependente em adulto, reemitir/compartilhar convite, auditoria do assistente | Ver "Lacunas" na [rastreabilidade](../../06-qualidade/rastreabilidade/README.md) |

Depende de: EP-02. Bloqueado por: múltiplas famílias, quem convida, responsável pelo dependente, saúde entre adultos, dados de quem sai, consentimento/LGPD.

### EP-06 — Convites

| Item | Origem |
|---|---|
| Criação, expiração, revogação, aceite idempotente; token >= 128 bits só como hash | `RF-IDF-CONVITE-001..015`, RNF-SEG-014 |
| Página `my-family-pal.com/invite/{token}` (prévia mínima, lojas, "Continuar no navegador") | ADR-0023, `RF-IDF-CONVITE-004` |
| Deferred deep link sem terceiros e App Links/Universal Links | ADR-0023, RNF-ANDROID-COMPAT-002, RNF-IOS-COMPAT-002 |
| Rota pública com limite de taxa no WAF e resposta genérica anti-enumeração | RNF-SEG-014 |
| Compartilhamento nativo e "Copiar link" no web-app | `RF-IDF-CONVITE-002`, `RF-IDF-CONVITE-015` |

Depende de: EP-03, EP-05. Bloqueado por: validade/uso do convite, convite sem app instalado, primeira família.

### EP-07 — App shells: Android, iOS e web

| Item | Origem |
|---|---|
| `app-android` (Kotlin, Compose, `minSdk 30`): splash, introdução, login, navegação, tela Família, convite, perfil do dependente | ADR-0022, RNF-ANDROID-* |
| `app-ios` (Swift, SwiftUI, iOS 26): idem | ADR-0022, RNF-IOS-* |
| `web-app` (React + Vite, `base: /app/`): login, família, convite, assistente | ADR-0021, RNF-WEB-* |
| Design system gerado de tokens (Style Dictionary), dark mode, foldable/tablet | ADR-0025 a ADR-0029, `05-design/design-system` |
| Telas faltantes: "Criar sua família", perfil de membro adulto, estado sem família | PQ de prototipação |

Depende de: EP-04, EP-05. Bloqueado por: iOS universal, seletor de tema, dispositivos de referência.

Atualização (iteração 06): a **fundação de código** dos apps já existe em `codigo/apps` (`app-android`, `app-ios`, `web-app` com microfrontends, `web-admin-app`), no formato de ADR-0031 e ADR-0032 (`web-app` com webpack/Module Federation, não Vite); faltam as telas completas, a integração real com Cognito e a geração de contratos e tokens (PQ-166, PQ-187, PQ-188). Bloqueios técnicos novos: PQ-148, PQ-153, PQ-183.

Atualização (revisão do backlog, 2026-12-11): pendências do módulo 01 e da navegação principal nos apps ([revisão](revisoes/2026-12-11-revisao-do-backlog.md)):

| Item | Origem |
|---|---|
| Sincronizar a ordem dos destinos entre aparelhos (hoje vale só no aparelho; falta endpoint de preferências do membro) | `RN-APP-NAV-013`, `RF-APP-NAV-010`; PR 23 |
| Implementar `RF-APP-DADOS-001` a `-005` (abrir com o que está guardado, puxar para atualizar, botão "Atualizar", sem conexão), adiado para uma thread própria depois da aprovação do ADR-0042 | `00-compartilhado/dados-e-conexao`; ADR-0042; REV-006 |
| Ícones definitivos dos apps (logotipo K3): trocar o placeholder do Android (`ic_launcher_foreground.xml`), criar o do iOS (Icon Composer) e os da web | `05-design/marca` (logotipo K3, 2026-12-08); `05-design/design-system/plataformas.md` |
| Fontes Fraunces e DM Sans com tamanho óptico também no Android e no iOS (a web já trocou) | PR 22 |
| Atualizar a ficha do TabBar no design system: o iOS segue o protótipo (`MfpTabBar`), não o TabView do sistema | PR 23 |
| iOS: lista-detalhe de "Adicionar membro" no tablet; testes que citem `RF-IDF-AUTH-001`, `-006` e `RF-IDF-CONVITE-014` | PR 24 |
| Revalidar os 13 registros de validação do módulo 01 (hash de tela/`Field` mudou) nas três plataformas | PR 25, PR 26 |

### EP-08 — Landing page comercial

| Item | Origem |
|---|---|
| `landing-page` React pré-renderizada (SSG), SEO técnico, CWV | ADR-0021, RNF-LANDING-* |
| Política de privacidade e termos em en-US e pt-BR (`/privacy/`, `/terms/`, `/pt-br/privacy/`, `/pt-br/terms/`) | RNF-PRIV-011 |
| Analytics e consentimento de cookies (aviso próprio, 12 meses, LND-P-10) | RNF-LANDING-PRIV-001 |
| Requisitos funcionais da landing: página inicial, recursos, conteúdo legal (privacidade, termos, exclusão de conta), consentimento de cookies, idioma e região, lista de espera (modo em que a landing é lançada), página não encontrada | [`01-requisitos-funcionais/06-landing-page`](../../01-requisitos-funcionais/06-landing-page/README.md) (`RF-LND-*`, aprovado na r01 de 2026-12-08; `conteudo-legal` em retrabalho) |
| Rotas da landing em inglês (`/features/`, `/privacy/`, `/terms/`, `/delete-account/`, `/waitlist/confirm`, `/waitlist/leave`; pt-BR sob `/pt-br/`), já trocadas no código em 2026-12-08 exceto as que ainda não existem | RNF-I18N-010; r01 de 2026-12-08 |
| Aviso de lançamento para a lista de espera (requisito futuro) | PQ-238 |
| Telas e fluxo da landing | `05-design/telas/3-aprovado/landing-page/` (`LandingInicio`, `LandingRecursos`, `LandingPrivacidade`, `LandingExcluirConta`, `Landing404`, `LandingListaDeEspera`, `EmailListaDeEspera`) e `05-design/fluxos/3-aprovado/landing-page/` (`01-visitante-ate-o-app`, `02-cookies-e-idioma`, `03-lista-de-espera`); contratos da lista de espera no [ADR-0037](../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md) |

Depende de: EP-03. A landing é o **primeiro artefato lançado**, no modo lista de espera (PQ-009, decidido em 2026-12-08). Bloqueado por: textos legais finais (PQ-179, PQ-205), requisito do aviso de lançamento antes da publicação nas lojas (PQ-238).

Atualização (2026-12-08, revisão r01): módulo aprovado; LND-P-01 a LND-P-13 decididas; contato público `support@my-family-pal.com`; URLs em inglês como regra HARD ([ata](../atas-e-decisoes/2026-12-08-revisao-r01-landing-page.md)).

Atualização (2026-12-08): o módulo de requisitos [`06-landing-page`](../../01-requisitos-funcionais/06-landing-page/README.md) foi escrito (`proposto`, aguarda a revisão do responsável). Perguntas novas: PQ-232 (mecânica da lista de espera), PQ-233 (endereços por idioma), PQ-234 (contato público), PQ-235 (prova social), PQ-236 (seção "Em breve"), PQ-237 (destinos por aparelho); reaproveitadas: PQ-003, PQ-004, PQ-009, PQ-077, PQ-178 a PQ-180, PQ-201, PQ-205.

Atualização (iteração 06): a fundação da `landing-page` (Vite com pré-renderização própria e fallback de convite) já existe em `codigo/apps/landing-page`; faltam ids das lojas, `.well-known` reais, página pública de exclusão de conta e cabeçalhos por ambiente (PQ-178, PQ-180 a PQ-182).

Atualização (revisão do backlog, 2026-12-11): faltam reaprovar as 6 telas alteradas no PR 22 (REV-007), revalidar 40 registros de validação, corrigir o SHA ausente de `RF-LND-LEGAL-003` no registro e os 2 testes do iOS que já falhavam.

### EP-09 — Assistente mínimo

| Item | Origem |
|---|---|
| `api-agente` isolado em `/agent` (PoC de AgentCore e plano B Lambda streaming) | ADR-0007; PoC em [`pesquisas`](../pesquisas/README.md) |
| Repasse do token do usuário e filtro de ferramentas por permissão; autorização final no serviço | ADR-0017, `RF-IA-LIMITES-001..003`, RNF-AGENTE-SEG-001/003/004 |
| Ferramentas de identidade e família do [catálogo](../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md) (18 ferramentas + 2 do assistente) | `RF-IA-FERRAMENTAS-001..006` |
| Confirmação (nenhuma/simples/reforçada) por evento estruturado da UI | `RF-IA-LIMITES-004/005`, RNF-AGENTE-SEG-007 |
| Provedor de LLM Bedrock, limites de custo por turno/usuário/família | ADR-0024, RNF-CUSTOS-006, RNF-AGENTE-CUSTOS-001 |
| Conversa, histórico, resultado com cartão/atalho | `RF-IA-CONVERSA-001..010` |
| Conjunto de avaliação como portão | [`avaliacao-do-assistente`](../../06-qualidade/avaliacao-do-assistente/README.md) |

Depende de: EP-04, EP-05. Bloqueado por: região/inferência do Bedrock, modelo e orçamento, confirmação só por botão, histórico, dependente com conta, resultado da PoC.

### EP-10 — Observabilidade, feature toggles e operação

| Item | Origem |
|---|---|
| Logs estruturados, tracing (X-Ray/OpenTelemetry), métricas RED/USE, painéis e alarmes em IaC | ADR-0010, ADR-0011, RNF-OBS-001..005 |
| Redação de PII/saúde na telemetria; retenção e amostragem | ADR-0014, RNF-OBS-003, RNF-OBS-008 |
| Monitoramento de apps (Firebase Crashlytics) e web (CloudWatch RUM) | ADR-0012, RNF-OBS-006 |
| Feature toggles (AppConfig e Remote Config, OpenFeature) | ADR-0013, RNF-MANUT-009 |
| Visibilidade dos módulos do web-app por ambiente controlada pelo AWS AppConfig, no lugar da lista `webApp.hiddenModules` do CDK, que hoje esconde no build alimentação, receitas, cardápio e assistente em prod. Pronto quando ligar ou desligar um módulo num ambiente for uma mudança de configuração no AppConfig, sem novo deploy do web-app, e o shell continuar sem mostrar destino nem seção de módulo desligado (RN-APP-NAV-002) | ADR-0013, ADR-0051 (decisão 6), DEC-167; pedido do responsável em 2026-12-13 |
| Sintéticos de fumaça, SLOs, canal de alerta, runbooks | RNF-DISP-001, `07-devops/operacao` |

Depende de: EP-02. Bloqueado por: canal de alerta/plantão, Firebase Analytics e consentimento, projetos Firebase.

Atualização (revisão geral, 2026-12-13): logs, tracing, métricas, alarmes, Crashlytics e RUM estão no PR 64 (ADRs 0010, 0011, 0012 e 0014); sem ele a `main` não tem nada disso. Feature toggles (ADR-0013, RNF-MANUT-009) não começaram.

### EP-11 — Backoffice v1

Reescrito em 2026-12-13 com a nova estratégia do módulo 05 (aprovado na rodada r01 do 05, 2026-12-13).

| Item | Origem |
|---|---|
| Login dos operadores com passkey e MFA no pool do backoffice, papéis e gestão de operadores | `RF-BKO-ACESSO-001..008`; ADR-0060; RNF-ADMIN-SEG-* |
| `web-admin-app` em `admin.my-family-pal.com`: visão do usuário e da família | `RF-BKO-VISAO-001..006`; RNF-PRIV-013 |
| Ações de um clique na família (bloquear, revogar sessões, convites, papéis, pedidos de privacidade) | `RF-BKO-ACAO-001..009` |
| API de gestão (dados dos membros: cardápio, receitas, metas) com espelho administrativo | `RF-BKO-API-001..009`; ADR-0061; RNF-ADMIN-API-* |
| Catálogo base e lotes (prévia, aplicação, desfazer) | `RF-BKO-CATBASE-001..008` |
| Servidor MCP com paridade total | `RF-BKO-MCP-001..008`; ADR-0062; RNF-MCPBKO-*; componente `mcp-backoffice` |
| Uso do assistente: teto mensal por família configurável, limites por pedido e consumo (pedido da r01 do 04, IA-P-17) | `RF-BKO-USOIA-001..006`; ADR-0061 §8 |
| Trilha de auditoria | `RF-BKO-AUDIT-001..003` |

Fora da v1: painel de monitoramento do assistente com os 16 sinais e dashboard de custos (`BL-BKO-01`, `BL-BKO-02`).

Depende de: EP-04, EP-05. Bloqueado por: restrição de rede (PQ-064) e RF da tela de conta bloqueada no módulo 01 (PQ-309).

### EP-12 — Privacidade e conformidade (transversal)

| Item | Origem |
|---|---|
| Consentimento (responsável por dependentes; dados de saúde; assistente) com versão e revogação | RNF-PRIV-002/003 |
| Política de retenção por categoria implementada (TTL) | RNF-PRIV-007 |
| Exclusão de conta e exportação | RNF-PRIV-005/006, `CMD-DeleteUserAccount` (contrato pendente de RF: `IDF-P-13`, PQ-030) |
| Rótulos de privacidade das lojas, política para público infantil | RNF-IOS-PRIV-001 |
| DPO e canal do titular; plano de resposta a incidentes | RNF-PRIV-010/012 |

Bloqueado por: consentimento, retenção, políticas de público infantil.

Atualização (revisão geral, 2026-12-13): o módulo 01 já tem "Sair da família", "Excluir conta" e o aviso ao marcar dependente. Faltam:

| Item | Origem |
|---|---|
| Exportação dos dados do titular (não há contrato nem código) | RNF-PRIV-005, RNF-CQRS-PRIV-001 |
| Limpar os dados que já tinham ficado de contas e famílias excluídas antes da limpeza automática (`DEC-2740` a `DEC-2742`): reenviar os eventos em cada ambiente, com o sim do responsável; e conferir o prazo de 90 dias dos backups | RNF-PRIV-006, RNF-SEG-017, RNF-CQRS-PRIV-001 |
| Privacy manifest e rótulos de privacidade do iOS | RNF-IOS-PRIV-001 |
| Checklist COPPA e leis estaduais dos EUA | RNF-PRIV-016 |
| Plano de resposta a incidentes e encarregado (DPO) | RNF-PRIV-010, RNF-PRIV-012 |

### EP-13 — Pesquisa e validação de hipóteses (paralelo)

PoC de AgentCore, base de alimentos e validação das hipóteses `VIS-HIP-01/05/06/07` da Fase 0: ver [`pesquisas`](../pesquisas/README.md).

## Itens novos da revisão do responsável (iteração 07, 2026-12-07)

Itens derivados das decisões de [`atas-e-decisoes/2026-12-07-revisao-do-responsavel.md`](../atas-e-decisoes/2026-12-07-revisao-do-responsavel.md). Sem estimativas. Origem em PQ respondidas ou ADRs 0035 e 0036 (`proposto`).

### EP-14 — Autenticação com e-mail e senha (mitigação da Diretriz 4.8)

| Item | Origem |
|---|---|
| Criar senha para usuário autenticado via Google | PQ-059 |
| Entrar com Apple (Sign in with Apple), `BL-IDF-AUTH-04`. Ao rever, avaliar junto a conexão com o iCloud por conta para as agendas externas (ADR-0088, `DEC-1246`) | RISCO-001; PQ-221; ADR-0071, seção 8 |

Depende de: EP-04. Sign in with Apple já tem item (acima); decidir antes da primeira submissão.

Removidos em 2026-12-14 a pedido do responsável, porque o login por e-mail e senha foi implementado e segue pelos requisitos (capacidade `autenticacao-email-senha`, `RF-IDF-SENHA-001` a `-009`, ADR-0071, rodadas r24 e r26 do módulo 01): criar usuário com e-mail e senha (`BL-IDF-AUTH-01`), vincular conta Google a usuário existente (`BL-IDF-AUTH-02`) e rever `RF-IDF-AUTH-003` e as telas de login (`RN-IDF-AUTH-001` e `-002` revistas; telas aprovadas na r26). Continuam aqui: criar senha para quem entrou com Google (`BL-IDF-AUTH-03`) e Sign in with Apple (`BL-IDF-AUTH-04`).

### EP-15 — Monitoramento de custos (AWS e LLM) e orçamentos

| Item | Origem |
|---|---|
| Dashboard de custos AWS e LLM (no `web-admin-app` ou num app de infra, PQ-198) | PQ-038 |
| Budgets: **dev US$ 40/mês e prod US$ 50/mês**, com alarmes e detecção de anomalia | PQ-068; RNF-CUSTOS-003 |
| ~~Conferir se o custo ocioso de `prod` cabe no orçamento (PQ-199)~~ respondida: cabe; US$ 50 cobre o piloto (PQ-212) | PQ-068, PQ-069 |

Depende de: EP-01, EP-10.

### EP-16 — Internacionalização, unidades e catálogo dos EUA

| Item | Origem |
|---|---|
| i18n en-US (primário) e pt-BR (secundário) desde o início em todos os clientes (idioma e formatação) | PQ-147; PQ-001 |
| Código, rotas e URLs em inglês (regra HARD); renomear identificadores antigos em português (tokens de accent etc.) | RNF-MANUT-015, RNF-I18N-010; PQ-239 |
| Unidade de medida configurável, com armazenamento em SI e conversão só na apresentação | PQ-147; modos simples e granular por capacidade em `BL-IDF-UNIDADES-01` |
| Catálogo de alimentos dos EUA (USDA FoodData Central, Open Food Facts), TACO/TBCA como secundária | PQ-147; PES-03; PQ-200; fontes decididas no ADR-0046; carga em `BL-ALI-CARGA-01` |

Depende de: EP-07. A fonte dos EUA está decidida no ADR-0046 (aprovado em 2026-12-12); da PQ-200 só segue aberto quando entra o catálogo do Brasil (TACO/TBCA).

### EP-17 — Perfil: sair da família, excluir conta e termos de uso

| Item | Origem |
|---|---|
| Itens "Sair da família" e "Excluir conta" no perfil; ao excluir a conta, os dados do usuário na família também são excluídos | PQ-030 |
| Termos de uso e política de privacidade (landing e apps) | PQ-051 |
| Aviso (disclaimer) ao marcar que o novo membro é dependente, com link para `/privacy/#dependents` | PQ-051; RN-LND-LEGAL-007 |

Depende de: EP-05, EP-12. Relacionado: página pública de exclusão de conta (PQ-180).

### EP-18 — Replicar/duplicar refeição ou cardápio

| Item | Origem |
|---|---|
| Feature "replicar/duplicar" refeição ou cardápio anterior (ex.: a janta de ontem como almoço de hoje) | PQ-145 |

Fase 1 (alimentação); sem tipo especial "sobra". Depende de: módulo de alimentação (revisão adiada). **Absorvido pelo EP-23 em 2026-12-13** (o módulo 02 aprovado tem os contratos `DuplicateMeal`, `CopyDiaryMeal` e `DuplicateWeeklyMenu`).

### EP-19 — Ambiente local completo e workflows do GitHub

| Item | Origem |
|---|---|
| Subir todo o ambiente localmente para mudanças transversais sem depender do `dev` (`codigo/ambiente-local/`) | ADR-0035 |
| Workflows de CI/CD (`.github/workflows/ci-<componente>.yml`, `deploy-dev.yml`, `deploy-prod.yml`, reutilizáveis `_*.yml`) | ADR-0036 |
| Templates de PR por aplicação (`.github/PULL_REQUEST_TEMPLATE/<componente>.md`) com Definition of Done e evidências de testes de dispositivo | ADR-0036; RISCO-028 |
| MCP do Xcode para testes locais de iOS | ADR-0036 |

Depende de: EP-02 (a estrutura de pastas pode começar antes).

### EP-20 — Analytics (GA4) com consentimento e restrição de `dev`

| Item | Origem |
|---|---|
| Google Analytics 4 nos frontends web (landing, web-app, web-admin-app), com consentimento (PQ-201) | Revisão da observabilidade (2026-12-07); PQ-055 |
| `dev` só com contas Google convidadas, com WAF/allowlist opcional | PQ-073 |

Depende de: EP-03, EP-10. Bloqueado por: política de público infantil das lojas (PQ-054, adiada) para os apps.

### EP-21 — Ferramentas de revisão, auditoria e governança

Melhorias nas ferramentas que o responsável usa para revisar e acompanhar o projeto (`10-revisoes-de-requisitos/_ferramentas`, `06-qualidade/validacoes`, auditoria de desenvolvimento). Origem: pedidos do responsável e pendências registradas no `RESUMO.md`.

| Item | Origem |
|---|---|
| **BKL-001 — Delta no relatório de revisão.** Quando um requisito ou artefato volta à revisão como "atualizado" (aprovado ou rejeitado numa rodada e alterado depois), a página de revisão mostra **o que mudou** desde a última decisão. Detalhe abaixo | Pedido do responsável, 2026-12-11 |
| Ligar `validacao.py verificar` no `ci-docs` e gerar o status dos RNF a partir de `validacoes/rnf/` | `RESUMO.md` (iteração 13) |
| Armazenamento de longo prazo das evidências da auditoria (pilha CDK e comandos `arquivar`, `recuperar`, `promover`, `referencias`) depois da decisão do ADR-0045 | PR 20; ADI-012 (adiada) |
| Rodada só de ADRs para os que estão `proposto` mas já são a base do código: 0031, 0033 e 0034 (e 0035, 0036, parcialmente implementados) | [revisão geral de 2026-12-13](revisoes/2026-12-13-situacao-dos-requisitos.md) |
| Registros de validação dos RNFs (`validacoes/rnf/` está vazio; a situação dos RNFs hoje é leitura do código) | revisão geral de 2026-12-13 |

#### BKL-001 — Delta no relatório de revisão

**Problema.** Hoje a ferramenta sabe *que* um item mudou (o hash do conteúdo é diferente do hash registrado na decisão, ver `revisao_requisitos.py`, "alterado depois da aprovação"), mas não sabe *o quê*: o `estado.json` guarda só o hash. O responsável precisa reler o requisito, a tela ou o artefato inteiro para achar a diferença.

**Proposta.**

1. **Guardar a referência da versão decidida.** Em `registrar`, gravar em cada item do `estado.json`, além do hash, o commit (`git rev-parse HEAD`) e a lista de arquivos de origem do item. Como commits podem sumir com rebase, guardar também uma cópia do texto normalizado que gerou o hash em `10-revisoes-de-requisitos/<modulo>/versoes/<hash>.txt` (o mesmo texto de `normalizar_para_hash`), para o delta não depender do histórico do git. Itens já registrados sem cópia usam o commit da rodada (pasta `revisoes/AAAA-MM-DD-rNN`) como melhor aproximação, com aviso.
2. **Calcular o delta.** Em `revisar` (e na auditoria, na lista "Alterados depois da última decisão"), para cada item atualizado, comparar a versão decidida com a atual:
   - **Resumo estruturado** por tipo de item: RF (título, status, origem, critérios de aceite adicionados/removidos/alterados por cenário Gherkin, regras de negócio, telas e contratos ligados); ADR (status, seções alteradas); tela e componente (estados, textos do catálogo, tamanhos de tela declarados, componentes usados); artefato (chaves do JSON adicionadas, removidas e alteradas); pergunta (sugestão e decisão).
   - **Diff de linhas** colapsável, lado a lado no computador e empilhado no celular, com as mudanças só de formatação (as que a normalização do hash já ignora) escondidas.
   - **Contagem**: linhas e itens adicionados, removidos e alterados.
3. **Mostrar na página.** Cada item atualizado ganha o selo "atualizado desde rNN (data)" e um bloco "O que mudou" aberto por padrão com o resumo, seguido do diff colapsado. Um filtro "só atualizados" no topo. O `itens.json` da rodada guarda o delta, para a rodada ficar legível depois.
4. **Opcional, numa segunda etapa:** um parágrafo em linguagem natural do delta, gerado por quem prepara a rodada e gravado no `itens.json`, sempre ao lado do diff (nunca no lugar).

**Pronto quando.** Numa rodada em que pelo menos um RF, uma tela e um artefato foram alterados depois de aprovados, a página mostra para cada um o resumo e o diff corretos; um item sem cópia da versão decidida mostra o aviso em vez de um delta errado; os testes da ferramenta cobrem RF, tela, ADR e artefato; o README de `10-revisoes-de-requisitos` documenta o bloco "O que mudou". Só biblioteca padrão do Python (`difflib`), como o resto da ferramenta.

Depende de: nada (pode começar já). Afeta: `10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py`, `estado.json` de todos os módulos, skills `revisar-requisito` e `auditar-requisito`.

### EP-22 — Fluxo de implementação e entrega

Propostas da [análise do vai e volta nos módulos 01 e 06](../atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md) (2026-12-11). Todas com status **proposto**: entram como trabalho quando o responsável aceitar (o merge do PR da análise aceita a lista; ele pode recusar item a item). A coluna "Seção" aponta o detalhe na análise.

| Item | Prioridade | Esforço | Seção | Situação |
|---|---|---|---|---|
| **BKL-002 — Skill `implementar-rf`.** RF × plataforma de ponta a ponta no Mac: worktree, spec `em implementação`, playbook da plataforma, capturas, iteração até 95% pelos componentes do design system, G0 e PR | 8 | M | §2.1 | feito (skill; o template por stack segue em BKL-013) |
| **BKL-003 — Skill `sincronizar-prototipo`.** RF mais novo que a tela vira atualização única do protótipo para as três plataformas, com consistência entre protótipos irmãos e rodada de reaprovação só com o que mudou | 6 | M | §2.1 | feito (skill; a checagem automática segue em BKL-007) |
| **BKL-004 — Skill `preparar-revisao`.** Rodada gerada no Mac com caminho absoluto, servidor local e pacote standalone; `registrar` sem propagar; `--propagar` passa a exigir `--confirmado-por <mensagem ou data>` gravado no histórico | 4 | P | §2.1 | feito |
| **BKL-005 — Skill `merge-seguro` e hook de pre-commit.** Arquivos gerados são regerados, não resolvidos como texto; checagem de marcadores, de aprovações perdidas e de PRs da base contidos; regra "ferramenta primeiro" para roteiro, comparador, protótipos e catálogo | 3 | P | §2.1 | feito |
| **BKL-006 — Skill `iniciar-trabalho`.** Worktree no clone principal, conferência da toolchain do Mac e lista de worktrees para limpar | 13 | P | §2.1 | feito |
| **BKL-007 — Impacto de RF na tela.** A aprovação da tela guarda o hash dos RFs citados; RF alterado deixa a tela "a atualizar" e a rodada traz os dois juntos | 7 | M | §2.2 | feito (PR para a integração do módulo 01) |
| **BKL-008 — Protótipo governante no front matter da tela.** `design_por_tamanho` e `design_por_plataforma` no README da tela; roteiro de captura e spec derivam dele | 5 | P | §2.2 | parcial: `design_por_plataforma` no roteiro (PRs 24 e 26); no README da tela, na próxima reaprovação |
| **BKL-009 — Dados de exemplo canônicos.** `01-requisitos-funcionais/_artefatos/dados-de-exemplo.json` usado por protótipos, fakes, seed, Maestro e snapshots | 10 | P | §2.2 | feito (PR para a integração do módulo 01; adoção pelos fakes e pelo Maestro é gradual) |
| **BKL-010 — Todo elemento visível tem origem.** Marcação `data-rf`/`data-dec` nos protótipos e checagem de elemento órfão na auditoria de requisito | 16 | M | §2.2 | proposto (muda protótipos aprovados: na próxima reaprovação) |
| **BKL-011 — Texto por chave do catálogo** no Gherkin e no protótipo, que passa a carregar o catálogo | 14 | M | §2.2 | proposto (muda protótipos aprovados: na próxima reaprovação) |
| **BKL-012 — Exceções de plataforma declaradas.** Partes nativas permitidas por tela e tags `@android`/`@ios`/`@web` nos cenários; o roteiro marca essas capturas como `so_evidencia` | 11 | P | §2.2 | parcial: `so_evidencia` nos PRs 24 e 26; faltam as tags de plataforma no Gherkin |
| **BKL-013 — Templates de spec por stack** (Compose, SwiftUI, React `web-app`, landing SSG, serviço Fastify) com mapa de elementos (componente, variante, props, chave de texto, dado de exemplo) e capturas esperadas | 9 | G | §2.3 | feito (PR para a integração do módulo 01) |
| **BKL-014 — Medidas do protótipo na spec.** Espaçamentos, alturas de linha, ancoragem e larguras por tamanho, extraídos do CSS do protótipo | 15 | M | §2.3 | feito (do CSS, PR para a integração do módulo 01) |
| **BKL-015 — Autorização permanente do que é reversível.** `AGENTS.md` e allowlist em `.claude/settings.json`: push em `claude/*` e na branch do PR da thread, worktree no clone principal, servidor em `localhost`; merge, `main`, propagação, `prod` e DNS seguem pedindo ok | 1 | P | §2.4 | feito |
| **BKL-016 — Perfis de dispositivo do comparador.** `dispositivos.json` com geometria medida de cada aparelho de referência; o comparador só lê dali | 12 | P | §2.4 | parcial: tabela `APARELHOS` no comparador (PRs 24 e 26); falta tirar para `dispositivos.json` |
| **BKL-017 — Registro de decisões de implementação.** `08-governanca/atas-e-decisoes/decisoes-de-implementacao.md` (`DEC-NNN`), escrito no turno da decisão e lido pelas skills | 2 | P | §2.4 | feito |
| **BKL-018 — Prova de origem das capturas web.** `capturar-web.cjs` acha o processo de cada porta local que vai abrir e recusa se ele não roda a partir da worktree atual; `--conferir-servidor`, `--servidor-externo "<motivo>"` | 17 | P | revisão R1 | feito |
| **BKL-019 — Cobertura por cenário e portão de fechamento.** Cada cenário precisa de linha no registro em cada componente do RF; o gate bloqueia cenário sem teste ligado, imprime sempre `X de Y RFs completos`, e `gate --fechamento` cobra o módulo inteiro | 18 | M | revisão R2 | feito |
| **BKL-020 — Pré-voo antes do código.** `auditoria_dev.py pre-voo <modulo>`: telas sem item no roteiro por plataforma, RF que cita tela que não cita o RF, dependência de outro módulo, textos dos cenários fora do catálogo e dos protótipos; um lote só de decisões | 19 | M | revisão R3 | feito |
| **BKL-021 — Papelada automática.** `auditoria_dev.py ligar` escreve as linhas cenário × componente do registro a partir dos testes executados (RF e `Cnn` no nome); `specs` propõe `implementada` a partir do registro | 20 | M | revisão R4 | feito |
| **BKL-022 — Integração curta.** Um módulo por vez na branch de integração; módulo fechado vai para a `main` antes do próximo; ferramenta em PR próprio; limite de tamanho de PR (`AGENTS.md`, seção 7, regra 18) | 21 | P | revisão R5 | feito (regra); falta levar a integração do módulo 01 à `main` |
| **BKL-023 — Aviso no início da sessão.** Hook `SessionStart` roda `verificar_ambiente.sh --sessao` e avisa quando a sessão abre fora do clone principal | 22 | P | revisão R6 | feito; falta o responsável decidir se aposenta o repositório solto em `/Users/jessicatitschkoski` (nada foi apagado) |
| **BKL-024 — Checagens no GitHub.** `.github/workflows/ci-docs.yml`: marcadores de conflito, catálogo de textos, specs e registros de validação em todo PR | 23 | P | revisão R7 | feito (PR próprio para a integração do módulo 01, depois de o responsável liberar o escopo `workflow` na credencial do `gh`). Faltam links, front matter e tornar o check `ci-docs / resultado` obrigatório na proteção da `main` |
| **BKL-025 — Telas por plataforma e adiamentos declarados.** `telas_por_plataforma` e `adiamentos` na `config.json` da auditoria, válidos só com `DEC`; veredito `adiado (DEC-NNN)` | 24 | P | revisão R8 | feito (usado por DEC-019 e DEC-020) |
| **BKL-026 — Decisões dentro da spec.** O gerador põe na seção "Interface" as `DEC` que citam uma tela do RF ou a plataforma da spec | 25 | P | revisão R9 | feito no gerador; as specs ganham o bloco na próxima geração. Falta passar o registro de decisões a `aprovado` |
| **BKL-027 — Skills e documentação com as travas novas.** `/implementar-rf`, `/auditar-desenvolvimento`, `/sincronizar-prototipo` e o README da auditoria citam pré-voo, prova de origem, `ligar` e `--fechamento` | 26 | P | revisão R10 | feito. Os itens antigos seguem com o gatilho de cada um: BKL-008, 010 e 011 na próxima reaprovação; BKL-012 e 016 depois do PR 26 |
| **BKL-028 — Prova de origem das capturas dos apps.** Antes dos fluxos Maestro, conferir que o build instalado no emulador e no simulador é o da worktree atual (commit no `BuildConfig`/`Info.plist`, lido pelo `adb`/`simctl`) e gravar no manifesto | 27 | M | revisão L1 | proposto |
| **BKL-029 — Pronto é um comando que passa.** `auditoria_dev.py pronto <modulo>` (RFs, auditoria do protótipo, catálogo, matriz cenário → estado → roteiro, dados de exemplo contra o contrato, specs, `nativos`, divergências) e `--carimbar` (`pacote.json`) | 28 | G | DEC-053 | feito (ferramenta); falta fechar o pacote do módulo 02 |
| **BKL-030 — Auditoria do protótipo.** `auditar-prototipo.cjs`: cada tela em cada estado e nos quatro tamanhos; controle nativo do navegador, ícone de tamanho zero, vazamento, classe inexistente, estado que não desenha, texto fora do catálogo | 29 | M | DEC-053 | feito. Nos protótipos do 03 de antes do código, acha 7 bloqueios, entre eles os campos de data e o rádio nativo que o iOS só achou depois da r11 (DIV-066, DIV-073) |
| **BKL-031 — Correção mecânica sem rodada e pacote congelado.** `revisao_requisitos.py recarimbar`, `auditoria_dev.py pacote`, `correcoes-mecanicas.md`; o `gate` bloqueia input alterado sem classe | 30 | M | DEC-054 | feito |
| **BKL-032 — Exceção de aderência por regra e tabela `nativos`.** Exceção com `regra` continua valendo depois da reaprovação do protótipo; `nativos` na config decide antes do código o que é controle do sistema | 31 | P | DEC-056 | feito (ferramenta). Falta o `comparar-design.cjs` mascarar sozinho as regiões dos componentes de `nativos` |
| **BKL-033 — Protótipos leem os dados de exemplo do módulo.** Hoje o `pronto` valida o arquivo contra o contrato e avisa quando os protótipos não usam os valores; falta o runtime dos protótipos carregar `dados-de-exemplo/<modulo>.json` e os adaptadores simulados das três plataformas serem gerados dele | 32 | G | DEC-053 | proposto |
| **BKL-034 — Uma porta por thread.** Porta do `web-app` derivada da worktree, para duas threads não disputarem a mesma porta. A parte de um emulador e um simulador por thread saiu em 2026-12-17: os aparelhos são por revezamento, sem emulador extra (`DEC-672`) | 33 | M | análise de 2026-12-12, causa C7 | proposto |
| **BKL-035 — Checagens entre protótipos irmãos.** A auditoria do protótipo compara o mesmo dado entre telas do módulo (mesmo alimento, mesmo total) e a lista-detalhe contra a tela avulsa | 34 | M | análise de 2026-12-12, causa C2 | proposto |
| **BKL-036 — Avaliação automatizada do assistente.** Esteira que roda casos escritos contra o modelo real, com checagens determinísticas, rubricas e um modelo juiz, e portão antes da promoção. O material já escrito (casos, critérios, ferramenta) está em [`06-qualidade/avaliacao-do-assistente/automacao-adiada`](../../06-qualidade/avaliacao-do-assistente/automacao-adiada/README.md). Até lá a qualidade do modelo é acompanhada por telemetria (ADR-0053). Reabrir quando o custo por rodada couber no orçamento ou quando os sinais mostrarem regressões que a leitura semanal não pega a tempo | 43 | G | retorno do responsável na rodada r01 do módulo 04, 2026-12-13 | adiado |

Em 2026-12-11 o responsável mandou seguir com as melhorias (iteração 29). Os sete primeiros itens feitos estão no mesmo PR da análise; BKL-007, 009, 013 e 014 vieram num PR para a branch de integração do módulo 01 (iteração 30). Os que seguem propostos mexem em ferramentas que só existem na branch de integração do módulo 01 (roteiro de captura, `comparar-design.cjs`, READMEs de tela aprovados): entram depois que ela chegar à `main` (ver o [log da iteração 29](../../09-memoria-multi-sessao/logs/2026-12-11-29-melhorias-ep-22.md)).

BKL-029 a BKL-035 vêm da [análise do vai e volta do módulo 03](../atas-e-decisoes/2026-12-12-vai-e-volta-modulo-03-e-pacote-de-implementacao.md), aceita pelo responsável em 2026-12-12 (`DEC-053` a `DEC-056`).

BKL-018 a BKL-028 vêm da [revisão crítica do EP-22](../atas-e-decisoes/2026-12-11-revisao-critica-ep-22-e-fechamento-modulo-01.md) (coluna "Seção": recomendação R1 a R10 ou lacuna L1 da revisão). O responsável aceitou todas em 2026-12-11 (`DEC-021`), e a iteração 31 implementou as que são trava de ferramenta: o EP-22 original era quase todo texto para o agente ler, e os problemas da rodada final do módulo 01 passaram por onde não havia trava.

Prioridade = ordem sugerida na análise (impacto sobre esforço). Esforço: P pequeno, M médio, G grande (sem estimativa em horas, como o resto do backlog). Depende de: nada para BKL-015 e BKL-017; BKL-002 depende de BKL-013; BKL-003 depende de BKL-007 e BKL-008; BKL-014 depende de BKL-010. Afeta: `.claude/skills`, `.claude/settings.json`, `AGENTS.md`, `10-revisoes-de-requisitos/_ferramentas`, `11-especificacoes/_ferramentas`, `06-qualidade/auditorias-de-desenvolvimento`, `05-design/telas`.

## Itens de produto para módulos aprovados

Capacidades futuras pedidas numa revisão de outro módulo, para um módulo já aprovado. Ficam aqui até entrar numa rodada do módulo dono, onde viram `BL-` da capacidade ou RF.

| ID | Capacidade futura | Módulo dono | Origem | Estado |
|---|---|---|---|---|
| BL-IDF-LIC-01 | **Área de licenças** no app: licenças de código aberto e atribuições de dados (Open Food Facts sob a ODbL, USDA FoodData Central) | `01-identidade-e-familia` | Revisão r01 do 02 (2026-12-12), feedback do ADR-0046 | **virou requisito em 2026-12-13:** `RF-IDF-SOBRE-004` e `RF-IDF-SOBRE-005` (capacidade `sobre-o-app`); precisa estar pronta antes de o catálogo com Open Food Facts ir para produção |
| BL-APP-DADOS-01 | **Carregamento com esqueleto e brilho (skeleton com shimmer)** em toda tela: enquanto os dados não chegam, a tela mostra o esqueleto do próprio conteúdo com o efeito de brilho, no lugar do indicador genérico, nas três plataformas (Android, iOS e web). Pede componente no design system, respeito a "reduzir movimento" e anúncio de carregamento para leitor de tela | `00-compartilhado` (capacidade `dados-e-conexao`, que já define o estado de carregamento) | Pedido do responsável (2026-12-13, thread do E2E caixa preta) | proposto; entra na próxima rodada do módulo 00 |
| BL-APP-DADOS-02 | **Atualizar a tela de origem ao voltar de uma ação de criar:** quando a pessoa sai de uma tela para concluir uma criação e volta, a tela se atualiza sozinha. Exemplo do responsável: criou um objetivo e, ao voltar da tela de criar para a lista de objetivos, a lista continuou mostrando que não havia nenhum | `00-compartilhado` (capacidade `dados-e-conexao`) | Pedido do responsável (2026-12-14, thread do E2E caixa preta) | proposto; entra na próxima rodada do módulo 00 |
| BL-APP-NAV-01 | **O aviso de cookies não pode cobrir a navegação do web-app:** na gaveta lateral do web, o aviso de cookies cobre o pé da gaveta. Quando Alimentação abre as suas quatro seções, "Família" desce para esse pé, e a pessoa só consegue tocar no destino depois de responder ao aviso. Todos os destinos e seções da gaveta (`RF-APP-NAV-001`, `-002`, `-007`) precisam continuar alcançáveis com o aviso aberto: o aviso reserva o próprio espaço (a gaveta encolhe ou rola acima dele) ou fica fora da área da navegação, nos quatro tamanhos de tela. Relaciona o aviso de consentimento (`RF-LND-COOKIES-001`, EP-20) com a navegação principal | `00-compartilhado` (capacidade `navegacao-principal`) | Achado do E2E caixa preta no web-app (2026-12-14) | proposto; entra na próxima rodada do módulo 00 |
| BL-APP-NAV-02 | **Atualizar o protótipo compartilhado da navegação e de dados e conexão para o que os apps mostram hoje:** as capturas nativas do módulo 00 ficam abaixo de 95% de aderência por diferenças de conteúdo entre o exemplo do protótipo e o app, não de navegação: o cartão "Sobre o app" em Família (aprovado na r18 do módulo 01, depois do protótipo `compartilhado/NavegacaoPrincipal` e `compartilhado/DadosEConexao`), o conteúdo de exemplo de Seções e a tela de Personalizar navegação. Atualizar os dois protótipos uma vez para as três plataformas e reaprovar deve dispensar boa parte das 21 exceções de aderência da `DEC-468` | `00-compartilhado` (capacidades `navegacao-principal` e `dados-e-conexao`) | Capturas de estado nativas do módulo 00 (2026-12-14, thread do E2E caixa preta); decisão do responsável no cartão de 2026-12-14 14:37 UTC | proposto; entra na próxima rodada do módulo 00 |
| BL-IDF-UNIDADES-01 | **Configuração das unidades de medida do membro:** sub-tela do membro na tela Família onde cada pessoa escolhe as unidades em que vê e registra os valores. Dois modos: **simples**, com as predefinições Imperial (US) e Internacional (BR); e **granular**, com uma unidade por capacidade do app. Exemplo do responsável: mora nos EUA e é brasileiro; tira as medidas corporais em mm e o peso corporal em kg, mas registra as cargas da academia em lb. Capacidades afetadas: medidas e peso corporal (`03-saude-e-exercicios`, capacidades `objetivos` e `progresso`), cargas dos treinos (`treinos` e `execucao-de-treino`), porções, ingredientes e energia da alimentação (`02-alimentacao`: `catalogo-de-alimentos`, `catalogo-de-receitas`, `diario-alimentar`) e a ficha do usuário no backoffice (`RN-BKO-VISAO-003`). Armazenamento continua em SI e a conversão só na apresentação (`RNF-I18N-008`, PQ-147); o padrão de quem não configurou segue o locale. Detalha o item "Unidade de medida configurável" do EP-16, que hoje prevê só métrico ou imperial por usuário | `01-identidade-e-familia` (capacidade `cadastro-de-membros`), com impacto em 02, 03 e 05 | Pedido do responsável (2026-12-14, project chat) | requisitos aprovados nas rodadas r27 e r28 do módulo 01 (2026-12-18): `RF-IDF-MEMBRO-008`, `-012`, ADR-0082, tela Preferências; implementação pendente |
| BL-IDF-TEMA-01 | **Tema do app escolhido pelo membro:** na nova tela de configurações do membro, junto com unidades e idioma, a pessoa escolhe Sistema (padrão), Claro ou Escuro. Guardado nas preferências do próprio usuário (ADR-0070), com campo novo e opcional em `UpdateMyPreferences` e `GetMyPreferences`; vale na hora, também sem conexão. Pede RF, texto, tela e contrato na rodada do 01. Antes do login, o app segue o sistema | `01-identidade-e-familia` (capacidade `cadastro-de-membros`), com `RNF-USAB-003` | Guilherme, 2026-12-17 (`DEC-572`, APP-P-14) | proposto; entra na rodada de configurações do membro do módulo 01 |
| BL-IDF-PERFIL-01 | **Área "zona de perigo" (danger zone) no perfil do membro:** as ações destrutivas ficam juntas numa seção própria no fim da tela, separada das outras ações, com título, cor de perigo do design system e uma explicação curta do que cada ação apaga, nas três plataformas. Entram "Excluir conta" (`RF-IDF-AUTH-010`) e "Sair da família" (`RF-IDF-FAMILIA-008`). O pedido citava "excluir família", que não existe como ação própria (a família só some quando o último administrador exclui a conta, estado `ExcluirContaUltimoAdmin`). **Decidido pelo responsável em 2026-12-14:** a zona fica só com as ações que já existem; não se cria a ação "Excluir família". Pede variante de seção no design system e a reaprovação da tela `PerfilAdulto` (`05-design/telas/3-aprovado/identidade-e-familia/PerfilAdulto`); a confirmação reforçada (`mfp-dialog`) continua igual | `01-identidade-e-familia` (capacidades `autenticacao-google` e `gestao-de-familia`, tela `PerfilAdulto`) | Pedido do responsável (2026-12-14, project chat) | requisitos aprovados nas rodadas r27 e r28 do módulo 01 (2026-12-18): `RF-IDF-MEMBRO-008`, `-012`, ADR-0082, tela Preferências; implementação pendente |
| BL-APP-AMBIENTE-01 | **Sync down de uma família de `prod` para `dev`:** para uma família que tem os membros nos dois ambientes, levar os dados de `prod` para `dev`, para usar o app de `prod` no dia a dia e o de `dev` para testar as funções novas com os mesmos dados, num uso contínuo nos dois. A direção é só de `prod` para `dev` ("sync down"): `dev` nunca escreve em `prod`. **Esbarra em regras aprovadas**, por isso pede decisão do responsável e ADR antes de virar RF: "nunca copiar dados de produção para outros ambientes" ([`07-devops/ambientes`](../../07-devops/ambientes/README.md#4-regras-de-dados-entre-ambientes), seção 4); a conta `mfp-dev` sem dados reais de usuários ([`contas-e-isolamento`](../../03-arquitetura/01-sistema/07-infraestrutura/contas-e-isolamento.md)); nenhum componente acessa recursos de outro ambiente ([ADR-0001](../../03-arquitetura/01-sistema/02-decisoes-adr/0001-estrategia-multi-conta-aws.md)); dados de saúde e de dependentes ([`privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), `RNF-PRIV-003`, `RNF-PRIV-007`); e o texto das conversas do assistente guardado por 14 dias em `dev` (`RNF-AGENTE-PRIV-002`). Relaciona-se com: o `userId` interno, desacoplado do `sub` do Cognito ([`04-dados`](../../03-arquitetura/01-sistema/04-dados/README.md)); a exportação dos dados do titular (`RNF-PRIV-005`, EP-12); a carga como artefato aplicado no deploy (ADR-0074, `BL-APP-CARGA-01`); a variante `dev` dos apps (ADR-0051); e `dev` só com contas Google convidadas (EP-20, PQ-073, PQ-216). **Respostas do responsável (2026-12-16, [PQ-356 a PQ-360](perguntas/PQ-356.md)):** sem tratamento dos dados, porque o sync só vale para os membros cadastrados em `dev`; é manual, limpa os dados da família em `dev` e replica os de `prod`; os membros se casam pelo e-mail, e quem não tem conta em `dev` não entra; o escopo dos dados e os controles ficam para um ADR quando o item for priorizado para implementação | transversal (`07-devops/ambientes`, `servico-identidade-familia` e os serviços donos dos dados de cada módulo, `codigo/infra`) | Pedido do responsável (2026-12-16, project chat) | proposto; as perguntas foram respondidas; o ADR (escopo, controles e a exceção à regra de dados entre ambientes) sai quando o item for priorizado |
| BL-SAU-EXECUCAO-02 | **Mostrar as séries que ficaram de fora:** quando o treino já foi concluído em outra aba ou aparelho, o aviso de que não salvou passa a dizer quais séries feitas aqui não entraram, para a pessoa anotar. Pede texto no catálogo e protótipo | `03-saude-e-exercicios` (`execucao-de-treino`) | `DEC-2800`, revisão do código da `DIV-2789` (2027-01-01) | a decidir pelo responsável |
| BL-SAU-EXECUCAO-03 | **Somar ao treino já salvo:** quando o treino já foi concluído em outra aba ou aparelho, oferecer somar a ele as séries feitas aqui sem conexão, em vez de só avisar que não entraram | `03-saude-e-exercicios` (`execucao-de-treino`) | `DEC-2800`, revisão do código da `DIV-2789` (2027-01-01) | a decidir pelo responsável |

Removido: `BL-IDF-SOBRE-01` (FAQ remoto editável no backoffice), tirado do backlog pelo responsável em 2026-12-14. O FAQ fica só dentro do app, no catálogo de textos (`RF-IDF-SOBRE-006`, `RN-IDF-SOBRE-007`).

## Primeira rodada de feedbacks (2026-12-16)

São 69 itens, com IDs `FB-<área>-NN`, divididos em uma thread por módulo (`DEC-522`). O [relatório da rodada](revisoes/2026-12-16-primeira-rodada-de-feedbacks/index.html) tem a situação, a causa apurada, a decisão e o que mudar em cada item. Ele substitui os lotes 3 a 9 da seção abaixo; os itens `BL-*` continuam valendo e aparecem nas rodadas de cada módulo.

| Ordem | Thread | Itens | Começa |
|---|---|---|---|
| 1 | 03, etapa A: defeitos da execução | 7, mais o treino que não fecha | agora, com a exceção da `DEC-524` |
| 1 | 00: base compartilhada e design system | 10 | agora |
| 2 | 03, etapa B: execução de treino | 17 | depois da etapa A |
| 3 | 03, etapa C: treinos, planos e exercícios | 19 | depois da etapa B e da r22 |
| 4 | 02: alimentação | 9 | depois da primeira rodada aprovada do 03 e do 00 |
| 4 | 01: configurações do membro | 3, mais o tema (`BL-IDF-TEMA-01`) | depois da primeira rodada aprovada do 03 e do 00 |
| 5 | 07: Início | 2 | por último |

Só no backlog, sem thread:

| ID | Item | Módulo dono | Espera |
|---|---|---|---|
| BL-ALI-ROTULO-01 | **Criar alimento pela foto do rótulo** (FB-ALI-05) | `02-alimentacao` (`catalogo-de-alimentos`) | o assistente existir |
| BL-SAU-MENTAL-01 | **Saúde mental como nova capacidade** (FB-MEN-01), com exercícios de controle e integração de bem-estar digital se houver API | `03-saude-e-exercicios` (capacidade nova) | reabrir SAU-P-13 e responder a PQ-088 |
| BL-INI-AVISO-01 | **Avisos de atividade da família no Início:** quando um membro toma uma ação, os demais veem no Início um banner dispensável dizendo o que foi feito e por quem, por exemplo cardápio gerado, nova receita adicionada, treino atualizado, plano de treino atualizado. Pedido do responsável em 2026-12-20, na thread do painel do Início. A definir na rodada: lista de eventos, quem recebe (adultos, dependentes), agrupamento de vários avisos e por quanto tempo ficam, relação com a pilha de avisos que pedem ação (`RN-INI-RESUMO-002`, `BannerStack`), e se também vira notificação do sistema | `07-inicio` (capacidade nova; eventos dos módulos 02 e 03 pelo barramento) | rodada do 07 depois do painel (`RF-INI-PAINEL-*`) |
| BL-INI-WIDGET-SO-01 | **Widgets do Início na tela inicial do sistema** (Android e iOS), com os formatos do painel | `07-inicio`; apps | fora da primeira versão do painel (PQ-420, decidido na r10 do 07) |
| BL-SAU-HISTORICO-01 | **Histórico de treinos:** tela e consulta com as sessões feitas por período e por membro, aberta também pelo widget Semana de treinos do Início | `03-saude-e-exercicios` (`execucao-de-treino`) | backlog, decidido na r11 do 07 (PQ-431, INI-P-23) |

## Primeiro round de melhorias (2026-12-14)

Pedido do responsável no project chat em 2026-12-14 ([prompt](../../98-prompt/2026-12-14-022-primeiro-round-de-melhorias.md); `DEC-520`, faixa `DEC-520` a `DEC-599` repartida entre as threads do round). Cada lote passa por **design → RF/RNF/ADR com rodada de revisão aprovada pelo responsável → implementação** (web primeiro, depois Android e iOS, regra 22), em threads pequenas, sem quebrar os releases. Valem o E2E caixa preta (ADR-0066), nenhum mock na AWS (ADR-0067), review da thread "Revisar código dos PRs abertos" antes do merge e deploy em `prod` só com o ok do responsável. O round pausa quando o uso semanal da conta chegar a 97%.

Os quatro itens já cadastrados acima entram no round sem mudar de texto: `BL-APP-DADOS-01`, `BL-APP-DADOS-02`, `BL-IDF-PERFIL-01` e `BL-IDF-UNIDADES-01`.

### Itens novos

| ID | Item | Módulo dono (capacidade) | Lote |
|---|---|---|---|
| BL-APP-CARGA-01 | **Carga de dados como artefato aplicado no deploy**, sem backoffice: um formato e um mecanismo únicos para as cargas de alimentos, exercícios e receitas (artefato versionado, idempotente, aplicado pelo pipeline em `dev` e `prod`). Decidir por ADR onde o artefato mora (no git, comprimido, ou gerado e pré-carregado no S3 com o hash no git) e como a carga convive com as correções futuras do backoffice (ADR-0046, item 1) | transversal (`servico-alimentacao`, `servico-saude`, `codigo/infra`) | 2 |
| BL-ALI-CARGA-01 | **Carga do catálogo base de alimentos** das duas fontes já escolhidas no ADR-0046 (aprovado em 2026-12-12): USDA FoodData Central (Foundation, SR Legacy, Branded com GTIN) e Open Food Facts em partição separada sob ODbL. Fecha a pergunta 2 do ADR-0046 (tamanho da carga). Atribuição na área de licenças (`RF-IDF-SOBRE-004`, `-005`) antes de ir para `prod` | `02-alimentacao` (`catalogo-de-alimentos`, `RF-ALI-ALIMENTO-017`) | 2 |
| BL-SAU-CARGA-01 | **Atualizar o catálogo inicial de exercícios** a partir de um repositório aberto: proposta [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense, domínio público; mais de 800 exercícios com músculos, equipamento e imagens) ou equivalente de licença compatível. Mapear para o `catalogo-de-exercicios.json` atual (ids estáveis, músculos, equipamento, nomes em en-US e pt-BR) e aplicar pelo mesmo mecanismo do `BL-APP-CARGA-01` | `03-saude-e-exercicios` (`exercicios`; `_artefatos/catalogo-de-exercicios`) | 2 |
| BL-ALI-CARGA-02 | **Catálogo base de receitas** carregado da planilha do responsável (todas as abas): as receitas ficam disponíveis para todos, não entram na família automaticamente e são incorporadas pela tela de Receitas (copiar para a família). Só entram nome genérico do prato, rendimento e ingredientes com quantidade; sem modo de preparo nem marca, e o link da receita original fica como dado interno (`DEC-521`). Depende da carga de alimentos (`BL-ALI-CARGA-01`) aplicada: cada ingrediente é ligado a um alimento do catálogo, e o que não casar vai para revisão. RFs propostos na rodada r19 do 02: `RF-ALI-RECEITA-010` (ver e adicionar à família) e `RF-ALI-RECEITA-011` (carga), com ingredientes ligados ao catálogo base de alimentos e o mesmo mecanismo de carga. Depende do `BL-ALI-CARGA-01` (ingredientes) e do acesso à planilha | `02-alimentacao` (`catalogo-de-receitas`) | 3 |
| BL-IDF-IDIOMA-01 | **Idioma do app escolhido pelo membro:** configuração na tela do membro (en-US, pt-BR, ou "do sistema"). No Android, idioma por app do sistema (`LocaleManager`, `locales_config`, [app languages](https://developer.android.com/guide/topics/resources/app-languages)); no iOS, o idioma por app dos Ajustes; no web, a preferência do membro (ADR-0070). Liga-se ao `RNF-I18N-*` | `01-identidade-e-familia` (`cadastro-de-membros`) | 4 |
| BL-SAU-EXERCICIO-01 | **Filtro de exercícios recolhido** na tela Adicionar exercício: um ícone de filtro abre os filtros; fechados, só os filtros escolhidos aparecem, como chips com "x" para tirar. Pede variante removível no componente de chip do design system | `03-saude-e-exercicios` (`exercicios`) | 5 |
| BL-SAU-EXERCICIO-02 | **Atalho para criar exercício da família** ao lado do ícone de filtro, com uma dica curta | `03-saude-e-exercicios` (`exercicios`) | 5 |
| BL-SAU-PLANO-04 | **Texto que descreve a opção escolhida** ("Por estrutura", "Por dia da semana") no diálogo Criar plano | `03-saude-e-exercicios` (`treinos`) | 5 |
| BL-SAU-PLANO-05 | **Rotação é o modo padrão** dos treinos num plano novo | `03-saude-e-exercicios` (`treinos`) | 5 |
| BL-SAU-PLANO-08 | **"Plano" passa a "Plano de treino"** em todos os textos (catálogo de textos, nos dois idiomas) | `03-saude-e-exercicios` (`treinos`) | 5 |
| BL-SAU-PLANO-06 | **Excluir um treino de um plano** | `03-saude-e-exercicios` (`treinos`) | 5 |
| BL-SAU-EXECUCAO-01 | **Deslizar para o lado na tela de execução do treino** para ir de um exercício ao outro (o pedido termina em "mover entre o"; leitura adotada: entre os exercícios do treino, a confirmar na rodada) | `03-saude-e-exercicios` (`execucao-de-treino`) | 5 |
| BL-SAU-PLANO-01 | **Tela de planos de treino:** um plano ativo por membro e o catálogo de planos da família; plano arquivado vai para o catálogo. Fluxo: sem plano, ou depois de arquivar, aparecem duas ações, "Criar plano" e "Escolher plano" (do catálogo) | `03-saude-e-exercicios` (`treinos`) | 6 |
| BL-SAU-PLANO-02 | **Treino nunca fica solto no plano:** ao adicionar, ele já entra num dia da semana ou na rotação; a seção "Outros treinos" deixa de existir | `03-saude-e-exercicios` (`treinos`) | 6 |
| BL-SAU-PLANO-03 | **Dar nome ao treino antes de criá-lo**, igual nos dois caminhos (botão "Adicionar treino" e criação do plano); hoje o fluxo vai direto aos exercícios | `03-saude-e-exercicios` (`treinos`) | 6 |
| BL-SAU-PLANO-07 | **Arquivar e excluir plano** na tela de visão geral | `03-saude-e-exercicios` (`treinos`) | 6 |
| BL-ALI-NAV-01 | **Diário como primeira aba** de Alimentação | `02-alimentacao` (navegação do módulo; `RF-APP-NAV-*`) | 7 |
| BL-ALI-NAV-02 | **Deslizar para o lado** no Cardápio e no Diário (dia anterior e seguinte) | `02-alimentacao` (`cardapio-semanal`, `diario-alimentar`) | 7 |
| BL-ALI-CARDAPIO-02 | **Avisos do Cardápio dispensáveis e empilhados:** cada aviso pode ser dispensado; vários avisos se empilham num só, que se expande ao tocar (como as notificações do Android); os avisos que o guia assistido substitui deixam de aparecer | `02-alimentacao` (`cardapio-semanal`) | 7 e 8 |
| BL-ALI-GUIA-01 | **Guia assistido de primeiro uso do cardápio:** passos para o cardápio sair consistente (meta calculada para cada adulto; pelo menos 2 ou 3 receitas por refeição: café da manhã, almoço e lanche), com o progresso de cada passo. Componente reutilizável pelo `BL-INI-GUIA-01` | `02-alimentacao` (`cardapio-semanal`), componente no design system | 8 |
| BL-INI-GUIA-01 | **Guia introdutório no Início**, por módulo: Alimentação (cardápio, receita, alimento, primeira refeição no diário) e Saúde (criar plano, criar treino, criar objetivo, registrar progresso), reutilizando o guia do `BL-ALI-GUIA-01`. Relaciona-se com os primeiros passos de `RF-INI-*` | `07-inicio` | 8 |
| BL-APP-MARCA-01 | **Novo logo do app** sem o "F", só com a `mfp-brand-art` (ícone dos apps, favicon, landing) | `05-design` (marca), ADR de marca se mudar o ícone das lojas | 9 |
| BL-APP-MARCA-02 | **Logo para tema claro e escuro:** Android (ícone adaptativo e temático) e iOS (o iOS 18 em diante tem variantes clara, escura e tingida do ícone; no iOS 26 pelo Icon Composer), e o logo dentro do app por tema | `05-design` (marca) | 9 |
| BL-INI-LAYOUT-01 | **Novo layout do Início** com a `mfp-brand-art` como referência, mais fluido e dinâmico | `07-inicio` | 9 |
| BL-ALI-BUSCA-00 | **Relevância e pt-BR na busca de alimentos** (ADR-0075, aprovado em 2026-12-15, G + D): MiniSearch embarcado no lugar do FTS5, com nome-cabeça, plural, erro de digitação e categoria rebaixada; nomes pt-BR no catálogo base, buscáveis | `02-alimentacao` (`catalogo-de-alimentos`, `RN-ALI-ALIMENTO-007`) | fora de lote (pedido de 2026-12-15) |
| BL-ALI-BUSCA-01 | **Lista curada de alimentos comuns** (ADR-0075, opção C): o item típico de cada alimento ganha reforço forte na busca (resolve "rice", "milk") | `02-alimentacao` (`catalogo-de-alimentos`) | a priorizar |
| BL-ALI-BUSCA-02 | **Busca aprende com o uso** (ADR-0075, opção F): alimentos mais lançados pela família primeiro; depois popularidade agregada, respeitando `RNF-PRIV-004` | `02-alimentacao` (`catalogo-de-alimentos`) | a priorizar |

### Lotes, em ordem

Ordem pensada para cada lote sair num release próprio e para não disputar o Mac (um build pesado por vez; emulador e simulador reservados à thread do E2E). Lotes sem dependência começam primeiro; no máximo duas threads do round ao mesmo tempo.

| Lote | Itens | Etapas | Depende de |
|---|---|---|---|
| 1 | `BL-APP-DADOS-02`, `BL-APP-DADOS-01` | rodada do módulo 00 (`dados-e-conexao`: RF e componente de esqueleto com brilho) → web → Android → iOS | — |
| 2 | `BL-APP-CARGA-01`, `BL-ALI-CARGA-01`, `BL-SAU-CARGA-01` | ADR do artefato de carga (rodada) → ferramenta de geração + aplicação no pipeline → carga em `dev` → `prod` com ok | — (só serviço e infra; não usa emulador) |
| 3 | `BL-ALI-CARGA-02` | RF do catálogo base de receitas (rodada) → artefato → telas | lote 2; acesso à planilha |
| 4 | `BL-IDF-PERFIL-01`, `BL-IDF-UNIDADES-01`, `BL-IDF-IDIOMA-01` | uma rodada do módulo 01 (tela do membro) → web → Android → iOS | — (unidades toca 02 e 03 na apresentação) |
| 5 | `BL-SAU-EXERCICIO-01`, `-02`, `BL-SAU-PLANO-04`, `-05`, `-06`, `-08`, `BL-SAU-EXECUCAO-01` | rodada do módulo 03 (ajustes de tela) → web → Android → iOS | — |
| 6 | `BL-SAU-PLANO-01`, `-02`, `-03`, `-07` | rodada do módulo 03 (planos e catálogo, contratos) → serviço → web → Android → iOS | lote 5 |
| 7 | `BL-ALI-NAV-01`, `BL-ALI-NAV-02`, parte de empilhar e dispensar do `BL-ALI-CARDAPIO-02` | rodada do módulo 02 → plataformas | Cardápio na `main` (PR 135) |
| 8 | `BL-ALI-GUIA-01`, `BL-INI-GUIA-01`, resto do `BL-ALI-CARDAPIO-02` | design do guia → rodadas 02 e 07 → plataformas | lotes 3 e 7 |
| 9 | `BL-APP-MARCA-01`, `BL-APP-MARCA-02`, `BL-INI-LAYOUT-01` | design da marca (aprovação) → ícones nas lojas e apps → layout do Início | — (pode adiantar o design) |

## Módulos aprovados depois da Fase 0 (revisão geral, 2026-12-13)

Os módulos 02, 03 e 07 foram aprovados e têm contratos no catálogo; os épicos abaixo substituem a antiga seção "Fases 1 e 2 (ainda sem backlog)". A situação de cada RF está na [revisão de 2026-12-13](revisoes/2026-12-13-situacao-dos-requisitos.md).

### EP-23 — Módulo 02: alimentação

| Item | Origem | Situação |
|---|---|---|
| Catálogo de alimentos: `servico-alimentacao` e `web-app` Alimentos (`RF-ALI-ALIMENTO-001` a `-016`, `RF-ALI-RESTRICAO-006`) | PR 67 (rascunho); ADR-0046, ADR-0047 | em progresso (17 RFs, gate bloqueado) |
| Catálogo de alimentos no Android e no iOS, depois do web no G0 | regra 22 (`DEC-055`) | a fazer |
| Diário, macros e metas, cardápio semanal, preferências e restrições (52 RFs) | `01-requisitos-funcionais/02-alimentacao`; ADR-0050 | a fazer |
| Leitor de código de barras no aparelho | ADR-0048, RNF-DESEMP-009 | a fazer |
| Replicar refeição ou cardápio (antigo EP-18) | PQ-145 | a fazer |
| Meta sugerida e aviso de meta antiga (`RF-ALI-MACRO-010`, `-012`) | DEC-070, gatilho: `servico-saude` na `main` | adiado |

Depende de: pacote carimbado (`pronto 02`, DEC-053), merge do PR 68 para os dois RFs adiados.

### EP-24 — Módulo 03: saúde e exercícios

| Item | Origem | Situação |
|---|---|---|
| Serviço, web, Android e iOS dos 47 RFs; gate de fechamento 47/47 | PR 68 | feito no PR, aguarda merge (`DEC-021`: módulo fechado vai para a `main` antes do próximo) |
| Treino em segundo plano (Live Activity, notificação fixa) e privacidade | ADR-0039, ADR-0040 | no PR 68 |
| **Ouvir a execução do treino com o VoiceOver num iPhone de verdade**, porque o simulador não tem VoiceOver. Conferir: (1) no fim do descanso, "Descanso acabou" é falado inteiro e o foco vai para o painel; (2) ao fechar o teclado, o foco vai para o botão principal; (3) com letra grande e o celular deitado, quem está no botão de trocar exercício não perde o lugar quando o descanso começa ou acaba. Pronto quando os três pontos tiverem resultado na DIV-2414 e, se algum falhar, a correção tiver dono | [DIV-2414](divergencias/DIV-2414.md); RN-SAU-EXECUCAO-005; PR 1124 | backlog; o Guilherme trata depois (2027-01-01, chat do projeto) |

### EP-25 — Módulo 07: início

| Item | Origem | Situação |
|---|---|---|
| `RF-INI-*` (14 RFs: primeiros passos, resumo, atalhos) e `RF-IDF-MEMBRO-005` (início do dependente) | `01-requisitos-funcionais/07-inicio`; DEC-020 | a fazer; gatilho: módulos 02 e 03 com os dados que a tela resume |
| Painel de widgets e guia por módulo (`RF-INI-PAINEL-001` a `-012`, `RF-INI-PASSOS-004`; tela InicioPainel e componente Widget) | INI-01 e INI-02 (`BL-INI-GUIA-01`, `BL-INI-LAYOUT-01`); aprovado na r10 do 07 em 2026-12-20 | a fazer; serviço/web → Android → iOS |
| Avisos de atividade da família (`BL-INI-AVISO-01`) | pedido do responsável em 2026-12-20 | backlog; rodada própria depois do painel |

### EP-26 — Revalidação dos módulos entregues

Módulos que passaram (ou quase) no gate e ficaram com registros "a revalidar" depois de mudanças em telas, componentes ou RFs. Sem revalidação o próximo `gate --fechamento` bloqueia.

| Item | Origem |
|---|---|
| Landing (06): revalidar 40 registros (telas alteradas no PR 22), corrigir o SHA ausente da E2 de `RF-LND-LEGAL-003`, capturar `Landing404` e `LandingListaDeEspera`/`EmailListaDeEspera` e rodar o `gate 06 --fechamento` | auditoria de 2026-12-11; REV-007 |
| `servico-lista-de-espera`: o formulário da landing ainda não grava em lugar nenhum | ADR-0037, `RF-LND-ESPERA-*` |
| Compartilhado (00): 10 registros "a revalidar" na `main` depois do fechamento de 2026-12-12 | `validacao.py verificar` |
| Identidade e família (01): revalidar o que o PR 62 tocar (correções do teste manual em `dev`) | PR 62 |
| Saúde (03): provas de `RF-SAU-OBJETIVO-003` (Android e iPhone), `RF-SAU-EXECUCAO-008` (iPhone, com teste novo do C06) e `RF-SAU-TREINO-007` (C04 a C06, com o registro rápido da r31) | DEC-316, PR 409 |
| Teste de fonte grande no web (`RF-APP-NAV-004` C04) | DEC-035 |
| **Teclado do simulador iOS some enquanto o Maestro digita** (Xcode 27.3; a troca do 27.2 pelo 27.3 é suspeita, não causa provada). A jornada do iOS `03-convites-com-aceite-pelo-web` voltou à suíte em 2026-12-17, depois de três rodadas seguidas, mas ainda pode falhar no login pelo Safari se a senha não entrar nas duas tentativas. Falta: medir de novo a cada versão do Xcode com `scripts/sonda-teclado.yaml` e, quando o teclado estiver estável, tirar os contornos de `salvar-dialogo.yaml` e `entrar-conta-de-teste-no-safari.yaml` | DEC-618; [relatório do defeito do teclado de 2026-12-16](../atas-e-decisoes/2026-12-16-defeito-teclado-simulador-ios.md) |

## Ordem de dependência (resumo)

```
EP-01 ─► EP-02 ─► EP-03 ─► EP-04 ─► EP-05 ─► EP-06
                     │              └──────► EP-09
                     ├─► EP-08       EP-04/05 ─► EP-07, EP-11
                     └─► EP-10       EP-12 e EP-13 em paralelo
                                    EP-14 a EP-20 (iteração 07): ver a seção própria
                                    EP-21 (ferramentas) sem dependência
                                    EP-22 (fluxo de implementação) sem dependência
                                    EP-24 (03, PR 68) ─► EP-23 (02) ─► EP-25 (07)
                                    EP-26 (revalidação) sem dependência
```

### EP-27 — Publicação dos apps nas lojas e distribuição do iOS

Origem: [ADR-0057](../../03-arquitetura/01-sistema/02-decisoes-adr/0057-distribuicao-e-assinatura-dos-apps.md) (2026-12-13). O Android já gera `devRelease` e `prodRelease` assinados na CI; o que falta depende de contas de loja.

| Item | Bloqueado por |
|---|---|
| iOS: conta Apple Developer (Program, US$ 99/ano); registrar os App IDs `com.myfamilypal.app` e `com.myfamilypal.app.dev` com Associated Domains | Decisão e pagamento do responsável |
| iOS: certificado de distribuição e perfis (ad hoc para o App Distribution de dev; App Store para prod), guardados como segredo da CI ou na Keychain do Mac; `DEVELOPMENT_TEAM` no `project.yml` | Conta Apple |
| iOS: envio da variante Dev ao Firebase App Distribution (ad hoc, registrando os UDIDs dos testadores) ou TestFlight interno; workflow `ios-release.yml` num runner macOS ou envio local | Conta Apple |
| iOS: chave de API do App Store Connect (papel mínimo) e app no App Store Connect; `apple-app-site-association` com o Team ID | Conta Apple |
| iOS: chave APNs no Firebase (para avisos do App Tester e para os lembretes do módulo 08, ADR-0089) | Conta Apple |
| iOS: ligar as notificações do módulo 08 no iPhone e no iPad: capacidade Push Notifications no App ID e no perfil, chave APNs no Firebase de dev e de prod e prova de entrega em aparelho (`CAP-TAR-LEMBRETE`, ADR-0089, `DEC-1246`). Até lá, os lembretes saem só no Android | Conta Apple |
| Android: criar o app na Play Console, ativar o Play App Signing com a chave de upload de prod, subir o primeiro AAB (artefato do `android-release.yml`) na faixa interna | Conta Google Play Console (US$ 25) |
| Android: registrar o certificado de app signing do Play no Firebase de prod, num segundo cliente OAuth Android e no `assetlinks.json` de prod | App na Play Console |
| `assetlinks.json` de dev e prod com as impressões das chaves de upload (`07-devops/ci-cd/distribuicao-dos-apps.md` §2) | Pipeline da landing publicar o `.well-known` |
| R8 (minify) no release Android, com regras e envio do mapping ao Crashlytics | — |
| `last_trace_id` como chave do Crashlytics e Performance Monitoring (ADR-0012) | — |

### EP-28 — Módulo 08: tarefas e calendário

Requisitos aprovados em 2026-12-24 (rodada r03; 51 RFs, ADR-0086 a ADR-0090). A implementação espera o design das telas.

| Item | Origem | Bloqueado por |
|---|---|---|
| Protótipos das telas de Tarefas, Calendário, Agendas conectadas e Lembretes | `08-tarefas-e-calendario` | livre para começar |
| Schemas em `codigo/contratos/planner` e `codigo/contratos/notifications` | `catalogo-tarefas-e-calendario.md` | livre para começar |
| Quadro, rotinas, tarefas domésticas e caixa de tarefas (primeira entrega) | `CAP-TAR-QUADRO`, `-ROTINA`, `-CHORE`, `-MODELO` | ADR-0086; ADR-0087 |
| Estrelas e recompensas; hábitos e cronômetro | `CAP-TAR-ESTRELA`, `CAP-TAR-HABITO`; ADR-0090 | primeira entrega |
| Calendário da família | `CAP-TAR-CALENDARIO` | primeira entrega |
| Lembretes e `servico-notificacoes` | `CAP-TAR-LEMBRETE`; ADR-0089 | iPhone: chave APNs e conta Apple (EP-27) |
| Agendas externas | `CAP-TAR-AGENDA`; ADR-0088 | `prod`: verificação de escopos pelo Google |
| Destinos Tarefas e Calendário na navegação e widget no Início | `RF-APP-NAV-001`; módulo 07 | rodadas dos módulos 00 e 07 |

### EP-29 — Módulo 09: onboarding

Requisitos, ADR-0091 e protótipo aprovados em 2026-12-24 (r01, DEC-1373). O código começa pelo web.

| Item | Origem | Bloqueado por |
|---|---|---|
| Função que decide o que mostrar e registro no aparelho, com a mesma tabela de casos nas três plataformas | `CAP-ONB-REGISTRO`, `CAP-ONB-NOVIDADE` | — |
| Componente ModuleScene e fluxo: web, Android e iPhone | `CAP-ONB-MODULOS` | web primeiro (DEC-055) |
| Jornadas do Maestro e do Playwright tocam em "Pular" ao chegar ao Início | ADR-0091, item 7 | entra no mesmo PR de cada plataforma |
| Item "Conhecer o app" na tela Sobre o app | `RF-ONB-MODULOS-006`; `RF-IDF-SOBRE-002` | rodada do módulo 01 |

## Perguntas em aberto

Todas consolidadas em [`perguntas-em-aberto.md`](perguntas-em-aberto.md). As que mais travam épicos: região (EP-01), Diretriz 4.8 (EP-04), regras de convite e família (EP-05/06), Bedrock e orçamento (EP-09), LGPD (EP-12).
