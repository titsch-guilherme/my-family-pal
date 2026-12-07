---
id: RNF-MANUT
status: proposto
deriva_de: [00-visao, 02-requisitos-nao-funcionais/README]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-07
---
# manutenibilidade

## Descrição

Facilidade de evoluir e operar o sistema com equipe pequena: toda infraestrutura como código, ambientes reproduzíveis e o ambiente tratado como parâmetro (`prod`, `dev`, depois `test.`, `performance-test.`). Código em `codigo/` (monorepo). Decisões de IaC em `03-arquitetura/01-sistema/07-infraestrutura/`.

## Requisitos

| ID | Requisito | Métrica | Meta (proposta) | Verificação | Componentes | Status |
|---|---|---|---|---|---|---|
| RNF-MANUT-001 | 100% da infraestrutura é código (IaC) | % de recursos criados fora da IaC | 0 recursos manuais (exceto bootstrap documentado da organização) | Detecção de drift (CloudFormation/Terraform plan) semanal | infra | proposto |
| RNF-MANUT-002 | O ambiente é um parâmetro | Passos para criar ambiente | Novo ambiente = nova conta + arquivo de parâmetros + um comando de pipeline; sem editar código de stack | Criar ambiente efêmero no CI/CD | infra | proposto |
| RNF-MANUT-003 | Ambientes são reproduzíveis | Diferença entre ambientes | Mesmo código de IaC e mesmos artefatos em todos; diferenças só em parâmetros versionados | Comparação de planos entre `dev` e `prod` | infra | proposto |
| RNF-MANUT-004 | Deploy automatizado e promoção entre ambientes | Frequência/lead time | `dev` automático por merge; `prod` com aprovação; lead time commit->dev <= 30 min | Métricas do pipeline | todos | proposto |
| RNF-MANUT-005 | Qualidade de código e testes automatizados | Cobertura, lint | Cobertura >= 70% em domínio dos serviços (proposta), lint e formatação obrigatórios no CI; build quebra em violação | CI | todos | proposto |
| RNF-MANUT-006 | Contratos CQRS versionados e testados | Testes de contrato | 100% de commands/queries/eventos têm schema em `codigo/contratos/`; verificação de compatibilidade no CI | CI | servicos-cqrs, api-agente | proposto |
| RNF-MANUT-007 | Dependências atualizadas e com varredura de vulnerabilidades | Idade/CVEs | Sem CVE crítico/alto > 14 dias; atualização automatizada (Dependabot/Renovate) | CI, varredura agendada | todos | proposto |
| RNF-MANUT-008 | Documentação e runbooks atualizados | Cobertura | Cada componente com ficha e runbook em `04-componentes/<c>/docs`; revisão a cada mudança relevante | Revisão de PR | todos | proposto |
| RNF-MANUT-009 | Feature toggles com ciclo de vida | Toggles obsoletos | Cada toggle com dono e data de remoção; sem toggle > 90 dias sem revisão | Relatório mensal | todos | proposto |

## Cenários de qualidade

### Cenário 1: novo ambiente de teste
- Fonte: equipe decide criar `test.my-family-pal.com`.
- Resposta: nova conta em `Workloads/NonProd`, arquivo de parâmetros e execução do pipeline; sem alterar stacks.
- Medida: RNF-MANUT-002 (<= 1 dia de trabalho).

## Estratégia de verificação

Pipeline de IaC com plan/diff em PR, detecção de drift, criação periódica de ambiente efêmero, métricas DORA simplificadas.

## Componentes afetados

`codigo/infra` e todos os componentes (pipeline, testes, contratos).

## Perguntas em aberto

- Ferramenta de IaC (CDK, Terraform/OpenTofu, SST) depende de ADR de infraestrutura; os requisitos valem para qualquer uma.
- Meta de cobertura de 70% é adequada para o estágio atual?
