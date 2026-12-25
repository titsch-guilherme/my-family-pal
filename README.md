# My Family Pal

**[my-family-pal.com](https://my-family-pal.com)**: hub centralizador das atividades administrativas de uma casa. Começa por alimentação e saúde/exercícios e, no longo prazo, cobre calendário, tarefas e lembretes, tarefas domésticas, medicação, plano de estudo e finanças. É AI Native: tudo pode ser feito pelo assistente, com as permissões de quem pede. Login com Google; membros entram por link de convite compartilhado pelo celular.

Este repositório concentra toda a informação do produto, do nível macro (visão, requisitos, arquitetura) ao micro (componente, serviço, funcionalidade), e o código em `codigo/`.

> **Pessoas e agentes de IA:** leia o [`AGENTS.md`](AGENTS.md) antes de alterar qualquer coisa e, para saber em que ponto o trabalho está, o [`09-memoria-multi-sessao/RESUMO.md`](09-memoria-multi-sessao/RESUMO.md).

## Como navegar (macro → micro)

| Pasta | Pergunta que responde |
|---|---|
| [`00-visao`](00-visao/README.md) | Por que existe e para quem; roadmap de longo prazo |
| [`01-requisitos-funcionais`](01-requisitos-funcionais/README.md) | O que faz (módulo > capacidade > funcionalidade) |
| [`02-requisitos-nao-funcionais`](02-requisitos-nao-funcionais/README.md) | Com que qualidade (`01-sistema/` compartilhado, `02-por-componente/` específico) |
| [`03-arquitetura`](03-arquitetura/README.md) | Como é construído (`01-sistema/` com ADRs e diagrama draw.io, `02-por-componente/`) |
| [`04-componentes`](04-componentes/README.md) | Ficha de cada componente (só documentação) |
| [`05-design`](05-design/README.md) | Design system, telas, fluxos e marca; o que está em `3-aprovado/` pode ser implementado |
| [`06-qualidade`](06-qualidade/README.md) | Estratégia de testes, avaliação do assistente, rastreabilidade e [validações](06-qualidade/validacoes/README.md) (prova, por requisito, de que o código o atende) |
| [`07-devops`](07-devops/README.md) | Ambientes, CI/CD, infraestrutura como código, operação |
| [`08-governanca`](08-governanca/README.md) | Riscos, backlog, perguntas em aberto, atas, pesquisas |
| [`09-memoria-multi-sessao`](09-memoria-multi-sessao/README.md) | Log de cada iteração de trabalho e resumo do estado atual |
| [`10-revisoes-de-requisitos`](10-revisoes-de-requisitos/README.md) | O que falta para cada módulo ir para desenvolvimento e o histórico das revisões holísticas |
| [`11-especificacoes`](11-especificacoes/README.md) | Como cada RF aprovado vira código em cada componente: uma spec por RF e componente, com fila por componente para implementar em paralelo |
| [`98-prompt`](98-prompt/) | Prompts brutos de cada iteração |
| [`codigo`](codigo/README.md) | Monorepo: apps, serviços, pacotes, contratos, IaC |

## Mapa de domínio

| Endereço (prod) | Endereço (dev) | O que é |
|---|---|---|
| `my-family-pal.com` (e `www.`) | `dev.my-family-pal.com` | Landing page comercial (React) |
| `my-family-pal.com/app` | `dev.my-family-pal.com/app` | Web-app (React) |
| `my-family-pal.com/api` | `dev.my-family-pal.com/api` | API dos microsserviços CQRS |
| `my-family-pal.com/agent` | `dev.my-family-pal.com/agent` | Assistente (`api-agente`) |
| `my-family-pal.com/invite/{token}` | `dev.my-family-pal.com/invite/{token}` | Link de convite (abre o app ou a página de fallback) |
| `admin.my-family-pal.com` | `admin.dev.my-family-pal.com` | Backoffice (`web-admin-app`) |

Detalhes em [`03-arquitetura/01-sistema/07-infraestrutura/dominio-e-roteamento.md`](03-arquitetura/01-sistema/07-infraestrutura/dominio-e-roteamento.md). Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão ([`07-devops/ambientes`](07-devops/ambientes/README.md)).

## Componentes

| Componente | Stack | Onde |
|---|---|---|
| `app-android` | Kotlin 2.5 + Jetpack Compose, multi-módulo (`core` + `feature`), minSdk 30 | Google Play |
| `app-ios` | Swift 6.4.3 + SwiftUI, pacotes SwiftPM (`core` + `feature`), iOS 26+ | App Store |
| `web-app` | React 19 em microfrontends (webpack 5 + Module Federation: shell + um remote por domínio) | `/app` |
| `web-admin-app` | React 19 + Vite (SPA modular) | `admin.` |
| `landing-page` | React 19 + Vite, pré-renderizada | `/` |
| `api-agente` | Assistente isolado (Node 26 + Fastify), age com as capacidades do usuário | `/agent` |
| `servicos-cqrs` | identidade-família, alimentação, saúde — Node 26 + Fastify, hexagonal, em Lambda | `/api` |

Módulos, camadas e versões exatas de cada plataforma: [`03-arquitetura/01-sistema/09-modulos-e-camadas`](03-arquitetura/01-sistema/09-modulos-e-camadas/README.md) (ADRs 0031–0034). Como rodar o código: [`codigo/README.md`](codigo/README.md).

Infraestrutura proposta: AWS multi-conta (dev e prod separados), serverless e com custo próximo de zero sem uso, Cognito com Google federado. Visão geral e diagrama em [`03-arquitetura/01-sistema/01-contexto-e-visao-geral`](03-arquitetura/01-sistema/01-contexto-e-visao-geral/README.md).

## Testes

Duas famílias, com fronteira fixa ([ADR-0066](03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md); regras em [`06-qualidade/estrategia-de-testes`](06-qualidade/estrategia-de-testes/README.md)):

| Família | Onde mora | Pode usar dados simulados? |
|---|---|---|
| Testes nativos e de componente (unidade, tela, contrato, capturas de estado) | Dentro de cada projeto em `codigo/` | Sim |
| E2E com Maestro (Android e iOS) | [`codigo/e2e-mobile`](codigo/e2e-mobile/README.md) | Não: caixa preta contra dev |
| E2E com Playwright (web) | `codigo/e2e-web` | Não: caixa preta contra dev |

Os E2E entram por um login de e-mail e senha que só existe em dev, atrás de toggle, com contas de teste criadas e apagadas por API a cada execução (capacidade [`login-de-teste`](01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/README.md)). Em prod o login é só Google, e o servidor recusa senha e conta de teste.

## Convenções de flexibilidade

- **Adicionar módulo funcional:** copie `01-requisitos-funcionais/_template-modulo` e use o próximo número.
- **Adicionar atributo não funcional:** copie `02-requisitos-nao-funcionais/_template-atributo` em `01-sistema/` (compartilhado) ou em `02-por-componente/<c>/` (específico).
- **Adicionar componente:** ficha em `04-componentes` (de `_template-componente`), arquitetura em `03-arquitetura/02-por-componente`, RNF em `02-requisitos-nao-funcionais/02-por-componente`, código em `codigo/`.
- **Adicionar microsserviço:** como componente, dentro de `servicos-cqrs`, gerado com `codigo/servicos/servicos-cqrs/scripts/new-service.ts`, com contratos no catálogo e em `codigo/contratos/`.
- **Adicionar módulo de domínio nos apps:** receita em [`09-modulos-e-camadas`](03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#6-receita-criar-um-novo-módulo-de-domínio).
- **Adicionar ambiente:** nova conta AWS e novo arquivo em `codigo/infra/envs/` (ver `07-devops/ambientes`).
- **Remover:** marque como `obsoleto`, ajuste a rastreabilidade (`06-qualidade/rastreabilidade`) e então apague.
- Prefixos numéricos só onde a ordem importa; pastas `_nome` são modelos ou itens compartilhados.
- Cada pasta tem um `README.md` com seu propósito.
- Decisões de arquitetura: `03-arquitetura/01-sistema/02-decisoes-adr`, um arquivo por decisão (`NNNN-titulo.md`).
- Cada iteração de trabalho deixa um log em `09-memoria-multi-sessao/logs/`, com o `resumo` no front matter, e só atualiza o `RESUMO.md` se mudou uma decisão vigente ou uma pendência.

## Licença

Proprietária, todos os direitos reservados. O repositório é público apenas para consulta: copiar, usar, modificar ou redistribuir o código, a documentação ou a marca exige autorização por escrito. Veja o [`LICENSE`](LICENSE). Os pacotes em `codigo/` declaram `"license": "UNLICENSED"`.
