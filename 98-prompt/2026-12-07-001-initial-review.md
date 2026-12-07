Preciso atualizar a documentação com alguns pontos e popular a visao 

# Items individuais 
0 - Revisar a visão, adicionar visão de longo prazo, gestão de calendários, tarefas lembretes, chores, medicação, acompanhamento de plano de estudo etc. Gestão de finanças
O principal objetivo é ser um hub centralizador para todas as atividades administrativas de uma casa, sem precisar passar por varias fontes 


1 - Adiquiri o dominio my-family-pal.com vamos usa-lo como referencia para qualquer outro doc no futuro 
2 - criar um novo artefato nos componentes de arquitetura para ser a landing-page comercial do app, para ela vamos usar tambem React js
3 - definir a estrutura de apps no dominio.
3.1 -  my-family-pal.com ou www.my-family-pal.com -> será a landing page comercial com as infos do produto 
3.2 -  my-family-pal.com/app -> será o path para a app frontend react native funcional 
3.2 -  my-family-pal.com/api -> será a ponte de entrada para todos os requests para a API do sistema 
3.2 -  my-family-pal.com/agent -> será a ponte de entrada para o assistente 
4 - definir estrutra de Infra as a code para suportar deployar as aplicaçoes em 2 ambientes 
o ambiente produtivo my-family-pal.com e um ambiente de testes dev.my-family-pal.com essa decisão de ambientes pode mudar para aumentar o numero de ambientes, por exemplo um intermediario test.my-family-pal.com ou performance-test.my-family-pal.com, mas por enquanto apenas 2 
4.1.1 - separar as configuraçoes de AWS e a forma mais segura de isolar os ambientes, inclusive com accounts diferentes na AWS, como isolar networking etc. 
4.1.2 - o serviço de assistente virtual deve incorporar a capabilities do usuário que está comunicando no chat para executar as açoes, para isso vamos usar o serviço da AWS Cognito 
4.2 - para a infraestrutura AWS o sistema deve priorizar a escalabilidade horizontal, e usar servicos gerenciados AWS sempre que possivel e também serviços que minimizem o custo para 0 quando não estão sendo usados
4.3 - Definir criteiros iniciais para escolha de ferramentas de observabilidade, tracing, logging e feature toggles
4.3.1 - Priorizar ferramentas com o menor custo de operação com baixo volume de usuários
4.3.2 - Priorizar ferramentas nativas do ambiente AWS 
4.3.3 - Para mobile considerar as ferramentas do firebase 
4.3.4 - Para frontend, considerar serverless deployement no S3 
5 - Fazer e  Documentar uma analise comparativa de quais opcoes usar para rodar os micro servicos baseado nos items 4.

6 - App versions android min version SDK 30, iOS 26 
7 - Suporte a dark mode, suporte a foldable, suporte a tablets, incluir isso no design system e recomendaçoes de design 
8 - Expandir o design system para ter a base de componentes também não só os tokens, usar como base /Users/gcastro/projects/myfamilypal/05-design/backup-claude-artifacts
8 - Atualizar o prototipo /Users/gcastro/projects/myfamilypal/05-design/prototipos/1-auth-e-convite com as informaçoes de design system, revise tudo que tem de disponivel de informação baseado no input da terceira_iteracao

9 - Separar estrutura de pastas dos requisitos não funcionais, entre requisitos compartilhados a nivel de sistema e requisitos por area do app/ componente 
10 - Separar estrutura de pastas da arquitetura, requisitos compartilhados e requisitos por area do app 
11 - Separar artefatos de codigo para fora da pasta de componentes, deixar apenas doc em 04 -
12 - Definir arquitetura do sistema macro e dos componentes arquiteturas, gere um diagrama de arquitetura no formato draw.io 
13 - Crie uma nova estrutura de pasta para servir de "multi-session-memory" em que cada iteração gere um log do que foi feito, e um summary com as iteraçoes e um criterio de aging, tambem adicione um README na pasta para definir as regras, atualize o AGENTS.md e o README.md da raiz com essas infos

# Inputs para referencia
<primeira_iteracao>
Gostaria de criar o design para um meu aplicativo, o nome é "My Family Pal" 
A ideia principal é ser um hub para a gestão do dia a dia da minha familia, alongo do tempo a ideia é ter varios modulos, mas inicialmente irei começar pela area alimentar( gestão de alimentação, dieta, planejamento de refeiçoes semanal, gestão de receitas da famila, meta de macro nutrientes) e area de saude (plano de exercicios, acompanhamento de progresso[peso, medidas]) 

Na area alimentar a ideia é que um unico cardápio semanal a ser planejado pelo aplicativo baseado em uma lista de receitas da familia, nesse planejamento ele deve usar as receitas do catalogo da familia atendendo os macro nutrientes de todos os membros da familia que tem um alvo de macro nutrientes cadastrados.
isso implica em algumas funcionalidade, cadastro de membros, cadastro de macro nutrientes para cada membro, cadastro de receitas, cadastro de alimentos, banco de dados de alimentos pre cadastrados com busca por codigo de barras 

