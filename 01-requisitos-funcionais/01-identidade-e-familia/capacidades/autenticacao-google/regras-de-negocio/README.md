---
id: RN-IDF-AUTH
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
atualizado: 2026-12-07
---

# regras-de-negocio — autenticacao-google

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IDF-AUTH-001 | O único meio de login é a conta Google. Não há e-mail/senha nem outros provedores nesta fase. | pedido (iteração 1) | RF-IDF-AUTH-002, RF-IDF-AUTH-003 |
| RN-IDF-AUTH-002 | Um usuário é identificado pela conta Google. A mesma conta Google é o mesmo usuário em todos os dispositivos e no web-app. | pedido | RF-IDF-AUTH-003, RF-IDF-AUTH-009 |
| RN-IDF-AUTH-003 | No primeiro login, a conta do usuário é criada com nome, e-mail e foto da conta Google. O nome exibido na família pode ser alterado depois (`RN-IDF-MEMBRO-010`). | pedido | RF-IDF-AUTH-004 |
| RN-IDF-AUTH-004 | O login não cria família. Família só é criada por ação explícita do usuário (`RF-IDF-FAMILIA-001`) ou o usuário entra em uma pelo aceite de convite. | [sugestão IDF-P-06] | RF-IDF-AUTH-004, RF-IDF-AUTH-005 |
| RN-IDF-AUTH-005 | Toda tela do app, exceto a introdução, a tela de aceite de convite e as páginas legais, exige sessão válida. Usuário com sessão e sem família só acessa a tela "Criar sua família" e o próprio perfil. | pedido + [sugestão IDF-P-06] | RF-IDF-AUTH-005 |
| RN-IDF-AUTH-006 | A sessão continua válida entre aberturas até o usuário sair, até expirar ou até ser revogada (ex.: bloqueio pelo backoffice). Durações e reautenticação ficam em `02-requisitos-nao-funcionais/01-sistema/seguranca`. | protótipo | RF-IDF-AUTH-006 |
| RN-IDF-AUTH-007 | "Sair da conta" encerra a sessão apenas no dispositivo atual e remove do dispositivo os dados da família guardados localmente. Não altera a participação na família. | necessário | RF-IDF-AUTH-008 |
| RN-IDF-AUTH-008 | Ao continuar com Google (na introdução ou no aceite), o usuário declara concordar com os Termos de Uso e a Política de Privacidade vigentes. A versão aceita e a data são registradas (`02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`). | protótipo | RF-IDF-AUTH-002 |
| RN-IDF-AUTH-009 | No Android e no iOS, a abertura usa a splash padrão da plataforma; o app não desenha splash própria. Se a verificação da sessão demorar, a tela seguinte mostra um indicador de carregamento. | pedido (iteração 3) | RF-IDF-AUTH-001 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Falha de login (rede ou provedor) | "Não foi possível entrar agora. Verifique a conexão e tente de novo." |
| Sessão expirada | "Sua sessão terminou. Entre de novo para continuar." |
| Confirmação de sair da conta | "Sair da conta neste dispositivo? Você continua na família e pode entrar de novo quando quiser." |
