# Contexto
Hoje existem varios requisitos na pasta /Users/jessicatitschkoski/projects/myfamilypal/01-requisitos-funcionais 
e esses requisito estao atrelados a ADRs e tem telas relacioandas a eles e também tem componentes do design system que precisam ser aprovados para desenvolvimento
Hoje é extremamente fragmentado o review dessas informaçoes e saber quais estão aprovadas e quais ainda precisam de review 

# Pedido 
Criar 2 skill para auxiliar nesse processo 
Ambos os skills devem usar como base um requisito funcional macro, por exemplo "/Users/jessicatitschkoski/projects/myfamilypal/01-requisitos-funcionais/01-identidade-e-familia"

1- Skill de audit para revisar tudo que está definido e o que está faltando para que o requisito funcional fique disponivel para desenvolvimento, essa skill deve gerar um HTML com a rastreabilidade do que está faltando princilapmente de artefatos para que o requisito possa ser revisado de forma holistica 

2 - Skill de revisão holistica de todos os items de um requisito funcional, essa visão holistica deve seguir de forma granular e dar em um unico HTML a visibilidade do requisito, da ADRs relacionadas a ele, os componentes do design system relacionados aquele requisito e também a tela relacionada aquele requisito para que todos os items de definiçao de solução sejam revistos de uma vez só 

Nesse HTML também deve ser possivel fazer o input de feedbacks, aprovaçao ou rejeiçao daquele item para ser retrabalhado
Gere uma nova pasta para conter a revisao desses requisitos de forma holistisca para manter a rastreabilidade dos reviews e o progresso com o tempo

