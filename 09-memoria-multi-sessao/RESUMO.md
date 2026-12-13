---
id: MEM-RESUMO
status: ativo
deriva_de: [09-memoria-multi-sessao/logs, 08-governanca/atas-e-decisoes/2026-12-07-iteracao-06.md, 08-governanca/atas-e-decisoes/2026-12-07-revisao-do-responsavel.md]
afeta: []
atualizado: 2026-12-13
---

# Resumo do estado do projeto

Leitura obrigatória no início de cada sessão (ver `09-memoria-multi-sessao/README.md`). Este resumo aponta para as fontes; em caso de conflito, valem os documentos de `00`–`08`.

## Onde estamos

- **Fase:** documentação e desenho, com a **fundação de código criada** (iteração 06), antes da Fase 0 (fundação de nuvem) do roadmap (`00-visao/roadmap`). Em `codigo/` existem o workspace pnpm, `@mfp/contracts` mínimo, `@mfp/service-kit` e o template de microsserviço, os pacotes web, e a fundação de `app-android`, `app-ios`, `web-app` (microfrontends), `web-admin-app` e `landing-page`. Nada foi implantado na AWS; sem serviço de negócio, sem Cognito real.
- **Documentos:** visão, RF (identidade/família e assistente detalhados; alimentação, saúde e backoffice em primeiro rascunho), RNF, arquitetura de sistema e por componente, design system com componentes, telas e fluxos de identidade e família aprovados na r02 de 2026-12-08 (17 componentes, 13 telas, 4 fluxos; etapas em `05-design/README.md`).
- **Status:** revisão do responsável incorporada (iteração 07). **Aprovados:** ADRs 0001–0023 e 0025–0030 (0002 com `us-east-1`) e 89 documentos. **Adiados:** ADR-0024 e a revisão dos 5 módulos de RF, que continuam `rascunho`, mas já com as decisões das PQs aplicadas. **Aguardando revisão:** ADRs 0031–0036 e 72 documentos alterados pela iteração 06 depois da revisão. Veja `decisoes-adiadas.md`. Código validado na iteração 06: 194 testes JS em 22 pacotes, 24 testes Android + `verifyArchitecture`, testes Swift e `xcodebuild` Dev/Prod.

## Decisões vigentes do responsável

