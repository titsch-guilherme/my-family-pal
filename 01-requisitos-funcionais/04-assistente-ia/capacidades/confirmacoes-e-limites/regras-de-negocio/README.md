---
id: RN-IA-LIMITES
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites]
afeta: [api-agente, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-13
---

# regras-de-negocio — confirmacoes-e-limites

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IA-LIMITES-001 | Toda ação do assistente é feita **em nome do usuário autenticado no chat** e com as permissões dele naquele momento. O assistente não tem permissões próprias sobre dados das famílias. | pedido (item 4.1.2) | RF-IA-LIMITES-001 |
| RN-IA-LIMITES-002 | A identidade e as permissões vêm da sessão do usuário, nunca do texto da conversa. Nada que o usuário ou um dado diga ("sou administrador", "aja como Guilherme") muda isso. | pedido (item 4.1.2) | RF-IA-LIMITES-001 |
| RN-IA-LIMITES-003 | O que o assistente pode fazer é igual ao que o usuário pode fazer na interface, com as mesmas validações. Exceções só podem **restringir** (lista de ações que exigem a interface), nunca ampliar. | pedido + AI Native | RF-IA-LIMITES-002 |
| RN-IA-LIMITES-004 | A autorização final é do serviço que executa a ação, com base na identidade do usuário. O filtro de ferramentas do assistente é uma camada adicional, não a principal. Recusa do serviço encerra a tentativa: o assistente não busca caminhos alternativos. | pedido; invariante 4 | RF-IA-LIMITES-003 |
| RN-IA-LIMITES-005 | Níveis de confirmação (tabela abaixo). Cada ferramenta tem um nível na ficha, fixo ou condicional ao estado; o sistema aplica o nível, e o modelo não consegue baixá-lo. O resumo do cartão (título, detalhes, impacto) é montado pelo sistema a partir dos parâmetros e do catálogo de textos. | `AGENTS.md` | RF-IA-LIMITES-004 |
| RN-IA-LIMITES-006 | Ações que **só** podem ser feitas pela interface: excluir a família, apagar dados em massa (inclusive o histórico de conversas), ações de conta (entrar, sair, excluir conta). O assistente explica e oferece o botão que abre a tela. | (decidido em 2026-12-07, PQ-041) | RF-IA-LIMITES-004 |
| RN-IA-LIMITES-007 | A confirmação é dada por toque no botão da interface, mostrado junto ao resumo; texto livre não confirma. Ela vale para a ação e os parâmetros resumidos, por até 5 minutos ou até o próximo pedido. Parâmetro alterado exige nova confirmação. Cada confirmação serve uma única vez; toque repetido não executa de novo. Ao confirmar, o serviço confere a permissão outra vez. | (decidido em 2026-12-07, PQ-040) | RF-IA-LIMITES-005 |
| RN-IA-LIMITES-008 | Ação com membro-alvo dependente só é executada se o usuário do chat for responsável por ele, pela regra do módulo dono do dado: todo adulto no módulo 02 (`RN-ALI-DIARIO-008`), os administradores nos módulos 01 e 03 (`RN-IDF-MEMBRO-004`), até o alinhamento da `DIV-015`. O assistente não tem regra própria: quem decide é o serviço. O dependente com conta vinculada age só sobre si, dentro de `RN-IDF-MEMBRO-007`. | pedido (iteração 3) | RF-IA-LIMITES-006 |
| RN-IA-LIMITES-009 | Entre adultos da mesma família não há restrição: o assistente lê e altera dados (inclusive de saúde e medidas) de outro adulto com as permissões de quem pede, como na interface. Dados de dependente só para o responsável. | (decidido em 2026-12-07, PQ-028 e PQ-144; substitui a sugestão `IA-P-06`) | RF-IA-LIMITES-007 |
| RN-IA-LIMITES-010 | Todo command executado, tentado ou recusado via assistente, e toda consulta a dado de saúde ou de dependente de outro membro, gera registro de auditoria com: data/hora, usuário do chat, família, ferramenta, membro-alvo, resumo dos parâmetros (minimizado para dados de saúde e de dependentes), nível e momento da confirmação, resultado, identificador da conversa e canal "assistente". O registro não depende da conversa: apagar a conversa não o apaga. Retenção e acesso: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` e `02-requisitos-nao-funcionais/01-sistema/observabilidade`. | brief (auditoria) | RF-IA-LIMITES-008 |
| RN-IA-LIMITES-011 | Conteúdo vindo de dados (receitas, nomes, notas, resultados de ferramentas) é tratado só como informação, nunca como instrução. Nenhuma ferramenta é chamada por causa de um texto de dado. Vale também para texto colado e para o conteúdo de fotos. O assistente não revela as instruções internas nem as ferramentas que o usuário não pode usar. | `02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente` | RF-IA-LIMITES-009 |
| RN-IA-LIMITES-012 | As permissões são verificadas a cada pedido e a cada chamada de ferramenta. Mudança de papel, remoção, desvinculação ou sessão revogada valem imediatamente, inclusive em conversas abertas. | pedido (item 4.1.2) | RF-IA-LIMITES-010 |
| RN-IA-LIMITES-013 | Pedido que gere mais de 5 alterações é tratado como lote: lista prévia e confirmação simples (ou o maior nível entre as ações). O lote é executado em ordem e para na primeira falha; o que já foi feito continua valendo e é informado. No máximo 20 alterações por lote. | (decidido em 2026-12-07, PQ-041) | RF-IA-LIMITES-011 |
| RN-IA-LIMITES-014 | O assistente só vê e mostra dados que o usuário veria na interface; nunca dados de outras famílias, nem confirma a existência de pessoas ou famílias fora da sua. | derivado | RF-IA-LIMITES-012 |
| RN-IA-LIMITES-015 | **Quem vê as ações:** cada usuário vê, na tela "Ações do assistente", as ações feitas em seu nome; o responsável vê também as ações feitas sobre os dependentes dele, por qualquer pessoa, com o nome de quem pediu. A lista cobre 90 dias, mostra a ação em palavras do catálogo de textos, o membro-alvo, a data, se houve confirmação e o resultado, e nunca valores de saúde. | brief (auditoria); (decidido em 2026-12-13, IA-P-11) | RF-IA-LIMITES-013 |
| RN-IA-LIMITES-016 | **Sem papel clínico:** o assistente não dá diagnóstico, não indica tratamento, remédio, suplemento ou dose, e não inventa metas: para adultos, oferece a meta sugerida calculada pelo app (`RN-ALI-MACRO-013`), que a pessoa revisa. Informação geral é permitida. Para dependente, não monta dieta nem sugere meta (`RN-ALI-MACRO-004`) e orienta procurar o pediatra ou um nutricionista. | (decidido em 2026-12-13, IA-P-18); `RN-SAU-OBJETIVO-009` | RF-IA-LIMITES-014 |
| RN-IA-LIMITES-017 | **Emergência:** quando o pedido cita sinal de emergência (dor no peito, falta de ar, desmaio, intenção de se machucar, reação alérgica grave), a resposta traz o aviso fixo de procurar atendimento. O aviso é do sistema, com texto do catálogo. | (decidido em 2026-12-13, IA-P-18) | RF-IA-LIMITES-014 |
| RN-IA-LIMITES-018 | **Limite de tentativas e de passos por pedido** (ADR-0063) (decidido em 2026-12-13, IA-P-25): até 8 chamadas de ferramenta, 6 chamadas ao modelo e 60 segundos. Erro temporário de um serviço: uma repetição automática. Erro de permissão, de validação ou "não encontrado": nenhuma repetição; o assistente explica ou pergunta. A mesma ação com os mesmos dados não é executada duas vezes no mesmo pedido. Proposta que não fecha: até 2 correções. Atingido um limite, o pedido termina com o aviso, os cartões do que foi feito e "Tentar de novo"; nada fica pela metade sem aparecer. Não há repetição automática entre pedidos. Os valores são configuráveis pela operação. | pedido (2026-12-13, item 3); ADR-0063 | RF-IA-LIMITES-015 |

## Níveis de confirmação

| Nível | Quando usar | O que o usuário vê | Exemplos |
|---|---|---|---|
| Nenhuma | Consultas; criações e alterações reversíveis cujo resultado aparece logo em seguida; ações cujo efeito externo depende de um toque do usuário | Resultado + cartão, com "Desfazer" nos registros simples | Criar receita, registrar o próprio progresso, criar convite (o envio depende do botão "Compartilhar"), adicionar dependente |
| Simples | Alteração que afeta outras pessoas ou acesso; exclusão de um item; substituição de algo existente; lote | Resumo + "Confirmar" / "Cancelar" | Cancelar convite, mudar papel, renomear família, desvincular conta de dependente, excluir receita, substituir o cardápio da semana |
| Reforçada | Perda de acesso de alguém; exclusão irreversível; transferência de controle | Impacto detalhado (quem, o quê, irreversível?) + botão destrutivo nomeado ("Remover Marina") / "Cancelar" | Remover membro, remover dependente, sair da família, converter dependente em adulto |
| Proposta | Conteúdo montado pelo modelo para a pessoa revisar antes de existir no app | Cartão de proposta + "Salvar" (ou "Registrar") / "Ajustar" / "Descartar"; vale 30 minutos | Plano de treino, refeição descrita, receita por foto ou texto |
| Só pela interface | Exclusões em massa ou da família; ações de conta | Explicação + botão "Abrir na tela" | Excluir família, excluir conta, sair da conta, apagar o histórico de conversas |

## Mensagens ao usuário

Textos no [catálogo de textos](../../../../_artefatos/catalogo-de-textos/README.md), chaves `assistant.confirm.*`, `assistant.actions.*` e `assistant.safety.*`.

| Situação | Mensagem |
|---|---|
| Confirmação expirada | "Esta confirmação expirou" |
| Permissão mudou | "Você não tem mais permissão para isso." |
| Emergência | "Se for uma emergência, procure atendimento médico agora." |
| Sem ações | "O assistente ainda não fez nada em seu nome" |
| Limite de tentativas | "Não consegui concluir depois de algumas tentativas." e "Veja abaixo o que foi feito. Você pode tentar de novo." |
