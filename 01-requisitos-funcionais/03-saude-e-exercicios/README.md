---
id: MOD-SAU
status: aprovado
deriva_de: [00-visao/proposta-de-valor, 00-visao/roadmap, 98-prompt/2026-12-07-001-initial-review.md, 98-prompt/2026-12-09-001-treinos-expandidos.md, 05-design/_arquivo/0-prototipo-inicial]
afeta: [app-android, app-ios, web-app, api-agente, servico-saude]
atualizado: 2026-12-27
aprovado_em: 2026-12-10   # revisão r03 do módulo 03
---

# 03-saude-e-exercicios

> **Módulo aprovado** na rodada `2026-12-10-r03` de `10-revisoes-de-requisitos/03-saude-e-exercicios` (47 RFs, 5 capacidades, perguntas em aberto, ADRs, artefatos, componentes, telas e fluxos de treino). A revisão, adiada em 2026-12-07 (ADI-006), foi feita em três rodadas (r01 e r02 em 2026-12-09, r03 em 2026-12-10).

Módulo de saúde e exercícios (fase `VIS-FASE-2` do roadmap): treinos, objetivos e registro de progresso (peso, medidas) de cada membro.

## Visão do módulo

Dar a cada membro um lugar para seus **treinos** e **objetivos**, e um jeito rápido de **registrar o progresso** (peso, medidas, desempenho) ligado a cada objetivo, tudo ligado à rotina da família (pedido, primeira iteração: "cadastro de treinos, cadastro de objetivos e inserir progresso para um objetivo"). O responsável gerencia os dados do dependente com autonomia total. Tudo o que existe nas telas também pode ser pedido ao assistente (`VIS-PRI-03`), dentro das permissões de quem pede.

**Expansão de 2026-12-09:** a pedido do responsável, a área de treinos foi ampliada usando como referência de funcionalidades um app de musculação de mercado (JEFIT): plano com dias, biblioteca de exercícios, execução guiada com registro por série e descanso, resumo do treino e recordes. Só as funcionalidades servem de referência; marca, imagens e visual são próprios do My Family Pal. Os requisitos novos estão em rascunho e dependem das sugestões `SAU-P-15` a `SAU-P-24`.

## Escopo

| Entra | Não entra (nesta fase) |
|---|---|
| Treinos por membro, com exercícios (séries, repetições ou duração, carga), **alvo por série**, superset e troca de exercício | Vídeos de execução; ilustrações animadas (decidido em 2026-12-09, SAU-P-17) |
| **Plano de treino** em dois modelos: **semanal** (por dia da semana) ou **por estrutura** (ciclo de treinos e folgas, ex.: "A B C folga A B C folga"), com duração estimada (decidido em 2026-12-09, SAU-P-03) | Lembretes e calendário (fase 3 do roadmap) (decidido em 2026-12-09, SAU-P-03) |
| **Biblioteca de exercícios** (base do produto + exercícios personalizados da família), com grupos musculares e equipamento (decidido em 2026-12-09, SAU-P-17) | Integração com relógios e apps de saúde (Apple Saúde, Health Connect): frequência cardíaca e calorias (decidido em 2026-12-09, SAU-P-13) |
| **Execução guiada** do treino: registro por série, timer de descanso, troca e inclusão de exercício na hora (decidido em 2026-12-09, SAU-P-16) | Treinar junto (duas pessoas na mesma sessão num só aparelho) (decidido em 2026-12-09, SAU-P-23) |
| **Resumo do treino**: duração, volume, recordes, mapa muscular; **histórico por exercício** com 1RM estimado (decidido em 2026-12-09, SAU-P-18, SAU-P-19, SAU-P-21) | Compartilhar o resumo fora do app; mural de conquistas da família (decidido em 2026-12-09, SAU-P-21) |
| Registro rápido de sessão sem execução guiada (`RF-SAU-TREINO-007`) | |
| Copiar treino ou plano para outro membro da família (decidido em 2026-12-09, SAU-P-22) | |
| Objetivos com valor inicial, valor-alvo e prazo opcional (peso, medidas, desempenho) | Fotos de progresso; cálculo de IMC; interpretação ou recomendações de saúde (a gordura corporal entra só como **estimativa** pelas dobras, `SAU-P-25`) |
| **Avaliação corporal** com medidas de uma lista fechada: peso, % de gordura, circunferências (pescoço, ombros, peitoral, cintura, abdômen, quadril; braço relaxado e contraído, antebraço, coxa e panturrilha, de cada lado) e dobras cutâneas nos protocolos de 3 e 7 dobras; catálogo em [`_artefatos/catalogo-de-medidas`](../_artefatos/catalogo-de-medidas/README.md) (pedido em 2026-12-10, revisão r02) | Medidas livres digitadas pela pessoa; bioimpedância e outros protocolos de dobras |
| Registro e histórico de progresso de peso e medidas, **com ou sem objetivo** (decidido em 2026-12-09, SAU-P-07) | |
| Gestão dos dados do dependente pelo responsável | Delegação e consentimento entre adultos (não há: adultos veem e editam tudo uns dos outros) (decidido em 2026-12-07, PQ-028 e PQ-144) |
| Uso de todas as funcionalidades pelo assistente | Planos de treino sugeridos ou montados pela IA: requisito do módulo `04-assistente-ia` (decidido em 2026-12-09, SAU-P-14); metas de macros (módulo `02-alimentacao`) |

