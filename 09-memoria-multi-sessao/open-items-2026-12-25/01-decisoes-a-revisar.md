---
status: ativo
atualizado: 2026-12-25
---

# Decisões a revisar pelo Guilherme (2026-12-25)

Tomadas pelo coordenador ou pelas threads, por delegação, enquanto o Guilherme estava fora. Todas já valem; a revisão confirma ou desfaz. A lista saiu dos registros da `main` que ainda dizem "a revisar", cruzados com a memória do projeto.

## Pedem atenção primeiro

| Decisão | Por quê |
|---|---|
| [DEC-1539](../../08-governanca/atas-e-decisoes/decisoes/DEC-1539.md) (responde a [PQ-1530](../../08-governanca/backlog/perguntas/PQ-1530.md)) | No Android e no iPhone, o app começa o treino pedido na conversa. A conversa nativa está sendo construída em cima disso |
| [DEC-1410](../../08-governanca/atas-e-decisoes/decisoes/DEC-1410.md) e [DEC-1412](../../08-governanca/atas-e-decisoes/decisoes/DEC-1412.md) | Dado sensível no backoffice: cópia da revelação em cada módulo e marca de exclusão por 30 dias |
| [DEC-1503](../../08-governanca/atas-e-decisoes/decisoes/DEC-1503.md) a [DEC-1506](../../08-governanca/atas-e-decisoes/decisoes/DEC-1506.md) | O que a trilha guarda quando a equipe altera dados de uma família, e o limite de chamadas por operador |
| [DEC-1711](../../08-governanca/atas-e-decisoes/decisoes/DEC-1711.md) | Contraria uma frase da ADR-0074, que está aprovada |
| [DEC-1180](../../08-governanca/atas-e-decisoes/decisoes/DEC-1180.md), [DEC-1713](../../08-governanca/atas-e-decisoes/decisoes/DEC-1713.md) e [DEC-1901](../../08-governanca/atas-e-decisoes/decisoes/DEC-1901.md) | Exceções de portão em PRs que já entraram (485, 665 e 671) |

## Todas, por assunto

### Exceções de portão ou de CI dadas a um PR

| Decisão | O que diz |
|---|---|
| [DEC-1180](../../08-governanca/atas-e-decisoes/decisoes/DEC-1180.md) | O PR 485 (leitura da própria escrita nos apps) entra com o portão bloqueado por 17 itens de resultado ou captura anteriores à junção com a `main`. Exceção só para este PR. |
| [DEC-1209](../../08-governanca/atas-e-decisoes/decisoes/DEC-1209.md) | Exceção do portão de código para os 4 bloqueios de `RF-BKO-MCP-006`, só no PR 529. |
| [DEC-1327](../../08-governanca/atas-e-decisoes/decisoes/DEC-1327.md) | Exceção à DEC-933 só para o PR 656, que revalida o resumo do treino depois do relógio da série. |
| [DEC-1566](../../08-governanca/atas-e-decisoes/decisoes/DEC-1566.md) | O PR 638 (o Android manda o idioma do app ao gerar o cardápio) entra na `main` antes de o visual das telas do RF-ALI-ALIMENTO-019 chegar a 95% no Android. |
| [DEC-1645](../../08-governanca/atas-e-decisoes/decisoes/DEC-1645.md) | O PR 542 entra com o portão de código bloqueado em 2 casos que dependem de editar tarefa. |
| [DEC-1663](../../08-governanca/atas-e-decisoes/decisoes/DEC-1663.md) | O PR 662 (a tela "Sua conta está bloqueada" no Android, `RF-IDF-AUTH-012`) entra na `main` sem o resultado da suíte Maestro do Android. |
| [DEC-1695](../../08-governanca/atas-e-decisoes/decisoes/DEC-1695.md) | O PR 588 pode usar a `DEC-1655` com o portão N/A nas suítes `web-app/tasks` e `web-app/calendar`. |
| [DEC-1697](../../08-governanca/atas-e-decisoes/decisoes/DEC-1697.md) | O PR 572 entra sem esperar outra CI, com um conflito só de documentação juntado à mão. |
| [DEC-1698](../../08-governanca/atas-e-decisoes/decisoes/DEC-1698.md) | O `RF-INI-ATALHO-001` C03 (Início sem atalhos) fica sem captura no web só nas PRs 1 a 5 do web de tarefas (`DEC-1257`). |
| [DEC-1699](../../08-governanca/atas-e-decisoes/decisoes/DEC-1699.md) | O PR 624 entra sem esperar outra CI, com dois conflitos juntados à mão. |
| [DEC-1702](../../08-governanca/atas-e-decisoes/decisoes/DEC-1702.md) | O PR 632 entra sem esperar outra CI, com conflito só nos arquivos gerados da auditoria do 05. |
| [DEC-1712](../../08-governanca/atas-e-decisoes/decisoes/DEC-1712.md) | O produto de marca entra primeiro no web; Android e iPhone ficam adiados. |
| [DEC-1713](../../08-governanca/atas-e-decisoes/decisoes/DEC-1713.md) | O PR 665 (fonte dos produtos de marca no web) entra com o portão bloqueado por 7 suítes nativas sem resultado. Exceção só para este PR. |
| [DEC-1720](../../08-governanca/atas-e-decisoes/decisoes/DEC-1720.md) | Exceção de aderência visual só para o PR 620 (alimento composto no Android, `RF-ALI-ALIMENTO-018`). |
| [DEC-1730](../../08-governanca/atas-e-decisoes/decisoes/DEC-1730.md) | O PR 598 (padrões de série no iPhone) entra com o portão bloqueado por 4 suítes de aparelho e sem CI nova no último commit. Exceção só para este PR. |
| [DEC-1901](../../08-governanca/atas-e-decisoes/decisoes/DEC-1901.md) | O PR 671 (leitura da alimentação recém-gravada no iPhone) entra com o portão de `f3ff38f04` mais o `swift test` na junção com a `main`. Exceção só para este PR. |

