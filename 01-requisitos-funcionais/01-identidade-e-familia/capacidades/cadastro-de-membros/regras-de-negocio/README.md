---
id: RN-IDF-MEMBRO
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros]
afeta: [app-android, app-ios, web-app, api-agente, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-07
---

# regras-de-negocio — cadastro-de-membros

Casa do **modelo do membro** e da **matriz de permissões** do produto. Outros módulos e o assistente apontam para cá.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IDF-MEMBRO-001 | Um membro tem: **nome de exibição**; **tipo** (Adulto ou Menor gerenciado); **papel** (Administrador ou Membro; menor não tem papel administrativo); **status** (Pendente, Ativo ou Removido); **conta Google** (adulto ativo: sempre; menor: Sem conta, Vínculo pendente ou Vinculada). Ver modelo abaixo. | protótipo | todos |
| RN-IDF-MEMBRO-002 | Selos e descrições na lista: adulto ativo → selo **Ativo**, "Conta Google · {papel}"; adulto convidado → **Pendente**, "Convite compartilhado · aguardando" (ou "Convite expirado"); menor → **Menor**, "Menor de idade · gerenciado por você" para quem é responsável por ele e só "Menor de idade" para os demais membros [sugestão IDF-P-07, alinhada ao protótipo `1-auth-e-convite`]. O selo do menor não muda com o vínculo de conta. Rótulos de ação são neutros quanto a gênero (o app não coleta gênero): "Tornar administrador", "Remover papel de administrador". | protótipo | RF-IDF-FAMILIA-002 |
| RN-IDF-MEMBRO-003 | Só administradores adicionam menores. Nome obrigatório (mesma regra de `RN-IDF-CONVITE-002`). O perfil é criado na hora, sem convite e sem conta Google. | pedido (iteração 3); [sugestão IDF-P-08] | RF-IDF-MEMBRO-001 |
| RN-IDF-MEMBRO-004 | **Responsável** por um menor é todo administrador da família. | [sugestão IDF-P-07] | RF-IDF-MEMBRO-003 |
| RN-IDF-MEMBRO-005 | O responsável tem **autonomia total** sobre o perfil e os dados do menor em todos os módulos (metas de macros, participação no cardápio, treinos, objetivos, progresso): cria, altera e exclui sem aprovação do menor, mesmo com conta vinculada. Somente responsáveis agem em nome do menor, inclusive pelo assistente. | pedido (iteração 3) | RF-IDF-MEMBRO-002, -003, -004 |
| RN-IDF-MEMBRO-006 | Menor nunca é administrador e nunca convida, adiciona, remove membros, altera papéis ou renomeia a família. | protótipo; derivado | RF-IDF-MEMBRO-005 |
| RN-IDF-MEMBRO-007 | Menor com conta vinculada: vê os próprios dados e o cardápio da família, registra o próprio progresso; não altera metas, objetivos ou treinos; não vê dados de saúde de outros membros; não sai da família por conta própria. No assistente, as mesmas permissões. | [sugestão IDF-P-09] | RF-IDF-MEMBRO-005 |
| RN-IDF-MEMBRO-008 | O responsável pode desvincular a conta do menor a qualquer momento (confirmação simples). O perfil e os dados permanecem; a conta perde o acesso na próxima requisição e fica sem família. | [sugestão IDF-P-04] | RF-IDF-MEMBRO-006 |
| RN-IDF-MEMBRO-009 | Conversão de menor em adulto: só o responsável, só com conta vinculada, confirmação reforçada, irreversível. Resultado: tipo Adulto, papel Membro, status Ativo; o membro passa a controlar os próprios dados. Não há conversão automática, porque o app não coleta data de nascimento. | [sugestão IDF-P-04] | RF-IDF-MEMBRO-007 |
| RN-IDF-MEMBRO-010 | Nome de exibição: 1 a 60 caracteres. Adulto ativo edita o próprio; o responsável edita o do menor; administrador corrige o nome de um pendente antes do aceite; ninguém edita o nome de outro adulto ativo. | derivado; [sugestão IDF-P-01] | RF-IDF-MEMBRO-009 |
| RN-IDF-MEMBRO-011 | Avatar: foto da conta Google quando houver conta; caso contrário, inicial do nome sobre cor gerada pelo app. | protótipo | RF-IDF-FAMILIA-002, RF-IDF-MEMBRO-008 |
| RN-IDF-MEMBRO-012 | As ações permitidas a cada papel seguem a matriz de permissões abaixo. Dados de saúde de outro **adulto** não são visíveis a administradores por padrão (decisão final dos módulos 02 e 03) [sugestão IDF-P-12]. | pedido (item 4.1.2); sugestões indicadas | RF-IDF-MEMBRO-010 |
| RN-IDF-MEMBRO-013 | A matriz vale para todos os canais (app Android, app iOS, web-app e assistente). A interface esconde o que não é permitido, mas a autoridade final é o serviço que executa a ação, que recusa qualquer ação fora da matriz. | pedido (item 4.1.2) | RF-IDF-MEMBRO-010 |

## Modelo do membro

| Atributo | Valores | Observação |
|---|---|---|
| Nome de exibição | texto, 1 a 60 | Inicial vem do convite ou do cadastro do menor |
| Tipo | Adulto, Menor gerenciado | Conversão Menor → Adulto só por `RN-IDF-MEMBRO-009` |
| Papel | Administrador, Membro | Menor: não se aplica |
| Status | Pendente, Ativo, Removido | Pendente só para adulto convidado; Removido não aparece na lista |
| Conta Google | Adulto: obrigatória quando Ativo. Menor: Sem conta, Vínculo pendente, Vinculada | Uma conta em no máximo uma família (`RN-IDF-FAMILIA-003`) |

## Matriz de permissões

Legenda: ✓ permitido · ✗ não permitido · (s) sugestão a confirmar (pergunta indicada).

| Ação | Administrador | Membro adulto | Menor com conta vinculada |
|---|---|---|---|
| Ver a lista de membros (ativos e menores) | ✓ | ✓ | ✓ (s IDF-P-09) |
| Ver membros pendentes e convites | ✓ | ✗ (s IDF-P-08) | ✗ |
| Convidar adulto; compartilhar de novo, cancelar, gerar novo convite | ✓ | ✗ (s IDF-P-08) | ✗ |
| Adicionar menor | ✓ | ✗ (s IDF-P-08) | ✗ |
| Gerenciar perfil e dados do menor (todos os módulos) | ✓ responsável (s IDF-P-07) | ✗ (s IDF-P-07) | só ver os próprios dados e registrar o próprio progresso (s IDF-P-09) |
| Convite de vínculo, desvincular, converter menor em adulto | ✓ responsável | ✗ | ✗ |
| Promover a administrador / retirar papel | ✓ (s IDF-P-03) | ✗ | ✗ |
| Remover membro | ✓ | ✗ | ✗ |
| Renomear a família | ✓ (s IDF-P-10) | ✗ | ✗ |
| Sair da família | ✓ (exceto último administrador com outros adultos) | ✓ | ✗ (s IDF-P-09) |
| Editar o próprio nome | ✓ | ✓ | ✗ (responsável edita) |
| Gerenciar os próprios dados nos módulos 02 e 03 | ✓ | ✓ | parcial (ver acima) |
| Ver dados de saúde de outro adulto | ✗ (s IDF-P-12) | ✗ (s IDF-P-12) | ✗ |
| Usar o assistente | ✓ | ✓ | ✓ com as mesmas restrições (s IDF-P-09) |
| Sair da conta | ✓ | ✓ | ✓ |

Cada módulo novo deve acrescentar suas ações a esta matriz (ou a uma tabela própria que aponte para cá) e registrar as ferramentas correspondentes em `01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas`.
