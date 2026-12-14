---
id: ADR-0072
status: aprovado
deriva_de: [98-prompt/2026-12-14-020-controles-do-agente-netflix.md, ADR-0007, ADR-0013, ADR-0017, ADR-0052, ADR-0053, ADR-0061, ADR-0063, 02-requisitos-nao-funcionais/02-por-componente/api-agente, 01-requisitos-funcionais/04-assistente-ia, 01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente]
afeta: [api-agente, servicos-cqrs, web-admin-app, mcp-backoffice, app-android, app-ios, web-app, codigo/infra]
atualizado: 2026-12-14
aprovado_em: 2026-12-14   # revisão holística (04-assistente-ia)
---

# ADR-0072 — Controles de plataforma do assistente: origem nos serviços, suspensão, detecções e confirmação que só endurece

## Contexto

O post da Netflix "Isolating, observing and controlling AI agents" (dezembro de 2026) resume o que fez de um agente algo seguro em produção: **identidade própria** para autorizar de forma estreita, **atividade observável num coletor central** e **políticas aplicáveis em todo lugar, pela plataforma**, ligadas quando um risco real aparece. A lição negativa mais forte do post é a **fadiga de aprovação**: negar tudo por padrão e pedir aprovação a cada exceção levou as pessoas a aprovarem tudo, sem ganho de segurança.

O desenho da `api-agente` já segue a maior parte disso (ADR-0017, ADR-0052, ADR-0053, ADR-0063): o modelo nunca vê credencial, só há ferramentas geradas dos contratos, o executor decide, há auditoria de toda chamada e kill switch por ferramenta (ADR-0013). A comparação, item por item, está no relatório da thread (`99-temp/analise-netflix-agentes-api-agente.md`, não versionado). Faltavam cinco controles, e dois critérios para a PoC do compute. O responsável pediu, em 2026-12-14, que as sugestões entrem nos ADRs, RFs e RNFs (`DEC-500`).

## Decisão (proposta)

1. **A origem "assistente" chega aos serviços e fica em todo registro.** O que o ADR-0017 e o catálogo de eventos já preveem (`actor.via=agent` a partir de `X-Conversation-Id`) passa a ser verificável: o `@mfp/service-kit` lê `X-Conversation-Id` em toda rota, preenche `actor.via` (`agent` quando o cabeçalho vem, o canal do cliente nos outros casos) e grava `actor.via` e `conversationId` no log de acesso, na trilha e nos eventos. É **proveniência, não controle de acesso**: um cliente que forja o cabeçalho não ganha nada. Hoje o kit tem o tipo `ActorType = 'assistant'`, mas nada o preenche fora da composição local; o tipo do ator continua `user` (é o usuário quem age) e a origem fica só em `via`, como no catálogo de eventos (`RNF-AGENTE-SEG-016`).
   - Novo **gatilho para a opção B** do ADR-0017 (token derivado com claim `act`), somado aos três de [`assistente-com-capacidades-do-usuario.md`](../05-seguranca-e-autenticacao/assistente-com-capacidades-do-usuario.md) §4: precisar que um serviço **negue ao assistente** algo que o usuário pode fazer, com base na origem. Enquanto a origem for só cabeçalho, nenhuma regra de autorização pode depender dela.

2. **Suspender o assistente de uma pessoa ou de uma família**, além de desligar uma ferramenta. O `api-agente` consulta, antes de chamar o modelo em cada pedido, uma lista de suspensões no AppConfig (perfil `agent-controls`, cache de até 60 s), por `userId` e por `familyId`, com prazo opcional. Pedido de quem está suspenso termina sem chamar o modelo nem ferramenta, com o aviso do `RF-IA-CONVERSA-018`. A suspensão é feita pelo backoffice (`RF-BKO-USOIA-007`), passa pela API de gestão (ADR-0061) com passkey e motivo e entra na trilha. Serve para abuso, custo fora da curva, investigação de incidente e pedido da própria família ao suporte. Não substitui o kill switch global nem o teto mensal (ADR-0063, `RF-BKO-USOIA-002`); vale o mais restritivo.

3. **Confirmação que só endurece, sem deploy.** O nível de confirmação de cada ferramenta continua vindo do contrato (`x-assistant.confirmation`). O mesmo perfil `agent-controls` aceita, por ferramenta, um nível **maior** que o do contrato (`none` < `simple` < `reinforced`), com motivo e prazo. O executor usa o maior dos dois; um valor menor que o do contrato é ignorado e registrado como erro de configuração. Baixar um nível continua exigindo mudança no contrato, revisão e deploy. A mudança é feita no backoffice (`RF-BKO-USOIA-008`). Isso dá à plataforma a forma de reagir rápido a um risco numa ferramenta sem desligá-la.

