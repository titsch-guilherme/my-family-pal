---
id: RN-IDF-MEMBRO
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros]
afeta: [app-android, app-ios, web-app, api-agente, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-13
---

# regras-de-negocio — cadastro-de-membros

Casa do **modelo do membro** e da **matriz de permissões** do produto. Outros módulos e o assistente apontam para cá.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IDF-MEMBRO-001 | Um membro tem: **nome de exibição**; **tipo** (Adulto ou Dependente); **papel** (Administrador ou Membro; dependente não tem papel administrativo); **status** (Pendente, Ativo ou Removido); **conta Google** (adulto ativo: sempre; dependente: Sem conta, Vínculo pendente ou Vinculada). Ver modelo abaixo. | protótipo | todos |
| RN-IDF-MEMBRO-002 | Selos e descrições na lista: adulto ativo → selo **Ativo**, "Conta Google · {papel}"; adulto convidado → **Pendente**, "Convite compartilhado · aguardando" (ou "Convite expirado"); dependente → **Dependente**, "Menor de idade · gerenciado por você" para quem é responsável por ele (todo adulto ativo, `RN-IDF-MEMBRO-004`) e só "Menor de idade" para os dependentes com conta vinculada (decidido em 2026-12-07, PQ-025; texto confirmado em 2026-12-08, PQ-139; revisto em 2026-12-13, DIV-015: qualquer adulto gerencia os dependentes, decidido em 2026-12-12 na revisão r01 do 02). O selo do dependente não muda com o vínculo de conta. Rótulos de ação são neutros quanto a gênero (o app não coleta gênero): "Tornar administrador", "Remover papel de administrador". | protótipo | RF-IDF-FAMILIA-002 |
| RN-IDF-MEMBRO-003 | Qualquer adulto ativo da família (administrador ou membro) adiciona dependentes (revisto em 2026-12-13, DIV-015: qualquer adulto gerencia os dependentes, decidido em 2026-12-12 na revisão r01 do 02). Nome obrigatório (mesma regra de `RN-IDF-CONVITE-002`). Ao marcar "É dependente", o app mostra um aviso (disclaimer) sobre dados de dependentes; o texto está a definir com os termos de uso e a política de privacidade (PQ-051). O perfil é criado na hora, sem convite e sem conta Google. | pedido (iteração 3); (decidido em 2026-12-07, PQ-024; revisto em 2026-12-13, DIV-015) | RF-IDF-MEMBRO-001 |
| RN-IDF-MEMBRO-004 | **Responsável** por um dependente é todo **adulto ativo** da família, administrador ou membro (adulto pendente ainda não é). Todos têm os mesmos poderes sobre todos os dependentes: adicionar, gerenciar o perfil e os dados, vínculo e desvínculo de conta, conversão em adulto e remoção (revisto em 2026-12-13, DIV-015: qualquer adulto gerencia os dependentes, decidido em 2026-12-12 na revisão r01 do 02). | (decidido em 2026-12-07, PQ-025; revisto em 2026-12-12, PQ-214) | RF-IDF-MEMBRO-001, -003, -006, -007, RF-IDF-FAMILIA-007 |
| RN-IDF-MEMBRO-005 | O responsável tem **autonomia total** sobre o perfil e os dados do dependente em todos os módulos (metas de macros, participação no cardápio, treinos, objetivos, progresso): cria, altera e exclui sem aprovação do dependente, mesmo com conta vinculada. Somente responsáveis agem em nome do dependente, inclusive pelo assistente. | pedido (iteração 3) | RF-IDF-MEMBRO-002, -003, -004 |
| RN-IDF-MEMBRO-006 | Dependente nunca é administrador e nunca convida, adiciona, remove membros, altera papéis ou renomeia a família. | protótipo; derivado | RF-IDF-MEMBRO-005 |
| RN-IDF-MEMBRO-007 | Dependente com conta vinculada: vê os próprios dados e o cardápio da família, registra o próprio progresso; altera as **próprias** metas, objetivos e treinos (revisto em 2026-12-08, revisão r01); não vê dados de saúde de outros membros; não sai da família por conta própria. No assistente, as mesmas permissões. | (decidido em 2026-12-07, PQ-026) | RF-IDF-MEMBRO-005 |
| RN-IDF-MEMBRO-008 | O responsável pode desvincular a conta do dependente a qualquer momento (confirmação simples). O perfil e os dados permanecem; a conta perde o acesso na próxima requisição e fica sem família. | (decidido em 2026-12-08, PQ-027) | RF-IDF-MEMBRO-006 |
| RN-IDF-MEMBRO-009 | Conversão de dependente em adulto: só o responsável, só com conta vinculada, confirmação reforçada, irreversível. Resultado: tipo Adulto, papel Membro, status Ativo; o membro passa a controlar os próprios dados. Não há conversão automática: o cadastro do membro não coleta data de nascimento, e a data que um adulto informar no perfil de saúde opcional do módulo 03 (`RN-SAU-PROGRESSO-011`; dependentes não têm perfil de saúde) nunca muda o tipo do membro (revisto em 2026-12-13, DIV-012, decidido em 2026-12-12, ALI-P-25). | (decidido em 2026-12-08, PQ-027) | RF-IDF-MEMBRO-007 |
| RN-IDF-MEMBRO-010 | Nome de exibição: 1 a 60 caracteres. Adulto ativo edita o próprio (e só ele; a abertura de edição entre adultos de `RN-IDF-MEMBRO-012` vale para os dados dos módulos, não para a identidade da conta); o responsável (qualquer adulto ativo) edita o do dependente; administrador corrige o nome de um pendente antes do aceite; ninguém edita o nome de outro adulto ativo. | derivado; (decidido em 2026-12-07, PQ-020) | RF-IDF-MEMBRO-009 |
| RN-IDF-MEMBRO-011 | Avatar: foto da conta Google quando houver conta; caso contrário, inicial do nome sobre cor gerada pelo app. | protótipo | RF-IDF-FAMILIA-002, RF-IDF-MEMBRO-008 |
| RN-IDF-MEMBRO-012 | As ações permitidas a cada papel seguem a matriz de permissões abaixo. **Entre adultos não há restrição de visibilidade nem de edição:** todo adulto ativo (administrador ou membro) vê e edita as informações dos outros adultos nos módulos 02 e 03 (metas, cardápio, treinos, objetivos, progresso, medidas), sem delegação nem consentimento por escopo (decidido em 2026-12-07, PQ-028 e PQ-144). Dependentes ficam com os responsáveis, que são todos os adultos ativos (`RN-IDF-MEMBRO-004`). A exceção é a identidade da conta: o nome de exibição e a conta Google de um adulto só ele altera (`RN-IDF-MEMBRO-010`). | pedido (item 4.1.2); (decidido em 2026-12-07, PQ-028) | RF-IDF-MEMBRO-010 |
| RN-IDF-MEMBRO-013 | A matriz vale para todos os canais (app Android, app iOS, web-app e assistente). A interface esconde o que não é permitido, mas a autoridade final é o serviço que executa a ação, que recusa qualquer ação fora da matriz. | pedido (item 4.1.2) | RF-IDF-MEMBRO-010 |

## Modelo do membro

| Atributo | Valores | Observação |
|---|---|---|
| Nome de exibição | texto, 1 a 60 | Inicial vem do convite ou do cadastro do dependente |
| Tipo | Adulto, Dependente | Conversão Dependente → Adulto só por `RN-IDF-MEMBRO-009` |
| Papel | Administrador, Membro | Dependente: não se aplica |
| Status | Pendente, Ativo, Removido | Pendente só para adulto convidado; Removido não aparece na lista |
| Conta Google | Adulto: obrigatória quando Ativo. Dependente: Sem conta, Vínculo pendente, Vinculada | Uma conta em no máximo uma família (`RN-IDF-FAMILIA-003`) |

## Matriz de permissões

Legenda: ✓ permitido · ✗ não permitido · (s) sugestão a confirmar (pergunta indicada) · (PQ-NNN) decidido em 2026-12-07 pela pergunta indicada · (DIV-015) revisto em 2026-12-13: qualquer adulto gerencia os dependentes (decidido em 2026-12-12, revisão r01 do 02, PQ-214).

| Ação | Administrador | Membro adulto | Dependente com conta vinculada |
|---|---|---|---|
| Ver a lista de membros (ativos e dependentes) | ✓ | ✓ | ✓ (PQ-026) |
| Ver membros pendentes e convites | ✓ | ✗ (PQ-024) | ✗ |
| Convidar adulto; compartilhar de novo, cancelar, gerar novo convite | ✓ | ✗ (PQ-024) | ✗ |
| Adicionar dependente | ✓ | ✓ (DIV-015) | ✗ |
| Gerenciar perfil e dados do dependente (todos os módulos) | ✓ responsável (PQ-025) | ✓ responsável (DIV-015) | ver os próprios dados, registrar o próprio progresso e alterar as próprias metas, objetivos e treinos (PQ-026, revisto em 2026-12-08) |
| Convite de vínculo, desvincular, converter dependente em adulto | ✓ responsável | ✓ responsável (DIV-015) | ✗ |
| Promover a administrador / retirar papel | ✓ (PQ-024) | ✗ | ✗ |
| Remover adulto (ativo ou pendente) | ✓ | ✗ | ✗ |
| Remover perfil de dependente | ✓ responsável | ✓ responsável (DIV-015) | ✗ |
| Renomear a família | ✓ (PQ-032) | ✗ | ✗ |
| Sair da família | ✓ (exceto último administrador com outros adultos) | ✓ | ✗ (PQ-026) |
| Editar o próprio nome | ✓ | ✓ | ✗ (responsável edita) |
| Gerenciar os próprios dados nos módulos 02 e 03 | ✓ | ✓ | parcial (ver acima) |
| Ver e editar dados de outro adulto nos módulos 02 e 03 (metas, cardápio, treinos, objetivos, progresso, medidas) | ✓ (PQ-028) | ✓ (PQ-028) | ✗ |
| Usar o assistente | ✓ | ✓ | ✓ com as mesmas restrições (PQ-026) |
| Sair da conta | ✓ | ✓ | ✓ |
| Excluir a própria conta (exclui também os dados do usuário na família; `RN-IDF-AUTH-010`) | ✓ (PQ-030) | ✓ (PQ-030) | ✗ (o responsável cuida do perfil) |

Cada módulo novo deve acrescentar suas ações a esta matriz (ou a uma tabela própria que aponte para cá) e registrar as ferramentas correspondentes em `01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas`.
