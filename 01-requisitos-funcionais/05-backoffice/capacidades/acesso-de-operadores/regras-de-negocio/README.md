---
id: RN-BKO-ACESSO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores]
afeta: [web-admin-app, mcp-backoffice]
atualizado: 2026-12-24
---

# regras-de-negocio — acesso-de-operadores

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-BKO-ACESSO-001 | O backoffice tem **identidade própria**: um pool do Cognito por ambiente, separado do pool das famílias. Conta de família não entra no backoffice e conta de operador não entra no app da família. | ADR-0015; ADR-0060 | RF-BKO-ACESSO-001 |
| RN-BKO-ACESSO-002 | **Fatores aceitos:** passkey com verificação do usuário (biometria ou PIN), que sozinha satisfaz o MFA, é a forma preferida; código de aplicativo autenticador (TOTP) é o método de reserva e é usado como segundo fator. Não há SMS, código por e-mail nem passkey sem verificação do usuário. Todo operador tem os dois métodos cadastrados. | pedido (2026-12-13); | RF-BKO-ACESSO-001, -002, -008 |
| RN-BKO-ACESSO-003 | **SSO entre canais:** frontend, API de gestão e servidor MCP usam o mesmo login gerenciado do pool do backoffice. Cada cliente (frontend, script, cliente MCP) recebe tokens próprios, com os papéis do operador; um cliente nunca usa o token de outro. | pedido (2026-12-13) | RF-BKO-ACESSO-003 |
| RN-BKO-ACESSO-004 | **Prazos:** token de acesso de 15 minutos no frontend e de 60 minutos na API e no MCP; sessão máxima de 8 horas em qualquer canal; o frontend sai depois de 30 minutos sem uso. "Sair de todos os aparelhos e clientes" revoga todos os tokens de renovação do operador. | RNF-ADMIN-SEG-002 | RF-BKO-ACESSO-003, -005 |
| RN-BKO-ACESSO-005 | **Reautenticação:** ações irreversíveis (remover membro, excluir conta, desativar operador, redefinir métodos de outro operador, remover uma passkey própria) e as que dão acesso ao backoffice (convidar operador e mudar papel) exigem passkey usada nos últimos 5 minutos. No MCP, a passkey é pedida no navegador e vale só para a ação aprovada (`RN-BKO-MCP-004`). Na API, a reautenticação abre no navegador. | derivado; | RF-BKO-ACESSO-004 |
| RN-BKO-ACESSO-006 | **Sem cadastro aberto:** operador só existe por convite do administrador da plataforma (e-mail, papel inicial, validade de 72 horas). O e-mail do operador é do domínio da equipe (`@my-family-pal.com`). Os primeiros administradores de cada ambiente são criados pela infraestrutura (IaC). | derivado (PQ-063) | RF-BKO-ACESSO-002, -006 |
| RN-BKO-ACESSO-007 | **Papéis:** Administrador da plataforma, Suporte, Curador de catálogo e Leitura (matriz no README do módulo); um operador pode ter mais de um. O papel vale nos três canais e é **reverificado pela API em toda chamada**: esconder no frontend ou no MCP é conveniência, não proteção. Sempre há ao menos um administrador da plataforma ativo. | | RF-BKO-ACESSO-006, -007 |
| RN-BKO-ACESSO-008 | **Recuperação:** com um dos dois métodos o operador troca o outro sozinho; sem nenhum, só um administrador da plataforma redefine (com motivo), o que gera um novo convite. Não existe recuperação por e-mail nem por senha. A passkey é trocada em Minha conta: a nova é cadastrada primeiro, e remover uma pede outra passkey usada nos últimos 5 minutos. A última nunca sai. | derivado; `DEC-1414` | RF-BKO-ACESSO-008 |
| RN-BKO-ACESSO-009 | Login, falha de login, cadastro e remoção de método, convite, mudança de papel, desativação e redefinição entram na trilha de auditoria. Depois de cinco senhas erradas seguidas, a conta fica bloqueada por um tempo que começa em 1 segundo e dobra a cada novo erro, até cerca de 15 minutos (bloqueio do próprio Cognito). | derivado; RNF-OBS-007 | todos |
| RN-BKO-ACESSO-010 | **Operador de teste:** só existe em ambiente com contas de teste ligadas na infraestrutura, nunca em prod. Nasce por `CMD-CreateTestOperator`, com a chave de teste do E2E (`x-mfp-test-key`), e o servidor gera o e-mail, `e2e-<id>@my-family-pal.com`. O prefixo `e2e-` é reservado: nenhuma mensagem é enviada a ele. Há no máximo 20 vivos, e cada criação apaga antes os que têm mais de 24 horas. | `DEC-1205`; ADR-0066 | RF-BKO-ACESSO-009 |
| RN-BKO-ACESSO-011 | **Separação:** operador de teste só vê, convida e muda operadores de teste, e operador real só vê, convida e muda operadores reais. A regra do último administrador conta cada grupo em separado. Fora isso, o operador de teste segue as mesmas regras de login, papel, prazo e trilha. | `DEC-1205` | RF-BKO-ACESSO-009, -006 |

## Estados do operador

| Estado | Significado | Vai para | Quando |
|---|---|---|---|
| Convidado | Convite enviado, configuração pendente | Ativo / Convite vencido | Termina a configuração / 72 h |
| Ativo | Entra e usa o backoffice conforme os papéis | Desativado | Administrador desativa (com motivo) |
| Desativado | Sem acesso; histórico preservado | Ativo | Administrador reativa (novo convite) |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Passkey sem verificação | "Use uma passkey com biometria ou PIN." |
| Sessão por inatividade | "Sua sessão terminou por inatividade." |
| Último administrador | "É preciso manter um administrador da plataforma ativo." |
| Conta bloqueada por tentativas | "Muitas tentativas. Aguarde um pouco e tente de novo." |
