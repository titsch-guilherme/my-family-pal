---
id: ARQ-README
status: rascunho
deriva_de: [AGENTS.md, 00-visao/proposta-de-valor, 01-requisitos-funcionais, 02-requisitos-nao-funcionais]
afeta: [04-componentes, codigo]
atualizado: 2026-12-07
---

# 03-arquitetura

Decisões estruturais do My Family Pal: como o sistema é dividido, como as partes conversam, onde ficam os dados e onde passam as fronteiras de confiança.

Esta pasta responde **"como será construído?"**. Ela traduz os requisitos (`01` e `02`) em decisões que restringem os componentes (`04`) e o código (`codigo/`).

## Posição na hierarquia

| | |
|---|---|
| Nível | 2 (abaixo dos requisitos, acima dos componentes) |
| Deriva de | `00-visao`, `01-requisitos-funcionais`, `02-requisitos-nao-funcionais` |
| Restringe | `04-componentes` e `codigo/` |
| Regra de conflito | Requisitos prevalecem sobre a arquitetura. Os componentes devem seguir a arquitetura. |

Se uma decisão daqui exigir mudar um requisito, proponha a mudança no nível 1 primeiro (ver "Fluxo de retorno" no `AGENTS.md`).

## O que entra e o que não entra

| Entra | Não entra |
|---|---|
| Decisões estruturais e seus motivos (ADRs) | Código (vai em `codigo/`) |
| Contratos entre componentes (commands, queries, eventos) — catálogo e convenções | Schemas executáveis dos contratos (vão em `codigo/contratos/`) |
| Modelo de dados e estratégia de persistência | Requisitos de negócio (vão em `01`) e metas de qualidade (vão em `02`) |
| Fronteiras de confiança e fluxos de autenticação | Pipelines e runbooks globais (vão em `07-devops`) |
| Arquitetura interna de cada componente (stack, camadas, módulos) | Ficha operacional, runbook e decisões locais do componente (vão em `04-componentes/<c>/`) |
| Integrações com sistemas externos | Wireframes e design visual (vão em `05-design`) |

## Estrutura

A arquitetura é separada em **o que é compartilhado pelo sistema** (`01-sistema/`) e **o que é interno de cada componente** (`02-por-componente/`).

```
03-arquitetura/
├── README.md                              este arquivo
├── 01-sistema/                            arquitetura compartilhada
│   ├── 01-contexto-e-visao-geral/         C4 níveis 1 e 2; diagramas draw.io em diagramas/
│   ├── 02-decisoes-adr/                   todos os ADRs (numeração única para o sistema)
│   ├── 03-cqrs-e-eventos/                 convenções e catálogo de commands, queries e eventos
│   ├── 04-dados/                          modelo conceitual, dono de cada dado, persistência, classificação, retenção
│   ├── 05-seguranca-e-autenticacao/       Cognito, autorização, assistente com capacidades do usuário, fronteiras
│   ├── 06-integracoes/                    Google, links universais e convites, Firebase, LLM, base de alimentos, lojas
│   ├── 07-infraestrutura/                 AWS multi-conta, rede, domínio e roteamento, ambientes, compute, custos
│   ├── 08-observabilidade-e-feature-toggles/
│   └── 09-modulos-e-camadas/              catálogo de módulos (core × domínio × plataforma), camadas, regras, toolchains
└── 02-por-componente/                     arquitetura interna de cada componente
    ├── landing-page/   web-app/   web-admin-app/
    ├── app-android/    app-ios/
    ├── api-agente/
    └── servicos-cqrs/
```

