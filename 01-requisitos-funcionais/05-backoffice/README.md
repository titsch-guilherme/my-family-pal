---
id: MOD-BKO
status: aprovado
deriva_de: [98-prompt/2026-12-13-007-backoffice-v1.md, 00-visao/proposta-de-valor, 00-visao/roadmap, 01-requisitos-funcionais/01-identidade-e-familia, 01-requisitos-funcionais/02-alimentacao, 01-requisitos-funcionais/03-saude-e-exercicios]
afeta: [web-admin-app, mcp-backoffice, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-22
---

# 05-backoffice

> **Módulo aprovado** na rodada `2026-12-13-r01` de `10-revisoes-de-requisitos/05-backoffice` (todos os 82 itens: módulo, 8 capacidades, 57 RFs, 12 perguntas com a sugestão aceita, ADR-0060 a ADR-0062 e o artefato de dados de exemplo), pelo responsável em 2026-12-13.

> **Reescrito em 2026-12-13 para a v1, a partir da nova estratégia do responsável** (`98-prompt/2026-12-13-007-backoffice-v1.md`). A versão de 2026-12-07 (rascunho, revisão adiada em `ADI-007`) foi substituída: veja [Diferenças em relação à versão de 2026-12-07](#diferenças-em-relação-à-versão-de-2026-12-07). Os textos antigos continuam no histórico do git.

Funcionalidades do backoffice do My Family Pal, usado pela equipe do produto (o **operador**) para atender usuários e famílias e manter os dados do sistema. O backoffice tem **três canais** para as mesmas operações:

| Canal | Para quê | Onde |
|---|---|---|
| **Frontend** (`web-admin-app`) | Ver com facilidade as informações de um usuário e da família dele e fazer as ações de administração de família com **um clique** | `admin.my-family-pal.com` (dev: `admin.dev.my-family-pal.com`) |
| **API de gestão** | Integração: gerir dados dos membros (cardápio, receitas, alimentos, metas, treinos) e fazer **alterações em lote** em dados do sistema, como o catálogo base de alimentos | `admin.my-family-pal.com/api/*` |
| **Servidor MCP** (`mcp-backoffice`) | Fazer **tudo** o que o backoffice faz a partir de um cliente de IA (Claude Code, Claude Desktop e outros clientes MCP) | `admin.my-family-pal.com/mcp` |

Os três canais usam o **mesmo login** (SSO no pool do backoffice no Amazon Cognito, com MFA obrigatório e passkey como forma preferida), os **mesmos papéis** e as **mesmas operações**: o frontend e o MCP chamam a API de gestão, e a auditoria registra o canal de cada ação.

## Visão do módulo

O operador precisa entender a situação de uma família em segundos e resolver o problema dela sem abrir um terminal. Para isso, o frontend junta numa tela os dados da conta, da família e dos membros, e cada ação de administração comum (bloquear, encerrar sessões, cancelar convite, promover administrador) é um botão. O que é repetitivo ou em volume (corrigir o cardápio de uma família, importar milhares de alimentos) vai pela API, e o que o operador quer pedir em linguagem natural vai pelo MCP, que tem paridade total com o resto do backoffice.

**O backoffice não é o app da família** e o operador não é o administrador da família (papéis diferentes, `00-visao/glossario`). O operador age **como operador**, nunca em nome do usuário: toda leitura de dado pessoal e toda alteração ficam na trilha de auditoria com quem fez, por qual canal e por quê.

## Princípios da v1

| # | Princípio | Onde |
|---|---|---|
| P1 | **Uma operação, três canais.** Toda operação do backoffice existe uma vez na API de gestão; o frontend mostra as de visualização e as ações de um clique; o MCP expõe todas. Uma operação sem ferramenta MCP correspondente é defeito | `RF-BKO-MCP-002`, ADR-0062 |
| P2 | **Login único e forte.** SSO no pool do backoffice, MFA sempre, passkey preferida; o mesmo login vale para o frontend, a API e o MCP | `acesso-de-operadores`, ADR-0060 |
| P3 | **Motivo e trilha.** Ver dado pessoal ou mudar qualquer coisa exige motivo e gera registro imutável | `trilha-de-auditoria` |
| P4 | **Dado sensível escondido até ser preciso.** Dados de saúde e de dependentes aparecem só quando o operador os revela, com motivo | `RF-BKO-VISAO-005` |
| P5 | **Lote com prévia.** Alteração em lote só é aplicada depois de uma prévia validada, e pode ser desfeita | `gestao-de-catalogo-base`, ADR-0061 |
| P6 | **Mesmas regras do domínio.** Uma alteração feita pelo backoffice passa pelas mesmas validações e eventos que a feita pelo app; o backoffice nunca escreve direto no banco | ADR-0061 |

## Escopo

| Entra na v1 | Não entra na v1 |
|---|---|
| Login com SSO, MFA obrigatório e passkey; gestão de operadores e papéis | Federação com o Google Workspace ou outro IdP corporativo (evolução, BKO-P-16) |
| Busca, ficha do usuário, ficha da família, dados de cada membro por módulo e linha do tempo | Agir em nome do usuário (impersonation); ver o conteúdo das conversas com o assistente |
| Ações de um clique: bloquear e desbloquear usuário e família, encerrar sessões, cancelar convite, promover administrador, remover membro, exportar dados e excluir conta a pedido do titular | Cobrança, planos pagos, faturamento |
| API de gestão com o login do operador: dados dos membros (cardápio, receitas, alimentos, metas, restrições, treinos e objetivos) e as ações de família | Contas de serviço (máquina a máquina) sem uma pessoa por trás |
| Catálogo base de alimentos: consulta, correção, alterações em lote com prévia, desativação, selo "Verificado", sugestões das famílias e desfazer lote | Catálogo de receitas da plataforma (decidido em 2026-12-12, ALI-P-11); curadoria da biblioteca de exercícios base (fica para quando o módulo 03 pedir) |
| Servidor MCP com paridade total, com o mesmo login e confirmação em duas etapas para o que muda dados | Uso do assistente da família pelo operador (decidido em 2026-12-07, IA-P-12) |
| Trilha de auditoria de todos os canais | Painel completo de monitoramento do assistente (16 sinais, `BL-BKO-01`, BKO-P-24) e dashboard de custos de AWS (BKO-P-19); painéis de negócio |
| Uso do assistente: teto mensal por família configurável (padrão e exceção por família), limites por pedido do agente e consumo de cada família (pedido do responsável na r01 do 04, IA-P-17) | |
| Acesso ao MCP para membros: liberar e retirar, um membro por vez (DEC-940; o serviço está no módulo 04) | Liberação por família, em lote ou pelo administrador da família |

Tecnologia (pool do Cognito, API administrativa, servidor MCP) está nos ADR-0060, ADR-0061 e ADR-0062 e em `03-arquitetura`. Este módulo descreve só o comportamento.

## Atores

| Ator | Quem é | O que faz neste módulo |
|---|---|---|
| Operador | Pessoa da equipe com conta no pool do backoffice. Não faz parte de nenhuma família por esse papel | Usa os três canais conforme o papel |
| Administrador da plataforma (`platform-admin`) | Operador | Tudo, inclusive gerir operadores, exportar dados e excluir contas a pedido do titular |
| Suporte (`support`) | Operador | Ver usuários e famílias, ações de família, dados dos membros pela API |
| Curador de catálogo (`catalog-curator`) | Operador | Catálogo base de alimentos, inclusive lotes |
| Leitura (`viewer`) | Operador | Só consulta: fichas (sem revelar dado sensível), catálogo e trilha |
| Cliente MCP | Programa de IA usado pelo operador (Claude Code, Claude Desktop) | Chama as ferramentas com o token do operador; nunca tem acesso próprio |
| Integração | Script ou sistema que chama a API de gestão com o token de um operador | Mesmo acesso do operador que o autorizou |

### Papéis e permissões

| Ação | Admin da plataforma | Suporte | Curador | Leitura |
|---|---|---|---|---|
| Buscar e ver fichas (usuário, família, membros) | ✓ | ✓ | ✗ | ✓ |
| Revelar dado de saúde ou de dependente | ✓ | ✓ | ✗ | ✗ |
| Bloquear, encerrar sessões, cancelar convite, promover administrador, remover membro | ✓ | ✓ | ✗ | ✗ |
| Alterar dados de membros pela API ou MCP (cardápio, receitas, alimentos, metas, treinos) | ✓ | ✓ | ✗ | ✗ |
| Exportar dados e excluir conta a pedido do titular | ✓ | ✗ | ✗ | ✗ |
| Catálogo base: consultar | ✓ | ✓ | ✓ | ✓ |
| Catálogo base: corrigir, lotes, desativar, verificar, sugestões, desfazer lote | ✓ | ✗ | ✓ | ✗ |
| Trilha de auditoria: consultar | ✓ | só as próprias ações | só as próprias ações | ✓ |
| Uso do assistente: ver parâmetros e consumo | ✓ | ✓ | ✗ | ✓ |
| Uso do assistente: alterar teto, exceção por família e limites por pedido | ✓ | ✗ | ✗ | ✗ |
| Gerir operadores e papéis | ✓ | ✗ | ✗ | ✗ |

## Capacidades

| Capacidade | Resumo | Requisitos |
|---|---|---|
| [acesso-de-operadores](capacidades/acesso-de-operadores/README.md) | Login SSO com passkey e MFA, sessão única para os três canais, reautenticação, operadores e papéis | `RF-BKO-ACESSO-001` a `-008` |
| [visao-do-usuario-e-da-familia](capacidades/visao-do-usuario-e-da-familia/README.md) | Busca, fichas, dados de cada membro por módulo, dado sensível revelado com motivo, linha do tempo | `RF-BKO-VISAO-001` a `-006` |
| [acoes-de-familia](capacidades/acoes-de-familia/README.md) | Ações de administração de família com um clique, inclusive pedidos de privacidade | `RF-BKO-ACAO-001` a `-009` |
| [api-de-gestao](capacidades/api-de-gestao/README.md) | Integração por API com o login do operador para dados dos membros e ações | `RF-BKO-API-001` a `-009` |
| [gestao-de-catalogo-base](capacidades/gestao-de-catalogo-base/README.md) | Catálogo base de alimentos, com alterações em lote, prévia e desfazer | `RF-BKO-CATBASE-001` a `-008` |
| [servidor-mcp](capacidades/servidor-mcp/README.md) | Todas as operações do backoffice por MCP, com o mesmo login e confirmação em duas etapas | `RF-BKO-MCP-001` a `-008` |
| [uso-do-assistente](capacidades/uso-do-assistente/README.md) | Teto mensal de uso do assistente por família (padrão e exceção), limites por pedido do agente e consumo por família | `RF-BKO-USOIA-001` a `-006` |
| [acesso-mcp-de-membros](capacidades/acesso-mcp-de-membros/README.md) | Liberar e retirar o MCP para membros, um membro por vez, e ver quem tem acesso (pedido de 2026-12-22, DEC-940) | `RF-BKO-MCPMEM-001` a `-003` |
| [trilha-de-auditoria](capacidades/trilha-de-auditoria/README.md) | Registro imutável de leituras e ações de todos os canais, com consulta | `RF-BKO-AUDIT-001` a `-003` |

## Estados e termos do módulo

| Termo | Definição curta | Casa da definição |
|---|---|---|
| Operador | Pessoa da equipe com acesso ao backoffice | `00-visao/glossario` |
| Canal | Por onde a operação chegou: `web`, `api` ou `mcp` | `RN-BKO-AUDIT-001` |
| Motivo | Texto curto (e categoria) que justifica uma leitura de dado pessoal ou uma ação | `RN-BKO-VISAO-002` |
| Ação de um clique | Ação de administração de família disparada por um botão, com uma única confirmação | `RN-BKO-ACAO-001` |
| Lote | Conjunto de alterações enviadas juntas (arquivo ou lista), com prévia, aplicação e desfazer | `RN-BKO-CATBASE-006` |
| Prévia | Resultado da validação de um lote ou de uma ação do MCP, ainda sem efeito | `RN-BKO-CATBASE-006`, `RN-BKO-MCP-004` |
| Usuário e família bloqueados | Estados **Ativo** e **Bloqueado** | `RN-BKO-ACAO-003` |

## Diferenças em relação à versão de 2026-12-07

A versão anterior (rascunho, nunca revisada) tinha quatro capacidades. O que mudou com a nova estratégia:

| Tema | Antes (2026-12-07) | Agora (v1) |
|---|---|---|
| Canais | Só o frontend | Frontend, API de gestão e servidor MCP, com as mesmas operações (P1) |
| Login | Pool separado, MFA (TOTP ou passkey), IdP em aberto (PQ-063, adiada) | SSO no pool do backoffice, MFA sempre, **passkey preferida**, mesmo login nos três canais (ADR-0060) |
| O que o operador vê | Só metadados; nunca dados de saúde, receitas ou cardápios (`RN-BKO-USUARIO-002`) | Fácil visualização das informações do usuário: ficha completa por módulo; saúde e dependentes escondidos até serem revelados com motivo |
| Alterar dados da família | Proibido ("sem editar dados da família") | Permitido pela API e pelo MCP para cardápio, receitas, alimentos, metas, restrições e treinos, como operador e com motivo |
| Ações de suporte | Bloquear, revogar sessões, cancelar convite | As mesmas, com um clique, mais promover administrador e remover membro |
| Catálogo base | Criação e edição item a item; importação CSV como sugestão | Alterações em lote pela API e pelo MCP (CSV ou JSON Lines), prévia obrigatória, acompanhamento e desfazer; tela para consulta e correção pontual |
| Monitoramento do assistente | Capacidade própria (`RF-BKO-ASSIST-*`) | Fora da v1 |
| Dashboard de custos | Capacidade proposta (`RF-BKO-CUSTO-*`) | Fora da v1; segue no RNF-CUSTOS-011 |
| Papéis | Curador, Suporte, Auditor do assistente, Administrador da plataforma | Administrador da plataforma, Suporte, Curador e Leitura |
| Assistente de IA | Operador não usa o assistente (IA-P-12) | Continua: o MCP é um canal do operador, separado do assistente da família e do `api-agente` (ADR-0062) |

### Para onde foram os requisitos antigos

| Antes | Agora |
|---|---|
| `RF-BKO-USUARIO-001` (buscar) | `RF-BKO-VISAO-001` |
| `RF-BKO-USUARIO-002`, `-003` (fichas de metadados) | `RF-BKO-VISAO-002`, `-003`, `-004` |
| `RF-BKO-USUARIO-004`, `-005` (bloquear usuário e família) | `RF-BKO-ACAO-001`, `-002` |
| `RF-BKO-USUARIO-006` (revogar sessões, cancelar convite) | `RF-BKO-ACAO-003`, `-004` |
| `RF-BKO-USUARIO-007` (trilha dos operadores) | `RF-BKO-AUDIT-001` a `-003` |
| `RF-BKO-USUARIO-008` (pedidos de privacidade) | `RF-BKO-ACAO-007`, `-008` |
| `RF-BKO-CATBASE-001` a `-007` | `RF-BKO-CATBASE-001` a `-008` (reescritos; `-006` continua sendo a fila de sugestões, citada pelo módulo 02) |
| `RF-BKO-ASSIST-001` a `-005`, `RF-BKO-CUSTO-001` a `-003` | Fora da v1 (backlog `BL-BKO-01` e `BL-BKO-02`) |

## Impacto em outros módulos e documentos

| Onde | O que muda | Como |
|---|---|---|
| `RN-ALI-MACRO-006` (módulo 02, aprovado) diz "operadores do backoffice não veem metas" | Contradiz a ficha por módulo da v1 | Se a BKO-P-14 for aceita, a regra é reaberta na próxima rodada do módulo 02 (não editada aqui) |
| `RN-ALI-ALIMENTO-009` e `-017` (módulo 02) | Correção e selo do catálogo base continuam no backoffice | Sem mudança: a capacidade `gestao-de-catalogo-base` e o `RF-BKO-CATBASE-006` mantêm caminho e id |
| Módulo 04 (assistente, em revisão) | O MCP do backoffice não é o assistente da família; o catálogo de ferramentas do 04 continua sem ferramenta de operador (IA-P-12) | Sem mudança no 04; a semelhança (ferramentas geradas dos contratos) é aproveitada no ADR-0062 |
| Módulo 04: `IA-P-11` e `confirmacoes-e-limites` apontam para a capacidade `monitoramento-do-assistente`, que saiu da v1 | Link quebrado; o backoffice não vê a auditoria do assistente na v1 | Corrigir na próxima rodada do 04 (não editado aqui); o que o 04 pede ao backoffice na v1 está em `uso-do-assistente`; a auditoria volta com `BL-BKO-01` |
| Módulo 04: IA-P-17 (teto configurável no backoffice), IA-P-25 e ADR-0063 §7 (limites por pedido como parâmetros) | O backoffice passa a ser onde esses valores mudam | Nova capacidade `uso-do-assistente`; `RNF-CUSTOS-006` e `RNF-AGENTE-CUSTOS-001` já dizem "configurável" e passam a apontar para ela na próxima rodada do 04 |
| `03-arquitetura/01-sistema/05-seguranca-e-autenticacao` §3 | Pool do backoffice, papéis, assistente | Detalhado pelos ADR-0060 a ADR-0062 (propostos) |
| `02-requisitos-nao-funcionais/02-por-componente/web-admin-app` | Papéis, passkey, sessão | RNF atualizados nesta versão |
| Módulo 01 (aprovado) | Não tem a tela de conta ou família bloqueada | Se a BKO-P-23 for aceita, um RF novo entra no módulo 01, na rodada dele |
| Código da fundação do `web-admin-app` | Comentários citam `RF-BKO-USUARIO-001` e módulos `catalog` e `assistant-monitoring` | Ajustar quando a implementação da v1 começar |

## Dependências

- Módulo `01-identidade-e-familia`: família, membro, papéis, convites, estados, saída da família e exclusão de conta (`RN-IDF-MEMBRO-*`, `RN-IDF-CONVITE-*`, `RN-IDF-AUTH-010`).
- Módulo `02-alimentacao`: catálogo base, alimentos, receitas, cardápio, metas, restrições e diário (`RN-ALI-*`).
- Módulo `03-saude-e-exercicios`: treinos, objetivos e progresso (`RN-SAU-*`).
- RNF: `seguranca` (RNF-SEG-004, -015), `privacidade-e-conformidade` (RNF-PRIV-013), `observabilidade` (RNF-OBS-007), `02-por-componente/web-admin-app`, `02-por-componente/mcp-backoffice`.
- Arquitetura: ADR-0015 (Cognito), ADR-0060, ADR-0061, ADR-0062; `03-arquitetura/02-por-componente/web-admin-app` e `mcp-backoffice`.
- Design: sem protótipo do backoffice v1 (próximo passo depois da aprovação dos RFs).

## Dados sensíveis

O backoffice acessa dados pessoais (nome, e-mail, identificadores) e, quando revelados, dados de saúde e de dependentes: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. Regras: acesso por papel, motivo em toda leitura de dado pessoal, dado sensível escondido até ser revelado, trilha imutável.

## Backlog do módulo

| ID | Item | Origem |
|---|---|---|
| BL-BKO-01 | Painel de monitoramento do assistente com os 16 sinais de `06-qualidade/avaliacao-do-assistente/sinais.json` (`SIN-IA-01` a `SIN-IA-16`: permissão negada, bloqueio do executor, confirmação, conteúdo externo, segurança em saúde, falha de ferramenta, desfazer, esclarecimento, sem ferramenta, refeito, proposta, idioma, avaliação da pessoa, limite de tentativas, custo e tempo, modo treino), auditoria das ações e revisão por amostra. Consumo e cortes por família (`SIN-IA-14` e `SIN-IA-15`) já entram na v1 em `uso-do-assistente` | versão de 2026-12-07 (`RF-BKO-ASSIST-*`); pedido do coordenador vindo da r01 do 04; BKO-P-24 |
| BL-BKO-02 | Dashboard de custos de AWS e de LLM | PQ-038, versão de 2026-12-07 (`RF-BKO-CUSTO-*`) |
| BL-BKO-03 | Federação com o Google Workspace (SSO corporativo) | BKO-P-16 |
| BL-BKO-04 | Contas de serviço para integrações sem pessoa | BKO-P-17 |
| BL-BKO-05 | Curadoria da biblioteca de exercícios base | módulo 03 |

## Perguntas em aberto

As sugestões abaixo foram aceitas pelo responsável na revisão r01 do 05 (2026-12-13) e já estão nos requisitos. As perguntas BKO-P-01 a BKO-P-13 da versão de 2026-12-07 foram substituídas pela nova estratégia (a BKO-P-01, adiada como PQ-063, é respondida pelas BKO-P-16 e BKO-P-18), menos a BKO-P-06, que já estava decidida e continua valendo.

| # | Pergunta | Sugestão registrada | Afeta |
|---|---|---|---|
| BKO-P-06 | O backoffice executa pedidos de privacidade (exportar e excluir dados do titular)? | **Decidido em 2026-12-07 (PQ-030):** sim, só o administrador da plataforma, com confirmação reforçada e prazo registrado; o usuário também pode excluir a própria conta pelo app (`RF-IDF-AUTH-010`) | `RF-BKO-ACAO-007`, `-008` |
| BKO-P-14 | O operador vê dados de saúde (metas, restrições, diário, treinos, objetivos, progresso) e dados de dependentes? | Sim, na ficha do membro, mas escondidos por padrão: o operador clica em "Revelar", escolhe o motivo, e a revelação vale para aquela família por 30 minutos e fica na trilha. O papel Leitura não revela. Exige reabrir `RN-ALI-MACRO-006` no módulo 02 (decidido em 2026-12-13, BKO-P-14) | `RF-BKO-VISAO-004`, `-005`, `RF-BKO-API-002` |
| BKO-P-15 | Quando a equipe altera dados da família (cardápio, receitas, metas), a família fica sabendo? | Na v1, não há aviso no app: a alteração entra na trilha com o motivo e o caso de atendimento, e o contato com a família é feito pelo canal de suporte. O registro de quem alterou guarda "Equipe My Family Pal" como autor, sem o nome do operador (decidido em 2026-12-13, BKO-P-15) | `RF-BKO-API-003` a `-005`, `-009` |
| BKO-P-16 | "SSO" é login próprio no pool do backoffice ou federação com o Google Workspace? | Login próprio no pool do backoffice, com passkey como fator principal (passkey com verificação do usuário conta como MFA) e TOTP como segundo método de reserva; o mesmo login vale para frontend, API e MCP. Federação com o Workspace fica para depois (`BL-BKO-03`): no Cognito, o MFA de usuários federados é do IdP, não do pool (decidido em 2026-12-13, BKO-P-16) | `RF-BKO-ACESSO-001` a `-003`, ADR-0060 |
| BKO-P-17 | A API aceita contas de serviço (máquina a máquina, sem pessoa)? | Não na v1: toda chamada tem um operador com MFA por trás; scripts entram com o login do operador (navegador abre uma vez, o token dura 1 hora e é renovado até o fim da sessão). Contas de serviço ficam no backlog (`BL-BKO-04`) (decidido em 2026-12-13, BKO-P-17) | `RF-BKO-API-001` |
| BKO-P-18 | Quais papéis existem na v1? | Administrador da plataforma, Suporte, Curador de catálogo e Leitura, com a matriz acima. Um operador pode ter mais de um papel (decidido em 2026-12-13, BKO-P-18) | matriz de papéis, `RF-BKO-ACESSO-006`, `-007` |
| BKO-P-19 | Monitoramento do assistente e dashboard de custos saem da v1? | Sim: a v1 se concentra nos três critérios do pedido. Os dois viram `BL-BKO-01` e `BL-BKO-02`. Exceção: o uso do assistente por família entra na v1 (pedido na r01 do 04, ver BKO-P-24) (decidido em 2026-12-13, BKO-P-19) | escopo |
| BKO-P-20 | Quais clientes MCP podem se conectar? | Lista fechada de clientes cadastrados no pool (Claude Code e Claude Desktop/claude.ai na v1), cada um com o próprio endereço de retorno. Cadastro automático de clientes desconhecidos não é aceito (decidido em 2026-12-13, BKO-P-20) | `RF-BKO-MCP-001`, ADR-0062 |
| BKO-P-21 | Como funciona um lote: tamanho e aprovação? | Até 10.000 linhas por lote, em CSV ou JSON Lines; prévia obrigatória e aplicação só pelo id da prévia, válida por 24 horas; sem aprovação de um segundo operador na v1; qualquer lote aplicado pode ser desfeito por 30 dias (decidido em 2026-12-13, BKO-P-21) | `RF-BKO-CATBASE-002` a `-004`, `-007` |
| BKO-P-22 | O que é "um clique" nas ações de família? | Um clique abre uma confirmação curta no próprio botão, com o motivo (lista com "Outro") e "Confirmar"; ações reversíveis não pedem mais nada e oferecem "Desfazer" por 10 segundos; ações irreversíveis (remover membro, excluir conta) pedem reautenticação com a passkey (decidido em 2026-12-13, BKO-P-22) | `RF-BKO-ACAO-009`, `RF-BKO-ACESSO-004` |
| BKO-P-23 | O que o usuário bloqueado vê no app da família? | Uma tela única "Sua conta está bloqueada" com o contato support@my-family-pal.com, sem acesso a nenhum dado; vale também para a família bloqueada. Precisa de um RF novo no módulo 01 (próxima rodada do 01) (decidido em 2026-12-13, BKO-P-23) | `RF-BKO-ACAO-001`, `-002` |
| BKO-P-24 | O painel de monitoramento do assistente com os 16 sinais (`SIN-IA-01` a `-16`) entra na v1? | Não: entram na v1 só o consumo e os cortes por família (`SIN-IA-15` e `SIN-IA-14`), que o teto configurável precisa; o painel completo fica no `BL-BKO-01`, para começar quando o assistente tiver uso real em dev (decidido em 2026-12-13, BKO-P-24) | escopo, `RF-BKO-USOIA-005`, `BL-BKO-01` |
| BKO-P-25 | Como o teto do assistente é configurado: unidade, faixa, quem altera e exceção por família? | Em dólares por família por mês (como o RNF-CUSTOS-006), entre USD 0,50 e USD 20,00, partida em USD 3,00; só o Administrador da plataforma altera, com passkey e motivo; exceção por família com data final opcional; a família nunca vê o valor; os limites por pedido do ADR-0063 ficam na mesma tela, com faixa (decidido em 2026-12-13, BKO-P-25) | `RF-BKO-USOIA-002` a `-004`, `RN-BKO-USOIA-002`, `-003`, `-006`, `-007` |
| BKO-P-26 | Nas ações sobre um membro (revelar dados, promover, remover), a trilha guarda o nome da pessoa ou só o id? | Guardar o nome quando a pessoa é adulta, como a abertura da ficha já faz, e só o id quando é dependente, porque a trilha dura 2 anos e a `RN-BKO-AUDIT-002` não aceita dado de dependente. Até a resposta, todas mostram só o id. A alternativa é só o id para todos: protege mais, e quem lê a trilha precisa abrir a ficha para saber de quem se trata (decidido em 2026-12-25, BKO-P-26) | `RF-BKO-AUDIT-001`, `RF-BKO-AUDIT-002`, `RN-BKO-AUDIT-002` |
| BKO-P-27 | A linha do tempo da família mostra quando alguém **descarta o cardápio da semana**? | **Decidido em 2026-12-31 (revisão r55): aceita a sugestão.** Sim, com o texto "Cardápio descartado" / "Weekly menu discarded", no filtro Alimentação, com data, hora e quem fez, como as outras linhas. Hoje aparecem "Cardápio gerado", "Cardápio alterado" e "Cardápio aprovado"; sem o descarte, quem atende a família vê como aprovado um cardápio que já não existe. Descartes de antes da entrega não aparecem (`DIV-2363`) | `RF-BKO-VISAO-006` C01 |
