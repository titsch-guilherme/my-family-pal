---
id: VIS-GLOSSARIO
status: aprovado
deriva_de: [00-visao/README.md, 00-visao/proposta-de-valor/README.md, 05-design/telas/identidade-e-familia.md]
afeta: [01-requisitos-funcionais, 02-requisitos-nao-funcionais, 03-arquitetura, 05-design, 04-componentes]
atualizado: 2026-12-24
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Glossário

Cada termo do domínio tem **uma definição única**, aqui. Os demais documentos usam estes termos e apontam para cá em vez de redefini-los.

Como ler:

- **Termo**: a palavra usada nos documentos e na interface. Entre parênteses, o equivalente em inglês sugerido como referência para nomes de código; os nomes finais de contratos são definidos em `03-arquitetura`.
- **Evitar**: sinônimos que geram ambiguidade e não devem ser usados.
- Termos dos módulos futuros estão marcados como **provisórios**: a definição pode mudar quando o módulo for especificado em `01`.

## 1. Família e pessoas

| Termo | Definição | Exemplo / observação | Evitar |
|---|---|---|---|
| **Família** (`Family`) | Grupo de pessoas que administram uma casa juntas no My Family Pal. É a unidade do produto: cardápio, calendário, tarefas e demais módulos pertencem à família. | "Família Silva", com dois adultos e duas crianças. Nesta fase, uma conta pertence a uma só família (decidido em 2026-12-07, PQ-023); múltiplas famílias seguem em aberto para o futuro (`VIS-PQ-07`). | Grupo, conta, casa (como sinônimo de família), household |
| **Membro** (`Member`) | Pessoa que faz parte de uma família. Tem um **tipo** (adulto ou dependente), um **papel** (só adultos), um **status** e seus próprios dados (metas, objetivos, progresso). Modelo completo em `RN-IDF-MEMBRO-001`. | Todo adulto entra como membro; dependente entra como perfil gerenciado. | Usuário (quando se fala do papel na família), participante |
| **Papel** (`role`) | O que um membro adulto pode fazer na família: **Administrador** ou **Membro**. Dependente não tem papel administrativo. Matriz de permissões em `01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio`. | Nos contratos e tokens: `admin` e `member`; o valor `dependent` nos tokens vem do tipo do membro, não é papel. **Responsável** é uma relação com um dependente, não um papel. | Perfil (como sinônimo de papel), nível de acesso |
| **Status do membro** (`status`) | Situação do membro na família: **Pendente** (adulto convidado que ainda não aceitou), **Ativo** (adulto que aceitou ou criou a família; dependente desde o cadastro) ou **Removido** (não aparece mais na lista). | Nos contratos: `pending`, `active`, `removed`. O selo **Dependente** na lista é um rótulo de tipo, não um status. | Inativo, convidado (como status) |
| **Usuário** (`User`) | Pessoa que entra no produto com a própria conta Google. Todo usuário que está numa família é um membro; nem todo membro é usuário (dependente sem conta). | Um dependente sem conta Google é membro, mas não é usuário. | Cliente, login |
| **Membro adulto** | Membro com a própria conta Google que entra na família criando-a ou aceitando um convite, e responde pelos próprios dados. | | Membro comum, membro normal |
| **Administrador** (`Administrator`, papel `admin`) | Papel de membro adulto que pode gerenciar a família: convidar, remover membros, adicionar dependentes e mudar papéis. Quem cria a família é o primeiro administrador. | Como outro adulto vira administrador está em aberto (sugestão do protótipo: promover depois, no perfil do membro). | Dono, admin (na interface), master, membro principal, administrador da plataforma (que é papel de operador do backoffice) |
| **Responsável** (`Guardian`) | Adulto da família que gerencia o perfil de um dependente, com autonomia total sobre ele: metas, cardápio, treinos, objetivos e registros. | Todos os administradores são responsáveis por todos os dependentes (decidido em 2026-12-07, PQ-025, resposta a `VIS-PQ-14`). Nos contratos, relação `Guardianship` (claim `mfp:guardian_of`). | Pai/mãe (como termo do sistema), tutor. Nos documentos de governança, "responsável pelo produto" é outra coisa: a pessoa que decide pelo projeto. |
| **Dependente** / **Membro dependente** / **Perfil gerenciado** (`ManagedProfile`; tipo `dependent`) | Membro sem maioridade legal, cadastrado por um responsável com nome e a marcação "é dependente". Não precisa de conta Google. O responsável faz tudo por ele. Em inglês: **Dependent** (contratos e código: `kind=dependent`). Chamado "Menor gerenciado" até 2026-12-08 (renomeado na revisão r01 do módulo 01). | "Maya, 2 anos" aparece na família e no cardápio, mas não entra no app. | Menor, menor gerenciado, filho (como termo do sistema), conta infantil |
| **Vínculo de conta** (`AccountLink`) | Ligação opcional entre um perfil gerenciado e uma conta Google do próprio dependente, feita por convite. Depois do vínculo, o dependente pode entrar no app, e o perfil **continua gerenciado** pelo responsável. | Adolescente de 15 anos que passa a usar o app no próprio celular. Revogação e maioridade em aberto (`VIS-PQ-08`). | Migração de conta, conta própria do dependente |
| **Convite de vínculo** (`Invitation`, tipo `link`) | Convite criado pelo responsável para ligar uma conta Google a um perfil de dependente sem conta. Ao ser aceito, cria o vínculo de conta; o perfil continua gerenciado (`RN-IDF-CONVITE-016`). | Diferente do convite de adulto (tipo `join`), que cria um membro pendente. | Convite de dependente, convite infantil |
| **Convite** (`Invitation`) | Pedido para uma pessoa entrar na família (adulto) ou vincular sua conta a um perfil gerenciado (dependente). Quem convida informa só o nome e se é dependente. Enquanto não é aceito, o membro aparece como **pendente**. | Validade e uso único estão em aberto (`IDF-P-01`; sugestão: 7 dias, uso único, refletida em `RNF-SEG-014`). Há dois tipos: convite de adulto e **convite de vínculo**. | Convocação, solicitação |
| **Link de convite** (`InvitationLink`) | Endereço único `https://my-family-pal.com/invite/{token}` que representa um convite. É compartilhado pelo mecanismo de compartilhamento nativo do celular; quem convida escolhe o canal (mensagem, e-mail, outro). Ao abrir, o convidado vê a tela de aceite. | Se o convidado ainda não tem o app instalado, o caminho (loja ou página web) está em aberto. | Código de convite, token (na interface) |
| **Convidado** | Pessoa que recebeu um link de convite e ainda não aceitou. | | Lead, prospect |
| **Membro pendente** | Membro adulto com status **Pendente**: o convite foi compartilhado e ainda não foi aceito (inclusive quando o convite expirou). Cancelar o convite remove o membro pendente (`RN-IDF-CONVITE-011`). | Aparece na lista da família com o rótulo "Pendente" (ou "Convite expirado"). | Inativo |
| **Operador** (`Operator`) | Pessoa da equipe do My Family Pal que usa o backoffice para administrar o produto (ex.: catálogo base de alimentos, suporte). Não faz parte de nenhuma família por esse papel. | Diferente do administrador de uma família. | Admin (sem qualificar), administrador do sistema |
| **Papéis de operador** | Papéis do backoffice (`01-requisitos-funcionais/05-backoffice`, v1, decidido em 2026-12-13, `BKO-P-18`): **Administrador da plataforma** (`platform-admin`), **Suporte** (`support`), **Curador de catálogo** (`catalog-curator`) e **Leitura** (`viewer`). | Não se misturam com os papéis da família: um operador não é Administrador de família por ser operador. | Admin (sem qualificar) |