| Pasta | Conteúdo |
|---|---|
| [`03-arquitetura/01-sistema/01-contexto-e-visao-geral`](01-sistema/01-contexto-e-visao-geral/README.md) | Contexto (C4 nível 1), containers (C4 nível 2), mapa de domínio e diagrama draw.io da arquitetura macro |
| [`03-arquitetura/01-sistema/02-decisoes-adr`](01-sistema/02-decisoes-adr/README.md) | Índice e arquivos `NNNN-titulo.md` |
| [`03-arquitetura/01-sistema/03-cqrs-e-eventos`](01-sistema/03-cqrs-e-eventos/README.md) | Envelope, versionamento, idempotência, correlação, catálogo inicial, consistência das projeções |
| [`03-arquitetura/01-sistema/04-dados`](01-sistema/04-dados/README.md) | Modelo conceitual, dono por serviço, DynamoDB, isolamento por família, classificação e retenção |
| [`03-arquitetura/01-sistema/05-seguranca-e-autenticacao`](01-sistema/05-seguranca-e-autenticacao/README.md) | Cognito + Google, claims, backoffice, dependente sem conta, assistente com as capacidades do usuário |
| [`03-arquitetura/01-sistema/06-integracoes`](01-sistema/06-integracoes/README.md) | Sistemas externos e como cada um é usado |
| [`03-arquitetura/01-sistema/07-infraestrutura`](01-sistema/07-infraestrutura/README.md) | Mantida pelo escopo de infraestrutura (ADR-0001 a ADR-0009) |
| [`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`](01-sistema/08-observabilidade-e-feature-toggles/) | Mantida pelo escopo de observabilidade (ADR-0010 a ADR-0014) |
| [`03-arquitetura/01-sistema/09-modulos-e-camadas`](01-sistema/09-modulos-e-camadas/README.md) | Casa única dos módulos técnicos e de domínio por plataforma, camadas hexagonais, regras de dependência e como verificá-las, receita de novo módulo, versões de toolchain (ADR-0031 a ADR-0034) |
| [`02-por-componente/<componente>`](02-por-componente/) | Stack, camadas/módulos, autenticação, comunicação com o back-end, offline/cache, observabilidade, onde fica o código |

### Fronteira entre `03-arquitetura/02-por-componente/<c>` e `04-componentes/<c>`

| `03-arquitetura/02-por-componente/<c>` | `04-componentes/<c>` |
|---|---|
| **Como o componente é construído**: stack, camadas, módulos, integrações, decisões estruturais (com ADR quando afetam mais de um componente) | **Ficha operacional**: responsabilidade resumida, URL por ambiente, links para RF/RNF/arquitetura/código, runbook, decisões locais de implementação |
| Muda quando muda a estrutura | Muda quando muda a operação ou um detalhe local |

Regra: **linke, não copie**. A ficha de `04` aponta para a arquitetura em `03`; a arquitetura aponta para o código em `codigo/`.

## Princípios arquiteturais

Derivados das invariantes do `AGENTS.md` e das decisões do responsável (iteração 4).

