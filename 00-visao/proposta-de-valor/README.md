---
id: VIS-PROPOSTA-DE-VALOR
status: aprovado
deriva_de: [00-visao/README.md, 98-prompt/2026-12-07-001-initial-review.md]
afeta: [01-requisitos-funcionais, 02-requisitos-nao-funcionais, 05-design]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Proposta de valor

Por que o My Family Pal existe, para quem, e o que ele promete. Vocabulário em [`glossario`](../glossario/README.md).

## 1. Problema

A administração de uma casa é um trabalho contínuo e quase sempre invisível: decidir o que a família vai comer na semana, acompanhar a saúde e os treinos de cada um, lembrar consultas, remédios e compromissos, dividir as tarefas domésticas, acompanhar os estudos dos filhos e controlar o dinheiro.

Hoje esse trabalho está **espalhado em muitas fontes**:

| Onde está hoje | O que acontece |
|---|---|
| Agenda pessoal de cada um | Compromissos da família não aparecem para todos; conflitos são descobertos tarde. |
| Grupos de mensagem | Combinados se perdem no meio da conversa; ninguém sabe o que ficou decidido. |
| Aplicativos isolados de dieta, treino, remédios ou finanças | Cada um pensa só no indivíduo; nenhum enxerga a família inteira. |
| Planilhas, anotações e papel na geladeira | Dependem de uma pessoa manter tudo atualizado. |
| Memória de quem organiza a casa | Sobrecarga mental concentrada em uma pessoa. |

**Declaração do problema (rascunho a validar):** quem organiza uma casa precisa consultar e manter várias fontes desconectadas para planejar e acompanhar a rotina da família, e nenhuma delas trata a família como unidade. O resultado é retrabalho, esquecimento e sobrecarga concentrada em uma pessoa.

Os dois primeiros recortes do problema, escolhidos para começar:

- **Alimentação:** montar um cardápio semanal que sirva para todos, com as receitas que a família já faz, respeitando as metas de macronutrientes de quem tem meta e as restrições de quem come junto (como uma criança pequena), é trabalhoso e normalmente feito "de cabeça". Em muitas casas a rotina também aproveita sobras, por exemplo a janta de hoje como almoço de amanhã (tratado como feature de backlog: copiar refeição ou cardápio anterior).
- **Saúde e exercícios:** treinos, objetivos e registros de peso e medidas ficam em aplicativos individuais, sem ligação com a rotina da casa. Quem planeja o treino de outra pessoa da família (como o Guilherme faz com a Jessica) hoje precisa de anotações à parte; no produto, qualquer adulto da família pode fazê-lo.

## 2. Público e contexto de uso

| Quem | Papel na família | Contexto |
|---|---|---|
| Organizador(a) da casa | Cria a família, convida, planeja a semana, gerencia os dependentes (Guilherme, VIS-PER-01) | Usa no celular ao longo do dia e em um momento de planejamento semanal |
| Adultos participantes | Seguem o plano, registram o próprio progresso, contribuem com receitas e tarefas (Jessica, VIS-PER-02) | Uso curto e frequente, muitas vezes pelo assistente |
| Dependentes | Têm perfil gerenciado pelo responsável; podem ou não ter conta Google (Maya, VIS-PER-03) | Normalmente não usam o app no início; o responsável registra por eles |
| Adolescentes com conta própria | Acompanham o próprio perfil, ainda gerenciado por um responsável (arquétipo Theo, VIS-PER-04) | Uso no próprio celular, com autonomia parcial |