4. **Detecções de segurança sobre o registro do agente, cada uma com uma resposta.** Além dos alertas de qualidade (`RNF-AGENTE-QUAL-004`), o registro estruturado do agente alimenta detecções por pessoa (identificador pseudonimizado em `prod`), lidas no sinal `SIN-IA-17`:

   | Detecção | Regra inicial (a calibrar em `dev`) | Resposta |
   |---|---|---|
   | Recusas do serviço em série | 5 ou mais `403`/`404` de ferramenta da mesma pessoa em 10 min | Alarme; o operador olha e decide se suspende |
   | Bloqueios do executor em série | 3 ou mais `tool.blocked` da mesma pessoa em 10 min | Idem |
   | Conteúdo de terceiros seguido de pedido de ferramenta | Qualquer caso (`SIN-IA-04`) | Revisão do caso, como já previsto |
   | Corte por limite de passos em série | 3 ou mais `turn.limited` da mesma pessoa no dia | Revisão; candidato a suspensão se for abuso de custo |
   | Teto mensal estourado no começo do mês | Família no teto antes do dia 10 | Revisão do caso e da calibração do teto |

   As detecções **não suspendem sozinhas** nesta fase: alertam, e a suspensão é decisão de um operador. A suspensão automática fica para quando houver dados de falsos positivos (`PQ-349`).

5. **Fadiga de confirmação vira sinal com leitura própria.** No `SIN-IA-03`, para cada ferramenta com confirmação, a proporção de cartões confirmados em 30 dias. Com pelo menos 20 cartões e **mais de 95% confirmados**, o cartão é candidato a ruído: a revisão semanal decide entre baixar o nível no contrato, juntar confirmações (lote, `RF-IA-LIMITES-011`) ou manter com justificativa. O objetivo é que a pessoa leia o cartão quando ele aparece (`RNF-AGENTE-QUAL-005`).

6. **Motivo em toda saída do caminho previsto.** Cancelamento de cartão, "Parar resposta", "Tentar de novo" e corte por limite carregam um código de motivo no registro (`RNF-AGENTE-QUAL-001`). É o equivalente ao "opt-out com motivo" do post: a fila de melhorias sai daí.

7. **Dois critérios a mais para a PoC do compute (ADR-0007).**
   - **Isolamento por sessão:** no alvo (AgentCore Runtime) cada conversa roda numa microVM própria; no plano B (Lambda), o ambiente de execução é reaproveitado, então nada de uma conversa (token, histórico, resultado de ferramenta) pode ficar em variável global entre invocações, e há teste que prova isso.
   - **Saída de rede fora do processo:** a PoC mede o custo e a latência de rodar o agente em VPC sem NAT, com endpoints só para Bedrock, DynamoDB, KMS, logs e o `/api` do ambiente. Hoje a restrição de rede (`RNF-AGENTE-SEG-013`) é a lista de hosts no executor e o IAM. A rede fechada entra **quando houver ferramenta que lê conteúdo de fora** (por exemplo URL de receita) ou quando o custo fixo couber no orçamento do ambiente; até lá fica registrada como decisão adiada.

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| Negar tudo por padrão e pedir aprovação da pessoa a cada ação nova | Rejeitada: é a falha central do post (fadiga, allowlist que só cresce). O catálogo fechado de ferramentas e a confirmação só do que é sensível já são o "padrão negado" sem jogar a decisão na pessoa |
| Suspensão automática pelas detecções | Adiada: sem dados de falso positivo, suspenderia famílias legítimas. Fica a `PQ-349` |
| Política de confirmação toda no AppConfig (subir e baixar) | Rejeitada: baixar a proteção sem revisão de contrato abre um caminho fácil para erro. Só subir é seguro sem deploy |
| Distinguir o assistente nos serviços já pelo token derivado (opção B do ADR-0017) | Adiada: custa broker, chave e segundo emissor. A origem por cabeçalho basta para auditoria e detecção; o gatilho novo do item 1 diz quando a B entra |
| Sandbox de processo e proxy de rede como os do post (bubblewrap, seatbelt, MITM) | Não se aplica: o agente é um servidor sem shell nem rede livre; o equivalente no nosso caso é a microVM por sessão e a VPC fechada do item 7 |

## Consequências

- (+) Fecha os três critérios do post (identidade, observação central, política central) sem componente novo de confiança.
- (+) A equipe ganha duas alavancas rápidas entre "nada" e "desligar a ferramenta para todos": suspender uma pessoa ou família e exigir confirmação numa ferramenta.
- (−) Uma leitura a mais do AppConfig por pedido (em cache) e uma consulta de suspensão antes do modelo; custo desprezível.
- (−) Dois parâmetros novos no backoffice, com telas e contratos administrativos a desenhar na próxima rodada do 05.
- Componentes:
  - `@mfp/service-kit`: `actor.via` e `conversationId` em log, trilha e eventos; teste.
  - `api-agente`: checagem de suspensão, nível de confirmação efetivo, códigos de motivo, eventos para `SIN-IA-17`.
  - `web-admin-app` e `mcp-backoffice`: `RF-BKO-USOIA-007` e `-008`, com os contratos `CMD-AdminSuspendAssistant`, `CMD-AdminResumeAssistant`, `CMD-AdminSetToolConfirmationOverride`, `CMD-AdminRemoveToolConfirmationOverride` e `QRY-AdminListAssistantControls` (nomes provisórios até o catálogo administrativo, ADR-0061).
  - Apps e `web-app`: o aviso de assistente pausado (`RF-IA-CONVERSA-018`).
  - `codigo/infra`: perfil `agent-controls` no AppConfig e alarmes das detecções.

## Perguntas em aberto

- `PQ-349`: quando (e se) as detecções do item 4 podem suspender sozinhas, e com que prazo.
