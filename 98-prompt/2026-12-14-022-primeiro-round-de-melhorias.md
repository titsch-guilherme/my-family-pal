# 2026-12-14 — Primeiro round de melhorias no app

Thread "Projeto para criar app de gestão familiar" (coordenação do round). Pedido do responsável no project chat, 21:43 UTC. Itens registrados no backlog em `08-governanca/backlog/README.md`, seção "Primeiro round de melhorias".

## Prompt 1 (21:43 UTC)

Gostaria de fazer o primeiro round de melhorias no app, vamos fazer eles em lotes pequenos mantendo os releases acontecendo na app, pause eles assim que o consumo de tokens da conta atingir 97%

Segue os items que quero implementar, abra uma thread para coordenar a implementação e outras threads menores para definir o design e RNF, RF, e ADRs e depois implementar

Segue a lista de melhorias, inclua elas no controle de backlog tambem:

# Items a serem implementados
## Items do Backlog a priorizar e implementar
BL-APP-DADOS-02
BL-APP-DADOS-01
BL-IDF-PERFIL-01
BL-IDF-UNIDADES-01

## melhorias de tela
1. Adicionar exercício
1.1. Filtro de exercicios colapsado com um icone de filtro que expande os filtros, apeas os filtros selecionados ficam visiveis com um chip e um x para exclui-lo, precisa ajustar o componente de chip
1.2. Adicionar hint para adicionar exercico da familia ao lado do icone do filtro, criar novo

2. Tela inicial de treinos
2.x Adicionar tela de planos, um plano ativo para o membro, e catalogo de planos da familia, os planos arquivados vao para o catalogo. Fluxo: "Sem Plano" > "Arquiva plano" -> duas açoes disponiveis, criar plano, escolher plano ficam disponiveis
2.x Ao adicionar um treino, ele deve automaticamente ja ser associado a um dia da semana, ou a rotaçao do plano o treino nunca fica solto no plano, a sessão "Outros treinos" nao precisa existir
2.x A Clicar em adicionar treino o fluxo segue direto para a adição de exercicios e não é possivel definir o nome do treino antes de cria-lo, vamos definir uma forma para que seja possivel definir o nome antes da criaçao de fato, e que seja compativel com os 2 fluxos tanto pelo botão adicionar treino, quanto quando iniciado pelo adicionar plano
2.x No dialog de Criar plano, adicionar um pequeno texto descritivo da opcao selecionada "Por estrutura" e "Por dia da semana"
2.x O modo padrão de treinos em um plano é sempre rotation
2.x Adicionar a capacidade swipe lateral na tela de Execuçao de treino para mover entre o
2.x Adicionar a capacidade de excluir treino de um plano
2.x Adicionar capacidade de arquivar plano e excluir plano na tela de visão geral
2.x Alterar o termo de "Plano" para "Plano de treino"

3. Tela de alimentaçao
3.x. Para o primeiro uso criar um guia assistido de atividades necessárias para conseguir calcular um cardápio de forma consistente, meta calculada para cada membro adulto, pelo menos 2 ou 3 receitas por tipo de refeição, café da manhã, almoco e lanche
3.x Suportar o swipe lateral no Cardapio e no diário
3.x Mudar diário como primeira tab de alimentação
3.x Fazer os alertas de Cardapio dismissable, suprimir os avisos que podem ser substituídos pelo guia assistido. Tambem empilhar os alertas similar o sistema de notificação do Android, que empilha todas as notificações e possivel expandir qndo há multiplos

4. Tela de inicio
4.x Guia de introdutorio de açoes que podem ser feitas no app por módulo(alimentacao[cardapio, receita, alimento, log de primeira refeição], saude[criar plano, criar treino, criar objetivo, registrar progresso]), reutilizar o guia assistido de cardapio
4.x Propor novo layout usando o mfp-brand-art como referencia, para que a tela seja mais fluida e tenha uma percepçao mais dinamica

5. Design
5.x Novo logo para a app, remover o "F" e criar um logo baseado apenas na mfp-brand-art
5.x Tratar logos diferentes para tema claro e escuro(android possui, nao sei se iOS tambem tem isso)

## Carga de dados
Adicionar carga de dados de alimentos baseado nas 2 fontes de dados ja selecionadas por ADR. fazer a carga como um _artefato aplicado no deploy, definir melhor forma de armazena-lo, seja no proprio git, ou um pre-load no S3 e aplicar no momento de deploy

Vamos atualizar o _artefato de exercicios iniciais na plataforma usando um repositorio opensource, essa foi um que encontrei, mas pode ser outros tambem https://github.com/yuhonas/free-exercise-db seguir mesma definição de deploy que a carga de alimentos

Adicionar carga de receitas basedo na planilha(https://docs.google.com/spreadsheets/d/1WBNTdFTGv6gT32wKLhB22dZf_2qEQ5yRCErRUrHXBGM/edit?gid=0#gid=0) considere todas as tabs. Elas ficam disponiveis para o usuário mas não sao adicionadas na familia automaticamente, e podem ser incorporadas pela tela de receitas
Faça a carga inicial como _artefato sem o backoffice, ele nao está implementado ainda

## suporte multi-language mobile apps
Adicionar na tela de membro uma configuração para definir o idoma do app
No Android, adicionar suportea https://developer.android.com/guide/topics/resources/app-languages