Na area de exercicio sao duas funcionalidades, cadastro de treinos, e cadastro de objetivos, e inserir progress para um objetivo 

O aplicativo tem a premissa de ser AI Native, então o App precisa de um assistente, e que toda as funcionalidades disponiveis dentro do aplicativos podem ser usadas por meio do assistente.

A autenticaçao dos membros é feita por meio de conta google, os membros podem ser convidados por email, SMS ou whatsapp para entrar em uma familia existente 
<primeira_iteracao>
Gostaria de criar o design para um meu aplicativo, o nome é "My Family Pal" 
A ideia principal é ser um hub para a gestão do dia a dia da minha familia, alongo do tempo a ideia é ter varios modulos, mas inicialmente irei começar pela area alimentar( gestão de alimentação, dieta, planejamento de refeiçoes semanal, gestão de receitas da famila, meta de macro nutrientes) e area de saude (plano de exercicios, acompanhamento de progresso[peso, medidas]) 

Na area alimentar a ideia é que um unico cardápio semanal a ser planejado pelo aplicativo baseado em uma lista de receitas da familia, nesse planejamento ele deve usar as receitas do catalogo da familia atendendo os macro nutrientes de todos os membros da familia que tem um alvo de macro nutrientes cadastrados.
isso implica em algumas funcionalidade, cadastro de membros, cadastro de macro nutrientes para cada membro, cadastro de receitas, cadastro de alimentos, banco de dados de alimentos pre cadastrados com busca por codigo de barras 

Na area de exercicio sao duas funcionalidades, cadastro de treinos, e cadastro de objetivos, e inserir progress para um objetivo 

O aplicativo tem a premissa de ser AI Native, então o App precisa de um assistente, e que toda as funcionalidades disponiveis dentro do aplicativos podem ser usadas por meio do assistente.

A autenticaçao dos membros é feita por meio de conta google, os membros podem ser convidados por email, SMS ou whatsapp para entrar em uma familia existente 
</primeira_iteracao>
<segunda_iteracao>
Criar uma estrutura de pastas para conter todas as informações pertinentes ao aplicativo, tanto no nivel funcional quanto no nivel não funcional 

use um nivel hierarquico para as informações, indo do nivel mais macro para o nivel micro 
essa estrutura precisa ser flexivel para poder ter novos elementos incorporados ou removidos 

para um contexto, O aplicativo terá uma serie de componentes que tenho planejado inicialmente 
1 - aplicativos (android e iOS em codigo nativo kotlin e swift respectivamente)
2 - web-app (client facing web application com funcionalidades semelhantes na web) 
3 - web-admin-app aplicativo backoffice para fazer a administração do app em React js 
3 - Estrutura de micro-servicos CQRS(queries and commands) 
4 - Estrutura de API com agente orquestrando as funcionalidades disponiveis pelo CQRS (deve existir de forma isolada pois os requisitos de segurança e autenticação são diferentes dos demais micro servicos)
</segunda_iteracao>
<terceira_iteracao>
vamos refinar os designs do fluxo de autenticação, convidar novo membro, e como o fluxo de aceitar um convite vai funcionar 

O login é simples deve ser apenas uma tela de introdução no aplicativo exibido logo depois de uma splash screen(seguir o default do OS[Android e iOS]) ao autenticar com a conta google, o usuario entrará na area principal do app
uma vez acessando a area de gerenciar membros ele podera ocmpartilhar um convite 
O convite deve ser compartilhado diretamente pelos mecanismos nativos de cada plataforma de share, e o usuario deve usar a plataforma de cada OS para escolher como sera feito esse compartilhamento
O usuário deve apenas apontar o nome do membro convidado e alem disso selecionar um checkbox se o membro é minor ou não, nesse caso o uso da conta google é opcional, e o membro principal deve conseguir gerenciar um membro minor com total autonomia

+ 
vamos escrever um draft inicial dos requisitos funcionais do fluxo de autenticação, convidar novo membro, e como o fluxo de aceitar um convite vai funcionar
O login é simples deve ser apenas uma tela de introdução no aplicativo exibido logo depois de uma splash screen(seguir o default do OS[Android e iOS]) ao autenticar com a conta google, o usuario entrará na area principal do app
uma vez acessando a area de gerenciar membros ele podera ocmpartilhar um convite 
O convite deve ser compartilhado diretamente pelos mecanismos nativos de cada plataforma de share, e o usuario deve usar a plataforma de cada OS para escolher como sera feito esse compartilhamento
O usuário deve apenas apontar o nome do membro convidado e alem disso selecionar um checkbox se o membro é minor ou não, nesse caso o uso da conta google é opcional, e o membro principal deve conseguir gerenciar um membro minor com total autonomia

com base nessas infos gere tanto os requisitos funcionais quanto atualize a area de visão e todos seus artefatos
</terceira_iteracao>


# Operacional 
Use o maximo de sub-agentes para atacar todos os items da lista, coordenando o que for necessário entre eles, escolha os modelo a ser usado de acordo com a complexidade 

# Revisão holística
Revise todos os documentos da estrutura de pastas que podem ser detalhados baseado nas informaçoes da lista de items individuais, garanta a consistencia entre eles 

