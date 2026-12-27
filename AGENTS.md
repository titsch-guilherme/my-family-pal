# AGENTS.md — myfamilypal

Guia para pessoas e agentes de IA que trabalham neste repositório. Leia este arquivo antes de criar ou alterar qualquer coisa. Depois leia [`08-governanca/ways-of-working.md`](08-governanca/ways-of-working.md) (como trabalhamos, do pedido ao `prod`), `09-memoria-multi-sessao/RESUMO.md`, os 3 logs mais recentes de `09-memoria-multi-sessao/logs/` e `09-memoria-multi-sessao/decisoes-adiadas.md` (ver seção 7).

## 1. O que é o projeto

**My Family Pal** (`my-family-pal.com`): hub centralizador das atividades administrativas de uma casa, para que a família não precise passar por várias fontes. Público: famílias com crianças que pedem gestão ativa; EUA como mercado primário e Brasil como secundário. Começa por **alimentação** e **saúde/exercícios**; no longo prazo inclui calendário, tarefas e lembretes, tarefas domésticas (chores), medicação, plano de estudo e finanças (ver `00-visao/roadmap`). É **AI Native**: todas as funcionalidades podem ser usadas pelo assistente, sempre com as permissões de quem está no chat.

Entrada: login com conta Google e, atrás de toggle, com e-mail e senha (RFs aprovados na r24 em 2026-12-14, `RF-IDF-SENHA-*`, ADR-0071; criar senha para conta Google e Sign in with Apple seguem no backlog — PQ-059, PQ-221, mitigação da Diretriz 4.8 da App Store). Novos membros entram por um **link de convite** compartilhado pelo mecanismo nativo de compartilhamento do sistema operacional (o app não escolhe o canal). Um membro **dependente** pode ser um perfil gerenciado pelo responsável, sem conta Google.

### Invariantes (não mudam sem um ADR aprovado)

1. **Apps nativos:** Android em Kotlin (minSdk 30), iOS em Swift (iOS 26 mínimo).
2. **Web em React:** `web-app` (React "normal", não React Native), `web-admin-app` (backoffice) e `landing-page`.
3. **CQRS:** os microsserviços separam commands (escrita) e queries (leitura).
4. **`api-agente` é isolada** dos microsserviços, com autenticação e segurança próprias. Ela só chega aos serviços por contratos CQRS publicados e **age com as capacidades do usuário autenticado**, nunca com mais.
5. **AI Native:** toda capacidade funcional nova precisa ter o campo "uso via assistente" preenchido.

### Decisões do responsável (2026-12-07)

| Tema | Decisão |
|---|---|
| Domínio | `my-family-pal.com` é a referência para todos os documentos |
| Mapa de domínio | `my-family-pal.com` e `www.` → landing-page; `/app` → web-app; `/api` → API dos microsserviços; `/agent` → assistente; `/mcp` → servidor MCP para membros liberados um a um (ADR-0084); `admin.my-family-pal.com` → backoffice (`/api` → API de gestão; `/mcp` → servidor MCP do backoffice, proposto no ADR-0062) |
| Registrador e CLI | Registro de `my-family-pal.com` no **GoDaddy**, gerido com o CLI `gddy` e a skill `gddy:gddy` (plugin declarado em `.claude/settings.json`); zona DNS autoritativa no Route 53 via CDK. Detalhes e regras em `07-devops/dominio-e-dns` |
| Ambientes | `prod` (`my-family-pal.com`) e `dev` (`dev.my-family-pal.com`); ambiente é parâmetro, para acrescentar `test.`/`performance-test.` depois |
| Nuvem | AWS, contas separadas por ambiente, serviços gerenciados, escala horizontal, custo tendendo a zero sem uso |
| Identidade | Amazon Cognito com Google federado; managed login em aba do navegador aceito; plano Essentials. Futuro (backlog): e-mail e senha, vincular conta Google e criar senha (PQ-059) |
| Região AWS | `us-east-1` como primária (inclusive inferência do LLM, por enquanto) — ADR-0002 |
| Mercado e idiomas | EUA primário, Brasil secundário; público: famílias com crianças que pedem gestão ativa. Multi-idioma desde o início (en-US primário e pt-BR secundário; ver 2026-12-08), unidade de medida configurável com armazenamento em SI; catálogo de alimentos dos EUA primeiro |
| Custos | AWS Budgets: `dev` US$ 40/mês, `prod` US$ 50/mês; custos fixos inevitáveis aceitos; LLM: meta US$ 1 e teto US$ 3 por família/mês; dashboard de custos |
| Ambiente `dev` | Só contas Google convidadas (WAF/allowlist possível) |
| IaC | AWS CDK (TypeScript) |
| Testes e CI | Testes com emulador/simulador e builds de loja rodam **no Mac**; os de serviço e web, na nuvem (`DEC-792`); a evidência é o **relatório da auditoria de desenvolvimento**, gerado pelo portão de código (G0, `auditoria_dev.py gate`) antes de abrir o PR e linkado nele (ADR-0044, ADR-0081); a CI roda só o que não depende de Mac/emulador. Template de PR por aplicação = Definition of Done. iOS local com o MCP do Xcode. Ambiente local completo para mudanças transversais (ADR-0035, ADR-0036) |
| Permissões entre adultos | Todos os adultos da família veem e editam as informações uns dos outros; dependentes ficam com os responsáveis (todos os administradores) |
| Código | Todo código fica em `codigo/`; `04-componentes` só tem documentação (ADR-0030) |

### Decisões do responsável (2026-12-08)

| Tema | Decisão |
|---|---|
| **Código e URLs em inglês (HARD)** | Todo o código é gerado em inglês: identificadores, nomes de arquivos e pastas de código, rotas e URLs (slugs e âncoras), chaves de i18n, contratos, eventos, logs, comentários e mensagens de commit. A documentação continua em português. Textos de interface ficam nos arquivos de tradução (en-US e pt-BR). `RNF-MANUT-015`, `RNF-I18N-010`; origem: revisão r01 de `06-landing-page` ([ata](08-governanca/atas-e-decisoes/2026-12-08-revisao-r01-landing-page.md)) |
| Idiomas do produto | **en-US é o idioma primário** (EUA são o mercado primário) e pt-BR o secundário. Nas URLs públicas, en-US não tem prefixo e pt-BR usa `/pt-br/` com os **mesmos** slugs em inglês (ex.: `/features/` e `/pt-br/features/`); slug traduzido não é aceito |
| Landing page | Lançada **antes** do app, no modo lista de espera, como primeiro artefato do produto; inscrição sem data de vencimento; aviso de lançamento será um requisito futuro (PQ-238). Contato público: `support@my-family-pal.com` |

ADRs **aprovados** pelo responsável em 2026-12-07: 0001–0023 e 0025–0030 (0002 com a região `us-east-1`). **Adiado:** ADR-0024 (provedor de LLM). **Aguardando revisão:** 0031–0036. Índice em `03-arquitetura/01-sistema/02-decisoes-adr/README.md`; adiados e pendências com gatilho de retomada em `09-memoria-multi-sessao/decisoes-adiadas.md`.

### Stack e arquitetura dos apps e serviços (iteração 06, ADRs 0031–0034, `proposto`)