### Backoffice

| Decisão | O que diz |
|---|---|
| [DEC-1404](../../08-governanca/atas-e-decisoes/decisoes/DEC-1404.md) | A linha do tempo tem tabela própria e guarda só o fato. |
| [DEC-1405](../../08-governanca/atas-e-decisoes/decisoes/DEC-1405.md) | Os eventos passam a dizer a conta de quem agiu. |
| [DEC-1406](../../08-governanca/atas-e-decisoes/decisoes/DEC-1406.md) | As ações da equipe vêm da trilha, por um índice por família ou conta. |
| [DEC-1407](../../08-governanca/atas-e-decisoes/decisoes/DEC-1407.md) | O login entra na linha do tempo pelo gatilho de token do Cognito. |
| [DEC-1410](../../08-governanca/atas-e-decisoes/decisoes/DEC-1410.md) | Cada módulo decide sozinho se o dado sensível está revelado. |
| [DEC-1411](../../08-governanca/atas-e-decisoes/decisoes/DEC-1411.md) | A ficha do usuário diz com que a conta entra: Google, e-mail e senha, ou os dois. |
| [DEC-1412](../../08-governanca/atas-e-decisoes/decisoes/DEC-1412.md) | A exclusão de uma família ou conta deixa uma marca na linha do tempo por 30 dias. |
| [DEC-1421](../../08-governanca/atas-e-decisoes/decisoes/DEC-1421.md) | As buscas seguem o que o backoffice muda por uma lista de mudanças na tabela de escrita. |
| [DEC-1422](../../08-governanca/atas-e-decisoes/decisoes/DEC-1422.md) | O lote anda em fatias de 250 linhas, uma de cada vez, e cada linha é resolvida junto com o item. |
| [DEC-1423](../../08-governanca/atas-e-decisoes/decisoes/DEC-1423.md) | Uma correção do catálogo base recalcula os alimentos compostos e as receitas que usam o item lendo a tabela inteira, no máximo a cada minuto. |
| [DEC-1424](../../08-governanca/atas-e-decisoes/decisoes/DEC-1424.md) | Só vira sugestão ao catálogo base o produto com código de barras que o catálogo não tem, e a fila guarda quantas famílias o cadastraram, nunca quais. |
| [DEC-1428](../../08-governanca/atas-e-decisoes/decisoes/DEC-1428.md) | As medidas de um item do catálogo base aceitam o que a carga traz: nome de até 60 caracteres e até 10.000 g. |
| [DEC-1429](../../08-governanca/atas-e-decisoes/decisoes/DEC-1429.md) | O PR 621 (carga em lote do catálogo base) entra com 1.936 linhas de produto, acima do teto de cerca de 1.500 da `DEC-732`. |
| [DEC-1431](../../08-governanca/atas-e-decisoes/decisoes/DEC-1431.md) | A linha do lote e a correção do catálogo base aceitam de volta o nome que o item já tem, com até 200 caracteres; só um nome novo segue o limite de 80. |
| [DEC-1480](../../08-governanca/atas-e-decisoes/decisoes/DEC-1480.md) | Conta bloqueada recebe um só código, `403 account-blocked`, também quando o bloqueio é da família. |
| [DEC-1481](../../08-governanca/atas-e-decisoes/decisoes/DEC-1481.md) | As sessões são encerradas no Cognito antes de o bloqueio ser gravado. |
| [DEC-1482](../../08-governanca/atas-e-decisoes/decisoes/DEC-1482.md) | Quem está bloqueado não exclui a própria conta nem sai da família pelo app. |
| [DEC-1483](../../08-governanca/atas-e-decisoes/decisoes/DEC-1483.md) | Administrador bloqueado não conta como administrador ativo nas ações do backoffice. |
| [DEC-1484](../../08-governanca/atas-e-decisoes/decisoes/DEC-1484.md) | Alimentação, saúde e tarefas recusam quem está bloqueado pelo diretório da família que já guardam. |
| [DEC-1503](../../08-governanca/atas-e-decisoes/decisoes/DEC-1503.md) | Nos commands de gestão do cardápio, receita que não é da família responde 422 com o código do app (`recipe-not-found`). |
| [DEC-1504](../../08-governanca/atas-e-decisoes/decisoes/DEC-1504.md) | Nos commands de gestão sobre a meta e as restrições de um membro, a prévia e a trilha dizem só que campos mudam, nunca o valor antigo ou o novo. |
| [DEC-1505](../../08-governanca/atas-e-decisoes/decisoes/DEC-1505.md) | A regra da DEC-1504 vale também para treinos, plano e objetivos: a prévia e a trilha dizem que campos mudam, nunca o valor. |
| [DEC-1506](../../08-governanca/atas-e-decisoes/decisoes/DEC-1506.md) | O limite de 20 chamadas por segundo e 10.000 por dia é contado por operador numa tabela comum a todos os serviços, dentro do `@mfp/admin-kit`. |