## Atores

| Ator | Quem é | O que faz neste módulo |
|---|---|---|
| Membro adulto / Administrador | Adulto ativo | Gerencia os próprios treinos, objetivos e progresso e os de outros adultos da família (decidido em 2026-12-07, PQ-028 e PQ-144) |
| Responsável | Qualquer adulto ativo da família, administrador ou membro (`RN-IDF-MEMBRO-004`; revisto em 2026-12-13, DIV-015) | Gerencia treinos, objetivos e progresso do dependente, com autonomia total |
| Dependente com conta vinculada | Dependente que entra no app | Vê e altera os próprios treinos e objetivos, registra o **próprio progresso** e sessões (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08) |
| Assistente | Assistente de IA (`01-requisitos-funcionais/04-assistente-ia`) | Executa as ações do módulo **em nome do usuário do chat, com as permissões dele** |

Complemento à matriz `RN-IDF-MEMBRO-012`:

| Ação | Administrador | Membro adulto | Dependente com conta vinculada |
|---|---|---|---|
| Gerenciar os próprios treinos, objetivos e progresso | ✓ | ✓ | ✓ os próprios (PQ-026, revisto em 2026-12-08); progresso já registrado não é editado nem excluído pelo dependente |
| Gerenciar treinos, objetivos e progresso de um **dependente** | ✓ responsável | ✓ responsável (revisto em 2026-12-13, DIV-015) | ✗ |
| Ver e editar treinos, objetivos, progresso e medidas de outro **adulto** (sem delegação) | ✓ (PQ-028) | ✓ (PQ-028) | ✗ |
| Usar o assistente com essas ações | ✓ | ✓ | com as mesmas restrições |

## Idioma e unidades

Decidido em 2026-12-07 (PQ-147): o app é multi-idioma desde o início (en-US e pt-BR) e a unidade de medida é configuração do app (ex.: kg/cm ou lb/in); internamente peso, medidas e cargas são armazenados em unidades internacionais (SI) e convertidos só na apresentação. Ver `RN-SAU-OBJETIVO-002`, `RN-SAU-TREINO-003`. Desde a primeira rodada de feedbacks (CFG-02, ADR-0082), a unidade é a da preferência de quem usa o app: carga em `RF-SAU-EXECUCAO-013` e `RN-SAU-EXECUCAO-016`; peso e medidas em `RF-SAU-PROGRESSO-009` e `RN-SAU-PROGRESSO-012`. Internacionalização: `02-requisitos-nao-funcionais/01-sistema/internacionalizacao`.

## Capacidades

