---
id: RN-IDF-AUTH
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
atualizado: 2026-12-26
---

# regras-de-negocio — autenticacao-google

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IDF-AUTH-001 | Os meios de login são a conta Google e, quando o toggle está ligado, e-mail e senha (`RN-IDF-SENHA-011`, capacidade `autenticacao-email-senha`). Não há outros provedores nesta fase (criar senha para conta Google e Sign in with Apple seguem no backlog, `BL-IDF-AUTH-03` e `-04`; Diretriz 4.8 da App Store, PQ-059). | pedido (iteração 1); revisto em 2026-12-14 (`DEC-350`) | RF-IDF-AUTH-002, RF-IDF-AUTH-003 |
| RN-IDF-AUTH-002 | Um usuário é identificado pela conta do app (Google ou e-mail e senha, ligadas pelo e-mail confirmado conforme `RN-IDF-SENHA-009`). A mesma conta é o mesmo usuário em todos os dispositivos e no web-app. | pedido | RF-IDF-AUTH-003, RF-IDF-AUTH-009 |
| RN-IDF-AUTH-003 | No primeiro login, a conta do usuário é criada com nome, e-mail e foto da conta Google. O nome exibido na família pode ser alterado depois (`RN-IDF-MEMBRO-010`). | pedido | RF-IDF-AUTH-004 |
| RN-IDF-AUTH-004 | O login não cria família. Família só é criada por ação explícita do usuário (`RF-IDF-FAMILIA-001`) ou o usuário entra em uma pelo aceite de convite. | (decidido em 2026-12-07, PQ-022) | RF-IDF-AUTH-004, RF-IDF-AUTH-005 |
| RN-IDF-AUTH-005 | Toda tela do app, exceto a introdução, a tela de aceite de convite e as páginas legais, exige sessão válida. Usuário com sessão e sem família só acessa a tela "Criar sua família" e o próprio perfil. | pedido + (decidido em 2026-12-07, PQ-022) | RF-IDF-AUTH-005 |
| RN-IDF-AUTH-006 | A sessão continua válida entre aberturas até o usuário sair, até expirar ou até ser revogada (ex.: bloqueio pelo backoffice). Durações e reautenticação ficam em `02-requisitos-nao-funcionais/01-sistema/seguranca`. | protótipo | RF-IDF-AUTH-006 |
| RN-IDF-AUTH-007 | "Sair da conta" encerra a sessão apenas no dispositivo atual e remove do dispositivo os dados da família guardados localmente. Não altera a participação na família. | necessário | RF-IDF-AUTH-008 |
| RN-IDF-AUTH-008 | Ao continuar com Google (na introdução ou no aceite), o usuário declara concordar com os Termos de Uso e a Política de Privacidade vigentes. A versão aceita e a data são registradas (`02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`). | protótipo | RF-IDF-AUTH-002 |
| RN-IDF-AUTH-010 | "Excluir conta" fica no perfil do próprio usuário, ao lado de "Sair da família" e "Sair da conta". Exige reautenticação e confirmação reforçada que explica o efeito: a conta e **os dados do usuário dentro da família** (metas, objetivos, progresso, treinos, histórico do assistente) são excluídos; o destino do conteúdo compartilhado que ele criou (ex.: receitas) está **em aberto** (PQ-215, adiada até a implementação). Se o usuário é o **único administrador** ou o **único adulto ativo**, a **família deixa de existir**: ela é excluída com todos os perfis de dependentes, membros pendentes, convites e dados, e os outros adultos perdem o acesso a ela (decidido em 2026-12-07, PQ-204); a confirmação reforçada diz isso explicitamente e lista quem será afetado. Prazo e forma de exclusão: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. Só o próprio usuário exclui a conta; dependente com conta vinculada não tem a opção (o responsável desvincula ou remove o perfil). Executa `CMD-DeleteUserAccount` (`EVT-UserAccountDeleted`). | (decidido em 2026-12-07, PQ-030, PQ-204); PQ-215 adiada | RF-IDF-AUTH-010 |
| RN-IDF-AUTH-011 | No primeiro acesso, antes de criar a conta, o usuário vê e aceita os Termos de Uso e a Política de Privacidade; a versão aceita e a data são registradas e uma nova versão pede novo aceite. O **texto** dos termos e da política está **a definir** (pendência do responsável, PQ-051; validação jurídica adiada, PQ-050). | (decidido em 2026-12-07, PQ-051) | RF-IDF-AUTH-011, RF-IDF-AUTH-002 |
| RN-IDF-AUTH-012 | O login com Google pode abrir uma aba do navegador do sistema (página de login hospedada pelo provedor de identidade) em vez de um seletor nativo de contas; essa experiência é aceita. | (decidido em 2026-12-07, PQ-060) | RF-IDF-AUTH-003 |
| RN-IDF-AUTH-013 | **Quando a tela de conta bloqueada aparece:** quando qualquer serviço recusa um pedido por conta bloqueada (`403` com o código `account-blocked`) ou quando o login ou a renovação da sessão é recusado por esse motivo. Vale em qualquer tela, inclusive no aceite de convite e no assistente. Nenhuma outra recusa leva a ela. No login, o bloqueio só é dito depois que a pessoa prova quem é: com senha errada, vale a mensagem de sempre (`RN-IDF-SENHA-*`). Se o dispositivo só fica sabendo que a sessão terminou, vale `RF-IDF-AUTH-006`, e a tela aparece quando a pessoa tenta entrar. Sem conexão, o app ainda não sabe do bloqueio e segue as regras de [dados e conexão](../../../../00-compartilhado/capacidades/dados-e-conexao/README.md) até a primeira resposta de um serviço. **Exceção, a reautenticação de "Excluir conta"** (`RN-IDF-AUTH-010`): a recusa por bloqueio não diz de qual conta é, e a pessoa pode ter escolhido outra. Por isso ela conta como falha na reautenticação: o app mantém a sessão e os dados guardados no dispositivo, e a conta não é excluída. Se a conta bloqueada for a da sessão, a tela aparece na próxima recusa de um serviço (`DIV-2143`). | (decidido em 2026-12-13, BKO-P-23); `RN-BKO-ACAO-003` | RF-IDF-AUTH-012 |
| RN-IDF-AUTH-014 | **O que a tela diz:** é uma só para conta e família bloqueadas, para adulto e para dependente com conta. Diz que a conta está bloqueada, que os dados continuam guardados e que o suporte atende em `support@my-family-pal.com`, inclusive para pedir uma cópia dos dados ou a exclusão da conta, que a pessoa bloqueada não consegue fazer pelo app. Não mostra o motivo do bloqueio nem se ele é da família: isso fica com o suporte `(decidido em 2026-12-24, IDF-P-33)`. | (decidido em 2026-12-13, BKO-P-23) | RF-IDF-AUTH-012 |
| RN-IDF-AUTH-015 | **O que acontece no dispositivo:** ao saber do bloqueio, o app encerra a sessão e apaga os dados da família guardados ali, como em "Sair da conta" (`RN-IDF-AUTH-007`), inclusive o que ainda não tinha sido enviado `(decidido em 2026-12-24, IDF-P-34)`. No servidor nada é apagado. Depois do desbloqueio, a pessoa entra de novo. | `RN-BKO-ACAO-003` | RF-IDF-AUTH-012 |
| RN-IDF-AUTH-009 | No Android e no iOS, a abertura usa a splash padrão da plataforma; o app não desenha splash própria. Se a verificação da sessão demorar, a tela seguinte mostra um indicador de carregamento. | pedido (iteração 3) | RF-IDF-AUTH-001 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Falha de login (rede ou provedor) | "Não foi possível entrar agora. Verifique a conexão e tente de novo." |
| Sessão expirada | "Sua sessão terminou. Entre de novo para continuar." |
| Conta bloqueada | "Sua conta está bloqueada" (tela inteira; textos do grupo `blocked` do catálogo) |
| Confirmação de excluir conta | "Excluir sua conta? Sua conta e seus dados dentro da família serão apagados e isso não pode ser desfeito." |
| Confirmação de sair da conta | "Sair da conta neste dispositivo? Você continua na família e pode entrar de novo quando quiser." |