## 2. Produto e assistente

| Termo | Definição | Exemplo / observação | Evitar |
|---|---|---|---|
| **Hub** | O conceito do produto: um lugar único que centraliza as atividades administrativas da casa. | | Super-app, portal |
| **Módulo** (`Module`) | Área de negócio do produto com objetivo próprio, que usa família, membros e assistente em comum. Lista em [`01-requisitos-funcionais/README.md`](../../01-requisitos-funcionais/README.md). | Alimentação; Saúde e exercícios; Calendário (futuro). | Feature, app, seção |
| **Capacidade** (`Capability`) | Conjunto coeso de funcionalidades dentro de um módulo. | "Cardápio semanal" dentro de Alimentação. | Épico (como sinônimo) |
| **Funcionalidade** | Comportamento específico, descrito como requisito com critério de aceite. | "Gerar o cardápio da semana a partir do catálogo de receitas." | |
| **Assistente** (`Assistant`) | Companheiro conversacional do My Family Pal, presente no app, que pode usar **qualquer funcionalidade** do produto. Age sempre **com as permissões de quem conversa com ele**, nunca mais. | "Coloque a lasanha no jantar de quarta." | Bot, chatbot, IA (como nome do recurso), agente (na interface) |
| **Ação sensível** | Ação que altera dados de forma difícil de desfazer, remove algo ou toca dados sensíveis (saúde, medicação, finanças, dependentes). O assistente pede confirmação explícita antes de executá-la. | Remover um membro; apagar um registro de progresso. | |
| **Confirmação** | Pergunta explícita do assistente antes de uma ação sensível; só após a resposta afirmativa a ação acontece. | "Posso remover a Jessica da família?" | |
| **Dado sensível** | Informação cuja exposição pode causar dano: saúde (peso, medidas, objetivos), medicação, finanças e qualquer dado de dependente. Regras em [`02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md). | | |

## 3. Alimentação

| Termo | Definição | Exemplo / observação | Evitar |
|---|---|---|---|
| **Cardápio semanal** (`WeeklyMenu`) | Plano único de refeições da família para uma semana, montado a partir do catálogo de receitas da família e buscando atender as metas de macros de todos os membros que têm meta. É um só para a família, não um por pessoa. | Semana de 9 a 15 de dezembro: almoço e jantar de cada dia. Quais refeições do dia entram e como porções por membro funcionam é definido em `01`. | Dieta, plano alimentar individual, menu |
| **Refeição** (`Meal`) | Momento do dia em que a família come, dentro do cardápio semanal, com uma ou mais receitas. | Jantar de quarta-feira. | |
| **Receita** (`Recipe`) | Preparação registrada pela família, com ingredientes (alimentos e quantidades), rendimento e modo de preparo; seus macros são derivados dos ingredientes. | "Lasanha da vó". **Atenção:** em finanças, não use "receita" para dinheiro que entra (use **entrada**); em medicação, diga **receita médica**. | Prato, ficha técnica |
| **Catálogo de receitas da família** | Conjunto de receitas de uma família; é a base para o cardápio semanal. | | Livro de receitas, biblioteca |
| **Alimento** (`Food`) | Ingrediente ou produto com informação nutricional. Pode vir do catálogo base do produto (com busca por código de barras) ou ser cadastrado pela família. | "Arroz integral", "Iogurte natural marca X". | Ingrediente (quando se fala do cadastro), produto |
| **Catálogo base de alimentos** | Conjunto de alimentos pré-cadastrados mantido pela equipe do produto, disponível para todas as famílias. | | Base pública, banco de alimentos |
| **Código de barras** | Código impresso na embalagem usado para encontrar um alimento no catálogo base. | | EAN (na interface) |
| **Macro** / **Macronutriente** (`Macronutrient`) | Proteína, carboidrato e gordura, medidos em gramas; as calorias derivam deles. | Se calorias e outros nutrientes (fibras, sódio) entram na meta é definido em `01`. | Nutriente (genérico) |
| **Porção por membro** (`MemberPortion`) | Fração de porção de uma receita que cada membro **com meta** come em uma refeição do cardápio, calculada pelo app (passos de 0,25, entre 0,5 e 3) e ajustável. Membro sem meta come 1 porção (`RN-ALI-CARDAPIO-004`). | Guilherme 1,5; Jessica 1; Maya 0,5. | Prato, dose |
| **Cobertura** (de meta) (`Coverage`) | Quanto do alvo diário de cada macro de um membro o cardápio atinge no dia, em %. O macro é "atendido" na faixa de 90% a 110% (`RN-ALI-CARDAPIO-005`, sugestão `ALI-P-03`). Outros adultos veem só a cobertura, não o valor da meta (`RN-ALI-MACRO-006`). | "Guilherme: proteína 96% na quarta." | Aderência, atingimento |
| **Sobra** (de refeição) (`Leftover`) | Refeição do cardápio marcada como reaproveitamento de outra anterior: copia receita e porções, sem recálculo (`RN-ALI-CARDAPIO-012`, sugestão `ALI-P-01`). | Almoço de quinta = sobra do jantar de quarta. | Resto, repetição |
| **Meta de macros** (`MacroTarget`) | Quantidade diária de macros que um membro quer atingir. É opcional e individual; o cardápio semanal considera apenas os membros que têm meta. | Guilherme: 160 g de proteína por dia. No dependente, quem define é o responsável. | Dieta, objetivo (reservado para saúde) |

## 4. Saúde e exercícios

| Termo | Definição | Exemplo / observação | Evitar |
|---|---|---|---|
| **Treino** (`Workout`) | Plano de exercícios de um membro, com exercícios, séries, repetições ou duração. | "Treino A — superiores". | Malhação, ficha (na interface) |
| **Sessão de treino** (`WorkoutSession`) | Registro de que um treino foi feito em uma data e hora, com duração e, por exercício, carga e repetições realizadas (opcionais). Guarda o nome do treino da época (`RN-SAU-TREINO-006`). | "Treino A feito em 7/12, 45 min." | Check-in, aula |
| **Plano de treino** (`WorkoutPlan`) | Treinos de um membro organizados num de dois modelos: **semanal** (cada dia da semana com um treino ou folga) ou **por estrutura** (ciclo de treinos e folgas sem dia fixo; o próximo é o treino seguinte ao último feito). Um plano ativo por membro (`RN-SAU-TREINO-010`, decidido em `SAU-P-03`). | "Força em 5 dias": Empurrar 1, Puxar 1, Pernas 1… | Programa, rotina, ficha |
| **Plano semanal de treinos** | Plano de treino no modo dias da semana: atribuição de treinos aos dias da semana de um membro (`RN-SAU-TREINO-005`). | | Agenda de treinos |
| **Série** (`Set`) | Uma rodada de um exercício, com alvo (no treino) ou valores feitos (na sessão): carga e repetições, ou duração (`RN-SAU-TREINO-011`, `RN-SAU-EXECUCAO-003`). | "14 kg × 12 por halter". | Set (na interface pt-BR) |
| **Superset** (`Superset`) | Grupo de 2 a 4 exercícios consecutivos feitos em sequência; o descanso vem só depois do último e dura a soma dos descansos dos exercícios do grupo (`RN-SAU-TREINO-013`). | Rosca direta + tríceps corda. | Bi-set, circuito |
| **Descanso** | Tempo entre séries de um exercício, contado pelo timer na execução guiada (`RN-SAU-TREINO-015`, `RN-SAU-EXECUCAO-005`). | 90 s. | Intervalo |
| **Biblioteca de exercícios** (`ExerciseLibrary`) | Exercícios **base** (do produto) e **personalizados** (da família), com grupos musculares, equipamento e tipo de registro (`RN-SAU-EXERCICIO-001`, `-002`). | | Catálogo de exercícios (use para o lado do backoffice) |
| **Execução guiada** / **Sessão em andamento** | Sessão de treino aberta na tela de execução, com registro por série e timer de descanso, até ser salva ou descartada (`RN-SAU-EXECUCAO-001`). | | Modo treino, workout ao vivo |
| **Volume** | Soma de carga × repetições das séries feitas (par de halteres conta os dois) (`RN-SAU-EXECUCAO-007`). | 1.008 kg. | Tonelagem |
| **1RM estimado** | Carga máxima estimada para uma repetição, pela fórmula de Epley; sempre com "estimado" (`RN-SAU-EXERCICIO-006`). | 60 kg × 10 → 80 kg. | Carga máxima (sem "estimado") |
| **Recorde pessoal** (`PersonalRecord`) | Melhor marca de um membro num exercício: maior carga, maior 1RM estimado, mais repetições, maior volume (`RN-SAU-EXERCICIO-007`). | | PR (na interface pt-BR) |
| **Objetivo** (`Goal`) | Resultado que um membro quer alcançar, com valor-alvo e, opcionalmente, prazo. | "Chegar a 75 kg até junho"; "reduzir 5 cm de cintura". | Meta (reservado para macros) |
| **Progresso** / **Registro de progresso** (`ProgressEntry`) | Medição registrada em uma data, ligada a um objetivo. | "77,4 kg em 7/12". | Check-in, log |
| **Medida** | Grandeza corporal acompanhada em um objetivo: peso ou medidas corporais (cintura, quadril etc.). | | |

## 5. Módulos futuros (provisórios)

| Termo | Definição | Exemplo / observação | Evitar |
|---|---|---|---|
| **Calendário da família** (`FamilyCalendar`) | Visão única no tempo de tudo o que a família tem marcado, incluindo o que vem de outros módulos (treinos, doses de medicação, sessões de estudo, vencimentos). | Se agendas externas entram no calendário está em aberto (`VIS-PQ-05`; proposta de 2026-12-24 em TAR-P-10: entram, só leitura). | Agenda (como nome do módulo) |
| **Evento** (`Event`) | Compromisso com data e hora no calendário, ligado a um ou mais membros. | "Consulta pediátrica da Maya, terça 10h." | Compromisso, reunião |
| **Tarefa** (`Task`) | Algo a fazer, com um ou mais membros responsáveis. Proposto em 2026-12-24 (módulo 08): nome comum aos dois tipos, **rotina** e **tarefa doméstica**. Até aprovar, vale também o sentido anterior: algo pontual, com prazo opcional. | "Renovar o passaporte da Maya até março." | To-do, pendência |
| **Rotina** (`Routine`) | Hábito que se repete numa parte do dia. Não acumula nem gera cobrança: a que não foi feita passa em branco e volta na próxima repetição (`DEC-1241`). | "Fio dental, toda noite." | Hábito, tarefa recorrente |
| **Lembrete** (`Reminder`) | Aviso em um momento definido para um ou mais membros. Pode existir sozinho ou estar ligado a evento, tarefa, tarefa doméstica, dose de medicação ou vencimento. | Se é um módulo próprio ou um recurso comum a todos os módulos está em aberto (`VIS-PQ-16`; proposta em TAR-P-13: recurso comum). Rotinas não têm lembrete. | Alarme, notificação (que é o meio, não o conceito) |
| **Tarefa doméstica** / **Chore** (`Chore`) | Atividade da casa atribuída a membros, com frequência e, opcionalmente, rodízio entre eles. Fica pendente até ser feita ou até um novo ciclo começar (`DEC-1242`). Proposto em 2026-12-24: pode também ser de uma vez só ou ficar **livre**, para quem puder fazer. Na interface em português: "tarefa doméstica"; nos documentos, "chore" é aceito entre parênteses. | "Tirar o lixo: segundas e quintas, rodízio entre Guilherme e Jessica." | Afazer, obrigação |
| **Rodízio** | Distribuição alternada de uma tarefa doméstica entre membros. | | Escala |
| **Medicação** (`Medication`) | Remédio ou suplemento usado por um membro, com dose e horários. **Dado sensível.** O produto organiza e lembra; não prescreve. | "Vitamina D, 1 gota ao dia, Maya." | Remédio (como termo do sistema), tratamento |
| **Tomada** (`DoseIntake`) | Registro de que uma dose de medicação foi tomada (ou pulada) em um horário. | | Check, administração |
| **Receita médica** | Documento do profissional de saúde que indica a medicação. Se o produto a guarda está em aberto (`VIS-PQ-12`). | Sempre com o qualificador "médica". | Receita (sozinho) |
| **Plano de estudo** (`StudyPlan`) | Organização das atividades de estudo de um membro (matérias, metas, sessões, prazos) e acompanhamento do avanço. | Público (filhos, adultos ou ambos) em aberto (`VIS-PQ-13`). | Grade, currículo |
| **Sessão de estudo** | Bloco de tempo dedicado a um item do plano de estudo. | | |
| **Finanças** (`Finance`) | Organização e acompanhamento do dinheiro da casa. **Dado sensível.** Não movimenta dinheiro. | | Banco, carteira |
| **Orçamento** (`Budget`) | Limite planejado de gastos da família por categoria e período. | "Mercado: US$ 500 em dezembro." | Previsão |
| **Lançamento** (`Transaction`) | Registro de dinheiro que entra (**entrada**) ou sai (**despesa**). | | Receita (para entrada de dinheiro), movimento |
| **Entrada** / **Despesa** | Tipos de lançamento: dinheiro que entra e dinheiro que sai. | | Receita (conflita com receita culinária) |
| **Vencimento** | Data em que uma conta deve ser paga; pode gerar lembrete e aparecer no calendário. | | |

## Perguntas em aberto

| ID | Pergunta |
|---|---|
| VIS-PQ-14 | **Respondida (PQ-025, 2026-12-07):** todos os administradores são responsáveis por todos os dependentes. |
| VIS-PQ-15 | Na interface, o papel aparece como "Administrador" ou outro nome (ex.: "Organizador")? |
| VIS-PQ-16 | Lembrete é um módulo próprio ou um recurso comum usado por todos os módulos? |