### Assistente

| Decisão | O que diz |
|---|---|
| [DEC-1530](../../08-governanca/atas-e-decisoes/decisoes/DEC-1530.md) | Série registrada pelo assistente: o desfazer depende de onde a sessão vive. |
| [DEC-1531](../../08-governanca/atas-e-decisoes/decisoes/DEC-1531.md) | Cada pedido registra no máximo uma série. |
| [DEC-1532](../../08-governanca/atas-e-decisoes/decisoes/DEC-1532.md) | O web lê a sessão em andamento do serviço de saúde, e não do `GetAssistantStart`. |
| [DEC-1539](../../08-governanca/atas-e-decisoes/decisoes/DEC-1539.md) | No Android e no iOS, o app começa o treino pedido na conversa. |
| [DEC-1540](../../08-governanca/atas-e-decisoes/decisoes/DEC-1540.md) | Quando a resposta do assistente traz cartão de visualização. |
| [DEC-1550](../../08-governanca/atas-e-decisoes/decisoes/DEC-1550.md) | O app diz de que plataforma é o pedido ao assistente, num cabeçalho. |
| [DEC-1551](../../08-governanca/atas-e-decisoes/decisoes/DEC-1551.md) | Pelo assistente, as preferências que mudam são o idioma e as unidades. |
| [DEC-1552](../../08-governanca/atas-e-decisoes/decisoes/DEC-1552.md) | O assistente não troca um convite de vínculo que ainda vale. |
| [DEC-1553](../../08-governanca/atas-e-decisoes/decisoes/DEC-1553.md) | O estado "leitor" do Assistente sai das capturas do web. |

### Alimentação

| Decisão | O que diz |
|---|---|
| [DEC-1563](../../08-governanca/atas-e-decisoes/decisoes/DEC-1563.md) | Os favoritos de alimentos e receitas são da família, não de cada membro. |
| [DEC-1565](../../08-governanca/atas-e-decisoes/decisoes/DEC-1565.md) | O alimento do catálogo base que o gerador põe no cardápio entra com o nome no idioma do app. |
| [DEC-1676](../../08-governanca/atas-e-decisoes/decisoes/DEC-1676.md) | Escolhas de desenho das receitas do app, no serviço e no web. |
| [DEC-1700](../../08-governanca/atas-e-decisoes/decisoes/DEC-1700.md) | Salvar uma receita sem falar da marca "Quantidade flexível" não apaga a marca. |
| [DEC-1701](../../08-governanca/atas-e-decisoes/decisoes/DEC-1701.md) | O caso C06 do ingrediente flexível espera as receitas do app. |
| [DEC-1703](../../08-governanca/atas-e-decisoes/decisoes/DEC-1703.md) | O que conta como ingrediente que serve, no ajuste do cardápio. |
| [DEC-1711](../../08-governanca/atas-e-decisoes/decisoes/DEC-1711.md) | A carga dos produtos de marca roda num workflow manual do GitHub Actions (a ADR-0074 dizia "nunca no pipeline"), numa tabela à parte e com índice próprio em memória. |

