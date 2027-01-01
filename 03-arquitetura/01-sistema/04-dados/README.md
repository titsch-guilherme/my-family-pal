---
id: ARQ-DADOS
status: proposto
deriva_de: [01-requisitos-funcionais, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, 02-requisitos-nao-funcionais/01-sistema/custos, 02-requisitos-nao-funcionais/01-sistema/escalabilidade, 05-design/telas/identidade-e-familia.md]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, api-agente, web-admin-app]
atualizado: 2027-01-01
---

# Dados

Modelo conceitual, dono de cada dado, estratégia de persistência, isolamento por família, classificação e retenção.

> Dados de saúde e de dependentes são **sensíveis**. Todo tratamento segue `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/`.

Decisão de persistência: [ADR-0020](../02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md). Eventos e projeções: [`03-arquitetura/01-sistema/03-cqrs-e-eventos`](../03-cqrs-e-eventos/README.md).

## 1. Modelo conceitual

```mermaid
erDiagram
  USER_ACCOUNT ||--o{ MEMBER : "vinculada a (0..1 por membro)"
  FAMILY ||--|{ MEMBER : tem
  FAMILY ||--o{ INVITE : emite
  MEMBER ||--o{ GUARDIANSHIP : "é responsável"
  MEMBER ||--o| GUARDIANSHIP : "é gerenciado (dependente)"
  INVITE }o--o| MEMBER : "vincula conta a (type=link)"

  FAMILY ||--o{ RECIPE : "catálogo da família"
  FAMILY ||--o{ FOOD : "alimentos da família"
  FOOD_BASE ||--o{ RECIPE_INGREDIENT : "referenciado por"
  FOOD ||--o{ RECIPE_INGREDIENT : "referenciado por"
  RECIPE ||--|{ RECIPE_INGREDIENT : contém
  MEMBER ||--o| MACRO_TARGET : "meta (alimentação)"
  FAMILY ||--o{ WEEKLY_MENU : planeja
  WEEKLY_MENU ||--|{ MENU_MEAL : contém
  MENU_MEAL }o--|| RECIPE : usa

  MEMBER ||--o{ WORKOUT_PLAN : "treinos (saúde)"
  MEMBER ||--o{ GOAL : "objetivos (saúde)"
  GOAL ||--o{ PROGRESS_ENTRY : "progresso (peso, medidas)"

  USER_ACCOUNT ||--o{ CONVERSATION : "conversa (assistente)"
  CONVERSATION ||--o{ PENDING_ACTION : "ações a confirmar"
```

### Identidade e família (`servico-identidade-familia`)

| Entidade | Atributos principais | Observações |
|---|---|---|
| `UserAccount` (vínculo de conta) | `userId` (ULID interno), `cognitoSub`, `provider` (`google`), e-mail, nome de exibição, `locale`, `unitSystem`, `createdAt`, `status` | Um por pessoa com login. O `userId` interno desacopla o domínio do `sub` do Cognito (troca de pool/ambiente não muda IDs de domínio) |
| `Family` | `familyId`, `name`, `timeZone` (IANA, ex.: `America/New_York`), `createdBy`, `createdAt`, `status` | Unidade de isolamento (tenant). `timeZone` define o "dia" e a semana do cardápio (seção 6) |
| `Member` | `memberId`, `familyId`, `displayName`, `kind` (`adult`/`dependent`), `role` (`admin`/`member`; vazio quando `kind=dependent`), `status` (`pending`/`active`/`removed`), `accountLink?` (dependente: `none`/`pending`/`linked`), `userId?` | Espelha `RN-IDF-MEMBRO-001` (tipo, papel, status, conta Google). Membro existe sem conta (dependente, `status=active`). `userId` preenchido quando há conta vinculada |
| `Guardianship` | `dependentMemberId`, `guardianMemberId` | Quem gerencia o perfil do dependente (autonomia total sobre o perfil) |
| `Invite` | `inviteId`, `familyId`, `type` (`join`/`link`), `targetMemberId?`, `invitedName`, `tokenHash`, `tokenCiphertext`, `createdBy`, `expiresAt`, `status`, `acceptedByUserId?` | Token nunca armazenado em claro. Para "compartilhar de novo" reutilizar o mesmo link (`RN-IDF-CONVITE-010`), guarda também `tokenCiphertext`: o token cifrado com a chave KMS do serviço, lido só por `QRY-GetInviteShareLink` (ADR-0041) |

