---
id: COMP-<nome-do-componente>
status: rascunho        # rascunho | proposto | aprovado | implementado | obsoleto
deriva_de: [03-arquitetura/02-por-componente/<c>, 02-requisitos-nao-funcionais/02-por-componente/<c>]
afeta: [<componentes impactados>]
atualizado: AAAA-MM-DD
---

# <nome-do-componente>

Responsabilidade em 2 a 3 linhas: o que o componente faz e o que não faz.

## Resumo

| Item | Valor |
|---|---|
| Tipo | app nativo / frontend web / serviço / conjunto de serviços |
| Stack | linguagem, framework, hospedagem (só as versões principais; versões exatas ficam em `03-arquitetura/01-sistema/09-modulos-e-camadas`, seção 7) |
| Módulos | módulos de domínio e técnicos que o componente usa (link para `09-modulos-e-camadas`) |
| Dono | pessoa ou time |
| Status | rascunho |

## Requisitos de origem

- RF: links para módulos/capacidades em `01-requisitos-funcionais`
- RNF: links para `02-requisitos-nao-funcionais/01-sistema` e `02-por-componente/<c>`

## Arquitetura, RNF e código

- RNF: `02-requisitos-nao-funcionais/02-por-componente/<c>`
- Arquitetura: `03-arquitetura/02-por-componente/<c>`
- Código: `codigo/<apps|servicos>/<c>` (copie `codigo/_template-componente`)

## Como rodar

Comandos essenciais (instalar, rodar local, testar, checagem de arquitetura, build), a partir de qual pasta. Passo a passo e troubleshooting no runbook.

## URLs por ambiente

| Ambiente | Acesso |
|---|---|
| prod | |
| dev | |

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`).

## Notas

Invariantes e particularidades que não cabem acima.

## Documentação local

- [`docs/decisoes`](docs/decisoes/README.md): decisões locais de implementação
- [`docs/runbook`](docs/runbook/README.md): operação

## Perguntas em aberto

- (nenhuma)