1. **CQRS nos microsserviços:** escrita (commands) e leitura (queries) separadas, com projeções de leitura atualizadas por eventos.
2. **`api-agente` isolada:** autenticação e segurança próprias; chega aos serviços apenas pelos contratos CQRS publicados e nunca acessa dados de domínio diretamente.
3. **Assistente com as capacidades do usuário, nunca mais que isso:** o agente age em nome de quem está no chat, com o token desse usuário; a autorização final é sempre do serviço de destino ([ADR-0017](01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md)).
4. **Identidade gerenciada:** Amazon Cognito por ambiente, login com Google como IdP federado ([ADR-0015](01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md)).
5. **AI Native:** toda capacidade exposta por um command ou query pode virar ferramenta do assistente; o catálogo de contratos é a fonte das ferramentas.
6. **Contrato primeiro:** nenhum componente consome outro sem contrato publicado (catálogo em `03-arquitetura/01-sistema/03-cqrs-e-eventos`, schemas em `codigo/contratos/`).
7. **Serverless e scale-to-zero:** preferir serviços que custam perto de zero sem uso e escalam horizontalmente (Lambda, API Gateway HTTP API, DynamoDB on-demand, EventBridge, SQS, S3 + CloudFront).
8. **AWS gerenciado primeiro:** usar serviço gerenciado AWS sempre que atender; operar software próprio só com justificativa em ADR.
9. **Ambiente é parâmetro:** `prod` e `dev` hoje; `test`/`performance-test` entram como nova conta e novo valor de parâmetro, sem mudar a arquitetura (ver `03-arquitetura/01-sistema/07-infraestrutura`).
10. **Isolamento por família:** todo dado de domínio é particionado pela família; nenhuma query cruza famílias fora do backoffice.
11. **Clientes equivalentes:** Android (Kotlin), iOS (Swift) e `web-app` (React) consomem a mesma superfície de API e o mesmo assistente.
12. **Backoffice separado:** o `web-admin-app` tem User Pool, domínio e perfil de acesso próprios; não compartilha credenciais com os clientes.
13. **Dados sensíveis tratados como tal:** saúde, dependentes e conversas do assistente são dados sensíveis (ver `03-arquitetura/01-sistema/04-dados` e `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/`).
14. **Módulos por domínio, camadas hexagonais:** clientes e serviços se dividem em módulos técnicos (`core`) e de domínio, com `domain`/`application`/`adapters` e regras de dependência verificadas no CI; um módulo de domínio nunca depende de outro ([`09-modulos-e-camadas`](01-sistema/09-modulos-e-camadas/README.md), ADR-0031 a ADR-0034).
15. **CI por componente, testes de dispositivo locais:** cada componente tem um workflow `ci-<componente>.yml` com filtro de caminho em `codigo/...` e um template de PR (Definition of Done) em `.github/PULL_REQUEST_TEMPLATE/<componente>.md`; a CI roda só o que não depende de Mac nem de emulador/simulador, e os testes com dispositivo rodam localmente com evidência anexada ao PR ([ADR-0036](01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)). Mudanças transversais são testadas no ambiente local completo, sem depender de `dev` ([ADR-0035](01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)). Cada `02-por-componente/<c>` tem a seção "CI e testes".

## Mapa de domínio (produção)

| Endereço | Destino |
|---|---|
| `my-family-pal.com` (`www.` → 301 para o apex) | `landing-page` |
| `my-family-pal.com/app` | `web-app` (SPA React) |
| `my-family-pal.com/api` | API dos microsserviços CQRS (API Gateway) |
| `my-family-pal.com/agent` | `api-agente` |
| `my-family-pal.com/invite/{token}` e `/.well-known/*` | Links de convite (App Links / Universal Links) |
| `admin.my-family-pal.com` | `web-admin-app` |
| `auth.my-family-pal.com` | Domínio do Cognito (login) |

`dev` repete o mapa sob `dev.my-family-pal.com` e `admin.dev.my-family-pal.com`. Detalhes de roteamento e certificados: `03-arquitetura/01-sistema/07-infraestrutura`.

## Como o conteúdo entra e sai daqui

**Entrada (de `01` e `02`)**
- Capacidades com histórias, critérios de aceite e campo "uso via assistente" preenchido.
- RNF com métrica definida (desempenho, segurança, privacidade, custos).

**Saída (para `04` e `codigo/`)**
- ADR com status `aprovado`.
- Contrato de command, query ou evento publicado (catálogo aqui, schema em `codigo/contratos/`).
- Modelo de dados e fronteiras de confiança atualizados.

**Critério para liberar um componente a implementar:** decisão aprovada, contrato publicado e requisitos de origem referenciados na ficha do componente em `04-componentes/<c>/README.md`.

## Como registrar uma decisão (ADR)

Crie `01-sistema/02-decisoes-adr/NNNN-titulo-em-kebab.md` (numeração única, nunca reutilizada) e inclua-o no índice da pasta:

```markdown
---
id: ADR-NNNN
status: proposto        # proposto | aprovado | substituido | obsoleto
deriva_de: [RF-..., RNF-...]
afeta: [componentes]
atualizado: AAAA-MM-DD
---

# ADR-NNNN — Título

## Contexto
O problema e as forças em jogo (requisitos e restrições envolvidos).

## Decisão
O que foi decidido, em uma ou duas frases.

## Alternativas consideradas
Opção, prós e contras, motivo de não escolher.

## Consequências
O que fica mais fácil, o que fica mais difícil, o que precisa mudar nos componentes.
```