Papéis (`role`) e regras de autorização: [`03-arquitetura/01-sistema/05-seguranca-e-autenticacao`](../05-seguranca-e-autenticacao/README.md). Os nomes devem coincidir com o glossário (`00-visao/glossario`).

### Alimentação (`servico-alimentacao`) — nível alto

| Entidade | Descrição |
|---|---|
| `FoodBase` | Catálogo base de alimentos (fonte externa importada/consultada; ver `03-arquitetura/01-sistema/06-integracoes`), com código de barras opcional e composição nutricional por 100 g em SI. Guarda `source` (`usda_fdc`, `open_food_facts`, `taco`, `tbca`), `sourceId`, mercado de origem (`US`, `BR`) e idioma do nome. Global, não pertence a família. EUA primeiro (PQ-147) |
| `Food` | Alimento cadastrado pela família |
| `Recipe` / `RecipeIngredient` | Receita do catálogo da família, ingredientes e porções; macros calculados |
| `MacroTarget` | Meta de macronutrientes por membro (inclusive dependente) |
| `WeeklyMenu` / `MenuMeal` | Cardápio semanal único da família e suas refeições |
| Projeção `FamilyMembersView` | Cópia mínima dos membros (de eventos do serviço de identidade) para planejar o cardápio |

### Saúde (`servico-saude`) — nível alto

| Entidade | Descrição |
|---|---|
| `WorkoutPlan` | Plano de treinos de um membro |
| `Goal` | Objetivo (ex.: peso, medida) de um membro |
| `ProgressEntry` | Registro de progresso (peso, medidas) — **dado de saúde** |

### Tarefas e calendário (`servico-tarefas-e-calendario`) — nível alto (ADR-0086 a ADR-0088 e ADR-0090)

| Entidade | Descrição |
|---|---|
| `TaskSeries` | Rotina ou tarefa doméstica: título, repetição, membros, revezamento ou livre |
| `TaskOccurrenceRecord` | O que alguém fez numa ocorrência: feita, pulada, pega ou mudada. Sem ação, não há registro |
| `TaskTemplate` | Modelo da caixa de tarefas |
| `StarEntry` / `StarBalance` | Extrato de estrelas, só de acréscimo, e o saldo do membro, gravados na mesma transação (ADR-0090) |
| `Reward` / `RewardRequest` | Recompensa da família e pedido do dependente |
| `CalendarEvent` | Evento da família, com repetição e exceções |
| `CalendarConnection` / `ExternalCalendar` / `ExternalEvent` | Conta ou link conectado (segredo cifrado), agenda escolhida e cópia mínima dos eventos |
| Projeção `FamilyMembersView` | Cópia mínima de membros. Datas pelo dia do aparelho e instantes em UTC, sem fuso da família (`DEC-1244`) |

### Notificações (`servico-notificacoes`) — nível alto (ADR-0089)

| Entidade | Descrição |
|---|---|
| `Device` | Aparelho da pessoa e o token de envio, cifrado |
| `ReminderPreferences` | Tipos de lembrete e "Esconder detalhes" |
| `ReminderDelivery` | Registro de envio por lembrete e aparelho, para não repetir |

### Assistente (`api-agente`) — dados próprios

| Entidade | Descrição |
|---|---|
| `Conversation` / `Message` | Histórico da conversa por usuário (pode conter dados de saúde citados pelo usuário) |
| `PendingAction` | Ação proposta pelo modelo aguardando confirmação (command, parâmetros, expiração curta) |
| `AgentAuditRecord` | Quem pediu, qual ferramenta, parâmetros resumidos, resultado, `correlationId` |

O `api-agente` **não** guarda cópia de dados de domínio; consulta os serviços via queries a cada necessidade (invariante 4).

## 2. Dono de cada dado

