---
id: VIS-PERSONAS-E-JORNADAS
status: aprovado
deriva_de: [00-visao/proposta-de-valor/README.md, 00-visao/glossario/README.md, 05-design/telas/identidade-e-familia.md]
afeta: [01-requisitos-funcionais, 05-design]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Personas e jornadas

Quem usa o My Family Pal, em que momento e como. As três personas principais são a **família do responsável pelo produto** (Guilherme, Jessica e Maya), descritas a partir da rotina real deles; é a família-alvo inicial e o primeiro caso real do público-alvo: famílias com crianças que precisam de uma gestão mais ativa, com EUA como mercado primário e Brasil como secundário (`VIS-PQ-01`, respondida em 2026-12-07). Como são uma única família, elas precisam ser complementadas com entrevistas com outras famílias (`VIS-HIP-01`) antes de generalizar requisitos. Termos em [`glossario`](../glossario/README.md).

**Contexto da família:** moram nos EUA; o idioma da casa é o português; a Jessica apresenta o inglês à Maya aos poucos. O cardápio e o planejamento são **da família**, mas os objetivos de saúde são **de cada membro**, o que torna esta família um bom caso para o princípio VIS-PRI-02.

## 1. Personas

### VIS-PER-01 — Guilherme, gestor da alimentação e dos treinos da família

