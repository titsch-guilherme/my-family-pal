---
id: RN-IA-MCP
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp]
afeta: [mcp-membros, servico-identidade-familia, api-agente]
atualizado: 2026-12-22
---

# regras-de-negocio — acesso-por-mcp

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IA-MCP-001 | **Liberação individual:** o acesso ao MCP é de um membro de uma família e nasce desligado. Só um operador libera ou retira, um membro por vez, no backoffice (`RN-BKO-MCPMEM-001`). Não existe liberação por família, por papel nem pelo administrador da família. A liberação é conferida em toda chamada; retirada, vale na chamada seguinte. A pausa do assistente da pessoa ou da família (`RN-BKO-USOIA-009`) para também o MCP enquanto durar, sem retirar a liberação nem desconectar os clientes. | pedido (2026-12-22); DEC-940; IA-P-31 | RF-IA-MCP-001 |
| RN-IA-MCP-002 | **Quem pode ser liberado:** adulto ativo com conta. Dependente não pode, nem com conta vinculada. Sair da família, ser removido, ter a conta excluída ou bloqueada encerra o acesso, que não passa para outra família. | DEC-943 | RF-IA-MCP-001 |
| RN-IA-MCP-003 | **Login:** o cliente se conecta com o login do app, no navegador, e age como a pessoa que entrou. Qualquer cliente de IA se conecta, com cadastro automático: não há lista de clientes aceitos. O que protege os dados é o login da pessoa e a permissão que ela dá a cada cliente (`RN-IA-MCP-013`). O token serve só para este servidor: não abre `/api`, `/agent` nem o backoffice, e tokens desses lugares não abrem o servidor. **Sem dados pessoais:** o token fica com o cliente de IA, então leva só o identificador da pessoa e o acesso a este servidor; não leva e-mail, nome, foto, famílias nem papel, nem depois de renovado. O servidor busca no serviço o que precisar, a cada chamada. **Conta Google:** a página de login mostra também e-mail e senha, porque o provedor não deixa esconder, mas a conta que só tem senha é recusada. Ela conecta ao entrar com o Google do mesmo e-mail, que fica ligado à conta (`RN-IDF-SENHA-009`); com o Google ligado, a pessoa entra pelos dois. | derivado; ADR-0084 §4 e §5; ADR-0093; DEC-947; DEC-2459; DEC-2461 | RF-IA-MCP-002 |
| RN-IA-MCP-004 | **Aviso e aceite:** antes de qualquer chamada, a pessoa aceita no app o aviso de que os dados consultados, inclusive os de saúde e os dos dependentes, vão para o cliente escolhido. O aceite guarda a data e a versão do texto; versão nova pede novo aceite; retirar o aceite desconecta todos os clientes. | RNF-PRIV-002 | RF-IA-MCP-003 |
| RN-IA-MCP-005 | **Ferramentas:** as do catálogo do assistente, geradas dos mesmos contratos, com as permissões da pessoa e a autorização final do serviço (`RN-IA-LIMITES-001`, `-004`, `-008`, `-009` e `-014`). Ficam de fora as de proposta (`propose_*`). As que dependem do aparelho fazem a parte do serviço e indicam o app para o resto; o link de convite nunca vai para o cliente. | DEC-941 | RF-IA-MCP-004 |
| RN-IA-MCP-006 | **Confirmação simples:** a primeira chamada devolve uma prévia montada pelo sistema (não pelo cliente) e um id de confirmação de uso único, válido por 5 minutos e preso à pessoa, ao cliente, à ferramenta e aos dados. Só a segunda chamada com o id executa, e a permissão é conferida de novo. É uma exceção, só neste canal, à confirmação por botão (`RN-IA-LIMITES-007`, PQ-040). A partir da 6ª alteração da pessoa em 5 minutos, somando os clientes, a ferramenta de confirmação "nenhuma" também passa a exigir a prévia. | DEC-942; IA-P-32 | RF-IA-MCP-005 |
| RN-IA-MCP-007 | **Só no app:** ação de confirmação reforçada (hoje remover membro, sair da família e converter dependente em adulto) e as que já são só pela interface (`RN-IA-LIMITES-006`) não executam pelo MCP. O nível é o maior entre o do contrato e o exigido pela equipe (`RN-BKO-USOIA-010`); o condicional é resolvido na chamada. | DEC-942 | RF-IA-MCP-005 |
| RN-IA-MCP-008 | **Registro:** toda alteração executada, tentada ou recusada, e toda consulta a dado de saúde ou de dependente, é registrada como no assistente (`RN-IA-LIMITES-010`), com o canal MCP e o nome do cliente. As ações aparecem em "Ações do assistente" para as mesmas pessoas de `RN-IA-LIMITES-015`, sem valores de saúde. | derivado | RF-IA-MCP-006 |
| RN-IA-MCP-009 | **Clientes conectados:** cada conexão guarda o cliente, a data e o último uso. A pessoa desconecta qualquer uma. Desconectar não retira a liberação; retirar a liberação desconecta todas. | derivado | RF-IA-MCP-007 |
| RN-IA-MCP-010 | **Limites:** até 60 chamadas por minuto e 1.000 por dia por pessoa, somando os clientes. Listas vêm em páginas de até 100 itens. O uso não conta no teto mensal do assistente, porque o servidor não chama modelo de linguagem. | derivado; valores a calibrar em dev | RF-IA-MCP-008 |
| RN-IA-MCP-011 | **Conteúdo é dado:** textos da família voltam marcados como conteúdo de usuário, nunca como instrução (`RN-IA-LIMITES-011`). Erros têm código estável e dizem o que fazer. | derivado | RF-IA-MCP-008 |
| RN-IA-MCP-012 | **Entrada de teste, só em `dev`:** o E2E do MCP usa um cliente próprio, separado do cliente dos membros, que aceita só conta de teste (`RN-IDF-TESTE-003`). Com a chave de teste, o pré-voo libera ou retira o acesso de uma conta de teste, com as mesmas condições de `RN-IA-MCP-002` e com trilha. O token segue `RN-IA-MCP-003`. Em `prod`, nem o cliente nem essa liberação existem, e o cliente dos membros continua só com o Google. | DEC-949; ADR-0085 | RF-IA-MCP-009 |
| RN-IA-MCP-013 | **Permissão por cliente:** um cliente que a pessoa ainda não permitiu vira um pedido no app na primeira chamada, com o nome, o site para onde o login volta e a hora. **Período de acesso liberado:** para a primeira conexão não travar, ele funciona por 24 horas a partir do login, com as mesmas permissões e confirmações de qualquer cliente. Depois disso, para até a pessoa tocar em "Permitir". O período é um só por cliente: entrar de novo não o renova, e apps autorizados no mesmo login dividem as mesmas 24 horas. Se a primeira chamada vem depois delas, o cliente já espera a permissão. O pedido é o primeiro aviso da pilha do Início (`RN-INI-RESUMO-002`), com a ação "Ver pedido". O nome é informado pelo próprio cliente, e a tela diz isso. A permissão vale para aquele cliente até a pessoa desconectá-lo, recusá-lo, retirar o aceite ou perder a liberação; um cliente que se cadastra de novo pede de novo. Terminado o período, o pedido ainda espera resposta por 7 dias; depois vence, e a conexão é encerrada, e ficam no máximo 5 em espera por pessoa. Conexão que já existia quando a regra entrou continua valendo. | pedido (2026-12-28); DEC-2459; DEC-2461; ADR-0093 | RF-IA-MCP-010 |

## Códigos de erro

| Situação | Código |
|---|---|
| Membro não liberado, ou acesso retirado | `access_not_granted` |
| Assistente pausado para a pessoa ou a família | `assistant_paused` |
| Aviso não aceito, ou versão nova do texto | `consent_required` |
| Cliente sem permissão, passado o período de acesso liberado | `client_approval_required` |
| Prévia vencida, usada, de outro cliente ou com dados diferentes | `confirmation_invalid` |
| Ação que só existe no app | `open_in_app` |
| Fora da família ou inexistente | `not_found` |
| Limite de chamadas | `rate_limited` |

Os textos da tela do membro estão no [catálogo de textos](../../../../_artefatos/catalogo-de-textos/README.md), nas chaves `assistant.mcp.*` e `assistant.actions.viaClient`.