| Dado | Dono (único que escreve) | Quem lê | Como lê |
|---|---|---|---|
| Conta, família, membro, dependente, convite, papel | `servico-identidade-familia` | Clientes, `api-agente`, outros serviços | Queries; outros serviços por projeção própria via eventos |
| Claims de família/papel no token | `servico-identidade-familia` (gatilho pre-token generation) | Cognito → clientes e serviços | Token |
| Alimentos, receitas, metas de macros, cardápio | `servico-alimentacao` | Clientes, `api-agente` | Queries |
| Catálogo base de alimentos | `servico-alimentacao` (curadoria pelo backoffice) | Clientes, `api-agente` | Queries |
| Treinos, objetivos, progresso | `servico-saude` | Clientes, `api-agente` | Queries |
| Tarefas, eventos, agendas conectadas (proposto) | `servico-tarefas-e-calendario` | Clientes, `api-agente` | Queries |
| Aparelhos, preferências de lembrete, envios (proposto) | `servico-notificacoes` | Clientes | Queries |
| Conversas, ações pendentes, auditoria do agente | `api-agente` | Usuário (próprias conversas); backoffice (monitoramento, ver pergunta 3) | API do agente |
| Usuários do backoffice | Cognito (User Pool do backoffice) | — | — |
| Logs, métricas, traces | Plataforma (`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`) | Equipe | CloudWatch |

Regra: **nenhum serviço lê a tabela de outro**. Precisa do dado? Consome eventos e mantém projeção mínima, ou pede via query (só clientes e `api-agente`; entre serviços, só eventos — ver `03-arquitetura/01-sistema/03-cqrs-e-eventos`).

## 3. Persistência (DynamoDB on-demand)

| Item | Proposta |
|---|---|
| Banco padrão | Amazon DynamoDB, modo **on-demand** (paga por requisição, custo perto de zero sem uso, escala horizontal automática) |
| Tabelas | Por serviço e por lado: `mfp-<env>-<servico>-write` (estado atual dos agregados + outbox de eventos + chaves de idempotência) e `mfp-<env>-<servico>-read` (projeções). A identidade tem também `mfp-<env>-identidade-familia-timeline`, a linha do tempo do backoffice (DEC-1404). Modelagem single-table dentro de cada tabela |
| Estado vs event sourcing | **Estado atual + eventos de saída (outbox)**. Não é event sourcing: o estado do agregado é a fonte da verdade; os eventos ficam retidos para publicação, replay de projeções e auditoria |
| Publicação | DynamoDB Streams da tabela de escrita → EventBridge Pipes (filtra itens de evento) → barramento do ambiente (ADR-0019) |
| Backups | Point-in-time recovery (PITR) ligado nas tabelas de escrita e na do agente; projeções podem ser reconstruídas por replay |
| Criptografia | Em repouso sempre. Chave KMS gerenciada pelo cliente (CMK) por serviço nas tabelas com dados sensíveis (`saude`, `identidade-familia` — dependentes —, `api-agente`); chave gerenciada pela AWS nas demais. Em trânsito: TLS |
| Arquivos | S3 privado, bucket por ambiente, prefixo por família (`families/<familyId>/...`), criptografia SSE-KMS, acesso só por URL pré-assinada emitida pelo serviço dono |
| Alternativa relacional | Aurora Serverless v2 (PostgreSQL) só quando um serviço precisar de consultas relacionais/analíticas que a modelagem DynamoDB não atenda — exige ADR próprio (custo mínimo maior que zero) |
| Busca textual | Não prevista no MVP. Se necessária (ex.: busca de alimentos por nome em grande catálogo), avaliar em ADR (ex.: índice em DynamoDB com prefixos, OpenSearch Serverless — custo mínimo relevante) |

### Chaves e isolamento por família (multi-tenant)

Exemplo para `mfp-<env>-identidade-familia-write`:

| Item | `PK` | `SK` | GSI1 (`GSI1PK` / `GSI1SK`) |
|---|---|---|---|
| Família | `FAMILY#<familyId>` | `META` | — |
| Membro | `FAMILY#<familyId>` | `MEMBER#<memberId>` | `USER#<userId>` / `FAMILY#<familyId>` (famílias de um usuário) |
| Responsável | `FAMILY#<familyId>` | `GUARDIAN#<dependentId>#<guardianId>` | — |
| Convite | `FAMILY#<familyId>` | `INVITE#<inviteId>` | `INVITETOKEN#<tokenHash>` / `INVITE` |
| Conta | `USER#<userId>` | `META` | `SUB#<cognitoSub>` / `USER` |
| Evento (outbox) | `FAMILY#<familyId>` | `EVENT#<ulid>` | — (TTL) |
| Idempotência | `IDEMP#<userId>#<key>` (escopo por usuário: a mesma `Idempotency-Key` de outra pessoa nunca reproduz a resposta de alguém) | `IDEMP` | — (TTL 24 h) |