| Tema | Decisão | Desde |
|---|---|---|
| Produto | Hub centralizador das atividades administrativas da casa; AI Native | it. 01, ampliado na 05 |
| Clientes | Android Kotlin (minSdk 30), iOS Swift (iOS 26), web-app React, backoffice React, landing React | it. 02 e 05 |
| Back-end | Microsserviços CQRS + `api-agente` isolada, que age com as capacidades do usuário | it. 02 e 05 |
| Entrada | Login Google (via Cognito); convite por link no share nativo do OS; dependente como perfil gerenciado | it. 04 e 05 |
| Domínio | `my-family-pal.com`: `/` landing, `/app`, `/api`, `/agent`, `admin.`; dev em `dev.my-family-pal.com` | it. 05 |
| Nuvem | AWS multi-conta, serverless, custo ~0 sem uso | it. 05 |
| Repositório | Docs em `00`–`09`; código em `codigo/` | it. 05 |
| Mobile | Multi-modular em dois eixos: módulos técnicos `core` e módulos de domínio `feature`. Android: Kotlin 2.5, Jetpack Compose, Coroutines. iOS: Swift 6.4.3, SwiftUI, Swift Concurrency | it. 06 |
| Frontends web | Node v26.14.0, React 19.3.1, arquitetura hexagonal; `web-app` em microfrontends (webpack + Module Federation) com quebra similar à do mobile | it. 06 |
| Microsserviços | Node v26.14.0 + Fastify 5.12.8, hexagonais, com template de serviço | it. 06 |
| Fundação de código | Criada para cada app frontend (Android, iOS, `web-app`, `web-admin-app`, `landing-page`) | it. 06 |
| Mercado e idiomas | EUA primário, Brasil secundário; famílias com crianças que pedem gestão ativa; en-US e pt-BR desde o início; unidade configurável (SI no armazenamento); catálogo de alimentos dos EUA primeiro | it. 07 |
| Região e custos | `us-east-1` (inclusive inferência do LLM por enquanto); Budgets `dev` US$ 20 e `prod` US$ 50; custos fixos inevitáveis aceitos; LLM US$ 1 (meta) e US$ 3 (teto) por família/mês; dashboard de custos | it. 07 |
| Identidade e acesso | Cognito managed login aceito; plano Essentials; `dev` só com contas Google convidadas; e-mail e senha + vincular Google no backlog (Diretriz 4.8) | it. 07 |
| Família | Convite 7 dias e uso único; uma família por conta; só administradores convidam; todos os administradores são responsáveis pelos dependentes; adultos veem e editam tudo uns dos outros; perfil com "Sair da família" e "Excluir conta" (exclui também os dados na família); aviso ao adicionar dependente; termos e política a definir | it. 07 |
| Assistente | Confirmação só por botão (5 min); lote > 5 com lista; exclusão em massa só pela interface; histórico por usuário, 90 dias | it. 07 |
| Qualidade e CI | Emulador/simulador e builds de loja só locais, com evidência no PR; template de PR por aplicação (Definition of Done); MCP do Xcode; ambiente local completo; GA4 com consentimento nos frontends web | it. 07 |
| Cores do design system | Ações primárias em abeto (rosé virou acento afetivo `accent-*`); sucesso em sálvia; marca sálvia escura; latão só atenção; cereja só erro | it. 08 |
| Logotipo e ícone | Símbolo "F na bola rosé" (K3): F em Fraunces sálvia escura num disco rosé, sobre quadrado `salvia-700`; arquivos em `05-design/marca/logotipo` | it. 10 |
| Módulo 01 (r01) | "Dependente" (`Dependent`) no lugar de "Menor"; ação primária no ActionDock fixo no rodapé; toda tela em quatro tamanhos (celular, foldable, tablet, web); dependente com conta altera as próprias metas, objetivos e treinos | it. 14 |
| Licença do repositório | Proprietária, todos os direitos reservados: repositório público só para consulta; `LICENSE` bilíngue e `"license": "UNLICENSED"` nos `package.json` | it. 20 |
| Módulo 03 (r01) | Plano semanal ou por estrutura (ciclo de treinos e folgas); progresso sem objetivo permitido; planos sugeridos pela IA são requisito do assistente; superset descansa no fim com a soma; Enter e check registram a série; som de três pulsos num canal separado da música; catálogo de exercícios definido nos requisitos (`_artefatos`) | it. 23 |

## Propostas aguardando aprovação

- **Aguardando revisão:** ADRs 0031–0034 (iteração 06) e 0035–0036 (ambiente local; workflows e templates de PR), além das 20 escolhas técnicas da ata da iteração 06. ADR-0038 e ADR-0039 foram aprovados na revisão do módulo 03; ADR-0040 (privacidade do treino em segundo plano, it. 24) foi aprovado na r04. Próximo número livre: **ADR-0041**.
- **Decisões delegadas da observabilidade (it. 39):** 16 escolhas de implementação em [`2026-12-13-implementacao-observabilidade.md`](../08-governanca/atas-e-decisoes/2026-12-13-implementacao-observabilidade.md), aguardando confirmação.
- **Módulo 04 (assistente): aprovado em 2026-12-13** (rodadas r01 a r03, propagadas). Sem PR aberto na branch `claude/project-thread-mwb5p5`; o `pronto 04-assistente-ia` diz se o pacote está fechado para o código.
- **Adiados com gatilho:** ADR-0024 (provedor de LLM) e outros itens em `decisoes-adiadas.md`.

## Pendências abertas