| Capacidade | Resumo | Requisitos |
|---|---|---|
| [treinos](capacidades/treinos/README.md) | Treinos com exercícios, alvo por série, superset e troca; plano de treino (dias da semana ou sequência); registro rápido de sessão; cópia para outro membro | `RF-SAU-TREINO-001` a `-016` |
| [exercicios](capacidades/exercicios/README.md) | Biblioteca de exercícios (base e personalizados), grupos musculares, histórico por exercício, 1RM estimado e recordes pessoais | `RF-SAU-EXERCICIO-001` a `-006` |
| [execucao-de-treino](capacidades/execucao-de-treino/README.md) | Sessão guiada: registro por série, descanso, ajustes na hora, resumo e salvamento | `RF-SAU-EXECUCAO-001` a `-013`, `-015`, `-016` |
| [objetivos](capacidades/objetivos/README.md) | Objetivos com valor inicial, alvo e prazo; estados; % concluído | `RF-SAU-OBJETIVO-001` a `-007` |
| [progresso](capacidades/progresso/README.md) | Registros de progresso por objetivo, histórico e gráfico | `RF-SAU-PROGRESSO-001` a `-006` |

## Estados e termos do módulo

| Termo | Definição curta | Casa da definição |
|---|---|---|
| Treino | Plano de exercícios de um membro (ex.: "Treino A — Peito e tríceps") | `RN-SAU-TREINO-001` |
| Exercício (do treino) | Item de um treino: exercício da biblioteca, séries com alvo por série (repetições **ou** duração, carga opcional), descanso | `RN-SAU-TREINO-003`, `-011` |
| Exercício (da biblioteca) | Definição reutilizável: nome, grupos musculares, equipamento, tipo de registro; **base** (do produto) ou **personalizado** (da família) | `RN-SAU-EXERCICIO-001` |
| Plano de treino | Treinos de um membro no modelo **semanal** (dia da semana com treino ou folga) ou **por estrutura** (ciclo de treinos e folgas, sem dia fixo) | `RN-SAU-TREINO-005`, `-010` |
| Superset | Dois ou mais exercícios do treino feitos em sequência; o descanso vem só depois do último e soma os descansos do grupo | `RN-SAU-TREINO-013` |
| Sessão | Execução de um treino em uma data; **em andamento**, **concluída** ou **descartada** | `RN-SAU-TREINO-006`, `RN-SAU-EXECUCAO-001` |
| Série registrada | Carga e repetições (ou duração) feitas numa série da sessão | `RN-SAU-EXECUCAO-003` |
| Volume | Soma de carga × repetições das séries registradas | `RN-SAU-EXECUCAO-007` |
| 1RM estimado | Carga máxima estimada para uma repetição, calculada a partir de uma série | `RN-SAU-EXERCICIO-006` |
| Recorde pessoal | Melhor marca do membro num exercício (carga, 1RM estimado, repetições, volume) | `RN-SAU-EXERCICIO-007` |
| Objetivo | Resultado desejado com valor inicial, alvo e prazo opcional; estados **Ativo**, **Concluído**, **Arquivado** | `RN-SAU-OBJETIVO-001`, `-005` |
| Registro de progresso | Valor medido em uma data para um objetivo | `RN-SAU-PROGRESSO-001` |
| % concluído | Fração do caminho entre o valor inicial e o alvo já percorrida | `RN-SAU-OBJETIVO-004` |

Termos já definidos em `00-visao/glossario` (seção 4): "meta" é reservado para macros; aqui se usa **objetivo**.

## Dependências

- Módulo `01-identidade-e-familia`: membros, dependentes, responsável, matriz de permissões.
- Módulo `04-assistente-ia`: catálogo de ferramentas e confirmações (`RN-IA-LIMITES-005`, `-008`, `-009`).
- Módulo `02-alimentacao`: independente; a recomposição corporal liga objetivos a metas de macros apenas pela pessoa que os usa.
- RNF: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`, `internacionalizacao` (unidades), `usabilidade-e-acessibilidade`.
- Arquitetura: `03-arquitetura/01-sistema/03-cqrs-e-eventos`, `03-arquitetura/01-sistema/04-dados` (dados sensíveis).
- Design: telas em rascunho de treinos em `05-design/telas/1-rascunho/saude-e-exercicios/` (índice [`05-design/telas/saude-e-exercicios.md`](../../05-design/telas/saude-e-exercicios.md)); `05-design/_arquivo/0-prototipo-inicial` (telas `Saude` (Treinos), `Objetivo`, `Assistente`).
- Módulo `05-backoffice`: a curadoria do catálogo base de exercícios ainda não tem capacidade (PQ-242).

## Dados sensíveis

**Todos os dados do módulo são dados de saúde** (peso, medidas, objetivos, treinos) e, no caso de dependentes, também dados de dependentes. Adultos veem e editam os dados de saúde uns dos outros (decidido em 2026-12-07, PQ-028 e PQ-144); dependentes ficam com os responsáveis. Retenção, exportação e exclusão (ao sair da família ou excluir a conta), minimização nos registros de auditoria do assistente e o uso de dados por provedores de modelo seguem `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. Nenhuma tela do backoffice exibe esses dados (`05-backoffice`).