Regras de isolamento:
1. Todo item de domínio tem `PK` iniciada pela família (`FAMILY#<familyId>`), exceto conta de usuário e índices técnicos.
2. A camada de repositório **exige** o `familyId` autorizado do contexto da requisição; não existe método "listar tudo" fora do backoffice. Testes automatizados cobrem acesso cruzado entre famílias.
3. Endurecimento opcional (avaliar custo/complexidade): credenciais por requisição com condição IAM `dynamodb:LeadingKeys` = `FAMILY#<familyId>`.
4. O backoffice acessa por queries de admin dedicadas e auditadas; nunca lê tabelas diretamente.

## 4. Classificação de dados

| Classe | Exemplos | Regras |
|---|---|---|
| Pública | Conteúdo da landing, catálogo base de alimentos | Sem restrição |
| Interna | Métricas agregadas, configurações, feature toggles | Só equipe |
| Pessoal (PII) | Nome, e-mail, conta Google, nome de convidado, receitas e cardápio da família | Acesso restrito à família; fora de logs (mascarar); exportável e apagável (LGPD) |
| **Sensível** | Dados de saúde (metas corporais, peso, medidas, treinos, progresso, metas de macros), **qualquer dado de dependente**, conversas com o assistente | Tudo de PII + CMK, nunca em payload de evento além do necessário (por referência), nunca em logs, nunca enviado ao LLM além do necessário à tarefa, consentimento explícito (a definir em RNF), acesso do backoffice só com justificativa e auditoria |

Dependentes: a LGPD (art. 14) exige tratamento no melhor interesse da criança/adolescente e consentimento específico de pelo menos um dos pais ou responsável. O fluxo de `CMD-AddDependent` deve registrar esse consentimento (pergunta 1).

## 5. Retenção (proposta — precisa de validação jurídica e RNF)

| Dado | Retenção proposta | Mecanismo |
|---|---|---|
| Dados de domínio | Enquanto a conta/família existir | Exclusão por `EVT-UserAccountDeleted` / `EVT-MemberRemoved` / `EVT-FamilyDeleted` (cada serviço apaga ou anonimiza o que é seu). **Excluir conta apaga também os dados do usuário dentro da família** (PQ-030; fluxo no ADR-0015, evolução decidida). Família excluída: a reação `data-erasure` de cada serviço apaga tudo, cerca de 15 minutos depois (`DEC-2740`). Membro que sai, é removido ou exclui a conta: em Alimentação, Saúde, Tarefas e notificações, a mesma reação apaga só o que é dele, no mesmo prazo (`DEC-2741`, `DEC-2742`) |
| Convites | Até 30 dias após expirar/usar | TTL DynamoDB |
| Eventos no outbox | 90 dias | TTL DynamoDB |
| Arquivo de eventos (EventBridge Archive) | 30 dias em `dev` e 365 em `prod` (`DEC-1263`, `codigo/infra/lib/messaging-stack.ts`) | Retenção do archive |
| Conversas do assistente | 90 dias (padrão proposto em `RNF-PRIV-007`), ou menos se o usuário apagar | TTL + exclusão sob demanda |
| Marcações de tarefas (TAR-P-17) | 12 meses; séries e eventos até serem excluídos | TTL DynamoDB |
| Eventos de agendas conectadas (proposto) | Janela de 1 mês atrás a 12 à frente; apagados em até 24 h após desconectar (`RNF-PRIV-018`) | Sincronização e exclusão sob demanda |
| Registros de envio de lembrete (proposto) | 30 dias | TTL DynamoDB |
| Auditoria do assistente e de admin | 1 ano (proposta, como no ADR-0014; o `RNF-PRIV-007` ainda diz "conforme obrigação legal, a definir" — pergunta PQ-052) (sem conteúdo sensível, só metadados) | TTL; cópia em `mfp-security` se exigido |
| Backups PITR | 35 dias (janela máxima do PITR) | Exclusões propagam ao sair da janela — informar na política de privacidade |
| Logs de aplicação | 30 dias (prod), 14 dias (dev), conforme `RNF-CUSTOS-007` e ADR-0014 | Retenção dos log groups (ver `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`) |

