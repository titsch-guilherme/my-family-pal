---
id: RN-BKO-USUARIO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-usuarios-e-familias]
afeta: [web-admin-app, servico-identidade-familia]
atualizado: 2026-12-07
---

# regras-de-negocio — gestao-de-usuarios-e-familias

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-BKO-USUARIO-001 | **Acesso por papel:** Suporte e Administrador da plataforma usam esta capacidade; Auditor lê a trilha; Curador não acessa. Operadores entram com identidade própria do backoffice (separada da dos usuários do app) e MFA [sugestão BKO-P-01; decisão adiada pelo responsável, PQ-063]. | [sugestão BKO-P-01; decisão adiada pelo responsável, PQ-063] | todos |
| RN-BKO-USUARIO-002 | **Minimização:** a ficha mostra apenas metadados: identificadores, nome de exibição e e-mail de adultos, datas, estados, papéis, contagem de dependentes (sem nomes) e convites pendentes (sem link). Nunca mostra dados de saúde (metas, treinos, objetivos, progresso), receitas, cardápios, conteúdo de conversas do assistente nem nome ou dado de dependentes. | [sugestão BKO-P-07]; `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` | RF-BKO-USUARIO-002, -003 |
| RN-BKO-USUARIO-003 | **Busca:** por e-mail exato, identificador ou nome da família; resultado limitado (ex.: 50). Não há listagem geral de todos os usuários nem exportação em massa. Buscas e aberturas de ficha são registradas na trilha. | derivado | RF-BKO-USUARIO-001 |
| RN-BKO-USUARIO-004 | **Bloqueio de usuário:** estados **Ativo** e **Bloqueado**. Motivo obrigatório (texto). Efeito: sessões revogadas, novos logins recusados com mensagem de conta bloqueada e contato do suporte [sugestão BKO-P-12]; dados e papel na família preservados. Desbloqueio restabelece o acesso. Operador não bloqueia a si mesmo nem outro operador. Bloquear o único administrador de uma família não altera papéis. | stub inicial; [sugestão BKO-P-05], [sugestão BKO-P-12] | RF-BKO-USUARIO-004 |
| RN-BKO-USUARIO-005 | **Bloqueio de família:** estados **Ativa** e **Bloqueada**. Motivo obrigatório. Efeito: os adultos da família perdem o acesso às funcionalidades e ao assistente; dados e papéis preservados; convites pendentes ficam suspensos. | [sugestão BKO-P-09] | RF-BKO-USUARIO-005 |
| RN-BKO-USUARIO-006 | **Ações de suporte permitidas:** bloquear e desbloquear, revogar sessões, cancelar convite pendente. **Proibido:** agir em nome do usuário (impersonation), criar convites, alterar papéis, remover membros, ler ou editar dados de módulos. Alterações de dados são feitas pelos próprios usuários. | [sugestão BKO-P-05] | RF-BKO-USUARIO-006 |
| RN-BKO-USUARIO-007 | **Trilha de auditoria:** todo acesso a uma ficha e toda ação de operador grava operador, data e hora, ação, alvo (tipo e identificador), motivo (quando exigido) e resultado. Registro imutável (só inclusão), acessível a Auditor e Administrador da plataforma. Retenção em RNF (sugestão: 12 meses). | stub inicial; [sugestão BKO-P-10] | RF-BKO-USUARIO-007 |
| RN-BKO-USUARIO-008 | **Pedidos de privacidade:** cada pedido é registrado com titular, tipo (exportação ou exclusão), data de recebimento, prazo e estado (Recebido, Em execução, Concluído). A execução cabe só ao Administrador da plataforma, com confirmação reforçada. O usuário também exclui a própria conta pelo app (`RF-IDF-AUTH-010`, `RN-IDF-AUTH-010`): a exclusão remove a conta e os dados dele dentro da família; o pedido tratado no backoffice produz o mesmo efeito, e o efeito sobre dados de família segue `RN-IDF-AUTH-010`, `RN-IDF-FAMILIA-008` e `-011`. | `IDF-P-13`; (decidido em 2026-12-07, PQ-030) | RF-BKO-USUARIO-008 |

## Estados

| Entidade | Estado | Vai para | Quando |
|---|---|---|---|
| Usuário | Ativo | Bloqueado | Operador bloqueia (motivo) |
| Usuário | Bloqueado | Ativo | Operador desbloqueia |
| Família | Ativa | Bloqueada | Operador bloqueia (motivo) |
| Família | Bloqueada | Ativa | Operador desbloqueia |
| Pedido de privacidade | Recebido | Em execução | Administrador inicia |
| Pedido de privacidade | Em execução | Concluído | Execução finalizada |

## Mensagens ao usuário (app)

| Situação | Mensagem (sugerida) |
|---|---|
| Usuário bloqueado tenta entrar | "Sua conta está bloqueada. Fale com o suporte do My Family Pal." |
| Família bloqueada | "O acesso desta família está suspenso. Fale com o suporte do My Family Pal." |