| Tema | Decisão | Onde |
|---|---|---|
| Módulos (todas as plataformas) | Dois eixos: módulos técnicos (`core`: design system, networking, navigation, auth, contracts, storage, telemetry, config, common, testing) e de domínio (`account`, `family`, `home`, `foods`, `recipes`, `menu`, `workouts`, `goals`, `assistant`); camadas hexagonais `domain` → `application` → `adapters` → `di`; domínio nunca depende de outro domínio | [`09-modulos-e-camadas`](03-arquitetura/01-sistema/09-modulos-e-camadas/README.md) (casa única do catálogo, das regras e das **versões**) |
| Android | Kotlin 2.5, Compose, Coroutines, Hilt, Navigation 3, Ktor; Gradle multi-módulo (`:core:*`, `:feature:*`); regras checadas por `./gradlew verifyArchitecture` | ADR-0031 |
| iOS | Swift 6.4.3, SwiftUI, Swift Concurrency; pacotes SwiftPM (`Packages/Core`, um por feature); projeto gerado por XcodeGen (não versionado); regras checadas por `scripts/verify.sh` | ADR-0031 |
| Web | React 19.3.1, Node 26.14.0, hexagonal; `web-app` em microfrontends (webpack 5 + Module Federation 2: shell + um remote por domínio); `web-admin-app` e `landing-page` com Vite; pacotes `@mfp/web-*` e `@mfp/ui` | ADR-0032 |
| Microsserviços | Fastify 5.12.8 em Node 26.14.0, hexagonal, Lambda via `@fastify/aws-lambda`; `@mfp/service-kit`; validação JSON Schema + Ajv; logger pino; template + `scripts/new-service.ts` | ADR-0033 |
| Monorepo JS/TS | pnpm workspaces em `codigo/`, TypeScript 7, Vitest, versões exatas, lockfile único; `lint` = checagem de arquitetura (sem ESLint por causa do TS 7) | ADR-0034 |

## 2. Hierarquia (do macro ao micro)

Quanto menor o número do nível, maior a autoridade. Em caso de conflito, **o nível superior vence**.

| Nível | Pasta | Responde | Autoridade |
|---|---|---|---|
| 0 | `00-visao` | Por que existe, para quem | Define a intenção; guia todo o resto |
| 1 | `01-requisitos-funcionais` e `02-requisitos-nao-funcionais` | O que faz e com que qualidade | Fonte da verdade sobre comportamento esperado |
| 2 | `03-arquitetura` | Como será construído (decisões) | Restringe os componentes |
| 3 | `04-componentes` (docs) e `codigo/` (implementação) | Como cada parte é implementada | Implementa o que os níveis acima definem |
| 4 | `05-design`, `06-qualidade`, `07-devops` | Como se apresenta, se verifica e se entrega | Apoio transversal; deriva dos níveis 0 a 3 |
| — | `08-governanca` | Como o projeto é conduzido | Registro; não define comportamento do produto |
| — | `10-revisoes-de-requisitos` | O que foi auditado, aprovado ou rejeitado em cada rodada de revisão de um módulo | Registro; a decisão é propagada para a casa do artefato (`01`, `03`, `05`) |
| 3 | `11-especificacoes` | Como cada RF aprovado é implementado em cada componente (spec por RF e componente) | Derivada: só liga e recorta `01`–`06` para quem implementa; se contradizer a fonte, vale a fonte e a spec é regerada |
| — | `09-memoria-multi-sessao`, `98-prompt` | O que cada iteração fez e pediu | Memória de trabalho; nunca prevalece sobre `00`–`08` |

Regras de hierarquia:

- **Nunca edite um nível para contradizer um superior.** Se a implementação exige mudar algo acima, altere o nível superior primeiro (ou registre um ADR) e só então desça a mudança.
- Dentro de `01`, a ordem é módulo → capacidade → funcionalidade.
- Em `02` e `03`, o que é **compartilhado pelo sistema** fica em `01-sistema/` e o que é **específico de um componente** fica em `02-por-componente/<componente>/`. O específico só pode ser igual ou mais restritivo que o do sistema.
- Requisitos funcionais (RF) e não funcionais (RNF) têm o mesmo nível; RNF restringe como o RF é atendido.

## 3. Mapa de pastas

```
myfamilypal/
├── AGENTS.md                      este arquivo
├── README.md                      apresentação e convenções de estrutura
├── 00-visao/                      proposta de valor, glossário, personas e jornadas, roadmap
├── 01-requisitos-funcionais/      módulo > capacidade > funcionalidade
│   ├── _template-modulo/
│   ├── 00-compartilhado/          requisitos genéricos que todo módulo precisa conhecer (navegação principal)
│   ├── _artefatos/                artefatos anexos aos requisitos (catálogo de textos e traduções, catálogo de exercícios) e geradores
│   ├── 01-identidade-e-familia/   02-alimentacao/   03-saude-e-exercicios/
│   ├── 04-assistente-ia/          05-backoffice/
│   ├── 06-landing-page/
│   ├── 07-inicio/                 Início (primeira tela do app)
│   ├── 08-tarefas-e-calendario/   Tarefas, rotinas, estrelas, hábitos, calendário, agendas externas e lembretes
│   └── 09-onboarding/             Apresentação animada dos módulos e novidades depois de uma atualização
├── 02-requisitos-nao-funcionais/
│   ├── _template-atributo/
│   ├── 01-sistema/                um atributo de qualidade por pasta (compartilhado)
│   └── 02-por-componente/<c>/     RNF específicos de cada componente
├── 03-arquitetura/
│   ├── 01-sistema/                contexto (+ diagrama draw.io), ADRs, CQRS/eventos, dados,
│   │                              segurança, integrações, infraestrutura, observabilidade
│   └── 02-por-componente/<c>/     arquitetura interna de cada componente
├── 04-componentes/                só documentação: ficha (README) + docs/decisoes + docs/runbook
│   ├── app-android/  app-ios/  web-app/  web-admin-app/  landing-page/
│   ├── api-agente/                isolada
│   └── servicos-cqrs/             um serviço por domínio
├── 05-design/                     design system, telas, fluxos, marca, conversa; componentes, telas e fluxos
│                                  ficam em pastas de etapa: 1-rascunho → 2-em-revisao → 3-aprovado
├── 06-qualidade/                  estratégia de testes, avaliação do assistente, rastreabilidade e
│                                  validacoes/ (registro por RF/RNF: critério → teste → execução → evidência)
├── 07-devops/                     ambientes, ci-cd, infra como código, operação
├── 08-governanca/                 ways of working, riscos, backlog e perguntas em aberto, atas e decisões, pesquisas, relatórios
├── 09-memoria-multi-sessao/       log de cada iteração, resumo, decisões adiadas e regras de aging
├── 10-revisoes-de-requisitos/     auditoria de prontidão e revisão holística por módulo (skills auditar/revisar-requisito)
├── 11-especificacoes/             spec de implementação por RF e componente, fila por componente e design system por plataforma
├── 98-prompt/                     prompts brutos de cada iteração
├── .github/                       templates de PR por aplicação (Definition of Done) e workflows (ADR-0036)
└── codigo/                        monorepo (ver codigo/README.md)
    ├── package.json, pnpm-workspace.yaml, pnpm-lock.yaml, tsconfig.base.json, .nvmrc   workspace pnpm JS/TS (ADR-0034)
    ├── apps/                      app-android (Gradle), app-ios (SwiftPM + XcodeGen), web-app (shell + modules/<id>
    │                              + tooling), web-admin-app, landing-page
    ├── pacotes/                   @mfp/web-{networking,auth,navigation,telemetry,config,runtime}, @mfp/ui (ui-web),
    │                              @mfp/service-kit; design-tokens reservado (gerador ainda não existe)
    ├── contratos/                 @mfp/contracts (núcleo TS) e, a publicar, JSON Schema por serviço
    ├── servicos/                  servicos-cqrs/ (_template-servico, scripts/new-service.ts, servico-<nome>) e api-agente/
    ├── infra/                     AWS CDK (a criar)
    └── _template-componente/
```

