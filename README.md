# myfamilypal

Hub de gestão do dia a dia da família (alimentação e saúde inicialmente), AI Native, com login Google.

Esta pasta concentra toda a informação do aplicativo, do nível macro (visão, requisitos, arquitetura) ao micro (componente, serviço, funcionalidade).

## Como navegar (macro → micro)

1. `00-visao` — por que e para quem
2. `01-requisitos-funcionais` — o que faz (módulo > capacidade > funcionalidade)
3. `02-requisitos-nao-funcionais` — como se comporta (atributos de qualidade)
4. `03-arquitetura` — como é construído (visão geral > decisões > detalhes)
5. `04-componentes` — onde vive cada parte (docs + src + tests)
6. `05-design` a `08-governanca` — apoio: design, qualidade, devops, governança

## Convenções de flexibilidade

- **Adicionar módulo funcional:** copie `01-requisitos-funcionais/_template-modulo` e use o próximo número.
- **Adicionar atributo não funcional:** copie `02-requisitos-nao-funcionais/_template-atributo`.
- **Adicionar componente:** copie `04-componentes/_template-componente`.
- **Adicionar microsserviço:** copie `04-componentes/servicos-cqrs/_template-servico`.
- **Remover:** apague a pasta e ajuste a rastreabilidade (`06-qualidade/rastreabilidade`).
- Prefixos numéricos só onde a ordem importa; pastas `_nome` são modelos ou itens compartilhados.
- Cada pasta tem um `README.md` com seu propósito.
- Decisões de arquitetura: `03-arquitetura/02-decisoes-adr`, um arquivo por decisão (`NNNN-titulo.md`).

## Estrutura (visão resumida)

- `00-visao/`
- `01-requisitos-funcionais/`
- `02-requisitos-nao-funcionais/`
- `03-arquitetura/`
- `04-componentes/`
  - `app-android/`
  - `app-ios/`
  - `web-app/`
  - `web-admin-app/`
  - `api-agente/`
  - `servicos-cqrs/`
- `05-design/`
- `06-qualidade/`
- `07-devops/`
- `08-governanca/`
