---
id: HU-BKO-VISAO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia]
afeta: [web-admin-app, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-13
---

# historias-de-usuario — visao-do-usuario-e-da-familia

Dados pessoais, de saúde e de dependentes: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. A família dos exemplos é a dos [dados de exemplo](../../../../_artefatos/dados-de-exemplo/README.md): **Família de Guilherme**, com **Guilherme** (administrador), **Marina** (membro), **Pedro** e **Ana** (convites pendentes) e **Lia** (dependente). **Bia** é operadora de suporte.

### RF-BKO-VISAO-001 — Buscar usuário ou família

**Como** operadora de suporte, **quero** achar uma conta ou uma família a partir do que o usuário me contou, **para** começar o atendimento em segundos.

- Origem: pedido (2026-12-13); versão de 2026-12-07 (`RF-BKO-USUARIO-001`). Regras: `RN-BKO-VISAO-001`, `-002`. Fluxo: `FL-BKO-VISAO-01`.

```gherkin
Cenário: Busca por e-mail
  Quando "Bia" busca "guilherme@exemplo.com"
  Então vê "Guilherme", a "Família de Guilherme", o papel "Administrador" e o estado "Ativo"

Cenário: Busca por nome
  Quando "Bia" busca "Guilherme"
  Então vê até 20 resultados com nome, e-mail, família e estado, os mais recentes primeiro

Cenário: Busca por identificador
  Quando "Bia" cola o identificador da família
  Então vai direto para a ficha da família

Cenário: Nada encontrado
  Quando "Bia" busca um e-mail que não existe
  Então vê "Nenhuma conta ou família encontrada"

Cenário: Busca registrada sem o termo na telemetria
  Então cada busca entra na trilha de auditoria e o termo buscado nunca vai para a telemetria
```

### RF-BKO-VISAO-002 — Ficha do usuário

**Como** operadora de suporte, **quero** ver o estado da conta de uma pessoa numa tela, **para** diagnosticar problemas de acesso.

- Origem: pedido (2026-12-13). Regras: `RN-BKO-VISAO-002`, `-003`. Fluxo: `FL-BKO-VISAO-01`.

```gherkin
Cenário: Ficha
  Quando "Bia" abre a ficha de "Guilherme" e informa o motivo "Atendimento: não consegue entrar"
  Então vê nome, e-mail da conta Google, identificador, data de criação, último acesso, estado, idioma e unidade de medida
  E a família com o papel dele, as sessões ativas (aparelho e último uso) e os botões das ações permitidas ao papel dela

Cenário: Motivo pedido uma vez por atendimento
  Dado que "Bia" já informou o motivo ao abrir a ficha de "Guilherme"
  Quando abre a ficha da família dele nos 30 minutos seguintes
  Então o motivo é reaproveitado sem nova pergunta

Cenário: Papel sem acesso
  Dado que o operador tem só o papel "Curador de catálogo"
  Então a busca e as fichas não aparecem
```

### RF-BKO-VISAO-003 — Ficha da família

**Como** operadora de suporte, **quero** ver a família inteira de uma vez, **para** entender quem é quem antes de agir.

- Origem: pedido (2026-12-13). Regras: `RN-BKO-VISAO-002`, `-003`, `-004`.

```gherkin
Cenário: Ficha
  Quando "Bia" abre a ficha da "Família de Guilherme"
  Então vê o nome, a data de criação e o estado da família
  E os membros com nome, tipo (adulto ou dependente), papel, situação e se têm conta: "Guilherme", "Marina", "Pedro", "Ana" e "Lia"
  E os convites pendentes com data de criação e validade, sem o link

Cenário: Dependente sem dado sensível à vista
  Então "Lia" aparece com nome, tipo "Dependente" e quem são os responsáveis
  E os dados dela em cada módulo ficam escondidos até serem revelados (RF-BKO-VISAO-005)

Cenário: Família sem administrador ativo
  Dado que o único administrador da família está bloqueado
  Então a ficha mostra o aviso "Família sem administrador ativo" e a ação "Promover administrador"
```

### RF-BKO-VISAO-004 — Dados do membro em cada módulo

**Como** operadora de suporte, **quero** ver o que um membro tem em cada módulo, **para** entender a dúvida dele sem pedir prints.

- Origem: pedido (2026-12-13): "fácil visualização das informações do usuário"; [sugestão BKO-P-14]. Regras: `RN-BKO-VISAO-004`, `-005`.

```gherkin
Cenário: Alimentação da família
  Quando "Bia" abre a aba "Alimentação" da "Família de Guilherme"
  Então vê o cardápio da semana atual com o estado (rascunho ou aprovado), as receitas da família e os alimentos próprios

Cenário: Dados de saúde escondidos
  Quando "Bia" abre "Marina" na aba "Alimentação"
  Então a meta de macros, as restrições e o diário aparecem como "Dado de saúde escondido" com o botão "Revelar"

Cenário: Saúde e exercícios
  Quando "Bia" abre "Marina" na aba "Saúde"
  Então o plano de treino, os objetivos e o progresso aparecem escondidos, com o botão "Revelar"

Cenário: Só leitura
  Então a ficha não tem campos editáveis: alterar dados de membros é feito pela API de gestão ou pelo MCP (RF-BKO-API-003 a -005, -009)

Cenário: Conteúdo de conversa nunca aparece
  Então nenhuma aba mostra as conversas do membro com o assistente
```

### RF-BKO-VISAO-005 — Revelar dado sensível com motivo

**Como** operadora de suporte, **quero** revelar um dado de saúde ou de dependente só quando preciso, **para** atender sem expor o que não é necessário.

- Origem: derivado; [sugestão BKO-P-14]. Regras: `RN-BKO-VISAO-005`.

```gherkin
Cenário: Revelar
  Quando "Bia" clica em "Revelar" na meta de macros de "Marina" e escolhe o motivo "Atendimento: meta errada"
  Então os dados de saúde de "Marina" ficam visíveis para "Bia" por 30 minutos
  E a revelação entra na trilha com o motivo e o que foi revelado

Cenário: Dependente
  Quando "Bia" revela os dados de "Lia"
  Então o motivo é obrigatório e a trilha marca a revelação como "dado de dependente"

Cenário: Papel Leitura
  Dado que o operador tem só o papel "Leitura"
  Então o botão "Revelar" não aparece

Cenário: Prazo vencido
  Dado que se passaram 30 minutos da revelação
  Então os dados voltam a ficar escondidos
```

### RF-BKO-VISAO-006 — Linha do tempo da conta e da família

**Como** operadora de suporte, **quero** ver o que aconteceu recentemente na família, **para** reconstruir o problema sem adivinhar.

- Origem: derivado. Regras: `RN-BKO-VISAO-006`.

```gherkin
Cenário: Eventos da família
  Quando "Bia" abre a "Linha do tempo" da "Família de Guilherme"
  Então vê, do mais recente para o mais antigo, eventos como "Convite criado", "Membro entrou", "Cardápio aprovado" e "Dependente adicionado", com data, hora e quem fez

Cenário: Ações da equipe
  Então as ações de operadores aparecem marcadas como "Equipe My Family Pal", com o motivo

Cenário: Filtro
  Quando "Bia" filtra por "Conta e acesso"
  Então vê só eventos de login, sessões, bloqueios e convites

Cenário: Sem conteúdo sensível
  Então a linha do tempo diz o que aconteceu, mas não mostra valores de saúde (ex.: "Meta de macros alterada", sem os números)
```