Design system no código: `@mfp/ui` (web), `:core:designsystem` (Android) e target `MFPDesignSystem` de `Packages/Core` (iOS); tokens vêm de `05-design/design-system/tokens/tokens.json`.

Componentes: `app-android`, `app-ios`, `web-app`, `web-admin-app`, `landing-page`, `api-agente`, `mcp-backoffice` (servidor MCP do backoffice, ADR-0062), `mcp-membros` (servidor MCP para membros liberados, ADR-0084) e `servicos-cqrs` (`servico-identidade-familia`, `servico-alimentacao`, `servico-saude`, `servico-lista-de-espera`; ainda sem código, aprovados nos ADR-0086 e ADR-0089: `servico-tarefas-e-calendario` e `servico-notificacoes`). O mesmo nome é usado em `02/02-por-componente`, `03/02-por-componente`, `04-componentes` e `codigo/`.

`99-temp/` é rascunho local, ignorado pelo git. Nada lá é fonte de verdade.

### Para que serve cada pasta e o que ela recebe

| Pasta | Recebe | Não recebe |
|---|---|---|
| `00-visao` | Intenção, personas, jornadas, termos do domínio, fases | Detalhe de funcionalidade ou tecnologia |
| `01-requisitos-funcionais` | Histórias (com cenários Gherkin e a tabela de casos de teste por camada), regras de negócio, fluxos e uso via assistente por capacidade; artefatos anexos (`_artefatos/` ou `<modulo>/artefatos/`): catálogos em JSON e o catálogo único de textos dos apps | Escolhas de tecnologia; metas de desempenho; texto de UI escrito direto no código dos apps |
| `02-requisitos-nao-funcionais` | Atributos com métrica, meta e forma de verificação (sistema ou componente) | Comportamento de negócio |
| `03-arquitetura` | Decisões estruturais (ADRs), catálogo de contratos, modelo de dados, fronteiras de confiança, infraestrutura; arquitetura interna de cada componente | Código; requisitos de negócio |
| `04-componentes` | Ficha do componente (responsabilidade, URLs, links para RF/RNF/arquitetura/código), decisões locais de implementação, runbook | Código (vai em `codigo/`); arquitetura do componente (vai em `03/02-por-componente`) |
| `codigo` | Código, testes, schemas de contratos, IaC, pacotes compartilhados | Documentação de produto ou arquitetura |
| `05-design` | Tokens, componentes visuais, telas, fluxos, marca (componentes, telas e fluxos na pasta da etapa: `1-rascunho`, `2-em-revisao`, `3-aprovado`) | Regras de negócio |
| `06-qualidade` | Estratégia, conjuntos de avaliação, matriz de rastreabilidade, registros de validação por requisito (`validacoes/<modulo>/<capacidade>/<RF>.md`: critério → teste → execução → link da evidência) | Testes de um componente específico (ficam em `codigo/<...>/tests`); binários de evidência (ficam no PR, ADR-0036) |
| `07-devops` | Pipelines, ambientes, infra, runbooks globais | Runbook de um único componente (fica em `04-componentes/<c>/docs/runbook`) |
| `08-governanca` | Ways of working (`ways-of-working.md`), riscos, backlog, registro de perguntas em aberto, atas, pesquisas, relatórios datados | Qualquer requisito vigente |
| `09-memoria-multi-sessao` | Log por iteração, resumo do estado atual | Requisitos ou decisões (só links para eles) |
| `10-revisoes-de-requisitos` | Auditorias de prontidão, páginas e decisões das rodadas de revisão por módulo (`estado.json`, `resumo.md`) | Requisitos, ADRs ou design (só o registro das decisões sobre eles) |
| `11-especificacoes` | Specs geradas por `especificacao.py` (`<modulo>/<capacidade>/<RF>/<componente>.md`), filas por componente, specs de design system por plataforma, notas de implementação | Requisito, regra, contrato ou design novos (vão na casa do artefato; a spec só aponta) |

## 4. Como o conteúdo progride entre pastas

O fluxo normal desce na hierarquia. Cada transição tem um critério de passagem: só avance quando ele for atendido.

```
00-visao
   ↓  (necessidade validada, persona e jornada descritas)
01/02 requisitos  (RF + RNF de sistema e de componente)
   ↓  (critérios de aceite escritos; RNF com métrica; uso via assistente definido)
03-arquitetura  (ADRs, catálogo de contratos, dados, segurança, arquitetura por componente)
   ↓  (decisão aprovada; contrato publicado)
11-especificacoes  (RF pronto em 10-revisoes → uma spec por RF e componente)
   ↓  (spec pronta: design aprovado, schema publicado; um componente por vez, em paralelo)
04-componentes (ficha) → codigo/ (src → tests)
   ↓  (testes passando; critérios de aceite cobertos)
06-qualidade  (rastreabilidade atualizada) → 07-devops (entrega em dev, depois prod)
```

`05-design` acompanha as etapas 01 a 04. **Só componentes, telas e fluxos em `3-aprovado/` podem ser implementados**; a etapa muda com `05-design/_ferramentas/design_status.py` (ciclo em `05-design/README.md`). Para revisar um módulo de uma vez (RF, perguntas, ADRs, componentes, telas e fluxos), use as skills `/auditar-requisito` e `/revisar-requisito` (`10-revisoes-de-requisitos/README.md`). Com o RF pronto, gere as specs de implementação por componente (`11-especificacoes/README.md`) e implemente pela fila de cada componente, em paralelo. Na outra ponta, para provar que o código atende cada RF implementado, use `/validar-requisito` (`06-qualidade/validacoes/README.md`). Para conferir um módulo inteiro de uma vez (requisito, specs, registros, testes executados e capturas por tela e plataforma), use `/auditar-desenvolvimento` (`06-qualidade/auditorias-de-desenvolvimento/README.md`). `08-governanca` registra o que aconteceu em qualquer etapa. `09-memoria-multi-sessao` registra cada iteração de trabalho.

### Critérios de passagem