Uma decisão aprovada não é editada: se mudar, crie um novo ADR e marque o anterior como `substituido`. Exceção: acréscimos decididos pelo responsável que **não contradizem** a decisão entram no próprio ADR como seção datada "Evolução decidida (AAAA-MM-DD)" (ex.: ADR-0011, ADR-0012, ADR-0014 e ADR-0015 em 2026-12-07); a mudança de região do ADR-0002 foi aplicada na própria aprovação.

## Decisões a tomar e situação

Revisão do responsável em 2026-12-07 (iteração 07): ADRs 0001 a 0023 e 0025 a 0030 **aprovados**; ADR-0002 aprovado com a região primária trocada para `us-east-1`; ADR-0024 continua `proposto` com **decisão adiada** até a implementação do `api-agente`; ADRs 0031 a 0036 `proposto`, aguardando revisão. Índice completo em [`01-sistema/02-decisoes-adr`](01-sistema/02-decisoes-adr/README.md).

| Tema | Pergunta | Situação | Onde |
|---|---|---|---|
| Organização AWS, ambientes, domínio, IaC, compute | Contas, região, rede, roteamento, ferramenta de IaC, onde rodam os serviços | ADR-0001 a ADR-0009 aprovados; região primária `us-east-1` (ADR-0002, PQ-067), com edge também em `us-east-1` | `03-arquitetura/01-sistema/07-infraestrutura` |
| Observabilidade e feature toggles | Logs, métricas, tracing, toggles com menor custo | ADR-0010 a ADR-0014 aprovados; ADR-0012 acrescido de Google Analytics 4 nos frontends web (landing, web-app, web-admin-app) com consentimento, ao lado do CloudWatch RUM | `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles` |
| Identidade | Como o usuário autentica e como família/papel chegam ao token? | ADR-0015 aprovado (managed login e plano Essentials aceitos, PQ-060/PQ-061; `dev` só com contas Google convidadas, PQ-073) | `03-arquitetura/01-sistema/05-seguranca-e-autenticacao` |
| Linguagem do back-end | Em que linguagem escrever serviços e agente? | ADR-0016 aprovado (Node.js 26.14.0 pelo ADR-0034) | `03-arquitetura/02-por-componente/servicos-cqrs` |
| Autenticação e escopo do agente | Como o agente age com as capacidades do usuário? | ADR-0017 aprovado | `03-arquitetura/01-sistema/05-seguranca-e-autenticacao` |
| Contratos CQRS | Formato de commands, queries e eventos; versionamento; idempotência | ADR-0018 aprovado | `03-arquitetura/01-sistema/03-cqrs-e-eventos` |
| Comunicação entre serviços e consistência | Como eventos trafegam e as projeções são atualizadas? | ADR-0019 aprovado; atraso aceitável em `RNF-CQRS-CONS-001` (p95 <= 2 s) | `03-arquitetura/01-sistema/03-cqrs-e-eventos` |
| Persistência | Event sourcing ou estado atual? Um banco por serviço? | ADR-0020 aprovado | `03-arquitetura/01-sistema/04-dados` |
| Frontends web | Stack e hospedagem de landing, web-app e backoffice | ADR-0021 aprovado; linha do `web-app` substituída pelo ADR-0032 (proposto: webpack 5 + Module Federation, hexagonal) | `02-por-componente/`, `01-sistema/09-modulos-e-camadas` |
| Mobile | Stack, versões mínimas, layout adaptativo | ADR-0022 aprovado (com ressalva: testes com emulador/simulador só locais) | `02-por-componente/app-*` |
| Modularização dos apps mobile | Quais módulos técnicos e de domínio, camadas, regras de dependência, toolchain (Kotlin 2.5 / Swift 6.4.3) | ADR-0031 proposto, aguardando revisão | `01-sistema/09-modulos-e-camadas` |
| Framework e estrutura dos microsserviços | Framework HTTP, camadas, template, logger, runtime Node 26 na Lambda | ADR-0033 proposto, aguardando revisão (Fastify hexagonal; verificar `nodejs26.x` em `us-east-1`) | `02-por-componente/servicos-cqrs`, `02-por-componente/api-agente` |
| Monorepo JS/TS | Gerenciador de pacotes, versão do Node, TypeScript, testes, política de versões | ADR-0034 proposto, aguardando revisão (pnpm 12, Node 26.14.0, TS 7, versões exatas, lockfile único) | `01-sistema/09-modulos-e-camadas`, `07-devops` |
| CI, templates de PR e testes de dispositivo | Estrutura de `.github/workflows`, Definition of Done por aplicação, onde rodam testes com emulador/simulador | ADR-0036 proposto (`ci-<componente>.yml`, `deploy-dev.yml`/`deploy-prod.yml`, reutilizáveis `_*.yml`; testes de dispositivo locais com evidência no PR) | `07-devops`, `06-qualidade`, seção "CI e testes" de cada `02-por-componente/<c>` |
| Ambiente local completo | Como subir todos os serviços localmente para mudanças transversais | ADR-0035 proposto | `07-devops`, `codigo/ambiente-local` |
| Convites | Como o link chega ao app (instalado ou não)? | ADR-0023 aprovado | `03-arquitetura/01-sistema/06-integracoes` |
| Provedor de LLM | Qual provedor, como isolar custos e dados enviados? | ADR-0024 proposto, **decisão adiada** (2026-12-07) até a implementação do `api-agente`; inferência na região primária `us-east-1` por enquanto (PQ-053); metas de custo aceitas (PQ-038); laço próprio × framework também adiado (PQ-046) | `03-arquitetura/01-sistema/06-integracoes` |
| Dados de saúde e de dependentes | Classificação, criptografia, retenção, consentimento | Proposta em `03-arquitetura/01-sistema/04-dados`, alinhada a `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (ex.: conversas 90 dias, `RNF-PRIV-007`); dados nos EUA (LGPD como transferência internacional para usuários brasileiros; COPPA e leis estaduais para dependentes); retenção da auditoria e consentimento ainda em aberto | `03-arquitetura/01-sistema/04-dados` |
| Base de alimentos | Qual fonte, como sincronizar e buscar por código de barras? | Catálogo dos EUA primeiro (PQ-147): USDA FoodData Central e Open Food Facts (código de barras) como primárias, TACO/TBCA como secundária para o Brasil | `03-arquitetura/01-sistema/06-integracoes` |
| Internacionalização e unidades | Idiomas e unidades de medida | Multi-idioma desde o início (en-US e pt-BR); unidade configurável no app, armazenamento em SI e conversão só na apresentação (PQ-147) | `03-arquitetura/01-sistema/04-dados`, `01-sistema/09-modulos-e-camadas` |
| Notificações e e-mail transacional | Push (FCM/APNs) e e-mail são necessários no MVP? | Em aberto | `03-arquitetura/01-sistema/06-integracoes` |
| Lista de espera da landing | Se houver lista de espera (PQ-009), qual serviço guarda os e-mails, quem envia e por quanto tempo? | ADR-0037 proposto, condicional à PQ-009 (serviço próprio e temporário `servico-lista-de-espera`, Amazon SES, duplo opt-in, retenção curta; PQ-232) | `03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md` |

## Manutenção

- Toda mudança aqui deve atualizar `06-qualidade/rastreabilidade` quando alterar o vínculo entre requisito e componente.
- Ao criar ou remover um componente, atualize `03-arquitetura/01-sistema/01-contexto-e-visao-geral` (texto e diagramas), crie `02-por-componente/<c>/` e atualize o mapa do `AGENTS.md`.
- Ao criar um ADR, inclua-o no índice de `03-arquitetura/01-sistema/02-decisoes-adr/README.md`.
- Revise a lista de decisões a cada nova fase do roadmap (`00-visao/roadmap`).