## Perguntas em aberto

Todas estão decididas: `SAU-P-38` a `SAU-P-42`, na revisão r41 (2026-12-27), `SAU-P-37`, na revisão r38 (2026-12-26), `SAU-P-32` a `SAU-P-36`, na revisão r35 (2026-12-24), `SAU-P-30` e `SAU-P-31`, na revisão r34 (2026-12-23), e `SAU-P-26` a `SAU-P-29`, na revisão r23 (2026-12-16). As anteriores: as de 2026-12-07 na revisão da iteração 07 e as demais na revisão r01 do módulo, em 2026-12-09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-09-r01`). Os requisitos citam a decisão como "(decidido em 2026-12-09, SAU-P-NN)".

| # | Pergunta | Decisão | Afeta |
|---|---|---|---|
| SAU-P-01 | Um adulto vê treinos, objetivos e progresso de outro adulto da família (inclusive administradores)? (`IDF-P-12`, `VIS-PQ-06`) | **Decidido em 2026-12-07 (PQ-028 e PQ-144):** sim, adultos veem **e editam** treinos, objetivos, progresso e medidas uns dos outros; dependentes com os responsáveis | `RN-SAU-TREINO-002`, `RN-SAU-OBJETIVO-002`, `RN-SAU-PROGRESSO-002` |
| SAU-P-02 | Um adulto pode gerenciar treinos e objetivos de outro adulto (cenário plausível a validar: um adulto monta o plano de treino do cônjuge)? | **Decidido em 2026-12-07 (PQ-028 e PQ-144):** sem delegação; a edição entre adultos é direta e registrada com o autor | `RF-SAU-TREINO-009`, `RN-SAU-TREINO-008` |
| SAU-P-03 | O plano semanal tem horário? Há lembretes? O protótipo mostra "Próximo treino · amanhã 18:00" | **Decidido em 2026-12-09 (revisão r01):** dois modelos de plano: **semanal** (cada dia da semana tem um treino ou é folga; horário opcional) e **por estrutura** (ciclo de treinos e folgas sem dia fixo da semana, que a pessoa faz nos dias que puder; ex.: "A B C folga A B C folga" = ciclo de 8 dias; "A B C D folga"; divisão por grupo muscular "A B C D E"). Lembretes só com o módulo de calendário e lembretes (fase 3) | `RF-SAU-TREINO-006`, `-010`, `RN-SAU-TREINO-005`, `-010` |
| SAU-P-04 | O que o botão "Iniciar treino" faz: guia a execução, ou só registra que foi feito? | **Decidido em 2026-12-09 (revisão r01):** segue SAU-P-16 (execução guiada); o registro rápido continua | `RF-SAU-TREINO-007`, `RN-SAU-TREINO-006` |
| SAU-P-05 | Há biblioteca de exercícios pré-cadastrados (gerida no backoffice) ou o nome é livre? | **Decidido em 2026-12-09 (revisão r01):** substituída por SAU-P-17 (biblioteca de exercícios) | `RN-SAU-TREINO-003` |
| SAU-P-06 | Quais tipos de objetivo existem? O protótipo mostra peso corporal, cintura e "Correr 5 km em 28 min" | **Decidido em 2026-12-09 (revisão r01):** três tipos: peso corporal (kg), medida corporal (cm; nome livre, ex.: cintura, quadril) e desempenho (nome e unidade livres). Exemplos de desempenho: "Correr 5 km em 28 min", "Nadar 1.500 m em 30 min contínuos", "Nadar 2 km contínuos" | `RF-SAU-OBJETIVO-002`, `RN-SAU-OBJETIVO-002` |
| SAU-P-07 | Dá para registrar peso ou medida sem objetivo? | **Decidido em 2026-12-09 (revisão r01):** sim. A pessoa pode registrar peso ou medida só para manter o histórico, sem objetivo; o app continua sugerindo criar um objetivo, mas não exige. Registro e objetivo não precisam existir juntos; havendo objetivo ativo da mesma medida, o registro conta para ele | `RF-SAU-PROGRESSO-005`, `RN-SAU-PROGRESSO-001`, `-008` |
| SAU-P-08 | Mais de um registro por dia no mesmo objetivo? | **Decidido em 2026-12-09 (revisão r01):** permitido; o valor atual é o registro de data mais recente (em empate, o último criado) | `RN-SAU-PROGRESSO-003` |
| SAU-P-09 | Unidades: o produto é em português, mas a família pode morar em país com unidades imperiais (lb, in) | **Decidido em 2026-12-07 (PQ-147):** unidade de medida é configuração do app (métrico ou imperial); armazenamento em unidades internacionais (kg, cm) e conversão só na apresentação | `RN-SAU-OBJETIVO-002`, `RN-SAU-PROGRESSO-001` |
| SAU-P-10 | O objetivo é concluído sozinho ao atingir o alvo? | **Decidido em 2026-12-09 (revisão r01):** o app avisa e oferece concluir; o usuário decide. Alvo atingido sem conclusão não muda o estado | `RF-SAU-OBJETIVO-005`, `RN-SAU-OBJETIVO-005` |
| SAU-P-11 | Há restrições para objetivos de peso de dependentes (ex.: perder peso)? | **Decidido em 2026-12-09 (revisão r01):** sem restrição técnica; o responsável decide; exibir o aviso de que o app não substitui profissional de saúde. Decisão de produto e privacidade | `RF-SAU-OBJETIVO-007`, `RN-SAU-OBJETIVO-009` |
| SAU-P-12 | Excluir um objetivo apaga o histórico de progresso dele? Qual o nível de confirmação? | **Decidido em 2026-12-09 (revisão r01):** apaga; a tela diz quantos registros serão apagados e oferece "Arquivar" como alternativa. Confirmação: simples se só houver o registro inicial, **reforçada** se houver outros registros (`RN-SAU-OBJETIVO-007`; já refletido no catálogo de ferramentas) | `RF-SAU-OBJETIVO-006`, `RN-SAU-OBJETIVO-007` |
| SAU-P-13 | Integração com Apple Saúde / Health Connect e balanças inteligentes? | **Decidido em 2026-12-09 (revisão r01):** fora desta fase | escopo |
| SAU-P-14 | O assistente pode sugerir ou montar planos de treino? | **Decidido em 2026-12-09 (revisão r01):** fora do módulo 03. Sugerir ou montar planos de treino passa a ser requisito próprio do assistente (`04-assistente-ia`, `RF-IA-PLANOS-001`); aqui o assistente só registra o que o usuário define | escopo; `04-assistente-ia` |
| SAU-P-15 | O plano de treino tem dias em **sequência** (Dia 1, Dia 2… sem dia fixo da semana), além do modo por dia da semana? | **Decidido em 2026-12-09 (revisão r01):** sim; refinada por SAU-P-03: o modo "sequência" é o plano **por estrutura**, com folgas no ciclo. Um plano ativo por membro; o próximo dia é o seguinte ao último feito, voltando ao início depois do último | `RF-SAU-TREINO-010`, `RN-SAU-TREINO-010` |
| SAU-P-16 | "Iniciar treino" guia a execução (registro por série, descanso, resumo)? | **Decidido em 2026-12-09 (revisão r01):** sim: sessão guiada com registro por série, timer de descanso e resumo; o registro rápido (`RF-SAU-TREINO-007`) continua para quem só quer marcar que fez | capacidade `execucao-de-treino` |
| SAU-P-17 | Há biblioteca de exercícios? Quem mantém? Tem mídia? | **Decidido em 2026-12-09 (revisão r01):** biblioteca **base** mantida pela equipe do produto e exercícios **personalizados** da família. Cada exercício tem nome, grupos musculares (primários e secundários), equipamento e ilustração estática própria; sem vídeo nesta fase. O catálogo base inicial é **definido nos requisitos**, como artefato anexo: [`_artefatos/catalogo-de-exercicios`](../_artefatos/catalogo-de-exercicios/README.md) | capacidade `exercicios`, `RN-SAU-TREINO-003`, `ART-EXERCICIOS` |
| SAU-P-18 | Como estimar o 1RM? | **Decidido em 2026-12-09 (revisão r01):** fórmula de Epley (carga × (1 + repetições ÷ 30)), só para séries com carga e de 1 a 12 repetições; sempre exibido como "estimado" | `RN-SAU-EXERCICIO-006` |
| SAU-P-19 | Como contar volume e carga de halteres e de peso corporal? | **Decidido em 2026-12-09 (revisão r01):** carga informada **por halter** quando o equipamento é par de halteres, e o volume conta os dois; exercícios de peso corporal sem carga extra não entram no volume (entram repetições) | `RN-SAU-EXECUCAO-007`, `RN-SAU-EXERCICIO-002` |
| SAU-P-20 | O timer de descanso funciona com o app em segundo plano? Avisa como? | **Decidido em 2026-12-09 (revisão r01):** sim: aviso local quando o descanso termina, com permissão de notificação pedida só na primeira sessão guiada; sem permissão, o aviso é só dentro do app. **Som próprio:** três pulsos com 1 s de intervalo nos últimos 3 s do descanso, tocado num canal de áudio de aviso, separado do canal de música (a música da pessoa não para); vibração conforme o aparelho | `RF-SAU-EXECUCAO-004`, `RN-SAU-EXECUCAO-005`, `RN-SAU-EXECUCAO-013` |
| SAU-P-21 | Quais recordes pessoais existem e quem os vê? | **Decidido em 2026-12-09 (revisão r01):** maior carga, maior 1RM estimado, mais repetições numa série e maior volume do exercício numa sessão. Aparecem no resumo e no histórico do exercício para quem já vê os treinos do membro; sem mural da família nem compartilhamento externo nesta fase | `RF-SAU-EXERCICIO-006`, `RN-SAU-EXERCICIO-007` |
| SAU-P-22 | Dá para copiar um treino ou plano para outro membro da família (ex.: o casal segue o mesmo plano; o responsável adapta um plano para o filho)? | **Decidido em 2026-12-09 (revisão r01):** sim, cópia independente (mudanças posteriores não se propagam), dentro das permissões de quem copia; o histórico não é copiado | `RF-SAU-TREINO-016`, `RN-SAU-TREINO-016` |
| SAU-P-23 | Duas pessoas da família podem treinar juntas na mesma sessão, num só aparelho? | **Decidido em 2026-12-09 (revisão r01):** fora desta fase: cada um registra a própria sessão | escopo |
| SAU-P-24 | O que acontece com uma sessão em andamento se o app fecha, o aparelho fica sem rede ou a pessoa esquece de concluir? | **Decidido em 2026-12-09 (revisão r01):** a sessão fica salva no aparelho e é retomada ao abrir; sem atividade por 6 horas, o app oferece concluir com o que foi registrado ou descartar; nada é perdido sem a escolha da pessoa. Como cada app guarda dados no aparelho e executa em segundo plano fica em ADRs: [ADR-0038](../../03-arquitetura/01-sistema/02-decisoes-adr/0038-armazenamento-local-nos-apps.md) e [ADR-0039](../../03-arquitetura/01-sistema/02-decisoes-adr/0039-execucao-em-segundo-plano-nos-apps.md) | `RF-SAU-EXECUCAO-009`, `RN-SAU-EXECUCAO-010` |
| SAU-P-25 | O app calcula o % de gordura corporal a partir das dobras? | **Decidido em 2026-12-10 (revisão r03):** sim, só para adultos (18+), pelas equações de Jackson e Pollock (3 ou 7 dobras) e de Siri, arredondado a 0,1% e sempre exibido como "estimado"; pede sexo e idade se o perfil não tiver; sem estimativa para dependentes e sem interpretação de saúde | `RF-SAU-PROGRESSO-008`, `RN-SAU-PROGRESSO-010` |
| SAU-P-26 | Com que conta o app indica aumentar, manter ou diminuir a carga? | **Decidido em 2026-12-16 (revisão r23; 1ª rodada de feedbacks, FB-EXE-11):** aumentar um passo quando nas 3 últimas sessões todas as séries chegaram ao alvo com a mesma carga; diminuir um passo quando nas 2 últimas metade ou mais ficou abaixo; nos outros casos, manter. Ex.: 14 kg × 12 em todas as séries de 3 treinos sugere 15 kg. Menos de 3 sessões, sem alvo ou dependente: sem indicação | `RF-SAU-EXECUCAO-012`, `RN-SAU-EXECUCAO-015` |
| SAU-P-27 | O tempo em pausa conta na duração do treino, e registrar uma série retoma sozinho? | **Decidido em 2026-12-16 (revisão r23; FB-EXE-02):** não conta, e registrar uma série retoma o treino, para ninguém terminar com o relógio parado | `RF-SAU-EXECUCAO-011`, `RN-SAU-EXECUCAO-014` |
| SAU-P-28 | Ao registrar a última série do treino, o app vai sozinho para o resumo? | **Decidido em 2026-12-16 (revisão r23; DEC-560):** sim, porque é o passo que faltava para o treino ser salvo; deslizar para a direita volta ao exercício | `RF-SAU-EXECUCAO-007`, `RN-SAU-EXECUCAO-008` |
| SAU-P-29 | No iPhone em modo silencioso e com o app em segundo plano, o que avisa o fim do descanso? O iOS cala o som das notificações nesse modo | **Decidido em 2026-12-16 (revisão r23; FB-PLT-03, DEC-525):** ficar com a vibração e a Live Activity nesse caso; com o app aberto, e sempre no Android, o som toca. Descartado: manter o áudio do app ativo durante o treino, o que gasta mais bateria, pode ser recusado na revisão da App Store e muda o que a ADR-0039 proíbe | `RN-SAU-EXECUCAO-013`, `RF-SAU-EXECUCAO-004`, ADR-0039 |
| SAU-P-30 | Onde ficam os padrões de série do membro? O texto aprovado na r31 dizia "nas preferências (ADR-0070)", mas elas são só da própria conta: ninguém lê as de outra pessoa, e o dependente sem conta não tem nenhuma (PQ-1150) | **Decidido em 2026-12-23 (revisão r34; DEC-1150):** no serviço de saúde, por membro; lê quem vê os treinos e altera o próprio adulto ou o responsável (`CMD-SetTrainingDefaults` e `QRY-GetTrainingDefaults`). Descartado: abrir as preferências da conta a outros membros, com mudança dos ADRs 0070 e 0082 | `RF-SAU-TREINO-019`, `RN-SAU-TREINO-019` |
| SAU-P-31 | Onde o responsável muda os padrões do dependente? O texto aprovado dizia "nas Preferências do Theo", que não existem para quem não tem conta (PQ-1151) | **Decidido em 2026-12-23 (revisão r34; DEC-1151):** item "Padrões de treino" no perfil do dependente, logo abaixo de "Treinos", com a mesma folha. Descartado: criar uma tela Preferências do dependente, que hoje teria só esse item | `RF-SAU-TREINO-019` C05; telas Dependente e FamiliaAdaptativa |
| SAU-P-32 | Antes da contagem regressiva, o app dá uns segundos para a pessoa se posicionar? | **Decidido em 2026-12-24 (revisão r35; DEC-1320):** sim: 5 s de "Prepare-se", com "Começar agora" para pular | `RN-SAU-EXECUCAO-017`; C01 |
| SAU-P-33 | Quando a contagem regressiva chega a zero, a série se registra sozinha e o descanso começa? | **Decidido em 2026-12-24 (revisão r35; DEC-1321):** sim: na prancha as mãos estão no chão. Descartado: esperar o toque em "Registrar série" | `RN-SAU-EXECUCAO-017`; C02 |
| SAU-P-34 | Com que alvo entra um exercício de cronômetro, e o que acontece ao chegar nele? | **Decidido em 2026-12-24 (revisão r35; DEC-1322):** entra com 1 série de 20 min; no alvo, só avisa e continua contando. Descartado: entrar sem alvo | `RN-SAU-EXECUCAO-017`, `RN-SAU-TREINO-015`, `-019`; C05, C06 |
| SAU-P-35 | A série por tempo também registra **distância** (corrida, bicicleta) e **carga** (caminhada do fazendeiro, cadeirinha na parede com anilha)? Hoje nenhum app pede esses dois valores | **Decidido em 2026-12-24 (revisão r35; DEC-1323):** fica para uma entrega seguinte, com requisito próprio, porque muda a tabela de séries, o histórico e os recordes | `RN-SAU-EXERCICIO-002`; futuro |
| SAU-P-36 | Nos 96 exercícios de contagem regressiva feitos um lado de cada vez (prancha lateral, alongamentos), o app conta os dois lados? | **Decidido em 2026-12-24 (revisão r35; DEC-1324):** sim: conta um lado, dá 5 s para trocar, conta o outro e registra uma série. Descartado: uma contagem por série | `RN-SAU-EXECUCAO-017`; C04 |
| SAU-P-37 | No meio do treino, a pessoa fez séries de um exercício e troca, só hoje, por outro. O que acontece com as séries feitas? | **Decidido em 2026-12-26 (revisão r38; DEC-2070):** o exercício antigo fica na sessão com as séries feitas, e o novo entra logo depois com as que faltam. Vale para toda troca, para o histórico e os recordes ficarem no exercício certo. Descartados: só entre repetições e tempo; e passar as séries ao novo, ou apagá-las quando a medida muda | `RN-SAU-EXECUCAO-006`; `RF-SAU-EXECUCAO-005` C09 |
| SAU-P-38 | Quem já tem um objetivo ativo de uma medida cria outro da mesma medida. O valor inicial do novo conta para o que já existia? Hoje fica só no novo, e os dois podem mostrar valores atuais diferentes (PQ-2290) | **Decidido em 2026-12-27 (revisão r41; DEC-2292):** valor igual ao último registro fica só no objetivo novo; valor diferente conta para todos. Descartadas: manter como está, com a exceção escrita; contar sempre para todos, com ponto repetido no histórico | `RN-SAU-PROGRESSO-008`, `RN-SAU-OBJETIVO-003`; `RF-SAU-OBJETIVO-002` C06 |
| SAU-P-39 | Se alguém edita o treino durante a sessão, o resumo ainda oferece "Atualizar o treino"? Hoje oferece, e aceitar pode trazer de volta um exercício que a outra pessoa tirou (PQ-1533) | **Decidido em 2026-12-27 (revisão r41; DEC-2293):** não oferecer quando houve edição depois do início da sessão, ao concluir e no resumo do treino já salvo. Descartada: manter como está, em que só a edição feita depois do fim retira a oferta | `RN-SAU-EXECUCAO-006`, `-018`; `RF-SAU-EXECUCAO-008` C07, `RF-SAU-EXECUCAO-017` C06 |
| SAU-P-40 | Quem é o autor de um treino ou plano copiado: quem copiou ou quem montou o original? (PQ-2291) | **Decidido em 2026-12-27 (revisão r41; DEC-2294):** quem fez a cópia, como o serviço já grava; a origem continua registrada. Descartada: quem montou o original, com mudança no serviço e no que os três apps mostram | `RN-SAU-TREINO-016` |
| SAU-P-41 | Na conta de um dependente, Objetivos e Progresso mostram a escolha "De quem são os dados" só com ele. A fileira continua? (DIV-2185) | **Decidido em 2026-12-27 (revisão r41; DEC-2295):** esconder quando só há uma pessoa, como em Treinos e no Diário. Descartada: manter o desenho | `RN-SAU-OBJETIVO-008`; `RF-SAU-OBJETIVO-007` C03, `RF-SAU-PROGRESSO-006` C02; telas Objetivos e Progresso |
| SAU-P-42 | O que o app diz ao editar um objetivo e ao excluir um registro? No iPhone aparece "Salvar" e "Registro salvo." (DIV-2187) | **Decidido em 2026-12-27 (revisão r41; DEC-2296):** "Objetivo atualizado." e "Registro excluído.", nos três apps. Descartada: não avisar | `RF-SAU-OBJETIVO-004` C01, `RF-SAU-PROGRESSO-004` C01 |
