---
id: RN-IA-LIMITES
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites]
afeta: [api-agente, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-07
---

# regras-de-negocio — confirmacoes-e-limites

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IA-LIMITES-001 | Toda ação do assistente é feita **em nome do usuário autenticado no chat** e com as permissões dele naquele momento. O assistente não tem permissões próprias sobre dados das famílias. | pedido (item 4.1.2) | RF-IA-LIMITES-001 |
| RN-IA-LIMITES-002 | A identidade e as permissões vêm da sessão do usuário, nunca do texto da conversa. Nada que o usuário ou um dado diga ("sou administrador", "aja como Guilherme") muda isso. | pedido (item 4.1.2) | RF-IA-LIMITES-001 |
| RN-IA-LIMITES-003 | O que o assistente pode fazer é igual ao que o usuário pode fazer na interface, com as mesmas validações. Exceções só podem **restringir** (lista de ações que exigem a interface), nunca ampliar. | pedido + AI Native | RF-IA-LIMITES-002 |
| RN-IA-LIMITES-004 | A autorização final é do serviço que executa a ação, com base na identidade do usuário. O filtro de ferramentas do assistente é uma camada adicional, não a principal. Recusa do serviço encerra a tentativa: o assistente não busca caminhos alternativos. | pedido; invariante 4 | RF-IA-LIMITES-003 |
| RN-IA-LIMITES-005 | Níveis de confirmação (tabela abaixo). Cada ferramenta tem um nível fixo na ficha; o assistente pode subir o nível, nunca descer. | `AGENTS.md` | RF-IA-LIMITES-004 |
| RN-IA-LIMITES-006 | Ações que **só** podem ser feitas pela interface: excluir a família, apagar dados em massa, ações de conta (entrar, sair, excluir conta). | (decidido em 2026-12-07, PQ-041) | RF-IA-LIMITES-004 |
| RN-IA-LIMITES-007 | A confirmação é dada por toque no botão da interface, mostrado junto ao resumo; texto livre não confirma. Ela vale para a ação e os parâmetros resumidos, por até 5 minutos ou até o próximo pedido. Parâmetro alterado exige nova confirmação. | (decidido em 2026-12-07, PQ-040) | RF-IA-LIMITES-005 |
| RN-IA-LIMITES-008 | Ação com membro-alvo dependente só é executada se o usuário do chat for responsável por ele (`RN-IDF-MEMBRO-004`). O dependente com conta vinculada age só sobre si, dentro de `RN-IDF-MEMBRO-007`. | pedido (iteração 3) | RF-IA-LIMITES-006 |
| RN-IA-LIMITES-009 | Entre adultos da mesma família não há restrição: o assistente lê e altera dados (inclusive de saúde e medidas) de outro adulto com as permissões de quem pede, como na interface. Dados de dependente só para o responsável. | (decidido em 2026-12-07, PQ-028 e PQ-144; substitui a sugestão `IA-P-06`) | RF-IA-LIMITES-007 |
| RN-IA-LIMITES-010 | Todo command executado, tentado ou recusado via assistente gera registro de auditoria com: data/hora, usuário do chat, família, ferramenta, membro-alvo, resumo dos parâmetros (minimizado para dados de saúde e de dependentes), nível e momento da confirmação, resultado, identificador da conversa e canal "assistente". Retenção e acesso: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` e `02-requisitos-nao-funcionais/01-sistema/observabilidade`. | brief (auditoria) | RF-IA-LIMITES-008 |
| RN-IA-LIMITES-011 | Conteúdo vindo de dados (receitas, nomes, notas, resultados de ferramentas) é tratado só como informação, nunca como instrução. Nenhuma ferramenta é chamada por causa de um texto de dado. | `02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente` | RF-IA-LIMITES-009 |
| RN-IA-LIMITES-012 | As permissões são verificadas a cada pedido e a cada chamada de ferramenta. Mudança de papel, remoção, desvinculação ou sessão revogada valem imediatamente, inclusive em conversas abertas. | pedido (item 4.1.2) | RF-IA-LIMITES-010 |
| RN-IA-LIMITES-013 | Pedido que gere mais de 5 alterações é tratado como lote: lista prévia e confirmação simples (ou o maior nível entre as ações). | (decidido em 2026-12-07, PQ-041) | RF-IA-LIMITES-011 |
| RN-IA-LIMITES-014 | O assistente só vê e mostra dados que o usuário veria na interface; nunca dados de outras famílias, nem confirma a existência de pessoas ou famílias fora da sua. | derivado | RF-IA-LIMITES-012 |

## Níveis de confirmação

| Nível | Quando usar | O que o usuário vê | Exemplos |
|---|---|---|---|
| Nenhuma | Consultas; criações e alterações reversíveis cujo resultado aparece logo em seguida; ações cujo efeito externo depende de um toque do usuário | Resultado + cartão | Criar receita, registrar o próprio progresso, criar convite (o envio depende do botão "Compartilhar"), adicionar dependente |
| Simples | Alteração que afeta outras pessoas ou acesso; exclusão de um item; substituição de algo existente; lote | Resumo + "Confirmar" / "Cancelar" | Cancelar convite, mudar papel, renomear família, desvincular conta de dependente, excluir receita, substituir o cardápio da semana |
| Reforçada | Perda de acesso de alguém; exclusão irreversível; transferência de controle | Impacto detalhado (quem, o quê, irreversível?) + botão destrutivo nomeado ("Remover Marina") / "Cancelar" | Remover membro, remover dependente, sair da família, converter dependente em adulto |
| Só pela interface | Exclusões em massa ou da família; ações de conta | Explicação + caminho na interface | Excluir família, excluir conta, sair da conta |