| | |
|---|---|
| Quem é | Homem, 34 anos. Trabalha fora 40 horas por semana. Faz academia e natação. Consumo calórico elevado, em torno de 2.800 kcal por dia. |
| Papel na família | Cria a família, é **administrador** e **responsável** pela Maya. Também é quem planeja a dieta e os treinos da Jessica; como todo adulto, pode gerenciar a família como um todo (ver [decisões](#decisões-do-responsável-pelo-produto-2026-12-07)). |
| Responsabilidades em casa | Gestão da alimentação da família; compras da semana; planejamento das refeições; preparo da comida, sempre à noite, na janta. |
| Rotina alimentar | Cozinha **só duas vezes por dia**: um café da manhã de preparo rápido e a janta. O almoço do dia seguinte é sempre a sobra da janta do dia anterior (a replicação de refeições anteriores é feature de backlog, ver [decisões](#decisões-do-responsável-pelo-produto-2026-12-07)). |
| Objetivos | Planejar a semana de refeições e as compras em um só lugar; garantir que cada pessoa da casa atinja a própria meta de macros comendo a mesma comida; acompanhar o próprio treino e o plano de treino da Jessica sem anotações soltas. |
| Frustrações | Montar o cardápio e a lista de compras "de cabeça" ou em planilha; ajustar porções para metas muito diferentes (2.800 kcal contra 1.500 a 1.800 kcal) na mesma panela; aplicativos de dieta e treino que só enxergam uma pessoa. |
| Como usa | Planejamento semanal (cardápio e compras) e registros rápidos de treino e peso ao longo do dia. Pouco tempo livre durante a semana de trabalho: uso curto e muitas vezes pelo assistente. |
| Como usa o assistente | "Monte o cardápio da semana: café rápido e janta que sirva de almoço no dia seguinte, com poucos ultraprocessados"; "Gere a lista de compras da semana"; "Monte o treino A da Jessica com foco em glúteos e costas". |
| Módulos de maior valor | Alimentação (cardápio, receitas, macros por membro) e saúde e exercícios (treinos, objetivos, progresso). No longo prazo, lista de compras e finanças da casa. |
| Dados sensíveis | Os dele; e, como gerencia a dieta e os treinos da Jessica, acesso a dados de saúde de outro adulto, por decisão do responsável pelo produto. |

### VIS-PER-02 — Jessica, dona de casa em retomada fitness

| | |
|---|---|
| Quem é | Mulher, 34 anos. Dona de casa; responsável pela criação e educação da Maya. Voltou a cuidar do corpo depois da gravidez e começou agora a jornada de exercícios. |
| Papel na família | **Membro adulto**, entra por convite do Guilherme. Responsável pela Maya em conjunto com ele (`VIS-PQ-14`). |
| Responsabilidades em casa | Limpeza, organização e manutenção da casa; educação da Maya, incluindo a apresentação gradual do inglês; preparo do café da manhã. |
| Objetivos | Recomposição corporal depois do nascimento da Maya, com dieta de 1.500 a 1.800 kcal por dia e treino na academia; seguir o plano sem ter que montá-lo sozinha, porque está começando; manter a rotina da casa em dia. |
| Frustrações | Não saber o que treinar nem como progredir; depender de explicações soltas; não ver, em um só lugar, o que cabe a ela na casa. |
| Medicação | Usa medicamento para tratamento de acne hormonal. Hoje é um lembrete a cumprir; é o caso concreto que justifica o módulo de medicação no longo prazo. É dado de saúde sensível. |
| Como usa | No celular, ao longo do dia, entre as tarefas da casa e os cuidados com a Maya: consulta o que preparar no café da manhã, o treino do dia e as porções dela. Uso curto e interrompido com frequência. |
| Como usa o assistente | "Qual é o meu treino de hoje?"; "Registrei 3 séries de agachamento com 20 kg"; "O que tem de almoço hoje?" |
| Módulos de maior valor | Saúde e exercícios e alimentação agora; tarefas domésticas, medicação e calendário no longo prazo. |
| Dados sensíveis | Peso, medidas, objetivos e, no futuro, medicação. O Guilherme, como adulto da família, pode vê-los e registrar informações sobre ela, e ela sobre ele. |

### VIS-PER-03 — Maya, filha de 2 anos e 6 meses (dependente gerenciada)

| | |
|---|---|
| Quem é | Menina de 2 anos e 6 meses. Está passando pelo processo de desfralde. Mora nos EUA e fala apenas português; o inglês está sendo apresentado aos poucos pela Jessica. |
| Papel na família | **Membro dependente** com **perfil gerenciado**; o Guilherme e a Jessica são responsáveis. Não tem conta Google. |
| Alimentação | Segue o cardápio da casa. Regra da família: reduzir ao mínimo possível ultraprocessados, frituras e alimentos com açúcar adicionado (o produto avisa, não bloqueia, quando um alimento foge dessas regras, ver [decisões](#decisões-do-responsável-pelo-produto-2026-12-07)). |
| Objetivos (pelos olhos dos responsáveis) | Comer bem sem um prato separado; no futuro, ter o desfralde, a rotina de estudo de idiomas e consultas acompanhados. |
| Frustrações (dos responsáveis) | Preparar uma refeição para a criança e outra para os adultos; não ter como garantir que o cardápio respeite as restrições dela; produtos que exigem conta para criança. |
| Como usa | Não usa diretamente. Os responsáveis fazem tudo por ela, com autonomia total. |
| Como usa o assistente | Indiretamente: "A Maya pode comer isso?"; "Monte o cardápio sem fritura e sem açúcar adicionado para a Maya". |
| Módulos de maior valor | Alimentação (porção e restrições); no longo prazo, calendário (consultas), tarefas e plano de estudo. |
| Dados sensíveis | Todos os dados de dependente são sensíveis (ver [`privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md)). A família está nos EUA, então vale a lei americana de dados de dependentes (foco de mercado inicial). |

### VIS-PER-04 — Theo, adolescente com conta própria (arquétipo complementar)

Não é um membro da família do responsável pelo produto. Existe para cobrir o **vínculo de conta** de um dependente com celular (VIS-JOR-02c) e as perguntas `VIS-PQ-08` e `VIS-PQ-18`, até que haja uma família real com adolescente para entrevistar. A Maya poderá ocupar esse lugar daqui a anos.

| | |
|---|---|
| Quem é | 15 anos, filho de uma família fictícia, com celular e conta Google. |
| Papel na família | **Membro dependente** com perfil gerenciado e **vínculo de conta**: entra no app, mas o responsável continua responsável. |
| Objetivos | Ver o que vai comer, acompanhar o próprio treino; no futuro, ver as tarefas domésticas e o plano de estudo. |
| Frustrações | Ser tratado como criança pequena; ter que pedir aos pais para ver informações simples. |
| Como usa | No próprio celular, uso pontual. O que ele pode alterar sozinho e o que só o responsável altera está em aberto (`VIS-PQ-18`). |
| Como usa o assistente | "Quais são minhas tarefas hoje?" (futuro); "Registrei o treino de pernas". |
| Módulos de maior valor | Saúde e exercícios; no futuro, tarefas domésticas e plano de estudo. |
| Dados sensíveis | Dados de dependente; transição para a maioridade em aberto (`VIS-PQ-08`). |

## 2. Jornadas

Cada etapa indica o que a pessoa faz, o que o produto oferece e o que pode dar errado. As telas correspondentes estão nos protótipos em `05-design/telas` e os requisitos em `01-requisitos-funcionais`.

### VIS-JOR-01 — Primeira família

**Persona:** Guilherme (VIS-PER-01). **Fase:** 0. **Requisitos:** `01-requisitos-funcionais/01-identidade-e-familia` (autenticação, gestão de família).

| # | Etapa | O que o Guilherme faz | O que o produto oferece | Riscos / pontos de atenção |
|---|---|---|---|---|
| 1 | Descoberta | Ouve falar do produto ou encontra o site `my-family-pal.com` | Página comercial que explica o hub e leva às lojas ou à versão web | Promessa maior que a fase atual entrega |
| 2 | Abertura | Instala e abre o app | Tela de abertura padrão do celular, seguida de uma tela de introdução com um único botão: entrar com Google | Pedir mais do que o necessário afasta |
| 3 | Login | Entra com a conta Google | Acesso sem cadastro adicional | Quem não usa conta Google fica de fora (decisão consciente) |
| 4 | Criar a família | Dá um nome à família | O Guilherme vira o primeiro administrador | Desenhado na tela `CriarFamilia` do protótipo `1-auth-e-convite` (`RF-IDF-FAMILIA-001`); nome padrão ainda é sugestão (`IDF-P-10`) |
| 5 | Início | Chega à área principal | Próximos passos sugeridos: adicionar membros, cadastrar receitas, falar com o assistente | Área vazia sem orientação desanima |

**Resultado esperado:** em poucos minutos, o Guilherme tem uma família criada e sabe qual é o próximo passo.

### VIS-JOR-02 — Convite e aceite

**Personas:** Guilherme, Jessica, Maya e, para o vínculo de conta, Theo. **Fase:** 0. **Requisitos:** `01-requisitos-funcionais/01-identidade-e-familia` (convites, cadastro de membros). **Protótipo:** `05-design/telas/identidade-e-familia.md`.

**a) Adulto (Jessica)**

| # | Etapa | Quem | O que acontece |
|---|---|---|---|
| 1 | Adicionar membro | Guilherme | Na área da família, informa só o nome ("Jessica") e deixa desmarcado "é dependente" |
| 2 | Compartilhar | Guilherme | O app abre o compartilhamento nativo do celular; ele escolhe o canal (mensagem, e-mail, outro). A Jessica aparece como **pendente** |
| 3 | Abrir o link | Jessica | Toca no link de convite de `my-family-pal.com`; vai para o app ou, se não tiver, para a loja ou web (caminho em aberto) |
| 4 | Aceitar | Jessica | Vê o convite da família, aceita e entra com Google. Não passa pela tela de introdução |
| 5 | Dentro da família | Jessica | Cai no início já como membro da família; na lista do Guilherme ela passa de pendente a **ativa** |

Situações de exceção: link expirado ou já usado (tela de aceite mostra o estado e orienta a pedir outro convite); convidado já em outra família (em aberto, `VIS-PQ-07`).

**b) Dependente sem conta (Maya)**

| # | Etapa | Quem | O que acontece |
|---|---|---|---|
| 1 | Adicionar dependente | Guilherme | Informa o nome e marca "é dependente". O botão muda de "compartilhar convite" para "adicionar à família" |
| 2 | Perfil criado | Guilherme | A Maya aparece com o rótulo **dependente**; o Guilherme é responsável e gerencia tudo por ela |

**c) Menor que passa a ter conta (Theo, arquétipo)**

| # | Etapa | Quem | O que acontece |
|---|---|---|---|
| 1 | Convite de vínculo | Responsável | No perfil gerenciado do Theo, compartilha um convite de vínculo |
| 2 | Aceite | Theo | Abre o link no próprio celular, aceita e entra com Google |
| 3 | Vínculo | Theo / responsável | O Theo passa a usar o app; o perfil continua gerenciado pelo responsável |

**Resultado esperado:** convidar um adulto leva poucos toques e não exige escolher canal dentro do app; adicionar uma criança não exige conta nenhuma.

### VIS-JOR-03 — Rotina semanal

**Personas:** Guilherme, Jessica e Maya. **Fases:** 1 e 2 (com extensão de longo prazo). **Requisitos:** `01-requisitos-funcionais/02-alimentacao`, `01-requisitos-funcionais/03-saude-e-exercicios`.

Esta jornada parte da rotina real da família: **duas preparações por dia** (café da manhã rápido, feito pela Jessica, e janta, feita pelo Guilherme) e **almoço do dia seguinte igual à janta anterior**.

| Momento | O que acontece (fases 1 e 2) | Como fica no longo prazo (hipótese) |
|---|---|---|
| Fim de semana: planejamento | O Guilherme gera o cardápio semanal a partir das receitas da família: um café da manhã rápido por dia e uma janta que serve de almoço no dia seguinte. O produto busca atender as metas de macros do Guilherme (cerca de 2.800 kcal) e da Jessica (1.500 a 1.800 kcal) e as restrições da Maya. Ele ajusta o que quiser. | A mesma sessão gera a **lista de compras** da semana e mostra eventos, tarefas domésticas e consultas. |
| Ao cadastrar receitas | Ingredientes vêm do catálogo base, inclusive lendo o código de barras da embalagem, ou são cadastrados pela família. A receita de janta indica rendimento suficiente para o almoço seguinte. | |
| Dia a dia: refeições | A Jessica prepara o café da manhã; o Guilherme prepara a janta. Todos consultam o que tem em cada refeição e **quanto cada um serve** (porções diferentes da mesma comida). | Lembrete do que precisa ser preparado ou descongelado. |
| Dia a dia: saúde | O Guilherme registra os próprios treinos (academia e natação) e peso; a Jessica registra os treinos dela e o peso e medidas ligados ao objetivo de recomposição corporal. O Guilherme planeja e ajusta o plano de treino e a dieta dela. | Lembretes de treino no calendário. |
| Dia a dia: casa (futuro) | | Cada adulto vê as próprias tarefas domésticas; a Jessica vê o que falta e a rotina de estudo de idioma da Maya. Lembrete do medicamento da Jessica. |
| Fim do mês (futuro) | | Orçamento da casa comparado com o que foi gasto, incluindo o mercado. |

Dados de saúde, medicação e finanças desta jornada seguem [`02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md).

**Resultado esperado:** o Guilherme planeja a semana em uma sessão e a família consulta um único lugar no dia a dia, sem preparar pratos diferentes para cada meta.

### VIS-JOR-04 — Uso pelo assistente

**Personas:** as que têm conta (Guilherme, Jessica e, se houver, Theo). **Fase:** 0 em diante. **Requisitos:** `01-requisitos-funcionais/04-assistente-ia`.

Regras de produto que valem para todos os cenários:

- O assistente pode fazer **tudo** o que existe nas telas (princípio VIS-PRI-03).
- Ele age **com as permissões de quem está conversando**: o que a pessoa não pode fazer nas telas, ele também não faz por ela.
- Antes de **ações sensíveis** (remover, apagar, mexer em dados sensíveis ou de dependentes), pede **confirmação**.
- Quando faltar informação, pergunta em vez de adivinhar.

| Cenário | Quem pede | Exemplo de pedido | Comportamento esperado |
|---|---|---|---|
| Planejar | Guilherme | "Monte o cardápio da semana com as receitas de sempre, sem peixe na segunda." | Gera a proposta, mostra o resumo e aplica após o aceite |
| Consultar | Jessica | "O que tem para o jantar hoje, e quanto eu sirvo?" | Responde a partir do cardápio da família, com a porção dela |
| Registrar | Jessica | "Pesei 68,4 kg hoje." | Registra o progresso no objetivo de peso dela |
| Gerenciar dependente | Guilherme | "Defina a meta de proteína da Maya em 30 g." | Executa porque o Guilherme é responsável pela Maya |
| Gerenciar outro adulto | Guilherme | "Monte o treino A da Jessica." | Executa: todo adulto gerencia a família como um todo, inclusive a dieta e os treinos de outro adulto |
| Limite de permissão | Theo (arquétipo) | "Remova a Jessica da família." | Recusa e explica que ele não tem essa permissão |
| Ação sensível | Guilherme | "Apague o último registro de peso da Maya." | Pede confirmação antes de apagar |
| Convidar | Guilherme | "Convide minha mãe, Helena." | Prepara o convite e devolve o link para o Guilherme compartilhar pelo celular |
| Longo prazo (hipótese) | Jessica | "Quando é a próxima dose do meu remédio e o que falta fazer em casa hoje?" | Responde cruzando medicação e tarefas domésticas |

**Resultado esperado:** para quem prefere conversar, o assistente substitui as telas no dia a dia, sem nunca ultrapassar as permissões de quem pede.

## Perguntas em aberto

| ID | Pergunta |
|---|---|
| VIS-PQ-17 | As personas cobrem o público inicial? Faltam perfis como avós, cuidadores, famílias com pais separados ou famílias em que a organização é dividida de outra forma? |
| VIS-PQ-18 | **Respondida (PQ-026, 2026-12-07):** o dependente com conta vê os próprios dados e o cardápio e registra o próprio progresso; não convida e não sai da família; o assistente tem as mesmas restrições. Revisto em 2026-12-08 (revisão r01 do módulo 01): também altera as próprias metas, objetivos e treinos. |
| VIS-PQ-19 | **Respondida (PQ-022, 2026-12-07):** quem entra sem convite vê a tela "Criar sua família"; o login não cria família automaticamente. |
| VIS-PQ-20 | Pelo assistente, convidar alguém devolve o link para a pessoa compartilhar, ou o assistente pode abrir o compartilhamento diretamente? |

## Decisões do responsável pelo produto (2026-12-07)

Respostas às lacunas que as personas reais expuseram.

| Tema | Decisão |
|---|---|
| Gestão entre adultos (antes `VIS-PQ-23`) | Todos os membros adultos podem gerenciar a família como um todo. A Jessica pode adicionar informações sobre o Guilherme e ele sobre ela, sem delegação nem consentimento por escopo. Isso responde `VIS-PQ-06` para esta família. |
| Sobras e preparo em lote (antes `VIS-PQ-24`) | Feature de backlog: copiar ou replicar uma refeição ou cardápio anterior (ex.: a janta de ontem como almoço de hoje). |
| Restrições alimentares (antes `VIS-PQ-25`) | Sem restrições formais na geração do cardápio. O produto só emite **avisos** quando um alimento viola regras de boa alimentação (ultraprocessados, frituras, açúcar adicionado). |
| Idioma, unidades e país (antes `VIS-PQ-26`) | Multi-idioma desde o início (en-US e pt-BR), com internacionalização e controle de unidade de medida; unidade de medida é configuração do app; internamente tudo em unidades internacionais, com conversão só na apresentação. EUA mercado primário e Brasil secundário: catálogo de alimentos dos EUA inicialmente, cardápios e lei de dados de dependentes dos EUA. Decidido em 2026-12-07 (PQ-001, PQ-147). |
