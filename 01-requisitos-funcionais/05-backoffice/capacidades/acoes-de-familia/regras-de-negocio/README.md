---
id: RN-BKO-ACAO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia]
afeta: [web-admin-app, servico-identidade-familia]
atualizado: 2026-12-13
---

# regras-de-negocio — acoes-de-familia

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-BKO-ACAO-001 | **Um clique:** cada ação é um botão na ficha; o clique abre uma confirmação junto do botão com o efeito, o motivo (pré-preenchido com o motivo do atendimento, `RN-BKO-VISAO-002`) e "Confirmar". Não há tela intermediária. A mesma tentativa usa a mesma chave de idempotência: clique duplo e nova tentativa nunca repetem o efeito. | pedido (2026-12-13); [sugestão BKO-P-22] | todos |
| RN-BKO-ACAO-002 | **Classes de ação:** reversíveis (bloquear e desbloquear usuário ou família, promover, cancelar convite) oferecem "Desfazer" por 10 segundos; sem desfazer mas sem perda de dados (encerrar sessões, exportar dados) avisam e não pedem passkey; irreversíveis (remover membro, excluir conta) pedem passkey recente (`RN-BKO-ACESSO-005`) e a digitação do nome ou do e-mail do alvo. | [sugestão BKO-P-22] | RF-BKO-ACAO-004 a -006, -008, -009 |
| RN-BKO-ACAO-003 | **Bloqueio:** usuário e família têm os estados Ativo e Bloqueado. Bloquear encerra as sessões, impede novo login e, na família, impede aceitar convites; nenhum dado é alterado. O app mostra a conta bloqueada com o contato do suporte [sugestão BKO-P-23]. Bloquear e desbloquear exigem motivo. | versão de 2026-12-07 | RF-BKO-ACAO-001, -002 |
| RN-BKO-ACAO-004 | **Mesmas regras do módulo 01:** promover, remover membro e excluir conta seguem as regras de família (`RN-IDF-FAMILIA-*`, `RN-IDF-AUTH-010`): dependente não é promovido; o último administrador ativo não é removido nem excluído sem que outro adulto seja promovido antes; remover dependente exclui os dados dele. O operador é o autor (`actor.type = operator`) e a família vê "Equipe My Family Pal" na própria linha do tempo. | `01-identidade-e-familia`; ADR-0061 | RF-BKO-ACAO-005, -006, -008 |
| RN-BKO-ACAO-005 | **Pedidos do titular:** só o Administrador da plataforma exporta dados ou exclui conta; o número do pedido é obrigatório e fica na trilha com a data do pedido e o prazo; a exportação reúne os dados do usuário em todos os serviços num arquivo legível por máquina, disponível por 7 dias só para quem a gerou. | (decidido em 2026-12-07, PQ-030); RNF-PRIV-005, RNF-PRIV-006 | RF-BKO-ACAO-007, -008 |

## Estados

| Estado | Significado | Vai para | Quando |
|---|---|---|---|
| Ativo (usuário ou família) | Acesso normal | Bloqueado | Operador bloqueia (com motivo) |
| Bloqueado | Sem acesso; dados preservados | Ativo | Operador desbloqueia (com motivo) |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Conta bloqueada (no app) | "Sua conta está bloqueada. Fale com support@my-family-pal.com." |
| Falha | "Não foi possível {ação}. Nada foi alterado." |
| Último administrador | "Promova outro adulto antes de remover o último administrador." |
| Convite já aceito | "Este convite já foi aceito." |
| Irreversível | "Esta ação não pode ser desfeita." |