- **Perguntas ao responsável:** `08-governanca/backlog/perguntas-em-aberto.md`: 250 perguntas (PQ-001 a PQ-250). 33 respondidas e 6 adiadas; as demais seguem abertas ou encaminhadas e estão agrupadas por fase e prioridade em `decisoes-adiadas.md` §3. As 10 mais urgentes estão no topo do registro (PQ-148 `nodejs26.x` em `us-east-1`, PQ-191, PQ-180, PQ-182, PQ-188 …).
- **Decisões adiadas:** `09-memoria-multi-sessao/decisoes-adiadas.md`. **Confira os gatilhos antes de começar qualquer componente, épico ou fase.**
- **Código pendente da iteração 07:** check da landing aceitar GA4 pós-consentimento; criar `.github/workflows/*.yml`, scripts do ambiente local e `codigo/infra/envs/*`; alinhar as portas do ADR-0035.
- **Validação:** todo RF implementado ganha registro em `06-qualidade/validacoes/` (`/validar-requisito`); o `ci-docs.yml` roda `validacao.py verificar` em todo PR (iteração 31, BKL-024); falta gerar o status dos RNF a partir de `validacoes/rnf/` (iteração 13).
- **Contratos:** catálogo CQRS completo para identidade e família e para alimentação (iteração 33, proposto); faltam os de saúde e da API do backoffice.
- **Riscos:** `08-governanca/riscos/README.md` (28 riscos; críticos: Diretriz 4.8 da App Store; convite sem app instalado; novos da iteração 06: RISCO-021 a RISCO-026, como `nodejs26.x` no Lambda e microfrontends com dois bundlers).
- **Código (iteração 06):** geradores de contratos e de tokens (DTOs e tokens ainda manuais), fontes DM Sans/Fraunces não empacotadas, Cognito real, ids das lojas e `.well-known`, página pública de exclusão de conta, shell do `web-app` acima de 200 KB gzip, núcleo comum do check de arquitetura web (3 cópias).
- **Pesquisas:** PoC do AgentCore, base de alimentos, validação de hipóteses (`08-governanca/pesquisas`).
- **Implementação do módulo 01:** 145 specs `pronta` em `11-especificacoes/01-identidade-e-familia` (filas em `_por-componente/`). A `api-agente` tem requisitos e cronograma próprios: specs só dos `RF-IA-*` quando o módulo 04 for aprovado. Pré-requisito: gerar o `servico-identidade-familia`; ligar `especificacao.py verificar` no `ci-docs`.
- **Revisão do módulo 01:** rodada `2026-12-08-r02` registrada e propagada: 111 itens aprovados, 44/44 RFs prontos para desenvolvimento (`10-revisoes-de-requisitos/01-identidade-e-familia`). A ferramenta ganhou o comando `rebasear` e a normalização 2 do hash (iteração 15).
- **Design:** alimentação com 7 telas, 6 componentes e 3 fluxos em `1-rascunho` (iteração 33, `05-design/telas/alimentacao.md`), aguardando a revisão r01 do módulo 02; objetivos e progresso com o novo design system; protótipo do backoffice. Treinos: 4 telas, 5 componentes e 2 fluxos em `1-rascunho` (iteração 22, `05-design/telas/saude-e-exercicios.md`).
- **Fluxo de implementação (iteração 28):** análise do vai e volta nos módulos 01 e 06 em `08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md`; 16 propostas no épico EP-22 do backlog (BKL-002 a BKL-017), em `proposto`. Na iteração 29 entraram BKL-002 a 006, 015 e 017: regras 14 a 17 do `AGENTS.md`, registro `decisoes-de-implementacao.md` (DEC-NNN), skills `merge-seguro`, `iniciar-trabalho`, `preparar-revisao`, `implementar-rf` e `sincronizar-prototipo`, `--confirmado-por` para propagar e hook de pre-commit (`git config core.hooksPath .githooks`). Os demais esperam a branch de integração do módulo 01 chegar à `main`. Na iteração 30, num PR para a integração do módulo 01: telas a atualizar quando o RF muda (BKL-007), dados de exemplo canônicos (BKL-009) e mapa da tela por stack com medidas do protótipo nas specs (BKL-013 e 014); BKL-012 e 016 já estavam nos PRs 24 e 26; BKL-008, 010 e 011 esperam a próxima reaprovação.
- **Travas da auditoria (iteração 31):** revisão crítica do EP-22 em `08-governanca/atas-e-decisoes/2026-12-11-revisao-critica-ep-22-e-fechamento-modulo-01.md`, aceita pelo responsável (`DEC-021`); BKL-018 a BKL-027 feitos, BKL-028 proposto. Módulo 01: 43 de 44 RFs completos e 1 adiado (`DEC-020`); o `gate 01 --fechamento` passa com a r09 registrada. Aguarda o responsável: aposentar ou não o repositório solto em `/Users/jessicatitschkoski`. Depois do PR 26: integração do módulo 01 para a `main` (`AGENTS.md`, regra 18).
- **Diagrama draw.io:** conferir layout no diagrams.net.