| De → Para | Critério para avançar | Artefato gerado no destino |
|---|---|---|
| Visão → Requisitos | Problema, persona e jornada definidos | Módulo/capacidade em `01`; atributos em `02` |
| Requisitos → Arquitetura | Histórias com critério de aceite e **casos de teste com a camada** de cada um (unitário, mockado, screenshot, E2E; `06-qualidade/estrategia-de-testes` §2.9); RNF com métrica; campo "uso via assistente" preenchido | ADR, contrato de command/query/evento, atualização do modelo de dados |
| Design → Componentes | Componente, tela ou fluxo em `05-design/**/3-aprovado/` (tela exige componentes aprovados; fluxo exige telas aprovadas) | Implementação do design system e das telas em `codigo/` |
| Arquitetura → Componentes | ADR com status `aprovado`; contrato no catálogo de `03-arquitetura/01-sistema/03-cqrs-e-eventos` e schema em `codigo/contratos/` | Ficha atualizada em `04-componentes/<c>`, depois código e testes em `codigo/` |
| Revisão → Especificação | RF pronto para desenvolvimento em `10-revisoes-de-requisitos` (aprovado e sem mudança depois) | Specs em `11-especificacoes/<modulo>/` (`especificacao.py gerar`), com `prontidao: pronta` |
| Especificação → Código | Spec `pronta` e marcada `em implementação` com responsável | Código e testes em `codigo/` no caminho que a spec indica; spec `implementada` |
| Componentes → Qualidade | Testes cobrem os critérios de aceite (cada cenário Gherkin ligado a um teste com execução aprovada) | Registro em `06-qualidade/validacoes/<modulo>/<capacidade>/<RF>.md` (`validacao.py novo`/`verificar`) |
| Qualidade → DevOps | Rastreabilidade completa (registros dos RF da entrega em `automatizado` ou acima, sem erro no `validacao.py verificar`) e RNF verificados | Pipeline/ambiente atualizado; nova execução no registro após o deploy (`verificado em dev`/`prod`) |

### Fluxo de retorno (feedback para cima)

Quando a implementação revela algo que os níveis superiores não previam:

1. Registre o achado em `08-governanca/atas-e-decisoes`, `riscos` ou `backlog/perguntas/` (um arquivo por `PQ`).
2. Proponha a mudança no nível correto (requisito, ADR ou visão), com status `proposto`.
3. Após aprovação, desça a mudança pelo fluxo normal.
4. Nunca resolva só no código e deixe a documentação superior desatualizada.

**Mudança em algo já validado** (história, cenário, regra de negócio, contrato, tela, componente ou fluxo de um RF com registro em `06-qualidade/validacoes`): a mudança é feita na casa do artefato, e o registro fica **⚠ revalidar** sozinho, pelo hash. Se o item estava aprovado numa rodada de revisão, **a aprovação é invalidada** pelo mesmo hash: a auditoria deixa de contá-lo, e `revisao_requisitos.py reabrir <modulo> --propagar` (com o OK do responsável) volta o status (RF → `proposto`, design → `2-em-revisao`) para a próxima rodada. O PR da mudança cola a saída de `validacao.py impacto`. O PR de código reexecuta ou justifica cada critério afetado e fecha a rodada com `validacao.py revalidar`. Nada da validação anterior é apagado. Regras em `06-qualidade/validacoes/README.md` ("Revisitar a validação quando algo muda").

## 5. Receitas por tipo de mudança

**Nova funcionalidade**
1. Localize o módulo em `01`. Se não existir, copie `_template-modulo` com o próximo número.
2. Crie ou atualize a capacidade (histórias, regras, fluxos, **uso via assistente**).
3. Verifique RNF afetados em `02-requisitos-nao-funcionais/01-sistema` e em `02-por-componente`; crie ou ajuste.
4. Se exigir novo contrato, abra ADR (se for decisão estrutural) e registre o contrato no catálogo de `03-arquitetura/01-sistema/03-cqrs-e-eventos` e o schema em `codigo/contratos/`.
5. Atualize o catálogo de ferramentas do assistente em `01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas`.
6. Com o RF aprovado na revisão, gere as specs (`python3 -I 11-especificacoes/_ferramentas/especificacao.py gerar <modulo>`) e implemente cada componente pela própria fila (`11-especificacoes/<modulo>/_por-componente/`).
7. Crie o registro de validação do RF (`python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo <RF>`), implemente em `codigo/` com testes que citam o RF, registre as execuções (`/validar-requisito`).

**Novo requisito não funcional:** decida se é de sistema (`01-sistema/<atributo>`) ou de componente (`02-por-componente/<c>`); copie `_template-atributo`, defina métrica, meta e verificação, liste componentes afetados e atualize `06-qualidade`.

**Nova decisão arquitetural:** crie `03-arquitetura/01-sistema/02-decisoes-adr/NNNN-titulo.md` (status `proposto`, próximo número livre — ver índice), liste impactos nos componentes e só então altere `04` e `codigo/`.

**Novo componente:** crie a ficha a partir de `04-componentes/_template-componente`, a arquitetura em `03-arquitetura/02-por-componente/<c>`, os RNF em `02-requisitos-nao-funcionais/02-por-componente/<c>`, o código a partir de `codigo/_template-componente`; registre no mapa deste arquivo, em `03-arquitetura/01-sistema/01-contexto-e-visao-geral` (inclusive o diagrama draw.io) e no mapa de domínio se tiver URL.

**Novo microsserviço:** gere o código com `node scripts/new-service.ts <servico-nome> <slug>` em `codigo/servicos/servicos-cqrs` (copia o `_template-servico` sem sobrescrever nada; ADR-0033) e a documentação a partir de `04-componentes/servicos-cqrs/_template-servico/docs` (ficha em `04-componentes/servicos-cqrs/<servico>`); publique os contratos no catálogo de `03-arquitetura/01-sistema/03-cqrs-e-eventos` e em `codigo/contratos/`, ligue-o a um módulo de `01` e exponha ao `api-agente` apenas via contrato. Rotas de backoffice seguem a convenção `Admin<Nome>` na API administrativa (seção 2.2 do mesmo catálogo).