Detalhes em [`personas-e-jornadas`](../personas-e-jornadas/README.md). A família-alvo inicial é a do responsável pelo produto: dois adultos com metas calóricas bem diferentes (cerca de 2.800 kcal e 1.500 a 1.800 kcal) e uma criança de 2 anos e meio que come a mesma comida com restrições, moradores dos EUA e falantes de português. Esse perfil mostra que o valor do cardápio único está em **atender metas muito diferentes com a mesma refeição**. O público-alvo são famílias com crianças que precisam de uma gestão mais ativa da casa, com EUA como mercado primário e Brasil como secundário, em inglês e português desde o início (`VIS-PQ-01` e `VIS-PQ-04`, respondidas em 2026-12-07; ver [`00-visao/README.md`](../README.md#perguntas-em-aberto)).

## 3. Proposta de valor em uma frase

> **O My Family Pal é o lugar único onde a família planeja e acompanha tudo o que a casa precisa, com um assistente que faz por você o que você faria nas telas.**

Versão curta para comunicação (rascunho, sujeita à marca em `05-design/marca`): *"A casa toda em um lugar só."*

## 4. Princípios do produto

| ID | Princípio | O que significa | Consequência para os níveis abaixo |
|---|---|---|---|
| VIS-PRI-01 | **Hub único da casa** | Cada informação administrativa da família tem um lugar só. Os módulos se conectam: o que é registrado em um aparece onde faz sentido nos outros. | Novos módulos reutilizam família, membros e assistente; nada de cadastros paralelos. |
| VIS-PRI-02 | **A família é a unidade** | O produto planeja para o grupo (um cardápio semanal único que atende as metas de todos), mas cada membro tem seus próprios objetivos, metas e registros. | Toda capacidade diz o que é da família e o que é do membro. |
| VIS-PRI-03 | **AI Native** | Tudo o que se faz nas telas pode ser feito pelo assistente. O assistente age **com as mesmas permissões de quem conversa com ele**, nunca mais do que isso, e pede confirmação antes de ações sensíveis ou irreversíveis. | Campo "uso via assistente" obrigatório em toda capacidade de `01`. |
| VIS-PRI-04 | **Entrada sem atrito** | Login só com conta Google. Convite é um link compartilhado pelo próprio celular, pelo canal que a pessoa preferir. Quem convida informa só o nome e se o membro é dependente. Dependente entra sem precisar de conta. | Fluxos de entrada curtos; nenhum cadastro além do necessário. |
| VIS-PRI-05 | **Cuidado com o que é sensível** | Saúde, medicação, finanças e dados de dependentes recebem proteção reforçada. Cada pessoa sabe quem vê os seus dados. | Toda capacidade que trate esses dados aponta para [`02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md). |
| VIS-PRI-06 | **Crescer por módulos** | O produto ganha módulos ao longo do tempo sem mudar a forma de usar. Um módulo novo segue a mesma lógica de família, papéis e assistente. | Estrutura módulo > capacidade > funcionalidade em `01`. |
| VIS-PRI-07 | **Quem organiza não carrega tudo sozinho** | O produto distribui o trabalho: tarefas com responsável, rodízio de tarefas domésticas, cada adulto registrando o próprio progresso. | Capacidades preveem atribuição a membros e visão do que cabe a cada um. |

## 5. Diferenciais

| Diferencial | Por que importa | Comparação (genérica) |
|---|---|---|
| **Um só lugar para a casa toda** | Elimina a troca entre várias fontes; a família consulta um lugar. | Aplicativos de dieta, treino, agenda ou finanças resolvem uma parte e ignoram o resto. |
| **Planejamento para a família, não para o indivíduo** | Um cardápio semanal único que equilibra as metas de macros de vários membros ao mesmo tempo. | Aplicativos de nutrição calculam metas de uma pessoa. |
| **Assistente que opera tudo** | Planejar a semana, registrar um treino ou adicionar um membro por conversa, com as permissões de quem pede. | Assistentes genéricos não conhecem os dados da família nem podem agir neles. |
| **Dependentes dentro da família, sem conta** | O responsável cuida do perfil do dependente com autonomia total; conta Google do dependente é opcional. | Muitos produtos exigem conta individual ou ignoram crianças. |
| **Módulos conectados** (hipótese de longo prazo) | Ex.: treino aparece no calendário; medicação gera lembretes; tarefas domésticas são distribuídas entre membros; gastos com alimentação aparecem no orçamento. | Ferramentas isoladas não trocam informação entre si. |

## 6. Fora de escopo

Propostas do que o produto **não** pretende ser. Precisam de confirmação do responsável pelo produto (`status: proposto`).

| O que não somos | Por quê |
|---|---|
| Ferramenta de prescrição médica ou nutricional | O produto organiza e acompanha; não diagnostica, não prescreve dieta nem medicação, não substitui profissionais de saúde. |
| Rede social | Os dados ficam dentro da família; não há perfil público nem feed. |
| Banco ou meio de pagamento | Finanças, quando chegar, é organização e acompanhamento do orçamento da casa, não movimentação de dinheiro. |
| Plataforma escolar | O plano de estudo acompanha a rotina de estudo da família; não substitui o ambiente da escola. |
| Ferramenta de vigilância | O responsável gerencia o perfil do dependente, mas o produto não se propõe a monitorar localização ou comunicações. |
| Produto corporativo ou de equipes | A unidade é a família e a casa, não empresas ou grupos de trabalho. |

## 7. Hipóteses a validar

| ID | Hipótese | Como validar | Fase |
|---|---|---|---|
| VIS-HIP-01 | Quem organiza a casa sente a dor de usar várias fontes e trocaria por um lugar único. | Entrevistas com organizadores(as) de casas; contagem de ferramentas usadas hoje. | 0 |
| VIS-HIP-02 | Um cardápio semanal único que atende as metas de vários membros é valioso o bastante para a família planejar toda semana. | Uso semanal recorrente do cardápio nas primeiras famílias (fase 1). | 1 |
| VIS-HIP-03 | A família aceita cadastrar suas receitas para que o planejamento use o catálogo dela. | Quantidade de receitas cadastradas por família nas primeiras semanas. | 1 |
| VIS-HIP-04 | Adultos registram o próprio progresso se for rápido (ex.: pelo assistente). | Proporção de registros feitos pelo assistente vs telas; frequência de registro. | 2 |
| VIS-HIP-05 | O assistente é usado para ações do dia a dia, não só para perguntas. | Proporção de ações concluídas via assistente sobre o total de ações. | 0 a 2 |
| VIS-HIP-06 | Convite por link compartilhado pelo próprio celular gera adesão maior que convites por canal fixo. | Taxa de aceite dos convites enviados. | 0 |
| VIS-HIP-07 | Perfis gerenciados de dependentes (sem conta) atendem às famílias com crianças. | Proporção de famílias com perfil gerenciado; pedidos de suporte sobre dependentes. | 0 |
| VIS-HIP-08 | Calendário, tarefas, lembretes e tarefas domésticas são os próximos módulos de maior valor depois de alimentação e saúde. | Pesquisa com famílias ativas ao fim da fase 2. | Pós-fase 2 |
| VIS-HIP-09 | Famílias confiam no produto para guardar dados de saúde, medicação e finanças. | Pesquisa de confiança; adesão aos módulos sensíveis. | 2 em diante |

## Perguntas em aberto

| ID | Pergunta |
|---|---|
| VIS-PQ-10 | A frase de proposta de valor e a versão curta estão de acordo com o posicionamento desejado? |
| VIS-PQ-11 | Os itens "fora de escopo" estão confirmados? Em especial: finanças inclui só orçamento e acompanhamento, ou também contas a pagar com integração bancária? |
| VIS-PQ-12 | O módulo de medicação se limita a organizar horários e registrar tomadas, ou deve também guardar receitas médicas e estoque de remédios? |
| VIS-PQ-13 | O plano de estudo é para filhos em idade escolar, para adultos (cursos, idiomas) ou ambos? |

Perguntas gerais (público, modelo de negócio, fontes externas, visibilidade entre adultos) estão em [`00-visao/README.md`](../README.md#perguntas-em-aberto).