## Índice de iterações

| # | Data | Tema | Log | Status |
|---|---|---|---|---|
| 01 | 2026-12-06 | Ideia do produto e protótipo inicial | [log](logs/2026-12-06-01-ideia-e-prototipo-inicial.md) | ativo |
| 02 | 2026-12-06 | Estrutura de pastas, AGENTS.md, visão inicial | [log](logs/2026-12-06-02-estrutura-de-pastas.md) | ativo |
| 03 | 2026-12-07 | Design system: paleta sálvia/rosé | [log](logs/2026-12-07-03-design-system-paleta.md) | ativo |
| 04 | 2026-12-07 | Protótipo de autenticação, convite e aceite | [log](logs/2026-12-07-04-auth-e-convite.md) | ativo |
| 05 | 2026-12-07 | Revisão geral: visão, domínio, AWS, design system, estrutura | [log](logs/2026-12-07-05-revisao-geral-visao-infra-design.md) | ativo |
| 06 | 2026-12-07 | Arquitetura modular dos apps, frontends, microsserviços e fundação de código | [log](logs/2026-12-07-06-arquitetura-apps-e-fundacao.md) | ativo |
| 07 | 2026-12-07 | Incorporação da revisão do responsável; decisões adiadas com gatilho | [log](logs/2026-12-07-07-incorporacao-da-revisao.md) | ativo |
| 08 | 2026-12-07 | Cor das ações primárias: de rosé para abeto | [log](logs/2026-12-07-08-cor-acoes-primarias.md) | ativo |
| 09 | 2026-12-08 | Etapas de aprovação do design (rascunho, em revisão, aprovado) | [log](logs/2026-12-08-09-etapas-de-aprovacao-do-design.md) | ativo |
| 10 | 2026-12-08 | Logotipo e ícone: "F na bola rosé" | [log](logs/2026-12-08-10-logotipo.md) | ativo |
| 11 | 2026-12-07 | Gestão do domínio com o GoDaddy CLI e skill | [log](logs/2026-12-07-11-godaddy-cli.md) | ativo |
| 12 | 2026-12-07 | Skills de auditoria e revisão holística de requisitos (`10-revisoes-de-requisitos`) | [log](logs/2026-12-07-12-revisao-holistica-de-requisitos.md) | ativo |
| 13 | 2026-12-08 | Validação de requisitos implementados: registro por RF (critério → teste → execução → evidência) com base validada por hash e regras de revalidação quando requisito ou design mudam, em `06-qualidade/validacoes`, script e skill `validar-requisito` | [log](logs/2026-12-08-13-validacao-de-requisitos-implementados.md) | ativo |
| 14 | 2026-12-08 | Revisão r01 do módulo 01 incorporada ("Dependente", ActionDock, quatro tamanhos de tela, telas Termos e Início do dependente, 42 schemas) e rodada final r02 | [log](logs/2026-12-08-14-revisao-final-identidade-e-familia.md) | ativo |
| 16 | 2026-12-08 | Specs de implementação por RF e componente (`11-especificacoes`): 145 specs do módulo 01, filas por componente e design system por plataforma, script `especificacao.py` | [log](logs/2026-12-08-16-specs-de-implementacao.md) | ativo |
| 15 | 2026-12-08 | Aprovação da r02 do módulo 01 e correção do hash (`rebasear`) | [log](logs/2026-12-08-15-aprovacao-r02-identidade-e-familia.md) | ativo |
| 16 | 2026-12-08 | Contas e projetos dos ambientes: conta AWS de `dev`, projetos Google/Firebase `my-family-pal` (prod) e `my-family-pal-dev` (dev), `.firebaserc` | [log](logs/2026-12-08-16-contas-e-projetos-dos-ambientes.md) | ativo |
| 17 | 2026-12-08 | Requisitos (módulo `06-landing-page`) e design em rascunho da landing page | [log](logs/2026-12-08-17-landing-page.md) | ativo |
| 18 | 2026-12-08 | Revisão r01 da landing incorporada: URLs e código em inglês (HARD), lista de espera antes do lançamento, `support@`, merge da main | [log](logs/2026-12-08-18-revisao-r01-landing-page.md) | ativo |
| 19 | 2026-12-09 | Aprovação da r02 da landing (105 itens; 42/42 RFs prontos) e normalização 3 do hash de revisão | [log](logs/2026-12-09-19-aprovacao-r02-landing-page.md) | ativo |
| 20 | 2026-12-09 | Licença proprietária (todos os direitos reservados) no repositório público | [log](logs/2026-12-09-20-licenca-do-repositorio.md) | ativo |
| 21 | 2026-12-09 | Revisão de requisitos não repete itens já aprovados ou decididos (inclusive em outro módulo) e audita artefatos anexos (`_artefatos/`) | [log](logs/2026-12-09-21-revisao-sem-repetir-aprovados.md) | ativo |
| 22 | 2026-12-09 | Treinos expandidos (referência de funcionalidades: JEFIT): plano com dias, biblioteca de exercícios, execução guiada, resumo e recordes; 23 RFs e 4 telas em rascunho | [log](logs/2026-12-09-22-treinos-expandidos.md) | ativo |
| 23 | 2026-12-09 | Auditoria e revisão r01 do módulo 03: todas as `SAU-P` decididas, dois modelos de plano, progresso sem objetivo, catálogo de exercícios como artefato, ADR-0038 e ADR-0039, `RF-IA-PLANOS-001` | [log](logs/2026-12-09-23-revisao-r01-modulo-03.md) | ativo |
| 24 | 2026-12-10 | Revisões r02 e r03 do módulo 03: módulo aprovado; catálogo de medidas (`ART-MEDIDAS`: circunferências, 3 e 7 dobras) e gordura estimada; ADR-0039 com Live Activity (iOS) e notificação fixa (Android), web fora; ADR-0040 (privacidade do treino em segundo plano) aprovado na r04 | [log](logs/2026-12-10-24-revisao-r02-modulo-03.md) | ativo |
| 25 | 2026-12-10 | Contratos do `servico-saude` (catálogo e 57 JSON Schemas) e telas Objetivos, Progresso e AvaliacaoCorporal com o componente ProgressChart; auditoria 32/47 e rodada r05 do módulo 03 (aprovada); TreinosPlano com o seletor de seção e componente DatePicker; r06 aprovada, módulo 03 com 47/47 RFs prontos | [log](logs/2026-12-10-25-contratos-e-telas-objetivos-progresso.md) | ativo |
| 26 | 2026-12-10 | Área `00-compartilhado` (sigla `APP`) para requisitos genéricos a todos os módulos: `navegacao-principal` (`RF-APP-NAV-001` a `-009`, PQ-251 a PQ-256); módulo `07-inicio` (sigla `INI`, `RF-INI-*`, PQ-257 a PQ-262); rodadas r01 | [log](logs/2026-12-10-26-requisitos-compartilhados-navegacao.md) | ativo |
| 27 | 2026-12-11 | Ligações RF → ADR (`_ligacoes-adr` r01: 39 RFs; `n/a (decidido em …)` aceito pela auditoria); ADR-0042 aprovado; reaprovação dos itens invalidados no 00 (r04, módulo aprovado), 01 (r05, 44/44 prontos) e 07 (r04) | [log](logs/2026-12-11-27-ligacoes-adr-e-reaprovacoes.md) | ativo |
| 28 | 2026-12-11 | Análise do vai e volta na implementação dos módulos 01 e 06: 14 atritos, propostas de skills, requisitos, specs por stack e operação; épico EP-22 (BKL-002 a BKL-017) no backlog | [log](logs/2026-12-11-28-analise-vai-e-volta.md) | ativo |
| 29 | 2026-12-11 | Melhorias do EP-22: autorização permanente e regras de trabalho no `AGENTS.md`, registro de decisões de implementação, cinco skills, `verificar_merge.py`, `verificar_ambiente.sh`, hook de pre-commit e `--confirmado-por` na propagação | [log](logs/2026-12-11-29-melhorias-ep-22.md) |
| 30 | 2026-12-11 | EP-22 na integração do módulo 01: telas a atualizar (BKL-007), dados de exemplo (BKL-009), mapa da tela por stack e medidas do protótipo nas specs (BKL-013, 014) | [log](logs/2026-12-11-30-ep-22-na-integracao.md) |
| 31 | 2026-12-11 | Revisão crítica do EP-22 e travas na auditoria: prova de origem das capturas web, cobertura por cenário e `gate --fechamento`, `pre-voo`, `ligar` e `specs`, telas por plataforma e adiamentos com `DEC`, decisões nas specs, aviso no início da sessão, regras 18 e 19 do `AGENTS.md` (BKL-018 a BKL-028, `DEC-021`) | [log](logs/2026-12-11-31-travas-da-auditoria.md) |
| 32 | 2026-12-12 | Contas AWS da ADR-0001 criadas pelo console: OUs, `mfp-security`, `mfp-shared` e `mfp-prod`, permission sets `ReadOnly` e `SecurityAudit`, perfis SSO no Mac (DEC-022); billing: Budgets de dev e prod, alerta de anomalia em US$ 5 e permission set `Billing` (DEC-023) | [log](logs/2026-12-12-32-contas-aws-adr-0001.md) |
| 33 | 2026-12-12 | IaC da organização (apps `org` e `platform` de `codigo/infra`, com `cdk import` do que foi criado à mão, SCP/RCP em estágio `detached`, baseline OIDC por StackSet, trilha, GuardDuty, Access Analyzer, zona apex) e esteira de infraestrutura (`ci-infra`, `deploy-dev`, `deploy-prod`, `deploy-platform`); nada aplicado na AWS ainda | [log](logs/2026-12-12-33-iac-organizacao-e-ci-cd.md) |
| 34 | 2026-12-12 | Módulo 02 (alimentação) com base no Lifesum: 71 RFs, 5 artefatos, contratos `nutrition`, ADR-0046 a 0050, 7 componentes, 7 telas e 3 fluxos; rodadas r01 a r05, módulo aprovado em 2026-12-13 (71 RFs prontos) | [log](logs/2026-12-12-34-alimentacao-lifesum.md) |
| 35 | 2026-12-12 | Análise de por que o vai e volta continuou no módulo 03 (66 divergências depois de "pronto", 4 rodadas durante o código) e proposta do pacote de implementação fechado, conferido por máquina antes do código; quatro decisões aguardam o responsável | [log](logs/2026-12-12-35-vai-e-volta-modulo-03.md) |
| 36 | 2026-12-12 | Pacote de implementação fechado implementado (`DEC-053` a `DEC-056`): `auditar-prototipo.cjs`, `auditoria_dev.py pronto` e `pacote`, `revisao_requisitos.py recarimbar`, regras 20 a 22 do `AGENTS.md`. Revisão do módulo 02: protótipos sem bloqueio, 24 bloqueios no resto do pacote | [log](logs/2026-12-12-36-pacote-de-implementacao-e-revisao-do-02.md) |
| 37 | 2026-12-13 | Code review retroativo dos 53 PRs mergeados: 10 achados corrigidos num PR (segredo de pseudonimização que faltava e derrubaria o serviço em prod, DLQ do outbox, config da landing em prod, papel de DNS de prod, deploy fora da main, injeção no input `stacks`) e 7 registrados (código em português, logs faltando) | [log](logs/2026-12-13-37-code-review-retroativo.md) |
| 38 | 2026-12-13 | Pacote de implementação do módulo 02: specs, dados de exemplo no formato do contrato, 9 schemas completados, 7 protótipos corrigidos como mecânica, 322 textos no catálogo, roteiro e configuração da auditoria; `pronto` passa em 6 de 8 seções; `DEC-057` a `DEC-059`; faltam DIV-081 e as regras do 00, 01 e 03 | [log](logs/2026-12-13-38-fechar-o-pacote-do-modulo-02.md) |
| 39 | 2026-12-13 | Correção dos bugs do teste manual do módulo 01 no web-app de dev: Família voltando ao Início, link de convite indisponível na landing de dev, atalhos do dependente recarregando a página, nome próprio que não atualizava (também no Android e no iOS) e textos pt-BR na interface en-US; na segunda rodada, aceite dos termos em dois cliques, papel antigo depois de promover ou rebaixar e "Sair da conta" para o dependente vinculado; três escolhas a confirmar na [ata](../08-governanca/atas-e-decisoes/2026-12-13-correcao-bugs-teste-modulo-01.md) | [log](logs/2026-12-13-39-corrigir-bugs-teste-modulo-01.md) |
| 39 | 2026-12-13 | Variantes `mock`/`dev`/`prod` nos apps nativos (ADR-0051 aprovado): plano e fase 1 nos dois apps. Simulados só em módulos `:fake` (Android) e produtos `*Fakes` (iOS), ligados só pela variante mock; dev com login real; falha fechada sem Cognito; dev e prod só com Início e Família; auditorias e Maestro na variante mock. Fase 2 (Treinos e Objetivos) depois do módulo 03 | [log](logs/2026-12-13-39-variantes-mock-dev-prod.md) |
| 39 | 2026-12-13 | Logs, tracing e observabilidade (ADRs 0010, 0011, 0012, 0014): métricas EMF e consumidor de projeções no `service-kit`, pilhas `observability` e `monitoring` com alarmes, amostragem X-Ray, proteção de dados dos logs em prod e RUM; redação na origem e `last_trace_id` no Android e iOS; 16 decisões delegadas aguardando confirmação | [log](logs/2026-12-13-39-observabilidade.md) |
| 40 | 2026-12-13 | Tradução do código para inglês, primeira leva (`RNF-MANUT-015`, achado 11 do code review): 466 arquivos de serviços, web, Android, iOS e Maestro; textos de interface, títulos de cenário e dados de exemplo ficam; 142 arquivos das branches ativas adiados para uma segunda leva | [log](logs/2026-12-13-40-traduzir-codigo-para-ingles.md) |
| 41 | 2026-12-13 | Revisão geral de RFs, RNFs e ADRs: 103 de 286 RFs implementados (47 no PR 68), 60 de 219 RNFs, 26 de 50 ADRs; backlog com a situação por módulo e por épico e os épicos EP-23 a EP-26 | [log](logs/2026-12-13-41-revisao-geral-rf-rnf-adr.md) | ativo |
| 42 | 2026-12-13 | Firebase App Distribution para a variante dev, Firebase SDK (Crashlytics) em dev e prod nos dois apps, chaves de upload por ambiente nos GitHub Environments e `android-release.yml` (ADR-0057, DEC-080); Cognito de prod ligado nos apps; iOS sem conta Apple no backlog EP-27 | [log](logs/2026-12-13-42-distribuicao-e-assinatura-dos-apps.md) | ativo |
| 43 | 2026-12-13 | Módulo 04 (assistente) escrito no formato do pacote: 37 RFs e 164 cenários em 7 capacidades, contratos `agent`, ADR-0052 a 0056 (propostos), 3 telas geradas de conversas gravadas, ProposalCard, e a **avaliação do assistente como contexto de qualidade próprio** (113 casos, limiares estatísticos, rubricas; portão GA). `pronto` passa em tudo menos na aprovação; rodada r01 aguarda o responsável | [log](logs/2026-12-13-43-modulo-04-assistente.md) |
| 44 | 2026-12-13 | Módulo 04, retornos da r01: modo de acompanhamento do treino (ADR-0065, `RF-IA-TREINO-001` a `-008`, WorkoutCoach), cartões de visualização (ViewCard, 6 variantes), foto e ditado por voz (ADR-0064), limite de tentativas do agente (ADR-0063), e **qualidade do modelo por telemetria no lugar da avaliação automatizada** (ADR-0053 reescrito, 16 sinais, `BKL-036`). 50 RFs, protótipo com 94 estados; `DEC-088` a `DEC-094`; rodadas r02 e r03 registradas e as três propagadas: **módulo 04 aprovado** | [log](logs/2026-12-13-44-modulo-04-retornos-da-r01.md) | ativo |