## 6. Unidades, idioma e locale

Decisão do responsável (PQ-147, PQ-001): **multi-idioma desde o início** e **unidade de medida configurável no app**; tudo é armazenado em unidades do SI e convertido só na apresentação. Idiomas iniciais: **`en-US`** (mercado primário) e **`pt-BR`**.

| Tema | Regra (proposta de modelagem) |
|---|---|
| Unidade canônica | Cada grandeza tem **uma** unidade canônica do SI (ou múltiplo decimal), explícita no nome do campo: massa de alimento/porção em `g` (`amountG`), peso corporal em `kg` (`weightKg`), medidas corporais e altura em `cm` (`waistCm`), volume em `mL` (`volumeMl`), energia em `kJ` (`energyKj`; ver pergunta 7), distância em `m`, duração em `s`, temperatura em `°C` |
| Contratos e eventos | Commands, queries e eventos trafegam **só valores canônicos** (números, sem string formatada). Nada de "2 lb" na API |
| Conversão | Só na camada de apresentação de cada cliente (Android, iOS, `web-app`, `web-admin-app`), por um módulo `core` de formatação/unidades (ver [`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md)); entrada do usuário em unidade local é convertida para SI antes do command. Arredondamento só na exibição |
| Assistente | O `api-agente` também é apresentação: converte o que o usuário diz ("2 cups", "150 lb") para SI antes de chamar as ferramentas e responde na unidade e no idioma do usuário |
| Preferências | `UserAccount.locale` (BCP 47: `en-US`, `pt-BR`) e `UserAccount.unitSystem` (`metric` / `us_customary`), padrão a partir do locale do dispositivo no primeiro login; guardadas no servidor para valer em todos os dispositivos e no assistente |
| Datas e horas | Instantes em UTC (ISO 8601); dias do cardápio e da semana pela `Family.timeZone`; formatação de data, número e moeda pelo `locale` |
| Textos da interface | Arquivos de tradução por plataforma (Android `strings.xml`, iOS String Catalogs, web por pacote de mensagens); nenhum texto de interface vem do servidor |
| Mensagens do servidor | Erros (RFC 9457) com `type`/`code` estáveis; o cliente traduz. E-mails e notificações futuros usam o `locale` do destinatário |
| Conteúdo do usuário e do catálogo | Receitas, nomes de alimentos da família e conversas ficam no idioma em que foram escritos (não traduzidos). O catálogo base guarda o idioma da fonte (pergunta 6 de `06-integracoes`) |

## Perguntas em aberto

1. Como e quando registrar o consentimento do responsável para dados de dependentes e o consentimento para dados de saúde (texto, versão, revogação)?
2. Prazos de retenção acima são aceitáveis do ponto de vista jurídico/LGPD? Há obrigação de guarda mínima de algum dado?
3. O backoffice pode ver conversas do assistente para monitoramento? Se sim, com que anonimização? (O monitoramento do assistente saiu da v1 do backoffice em 2026-12-13 e virou `BL-BKO-01` em `01-requisitos-funcionais/05-backoffice`.)
4. ~~Residência de dados~~ — **respondida:** região primária `us-east-1` (PQ-067, ADR-0002); dados ficam nos EUA, e para usuários brasileiros há transferência internacional (LGPD art. 33; validação jurídica adiada, PQ-050). Inferência do LLM na região primária (PQ-053).
5. Quando um membro sai da família (sem excluir a conta), seus dados de saúde vão com ele, ficam com a família ou são apagados? (Na exclusão de conta, são apagados — PQ-030.)
6. As preferências de idioma e unidade ficam por usuário no servidor (proposta acima) ou só no dispositivo?
7. Energia: armazenar em `kJ` (SI estrito, como pede a PQ-147) e exibir em kcal/"Calories", ou abrir exceção e guardar em `kcal` (unidade usada nos rótulos dos EUA e do Brasil e nas fontes)?
