---
id: REV-SAU-2026-12-09-r01
status: registrado
deriva_de: [10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-09-r01/decisoes.json]
afeta: [01-requisitos-funcionais/03-saude-e-exercicios]
atualizado: 2026-12-09
---

# Rodada 2026-12-09-r01 — 03-saude-e-exercicios

Revisor: **Guilherme** · exportado em 2026-12-09T15:57:12.704Z · registrado em 2026-12-09T16:00:53

Resultado: **28 aprovados**, **4 rejeitados (retrabalho)**, 77 sem decisão, de 109 itens.

## Retrabalho (rejeitados)

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Módulo | MOD-SAU | 03-saude-e-exercicios | Incorporar feedbacks das perguntas em aberto  No momento de registrar o peso e as repetiçoes de uma serie durante o treino, considerar os evento de input do teclado como a açao de submit, incorporar essa regra no componente de input field, o tap/click no checkmark tambem faz o mesmo  No caso do descanso em exercicios em supersets o descanso sempre é executado no fim do ultimo exercicio com a soma dos descansos registrados em cada um |
| Pergunta em aberto | SAU-P-03 | O plano semanal tem horário? Há lembretes? O protótipo mostra "Próximo treino · amanhã 18:00" | O Vamos definir 2 modelos de plano um semanal fixo por dia da semana, outro por estrutura de treino deixando flexivel os dias que podem ser utilizados  Um plano ABC folga ABC folga fica com 8 dias um plano ABCD folga ABCD, mesma coisa um plano bro split ABCDE |
| Pergunta em aberto | SAU-P-07 | Dá para registrar peso ou medida sem objetivo? | Eu posso querer apenas registrar o estado atual e não estar atrás de um objetivo, apenas para manter o historico, manter a sugestão de objetivo, mas as 2 infos não precisam existir ao mesmo tempo |
| Pergunta em aberto | SAU-P-14 | O assistente pode sugerir ou montar planos de treino? | Definir como um requisito do assistente isoladamente, nao faz parte do 03-saude-e-exercicios |

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Pergunta em aberto | SAU-P-01 | Um adulto vê treinos, objetivos e progresso de outro adulto da família (inclusive administradores)? (`IDF-P-12`, `VIS-PQ-06`) | — |
| Pergunta em aberto | SAU-P-02 | Um adulto pode gerenciar treinos e objetivos de outro adulto (cenário plausível a validar: um adulto monta o plano de treino do cônjuge)? | — |
| Pergunta em aberto | SAU-P-04 | O que o botão "Iniciar treino" faz: guia a execução, ou só registra que foi feito? | Seguir SAU-P-16 |
| Pergunta em aberto | SAU-P-05 | Há biblioteca de exercícios pré-cadastrados (gerida no backoffice) ou o nome é livre? | — |
| Pergunta em aberto | SAU-P-06 | Quais tipos de objetivo existem? O protótipo mostra peso corporal, cintura e "Correr 5 km em 28 min" | um exemplo na persona Guilherme para objetivo de desempenho: nadar 1500m em 30mins continuos, nadar 2Km continuos |
| Pergunta em aberto | SAU-P-08 | Mais de um registro por dia no mesmo objetivo? | — |
| Pergunta em aberto | SAU-P-09 | Unidades: o produto é em português, mas a família pode morar em país com unidades imperiais (lb, in) | — |
| Pergunta em aberto | SAU-P-10 | O objetivo é concluído sozinho ao atingir o alvo? | — |
| Pergunta em aberto | SAU-P-11 | Há restrições para objetivos de peso de dependentes (ex.: perder peso)? | — |
| Pergunta em aberto | SAU-P-12 | Excluir um objetivo apaga o histórico de progresso dele? Qual o nível de confirmação? | — |
| Pergunta em aberto | SAU-P-13 | Integração com Apple Saúde / Health Connect e balanças inteligentes? | — |
| Pergunta em aberto | SAU-P-15 | O plano de treino tem dias em **sequência** (Dia 1, Dia 2… sem dia fixo da semana), além do modo por dia da semana? | — |
| Pergunta em aberto | SAU-P-16 | "Iniciar treino" guia a execução (registro por série, descanso, resumo)? | — |
| Pergunta em aberto | SAU-P-17 | Há biblioteca de exercícios? Quem mantém? Tem mídia? | dentro dos requisitos, ja vamos definir o catalogo de exercicios pre-definidos, e gerar um artefato .json com essas informaçoes, e tratar como anexo do requisito  Vamos atualizar a Estrutura de pastas e adicionar uma nova pasta de "artefatos" o catalogo de exercicio sendo um deles, outro artefato é padronizar a parte de "copy" ou conteúdo do app, vamos padronizar todas as strings usadas nas apps frontend derivando desse catalogo unico, tambem centralizando a traduçao de todas as strings, essa etapa deve fazer parte dos requisitos finais. Alterar o skill de auditoria e de revisão de requisitos para incluir eles também |
| Pergunta em aberto | SAU-P-18 | Como estimar o 1RM? | — |
| Pergunta em aberto | SAU-P-19 | Como contar volume e carga de halteres e de peso corporal? | — |
| Pergunta em aberto | SAU-P-20 | O timer de descanso funciona com o app em segundo plano? Avisa como? | definir asset de som com aviso sonoro, deve usar channel diferente do channel de musica nos apps, para o asset definir som com tres pulsos intervalados em 1 segundo cada nos ultimos 3 segundos do descanso |
| Pergunta em aberto | SAU-P-21 | Quais recordes pessoais existem e quem os vê? | — |
| Pergunta em aberto | SAU-P-22 | Dá para copiar um treino ou plano para outro membro da família (ex.: o casal segue o mesmo plano; o responsável adapta um plano para o filho)? | — |
| Pergunta em aberto | SAU-P-23 | Duas pessoas da família podem treinar juntas na mesma sessão, num só aparelho? | — |
| Pergunta em aberto | SAU-P-24 | O que acontece com uma sessão em andamento se o app fecha, o aparelho fica sem rede ou a pessoa esquece de concluir? | Definir ADR para armazenamendo da informação local em cada app Definir ADR para como gerenciar a execução em  segundo plano em cada app |
| ADR | ADR-0015 | Identidade com Amazon Cognito, Google federado e claims de família | As ADRS e componentes do Design System que ja estavam aprovados em requisitos anteriores aparecem novamente na revisão, vamos rever a skill e o script para considerar que requisitos já aprovados ou apareçam com o status correto, ou nem apareçam O mesmo vale para perguntas em aberto que foram respondidas em uma revisão anterior e já tem uma decisão atrelada |
| ADR | ADR-0017 | O assistente age com as capacidades do usuário (repasse do token no MVP) | — |
| ADR | ADR-0018 | Contratos CQRS: commands e queries RPC sobre HTTP, eventos em CloudEvents, JSON Schema | — |
| Tela | saude-e-exercicios/BibliotecaExercicios | Biblioteca de exercícios | — |
| Tela | saude-e-exercicios/ExecucaoTreino | Execução guiada do treino | — |
| Tela | saude-e-exercicios/ResumoTreino | Resumo do treino concluído | — |
| Tela | saude-e-exercicios/TreinosPlano | Treinos: plano e dias | — |

