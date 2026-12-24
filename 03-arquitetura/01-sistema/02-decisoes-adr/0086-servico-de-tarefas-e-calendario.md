---
id: ADR-0086
status: aprovado
deriva_de: [98-prompt/2026-12-24-001-tarefas-e-calendario.md, DEC-1240, 01-requisitos-funcionais/08-tarefas-e-calendario, ADR-0018, ADR-0019, ADR-0020, ADR-0033]
afeta: [servico-tarefas-e-calendario, servico-identidade-familia, api-agente, app-android, app-ios, web-app, codigo/contratos, codigo/infra]
atualizado: 2026-12-24
aprovado_em: 2026-12-24   # revisão holística (08-tarefas-e-calendario)
---

# ADR-0086 — Serviço único para tarefas e calendário

## Contexto

- O módulo `08-tarefas-e-calendario` traz rotinas, tarefas domésticas, eventos e agendas de fora. Nenhum serviço atual é dono desses dados.
- Tarefas e eventos têm em comum o que é mais difícil: repetição, exceções e "o que há neste período". Separados, cada serviço teria a própria versão dessas regras.
- O produto tem poucas famílias e orçamento baixo (`RNF-CUSTOS-009`): cada serviço a mais custa pipeline, alarmes e manutenção, ainda que o Lambda escale a zero.
- O responsável decidiu que não há fuso da família: instantes em UTC, e "hoje" vem do cliente (`DEC-1244`).

## Decisão (proposta)

1. **Um serviço novo, `servico-tarefas-e-calendario`** (slug `planner`, `/api/planner/v1/...`), gerado pelo template do ADR-0033, com tabela DynamoDB própria e chave KMS própria.
2. **Quatro partes internas com fronteira de módulo:** `tasks`, `rewards` (ADR-0090), `calendar` e `external-calendars`. A regra de repetição fica num pacote de domínio comum a elas (ADR-0087). A separação interna permite tirar as agendas de fora para outro serviço, se um dia o volume pedir.
3. **Membros por eventos.** O serviço mantém uma projeção mínima de membros (id, papel, vínculo de conta, situação), a partir dos eventos do `servico-identidade-familia`. Nome e avatar continuam vindo do cliente, que já os tem.
4. **Autorização no serviço.** Cada handler confere família, papel e, para o dependente com conta, se a tarefa é dele ou livre (`RN-TAR-QUADRO-012`, `-013`).
5. **Camadas do calendário montadas no app.** Refeições e treinos vêm das queries que já existem nos módulos donos. O `planner` não guarda cópia (`RN-TAR-CALENDARIO-011`).
6. **Leitura do quadro numa chamada.** `QRY-GetTaskBoard` devolve o período inteiro da família, até 7 dias, para um tablet aberto o dia todo custar pouco. A atualização usa consulta condicional (`ETag`) a cada 60 s só com a tela visível.
7. **Nasce escondido.** Os dois destinos ficam fora da navegação em `dev` e `prod` até cada capacidade passar no portão, como nos outros módulos.

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| Dois serviços, tarefas e calendário | Não recomendada agora: duplica repetição, fuso, projeção de membros e operação. As fronteiras internas deixam a porta aberta |
| Pôr tudo no `servico-identidade-familia` | Rejeitada: mistura o serviço mais crítico com um domínio que muda muito |
| WebSocket ou assinatura em tempo real para o quadro | Adiada: a meta é 60 s, e a consulta condicional atende sem conexão permanente |
| Camadas reunidas no servidor | Rejeitada: criaria chamada entre serviços e cópia de dado de saúde |

## Consequências

- (+) Uma só implementação de repetição e de ciclo.
- (+) Não depende de mudança no módulo 01.
- (+) Fronteira clara para o assistente e para os três apps.
- (−) Um serviço a mais para operar.
- (−) A consulta a cada 60 s é o maior custo do módulo com a tela sempre aberta (`RNF-CUSTOS-012`).

## Relação com outros ADRs

ADR-0018 (contratos), ADR-0019 (eventos), ADR-0020 (persistência), ADR-0033 (serviço), ADR-0042 (exibir sem conexão, agir com conexão), ADR-0078 (ler a própria escrita), ADR-0087 a ADR-0089.

## Perguntas em aberto

TAR-P-17 (retenção). Decididas na r01: TAR-P-01 (um módulo, dois destinos) e TAR-P-04 (sem fuso da família).