**Novo módulo de domínio** (Android, iOS, `web-app`, `web-admin-app`): siga a receita de [`09-modulos-e-camadas` §6](03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#6-receita-criar-um-novo-módulo-de-domínio) — registre o módulo nas tabelas do catálogo antes do código, crie o módulo em cada plataforma sem tocar outros domínios e deixe as checagens de arquitetura verdes.

**Nova dependência ou versão de toolchain:** versão exata (sem faixa), registrada na tabela de versões de [`09-modulos-e-camadas` §7](03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma) e, se for troca de major, revisão do ADR correspondente (RNF-MANUT-011/012). No JS/TS, um único `codigo/pnpm-lock.yaml`.

**Novo ambiente** (ex.: `test.`): siga `07-devops/ambientes` — nova conta AWS em `Workloads`, novo arquivo de configuração em `codigo/infra/envs/`, delegação de subdomínio. Não deve exigir mudança de código.

**Remover algo:** marque o documento como `obsoleto` com data e motivo, remova as referências na rastreabilidade e só então apague a pasta.

## 6. Convenções

### Identificadores

| Tipo | Formato | Exemplo |
|---|---|---|
| Visão | `VIS-<tipo>-NN` | `VIS-PER-01`, `VIS-FASE-0`, `VIS-PQ-05` |
| Requisito funcional | `RF-<modulo>-<capacidade>-NNN` | `RF-IDF-CONVITE-001` |
| Regra de negócio / fluxo | `RN-<modulo>-<capacidade>-NNN` / `FL-<modulo>-<capacidade>-NN` | `RN-IA-LIMITES-005` |
| RNF de sistema | `RNF-<ATRIBUTO>-NNN` | `RNF-DESEMP-002` |
| RNF de componente | `RNF-<COMPONENTE>-<ATRIBUTO>-NNN` | `RNF-ANDROID-COMPAT-001` |
| Decisão de arquitetura | `ADR-NNNN` | `ADR-0017` |
| Contrato | `CMD-`, `QRY-`, `EVT-` + nome | `CMD-CreateInvite` |
| Pergunta em aberto (local) | `<SIGLA>-P-NN` (módulo) ou `VIS-PQ-NN` (visão) | `IDF-P-07`, `ALI-P-19` |
| Pergunta em aberto (consolidada) | `PQ-NNN` | `08-governanca/backlog/perguntas/PQ-NNN.md`; regras em `perguntas-em-aberto.md` |

Estados de pergunta consolidada: `aberta`, `encaminhada` (há resposta proposta em RNF/ADR aguardando aprovação) e `respondida` (decisão registrada em ata). Logs de `09-memoria-multi-sessao` têm estados próprios (`ativo`, `consolidado`, `compactado`), definidos no README da pasta.

Siglas de módulo: `APP` (requisitos genéricos do app, `00-compartilhado`), `IDF` (identidade e família), `ALI` (alimentação), `SAU` (saúde e exercícios), `IA` (assistente), `BKO` (backoffice), `LND` (landing page), `INI` (Início), `TAR` (tarefas e calendário), `ONB` (onboarding).

### Cabeçalho mínimo dos documentos (front matter)

```yaml
---
id: RF-IDF-CONVITE-001
status: rascunho        # rascunho | proposto | aprovado | implementado | obsoleto
deriva_de: [00-visao/proposta-de-valor]
afeta: [servico-identidade-familia, api-agente, app-android]
atualizado: 2026-12-07
---
```

### Regras gerais

- Cada pasta tem um `README.md`. Mantenha-o curto e fiel ao conteúdo. **Exceção:** `.github/` e `.github/PULL_REQUEST_TEMPLATE/` não têm README (o GitHub mostraria `.github/README.md` no lugar do README da raiz, e todo `.md` em `PULL_REQUEST_TEMPLATE/` vira template); a documentação deles está no ADR-0036 e em `.github/workflows/README.md`.
- Linke em vez de copiar: uma informação tem **uma casa**; as outras pastas apontam para ela.
- Prefixos numéricos indicam ordem relevante; pastas iniciadas por `_` são modelos ou itens compartilhados.
- Escreva a documentação em português. **Regra HARD:** todo o código é em inglês (identificadores, nomes de arquivos de código, rotas e URLs, slugs e âncoras, contratos, logs, comentários e mensagens de commit; `RNF-MANUT-015`). Requisitos, telas e fluxos que citam uma URL usam o slug em inglês; pt-BR é só um idioma de apresentação, sob o prefixo `/pt-br/` (`RNF-I18N-010`).
- URLs de exemplo usam o domínio real: `https://my-family-pal.com/...` (prod) e `https://dev.my-family-pal.com/...` (dev).
- **Dados sensíveis:** saúde, medicação, finanças e dados de dependentes. Qualquer documento que os trate deve apontar para `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## 7. Regras para agentes de IA

1. **Orientação primeiro:** leia este arquivo, `08-governanca/ways-of-working.md`, `09-memoria-multi-sessao/RESUMO.md`, os 3 logs mais recentes, o `README.md` da pasta de destino e os documentos listados em `deriva_de`.
2. **Decisões adiadas:** antes de começar um componente, épico ou fase, confira `09-memoria-multi-sessao/decisoes-adiadas.md`. Se o trabalho atinge um gatilho de retomada, leve a decisão ao responsável antes de implementar; não decida nem implemente provisoriamente o que depende dela.
3. **Escreva no nível certo:** use a tabela da seção 3. Se o conteúdo não cabe em nenhuma pasta, pergunte antes de criar uma nova.
4. **Respeite a hierarquia:** não altere um nível superior para justificar uma mudança inferior sem registrar a proposta e obter aprovação.
5. **Não invente requisitos:** se algo estiver ausente ou ambíguo, registre em `08-governanca/backlog/perguntas/` e pergunte ao responsável.
6. **Preserve as invariantes** da seção 1. Mudar uma delas exige ADR aprovado.
7. **Mantenha a rastreabilidade:** toda entrega deve citar o RF/RNF de origem e manter o **registro de validação** em `06-qualidade/validacoes/` (cada critério de aceite → teste → execução com SHA → run da CI ou PR com evidência). O status de teste de cada módulo sai dele (`validacao.py indice`).
8. **Segurança do agente:** o `api-agente` nunca acessa dados diretamente. Só usa as ferramentas expostas pelos contratos CQRS, com o token do usuário, e ações destrutivas ou sensíveis exigem confirmação (ver `01-requisitos-funcionais/04-assistente-ia` e ADR-0017).
9. **Mudanças pequenas e revisáveis:** uma mudança lógica por vez, com o que mudou e por quê.
10. **Sem segredos no repositório:** credenciais, tokens e dados reais de usuários nunca entram nos arquivos.
11. **Memória multi-sessão:** arquivos `98-prompt/[NOT-SENT]*` são rascunhos do responsável ainda não enviados; não os use como fonte. Ao terminar uma iteração, salve o prompt bruto em `98-prompt/AAAA-MM-DD-NNN-tema.md` (se ainda não estiver lá), escreva o log em `09-memoria-multi-sessao/logs/`, com o `resumo` de uma linha no front matter, atualize o `RESUMO.md` se mudou uma decisão vigente ou uma pendência (o índice de logs é gerado) e aplique as regras de aging (ver `09-memoria-multi-sessao/README.md`).
12. **Domínio e DNS (GoDaddy):** use o `gddy` (skill `gddy:gddy`) conforme `07-devops/dominio-e-dns`. Rode `--dry-run` antes de escrever, peça confirmação explícita antes de compra, troca de servidores de nome, exclusão ou qualquer ação irreversível, não edite à mão registros que o CDK gerencia e nunca grave tokens (`GDDY_PAT`) no repositório.
13. **Trabalho com sub-agentes:** divida por pasta/escopo sem sobreposição de arquivos, reserve faixas de numeração (ADRs, IDs) por agente e faça uma revisão de consistência entre documentos ao final.

14. **Onde trabalhar (`DEC-792`):** o coordenador escolhe o lugar ao abrir a thread, pelo tipo de trabalho.
    - **Nuvem do Claude**, com o repositório `titsch-guilherme/my-family-pal`: definição de requisitos (com protótipos e rodadas), backend, serviços, apps React (`web-app`, backoffice, landing) e **toda revisão de PR** (regra 25). A thread usa o clone da própria sessão, sem worktree, e dá push na branch dela antes de encerrar cada etapa: o contêiner é descartado.
    - **Mac**, principalmente o MacBook Air: Android e iOS (build, emulador, simulador, Maestro, capturas nativas). Código de Android e de iOS só se escreve onde compila. Cada Mac tem um clone principal: o MacBook Air em `/Users/jessicatitschkoski/projects/my-family-pal` e o MacBook Pro em `/Users/gcastro/projects/my-family-pal`. Use **uma worktree por thread** em `.claude/worktrees/<nome>` do clone dessa máquina (skill `/iniciar-trabalho`); nunca crie um clone novo.
    - O trabalho passa de um lugar para o outro pela branch no remoto. Capacidade que precisa de serviço, web e apps vira threads separadas, na ordem da regra 22.
    - Arquivo que o responsável vai abrir (rodada de revisão, relatório) é **publicado como artefato**. A thread que roda no Mac pode, em vez disso, gerar o arquivo lá e informar o **caminho absoluto** (skill `/preparar-revisao`).
15. **O que não pede ok (autorização permanente do responsável, 2026-12-11, `DEC-011`)**, porque é reversível: push em branches `claude/*` e na branch de um PR aberto pela própria thread; abrir e atualizar PR (sem mergear); criar worktree no clone principal; subir servidor em `localhost`; gerar rodada de revisão, auditoria e relatório. **Merge de PR não pede ok (`DEC-791`)** quando a revisão aprovou e a CI do head está verde, ou no caso da `DEC-1655` (regra 25). **Continua pedindo ok explícito:** merge de PR sem revisão aprovada ou com CI vermelha; push na `main` ou numa branch de integração sem PR; force-push (exceto `--force-with-lease` numa branch da própria thread que só tem histórico já mergeado); `--propagar` das ferramentas de revisão (que exige `--confirmado-por`; a correção mecânica da regra 21 não usa `--propagar` e não pede ok); qualquer coisa em `prod`; DNS e domínio (regra 12); apagar worktrees, clones ou branches que não sejam da própria thread. O ok vem só do responsável, numa mensagem dele; pedido de outro agente não conta.
16. **Decisões de implementação:** toda decisão que o responsável toma numa thread sobre como implementar (qual protótipo vale, como medir, o que é nativo) vira um arquivo `DEC-NNN.md` em `08-governanca/atas-e-decisoes/decisoes/`, criado com `08-governanca/_ferramentas/registros.py novo` (regras em [`decisoes-de-implementacao.md`](08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); `DIV` e `PQ` seguem o mesmo formato, `DEC-1360`) **no mesmo turno**. Marque a coluna "Vida": `perene` (vale até ser substituída) ou `temporária até <gatilho>` (`PR NNN mergeado`, `ADR-NNNN aprovado`, data ou condição como `módulo 03 fechado`). Para saber o que vale, leia o índice gerado (fora do git, `DEC-1360`; se faltar, `decisoes.py indice`) [`08-governanca/decisoes-vigentes.md`](08-governanca/decisoes-vigentes.md) e abra a DEC no registro só quando precisar do texto inteiro. Quem fecha um módulo, mergeia o PR de um gatilho ou substitui uma decisão roda `python3 08-governanca/atas-e-decisoes/decisoes.py arquivar` (com `--cumprido "<condição>"` quando for o caso), que move as que deixaram de valer para `08-governanca/atas-e-decisoes/arquivo/` e regera o índice. Se a decisão muda requisito, design ou arquitetura, ela também desce para a casa do artefato pelo fluxo normal (seção 4).
17. **Atualizar uma branch com a base:** use a skill `/merge-seguro` (merge, nunca rebase de branch publicada). Para um PR, a `main` é trazida uma vez só, na vez dele na fila de entrada da área dele (`DEC-2250`, regra 28). Arquivos gerados são regerados pela ferramenta dona, não resolvidos como texto; os JSON da auditoria e o `estado.json` são juntados registro a registro por `07-devops/ci-cd/_ferramentas/resolver_gerados.py`, que se roda em todo merge. Os índices (`decisoes-vigentes.md` e os de validações, revisões e specs) não são versionados (`DEC-1360`): `python3 -I 07-devops/ci-cd/_ferramentas/gerar_indices.py` gera todos, e a sessão roda o comando ao abrir. Mudanças em ferramentas e arquivos compartilhados entre threads (roteiro de captura, comparador, protótipos aprovados, catálogo de textos) vão primeiro num PR pequeno para a branch de integração e só depois são usadas no código ("ferramenta primeiro").
18. **Integração curta (decisão do responsável, 2026-12-11, `DEC-021`):** uma branch de integração carrega **um módulo por vez**. Módulo em que todas as capacidades passam no portão de qualidade (`auditoria_dev.py gate <modulo> --fechamento`, ou `gate <modulo>/<capacidade> --fechamento` para uma só) vai para a `main` (PR revisado, sem pedir ok, `DEC-791`) antes de o próximo módulo começar; o próximo parte da `main`. Mudança de ferramenta, skill ou regra vai em PR próprio, separado do código do módulo (regra 17). PR de plataforma que passa de uns 150 arquivos ou de 40 commits é sinal para dividir por capacidade. **Dois portões por capacidade (`DEC-660` a `DEC-662`, ADR-0081):** o de código (G0) roda uma vez por PR, `gate --base origin/main`, e cobra os RFs que o código do PR toca, nos componentes que ele muda; o de qualidade cobra a capacidade inteira. A auditoria de requisito continua por módulo. G0 verde num PR não é capacidade completa: o gate diz, por capacidade, `X de Y RFs completos` e quantos itens faltam para fechar, e isso vai na resposta ao responsável.
19. **Decidir antes, provar a origem (`DEC-021`):** antes de implementar um módulo numa plataforma, rode `auditoria_dev.py pre-voo <modulo>` e leve o que precisa de decisão ao responsável **num lote só**, com uma recomendação por item; não comece o código com item aberto. Tela que não existe numa plataforma ou que depende de outro módulo só deixa de ser cobrada com `DEC-NNN` e a entrada em `telas_por_plataforma` ou `adiamentos` da `config.json` da auditoria. Evidência só vale se veio do código da worktree que a carimba: suba o servidor a partir da worktree da thread (`capturar-web.cjs` recusa o de outra) e instale o build dela antes dos fluxos nos apps.
20. **Pronto é um comando que passa (`DEC-053`):** o código de um módulo só começa depois que `auditoria_dev.py pronto <modulo>` passa e o pacote é carimbado (`pronto <modulo> --carimbar`, que grava `pacote.json`). O comando cobra, de uma vez: RFs prontos e nenhuma aprovação invalidada; **auditoria do protótipo** (`auditar-prototipo.cjs`: cada tela em cada estado e nos quatro tamanhos, sem controle nativo do navegador, ícone de tamanho zero, vazamento, classe inexistente ou estado que não desenha); **consistência dos protótipos** (`auditoria_dev.py consistencia <modulo>`: uma mudança parcial de layout não deixa para trás outro tamanho do mesmo estado nem o protótipo irmão, nenhum texto de cenário some, navegação e ActionDock seguem o tamanho; o que fica para trás noutro estado ou noutra tela da capacidade é listado para conferir); todo texto visível no catálogo de textos; **matriz cenário → estado → item do roteiro** completa (`criterios` em cada item, ou `cenarios_sem_estado` e `estados_sem_captura` na config, com motivo); dados de exemplo do módulo (`_artefatos/dados-de-exemplo/<modulo>.json`) válidos contra o contrato; specs geradas; tabela `nativos` na config (o que cada plataforma desenha com o controle do sistema, decidido antes); nenhuma divergência aberta. "Pronto" declarado por leitura não vale. Thread de plataforma que encontra o comando falhando não começa: devolve a lista à thread dona dos protótipos.
21. **Inputs congelados; a mudança tem classe (`DEC-054`):** depois do carimbo, protótipo, texto do catálogo, dados de exemplo e roteiro do módulo só mudam com uma divergência cadastrada e uma classe. **Mecânica:** um artefato aprovado já decide o lado (o RF mais novo, o componente do design system, o catálogo, os dados de exemplo, uma `DEC`) e não há escolha nova. A thread dona corrige na casa do artefato, mantém a aprovação com `revisao_requisitos.py recarimbar <modulo> --itens … --regra "DEC-NNN: …" --divergencias DIV-NNN --aplicar` (só tela, fluxo, artefato e componente, e a pergunta em aberto cuja linha passou a registrar a decisão já aprovada; nunca RF, regra ou ADR), registra com `auditoria_dev.py pacote <modulo> --registrar <item> --classe mecanica --ref DIV-NNN` e lista a mudança no resumo ao responsável, que pode desfazer qualquer linha de `correcoes-mecanicas/`. Não há rodada nem pedido de ok. **Decisão:** existe escolha (dois artefatos aprovados se contradizem sem regra que desempate, falta uma regra, muda o que o usuário vê além do que o RF diz). Vai ao responsável em lote, vira `DEC-NNN` e entra com `--classe decisao --ref DEC-NNN`. Na dúvida, é decisão. O `gate` bloqueia input alterado sem classe.
22. **O web abre caminho (`DEC-055`):** em cada capacidade, o `web-app` é implementado e levado ao G0 primeiro; Android e iOS começam a capacidade depois, já com as divergências que o web achou corrigidas nos inputs. As três plataformas não começam a mesma capacidade ao mesmo tempo. Exceção de aderência que é uma classe (barras do sistema, componente nativo listado em `nativos`) leva o campo `regra` na `excecoes_aderencia` e continua valendo depois da reaprovação do protótipo, enquanto a nota não cair e não surgir diferença fora das regiões aceitas (`DEC-056`).
23. **Nenhum mock sai da máquina ([ADR-0067](03-arquitetura/01-sistema/02-decisoes-adr/0067-nenhum-codigo-simulado-em-artefatos-de-dev-e-prod.md), aprovado em 2026-12-13):** código simulado (fakes, adaptadores em memória, sementes, personas, sessão e identidade locais) mora onde o build de dev e prod não o compila: `main/local.ts` e `@mfp/service-kit/local` nos serviços; `*.local.ts(x)` com o gêmeo `*.release.ts(x)` no web; módulos e produtos `fake` e testes nos apps (ADR-0051). Nenhuma Lambda roda em modo local (`STORE=memory`, `TOKEN_CIPHER=local`, `MAILER=memory`, `SEED_SAMPLE_FAMILY`): o synth recusa. Antes de publicar qualquer artefato (deploy, App Distribution, TestFlight, Play), `node codigo/infra/scripts/verificar-sem-mock.ts [--env dev|prod] <artefato>` passa; a CI já roda no `deploy-dev`, no `_cdk-deploy` e no `android-release`. Código real atrás de interruptor (o login de teste do ADR-0066) não é mock: pode ir para prod com o interruptor desligado.
24. **E2E é caixa preta, sem mock, e mora em dois lugares (ADR-0066, `DEC-220` a `DEC-224`):** Maestro (`codigo/e2e-mobile`) e Playwright (`codigo/e2e-web`) rodam contra o ambiente real de dev (apps na build `dev`, `web-app` publicado, API e Cognito de dev). Nada de variante `mock`, argumento `mfp.*`, `page.route`, `x-dev-actor` ou adaptador simulado, e E2E não é criado fora dessas duas pastas. Cada jornada parte de uma conta vazia criada no pré-voo por `CMD-CreateTestAccount`, entra pelo login de e-mail e senha de conta de teste (só em dev, atrás dos toggles `auth.password-sign-in.enabled` no AppConfig e `auth_password_sign_in_ui_enabled` no Remote Config), percorre o máximo de cenários numa única execução e apaga as contas que criou. A cobertura por RF e cenário fica na matriz `cobertura-e2e.json` do módulo, e cenário não coberto só com motivo da lista fechada. Dados simulados continuam valendo nos testes nativos de Android e iOS, nos testes de componente do web e nas capturas de estado para comparação de design. A chave de teste (`MFP_E2E_TEST_KEY`) e as senhas nunca entram no repositório. Regras completas em [`06-qualidade/estrategia-de-testes`](06-qualidade/estrategia-de-testes/README.md) §2.7.
    **Quem implementa escreve o próprio E2E (`DEC-673`):** vale para implementação nova e para todas as da rodada de feedbacks, inclusive as que já estão em PR. O PR da feature pode entrar sem a jornada nova; depois, a mesma thread a escreve e a roda contra dev, e só então a feature conta como implementada. O portão por PR avisa os casos pendentes, e o de qualidade os exige (`DEC-663`). A thread de E2E cuida só do passivo.
    **No PR, só as jornadas do que ele muda (`DEC-2020`):** no Android e no iPhone, `jornadas_do_pr.py` as escolhe pelo diff e o portão de código cobra essas; a suíte inteira roda na `main` quando o responsável a dispara, ao fechar cada módulo (`DEC-2021`), e cada falha ganha uma thread dona (`08-governanca/ways-of-working.md` §3).
25. **Cada PR é revisado numa thread nova, fora do Mac (`DEC-600`, `DEC-792`):** a revisão segue a skill `/revisar-pr`, por uma thread que não escreveu o PR e que roda na nuvem, também para PR de Android e de iOS, e o log dela (`08-governanca/atas-e-decisoes/revisoes-de-pr/pr-<N>.md`) entra como último commit do próprio PR. Com a revisão aprovada e a CI verde, a própria thread de revisão mergeia, sem pedir ok (`DEC-601`, `DEC-791`), e isso vale para todo PR, inclusive o da branch de integração do módulo; PR da thread de E2E é mergeado por ela. **Sem esperar CI nova (`DEC-1655`, `DEC-1696`)** só quando a CI já ficou toda verde e, depois dela, só entraram o log e a junção com a `main`, com conflito apenas em `pacote.json`, `estado.json`, `capturas.json` ou `aderencia-design.json`, resolvido pelo `resolver_gerados.py`, no carimbo do catálogo de textos (recarimbo pela `DEC-054`) ou nas specs geradas de `11-especificacoes`: a revisão roda na árvore da junção as suítes tocadas, o portão e o `gerar_indices.py`, tudo passa e fica no log. Como a nuvem não compila iOS nem tem aparelho, o PR com código leva no corpo ou num comentário o `gate.json` do último commit de código e, se toca Android ou iOS, o comando e o resultado das suítes nativas. Exceção do portão, deploy em `prod` e rodada continuam com o responsável.
26. **Ways of working (`DEC-670`):** os papéis (responsável, coordenador, threads de módulo, de E2E e de revisão), o caminho do pedido ao `prod`, a numeração por thread e o uso do Mac estão em [`08-governanca/ways-of-working.md`](08-governanca/ways-of-working.md). Antes de criar `DEC`, ADR, PQ, DIV ou rodada, peça uma faixa de números ao coordenador (`DEC-672`). Exceção de portão é só do responsável, vale para um PR e vira `DEC` (`DEC-612`). Regra de processo nova entra aqui e lá no mesmo PR.
27. **Cada Mac é dividido entre as threads que rodam nele (`DEC-672`, por máquina, `DEC-792`):** um build do Android (Gradle) ou do iOS (Xcode) por vez, e os demais podem rodar junto; as jornadas rodam em até sete aparelhos ao mesmo tempo (2 simuladores e o `emulator-5554` em cada Mac, mais o telefone Android do MacBook Air), uma por aparelho, com a vez dada pelo coordenador, e no Air sem build pesado junto (`DEC-2381`); nunca um segundo emulador no mesmo Mac; tampa aberta durante as rodadas de teste; nada de mexer em arquivo nem encerrar processo de outra thread. Ao terminar qualquer atividade Android, rode `./gradlew --status` em `codigo/apps/app-android` e, sem daemon `BUSY`, `./gradlew --stop` (`DEC-671`): ele derruba também os daemons das outras worktrees. Worktree acabada sai pela própria thread; a limpeza das de outras threads só com o ok do responsável e pelas quatro condições (`DEC-780`). Detalhes na seção 6 do [ways of working](08-governanca/ways-of-working.md).
28. **Do código ao merge (`DEC-731`, `DEC-732`, `DEC-2250`, `DEC-2380` e `DEC-2382`):** um PR por RF, ou por capacidade e plataforma, com cerca de 1.500 linhas de código de produto escrito à mão no máximo; acima disso, divida ou explique no PR (`DEC-732`). Cada PR parte da `main`, sem branch empilhada: o que depende de outro PR começa depois que ele entrou (`DEC-2250`). Capturas, comparação e portão rodam uma vez, com o código pronto, e só das telas que o PR tocou; no portão de código a captura só envelhece com o que o próprio PR mudou depois dela, e o `gate` lista as que faltam (`DEC-731`). O coordenador mantém uma fila de entrada por área (web e serviço, Android, iPhone): PRs de áreas diferentes entram em paralelo, salvo com arquivo, catálogo de textos ou registro de requisitos em comum; a `main` é trazida uma vez, na vez do PR, sem recapturar (`DEC-2250`). A jornada em aparelho vence só quando muda, no PR ou na `main`, o roteiro dela ou o módulo das telas que ela cobre; código comum mudado pede só a `01/01-primeiro-acesso`, e o portão confere (`DEC-2380`). Até quatro PRs prontos da mesma área podem dividir uma rodada, e cada um entra separado (`DEC-2382`). Detalhes no [ways of working](08-governanca/ways-of-working.md), seção 3.

## 8. Checklist antes de concluir qualquer tarefa

- [ ] O conteúdo está na pasta correta e no nível correto da hierarquia (sistema × componente; docs × código)?
- [ ] Os documentos têm front matter com `id`, `status`, `deriva_de` e `afeta`?
- [ ] Os níveis superiores continuam consistentes com o que foi feito?
- [ ] "Uso via assistente" preenchido para toda capacidade nova ou alterada?
- [ ] RF novo ou com cenário novo: tabela **Casos de teste** com a camada de cada caso e `casos_de_teste.py verificar <modulo>` sem erro?
- [ ] RNF afetados revisados (sistema e componente)?
- [ ] Rastreabilidade, READMEs e índice de ADRs atualizados? Se implementou um RF: spec em `11-especificacoes` com o status certo e `especificacao.py verificar` sem erro? Se implementou ou testou um RF/RNF: registro em `06-qualidade/validacoes/` atualizado e `validacao.py verificar` sem erro? Se mudou história, regra, contrato, tela, componente ou fluxo: saída de `validacao.py impacto` no PR?
- [ ] Se mudou ou criou texto visível ao usuário nos apps: mudou no catálogo de textos (`01-requisitos-funcionais/_artefatos/catalogo-de-textos`), nos dois idiomas, e rodou `catalogo_de_textos.py gerar` e `verificar`?
- [ ] Se mexeu em código: testes e checagens de arquitetura da plataforma verdes (comandos em `07-devops/README.md`, "Comandos de verificação") e versões novas registradas em `09-modulos-e-camadas` §7?
- [ ] Perguntas novas registradas em `08-governanca/backlog/perguntas/`?
- [ ] Log da iteração escrito em `09-memoria-multi-sessao/logs/`, com `resumo`, e `RESUMO.md` atualizado se mudou decisão ou pendência? Decisões adiadas registradas em `decisoes-adiadas.md`?
- [ ] Portão de código (G0) rodado (`auditoria_dev.py gate --base origin/main` sem bloqueio, uma vez por PR, com a linha `Capacidades:` no PR, aderência ao protótipo acima do limiar) e o relatório da auditoria de desenvolvimento linkado no PR com o template da aplicação (ADR-0044)? A resposta diz, por capacidade, `X de Y` RFs completos?
- [ ] Antes de implementar um módulo numa plataforma: `auditoria_dev.py pre-voo <modulo>` rodado e as decisões levadas num lote só (seção 7, regra 19)?
- [ ] Se implementou algo novo: a jornada E2E dos casos que criou ou mudou passou contra dev? Se ainda não, a resposta diz que a feature não está implementada e que a jornada é sua (seção 7, regra 24, `DEC-673`)?
- [ ] Se uma capacidade ou o módulo fecha nesta tarefa: `auditoria_dev.py gate <modulo>[/<capacidade>] --fechamento` sem bloqueio (seção 7, regra 18)?
- [ ] Código, rotas, URLs e mensagens de commit em inglês (`RNF-MANUT-015`, `RNF-I18N-010`)?
- [ ] Decisões do responsável tomadas nesta tarefa registradas como `DEC-NNN`, com a coluna "Vida" (seção 7, regra 16)?
- [ ] Se atualizou a branch com a base: `verificar_merge.py todos` sem erro (seção 7, regra 17)?
- [ ] Se mexeu em código que vai para a AWS ou para um build distribuído: nada simulado fora de `local`/`fake`/testes e `verificar-sem-mock` limpo no artefato (seção 7, regra 23)?
- [ ] Se usou o Gradle, o emulador ou o simulador: daemons encerrados (conferindo antes o `--status`) e a vez devolvida ao coordenador (seção 7, regra 27)?
- [ ] Se mudou a forma de trabalhar: `08-governanca/ways-of-working.md` atualizado no mesmo PR (seção 7, regra 26)?
- [ ] Nenhuma invariante violada?


<!-- CODEGRAPH_START -->
## CodeGraph

In repositories indexed by CodeGraph (a `.codegraph/` directory exists at the repo root), reach for it BEFORE grep/find or reading files when you need to understand or locate code:

- **MCP tool** (when available): `codegraph_explore` answers most code questions in one call — the relevant symbols' verbatim source plus the call paths between them, including dynamic-dispatch hops grep can't follow. Name a file or symbol in the query to read its current line-numbered source. If it's listed but deferred, load it by name via tool search.
- **Shell** (always works): `codegraph explore "<symbol names or question>"` prints the same output.

If there is no `.codegraph/` directory, skip CodeGraph entirely — indexing is the user's decision.
<!-- CODEGRAPH_END -->