### Treino, tarefas e identidade

| Decisão | O que diz |
|---|---|
| [DEC-1257](../../08-governanca/atas-e-decisoes/decisoes/DEC-1257.md) | O web do módulo 08 entra em 5 PRs, e as capturas das telas de Tarefas ficam para o último. |
| [DEC-1258](../../08-governanca/atas-e-decisoes/decisoes/DEC-1258.md) | A suíte `web-app/calendar` fica N/A no portão das cinco PRs do web de tarefas (`DEC-1257`). |
| [DEC-1325](../../08-governanca/atas-e-decisoes/decisoes/DEC-1325.md) | O modo de tempo é do exercício (`timerMode`), não do treino. |
| [DEC-1661](../../08-governanca/atas-e-decisoes/decisoes/DEC-1661.md) | 81 estados dos protótipos do módulo 01 ficam sem captura no roteiro. |
| [DEC-1662](../../08-governanca/atas-e-decisoes/decisoes/DEC-1662.md) | Nove RFs do módulo 01 não pedem captura em uma segunda tela, e o estado `comFamilia` do Login desenha o mesmo que `primeiro`. |

### CI e infraestrutura

| Decisão | O que diz |
|---|---|
| [DEC-1652](../../08-governanca/atas-e-decisoes/decisoes/DEC-1652.md) | Dois runners próprios do GitHub na conta AWS de dev. |
| [DEC-1691](../../08-governanca/atas-e-decisoes/decisoes/DEC-1691.md) | `ci-web-app` e `ci-servicos` rodam num job só cada. |
| [DEC-1692](../../08-governanca/atas-e-decisoes/decisoes/DEC-1692.md) | Mais seis suítes da CI rodam num job só cada. |
| [DEC-1693](../../08-governanca/atas-e-decisoes/decisoes/DEC-1693.md) | Merge novo não cancela a CI em andamento da `main`. |

## Em PR aberto ou em branch, ainda fora da `main`

| Decisão | Onde está | O que diz |
|---|---|---|
| DEC-1490 a 1492 | PR 683 | Exportação dos dados de uma conta: cada serviço grava a sua parte num bucket próprio por 7 dias; as conversas com o assistente vão inteiras no arquivo |
| DEC-1432 | PR 678 | Catálogo e Lotes em dois PRs; o primeiro adia o C02 do RF-BKO-CATBASE-008 no painel |
| DEC-1446 | branch `local/usage-ends` | Fim por data de uma pausa ou exceção gravado na trilha por uma função diária |

## Já respondidas, com o registro desatualizado

A memória do projeto diz que o Guilherme já respondeu a estas em 2026-12-24, mas o arquivo ainda diz "a revisar". Falta só um PR que corrija os registros.

| Decisão | Resposta |
|---|---|
| DEC-1500 e 1501 | Mantidas (13:23 UTC) |
| DEC-1541 | Confirmada (17:20 UTC) |
| DEC-1489, 1533, 1537, 1538, 1560, 1650 e 1660 | Aprovadas (18:27 UTC). A DEC-1538 estava na lista de pendentes do coordenador; confirme se quiser revê-la |
| DEC-1562 e a extensão da DEC-1560 | Aprovadas (20:13 UTC) |

A DEC-1563 foi recusada na primeira forma, às 17:27 UTC. O texto atual já segue a escolha dele (favoritos são da família); o que falta rever são os detalhes que a thread escolheu.

## Perguntas em aberto, com sugestão

| Pergunta | Sugestão |
|---|---|
| Tirar a coluna gerada de requisitos do hash da CAP-IA-FERRAMENTAS? Hoje, todo RF novo que cita uma ferramenta derruba a aprovação da capacidade, sem mudar ferramenta nenhuma | Tirar. A aprovação continuaria cobrindo as ferramentas, quem pode usar e a confirmação de cada uma |
| Contar os `*.generated.ts` (ex.: `catalog.generated.ts`) como arquivo gerado na DEC-1655 e na DEC-1696? O coordenador já tratou assim nos PRs 439, 595 e 610 | Contar |
| Prazo das conversas do assistente enviadas à equipe: 30 dias na ADR-0053, mas o backup guarda por até 35 | Deixar só a tabela `-agente-shared` sem esse backup. Necessário antes de prod |
| Quem da equipe lê essas conversas, e por onde? Hoje ninguém lê | Decidir antes de prod |
| Selo de dieta marcado pela família num produto de marca: mostrar? | Próxima rodada do módulo 02 |
| Orçamento dos runners próprios em janeiro | Decidir com o gasto real de 25/12 |
