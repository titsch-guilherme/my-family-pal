---
id: VIS-README
status: rascunho
deriva_de: [AGENTS.md, 98-prompt/2026-12-07-001-initial-review.md]
afeta: [01-requisitos-funcionais, 02-requisitos-nao-funcionais, 03-arquitetura, 05-design]
atualizado: 2026-12-07
---

# 00-visao

Visão do My Family Pal: por que o produto existe, para quem, o que o diferencia e para onde vai.

Esta pasta responde **"por que existe e para quem?"**. É o ponto de partida: todo o resto do repositório deriva daqui.

## Posição na hierarquia

| | |
|---|---|
| Nível | 0 (topo) |
| Deriva de | Nada. É a origem da intenção do produto. |
| Guia | `01-requisitos-funcionais`, `02-requisitos-nao-funcionais`, `03-arquitetura` e `05-design` |
| Regra de conflito | Se algo abaixo contradiz a visão, ou a visão é atualizada primeiro ou a mudança é descartada. |

## Resumo da visão

**My Family Pal** é o **hub que centraliza todas as atividades administrativas de uma casa**. Em vez de espalhar a vida da família entre agenda, aplicativos de lista, grupos de mensagem, planilhas, anotações e aplicativos isolados de dieta, treino ou finanças, a família tem **um único lugar** para planejar, registrar e acompanhar o que precisa ser feito, com um assistente que opera tudo por conversa.

O produto está em **my-family-pal.com**, com aplicativos para Android e iOS e uma versão web.

**Como cresce:** o produto começa pela fundação (identidade, família e assistente) e por dois módulos, **alimentação** e **saúde/exercícios**. No longo prazo, soma os módulos de organização da casa: **calendário, tarefas, lembretes e tarefas domésticas (chores)**, **medicação**, **acompanhamento de plano de estudo** e **finanças**. A ordem está em [`roadmap`](roadmap/README.md); prioridades depois da fase 2 são hipóteses.

| Hoje (fases 0 a 2) | Longo prazo (hipóteses de ordem) |
|---|---|
| Família, membros, convites e perfis gerenciados de dependentes | Calendário da família e eventos |
| Assistente capaz de operar todas as funcionalidades | Tarefas, lembretes e tarefas domésticas (chores) |
| Alimentação: cardápio semanal único da família, receitas, alimentos com código de barras, metas de macros por membro | Medicação |
| Saúde e exercícios: treinos, objetivos e progresso de peso e medidas | Plano de estudo |
| | Finanças e orçamento da casa |

## Princípios do produto

A versão completa, com justificativa, está em [`proposta-de-valor`](proposta-de-valor/README.md#4-princípios-do-produto).

| ID | Princípio | Em uma linha |
|---|---|---|
| VIS-PRI-01 | Hub único da casa | Cada informação administrativa da família tem um lugar só, e os módulos se conectam entre si. |
| VIS-PRI-02 | A família é a unidade | O produto planeja para o grupo (ex.: um cardápio semanal único), respeitando as metas e o espaço de cada membro. |
| VIS-PRI-03 | AI Native | Tudo o que se faz nas telas pode ser feito pelo assistente, que age com as mesmas permissões de quem conversa com ele. |
| VIS-PRI-04 | Entrada sem atrito | Login com conta Google; convite por um link compartilhado pelo próprio celular; dependente entra sem precisar de conta. |
| VIS-PRI-05 | Cuidado com o que é sensível | Saúde, medicação, finanças e dados de dependentes recebem proteção reforçada e transparência sobre quem vê o quê. |
| VIS-PRI-06 | Crescer por módulos | Novos módulos entram sem mudar o jeito de usar o produto; cada um segue a mesma lógica de família, membros e assistente. |
| VIS-PRI-07 | Quem organiza não carrega tudo sozinho | O produto distribui o trabalho da casa entre os membros, em vez de concentrá-lo em uma pessoa. |

## O que entra e o que não entra

| Entra | Não entra |
|---|---|
| Problema, público, proposta de valor e diferenciais | Detalhe de funcionalidade (vai em `01`) |
| Princípios do produto (ex.: AI Native) | Tecnologias e arquitetura (vão em `03`) |
| Personas, jornadas e cenários de uso | Metas mensuráveis de qualidade (vão em `02`) |
| Glossário do domínio | Telas e identidade visual (vão em `05`) |
| Fases do roadmap e critérios de sucesso | Backlog detalhado e tarefas (vão em `08-governanca`) |

## Estrutura

| Pasta | Conteúdo | Pergunta que responde |
|---|---|---|
| [`proposta-de-valor`](proposta-de-valor/README.md) | Problema, público, proposta de valor, princípios, diferenciais, fora de escopo, hipóteses | Qual dor resolvemos, para quem, e por que um hub da família? |
| [`glossario`](glossario/README.md) | Termos do domínio, dos módulos atuais e dos futuros | O que significa cada palavra que usamos? |
| [`personas-e-jornadas`](personas-e-jornadas/README.md) | Personas e jornadas (primeira família, convite e aceite, rotina semanal, assistente) | Quem usa, em que momento e como? |
| [`roadmap`](roadmap/README.md) | Fases, objetivo e critério de sucesso por fase | O que vem primeiro e quando uma fase está pronta? |

## Identificadores desta pasta

| Prefixo | Uso | Exemplo |
|---|---|---|
| `VIS-PRI-NN` | Princípio do produto | `VIS-PRI-03` |
| `VIS-HIP-NN` | Hipótese a validar | `VIS-HIP-02` |
| `VIS-PER-NN` | Persona | `VIS-PER-01` |
| `VIS-JOR-NN` | Jornada | `VIS-JOR-02` |
| `VIS-FASE-N` | Fase do roadmap | `VIS-FASE-1` |
| `VIS-PQ-NN` | Pergunta em aberto da visão | `VIS-PQ-04` |

Requisitos em `01` citam esses IDs em `deriva_de` (ex.: `deriva_de: [00-visao/personas-e-jornadas#VIS-JOR-02]`).

## Como o conteúdo sai daqui

**Critério para liberar `01` e `02`:** problema, persona e jornada descritos para a fase em questão, com a proposta de valor validada.

| Saída | Destino |
|---|---|
| Fase do roadmap | Módulo ou capacidade em `01-requisitos-funcionais` (lista em [`01-requisitos-funcionais/README.md`](../01-requisitos-funcionais/README.md)) |
| Princípios e restrições do produto | Atributos em `02-requisitos-nao-funcionais` (ex.: privacidade de saúde, medicação, finanças e dependentes) |
| Princípio AI Native | Campo "uso via assistente" em toda capacidade de `01` |
| Termos do glossário | Vocabulário de todos os outros documentos |
| Personas e jornadas | Fluxos em `05-design` e histórias de usuário em `01` |

## Convenções

- Cabeçalho padrão do `AGENTS.md` (`id`, `status`, `deriva_de`, `afeta`, `atualizado`) e prefixo `VIS-` nos identificadores.
- Mudanças na visão são raras e deliberadas. Registre o motivo em `08-governanca/atas-e-decisoes` e avise quais pastas abaixo precisam ser revisadas.
- Linguagem de produto, sem tecnologia. Quem lê aqui entende o produto sem conhecer a arquitetura. O domínio `my-family-pal.com` aparece como endereço do produto; como ele é organizado tecnicamente fica em `03-arquitetura`.
- Dados de saúde, medicação, finanças e de dependentes são sensíveis: todo cenário que os trate aponta para [`02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`](../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md).

## Decisões já tomadas pelo responsável pelo produto

Respostas que antes eram perguntas em aberto e agora orientam a visão.

| Tema | Decisão | Onde está detalhada |
|---|---|---|
| Ambição do produto | Hub centralizador de todas as atividades administrativas da casa | `proposta-de-valor` |
| Módulos de longo prazo | Calendário, tarefas, lembretes, chores, medicação, plano de estudo, finanças | `roadmap` |
| Ordem inicial | Fundação, depois alimentação, depois saúde/exercícios | `roadmap` |
| Dependentes | Têm perfil gerenciado pelo responsável, com autonomia total dele; conta Google do dependente é opcional | `glossario`, `personas-e-jornadas` |
| Convite | Link compartilhado pelo mecanismo de compartilhamento nativo do celular; quem convida informa só o nome e se é dependente | `personas-e-jornadas` (VIS-JOR-02) |
| Endereço | `my-family-pal.com` é o domínio oficial do produto | Este documento |
| Visibilidade e gestão entre adultos | Todo membro adulto gerencia a família como um todo e vê e registra informações dos outros adultos. Responde `VIS-PQ-06` para a família inicial | `personas-e-jornadas` |
| Restrições alimentares | Sem restrições formais na geração do cardápio; apenas avisos quando um alimento viola regras de boa alimentação | `personas-e-jornadas` |
| Mercado e unidades | Foco inicial no mercado americano (alimentos, cardápios, lei de dados de dependentes), com o Brasil como mercado secundário; unidade de medida é configuração do app, com tudo em unidades internacionais internamente | `personas-e-jornadas` |
| Público-alvo | Famílias com crianças que precisam de uma gestão mais ativa da casa. **EUA é o mercado primário e o Brasil o secundário.** Decidido em 2026-12-07 (`VIS-PQ-01`) | `proposta-de-valor`, `personas-e-jornadas` |
| Idiomas | O produto suporta mais de um idioma desde o início (inglês dos EUA e português do Brasil), com unidade de medida configurável. Decidido em 2026-12-07 (`VIS-PQ-04`, PQ-147) | `personas-e-jornadas` |
| Família-alvo inicial | A família do responsável pelo produto: Guilherme, Jessica e Maya, moradores dos EUA, usando o português. Serve de caso real para o público-alvo acima; outras famílias entram por entrevistas (`VIS-HIP-01`) | `personas-e-jornadas` (VIS-PER-01 a 03) |

## Perguntas em aberto

Itens que o responsável pelo produto precisa decidir. As linhas marcadas como respondidas registram a decisão do responsável e permanecem para rastreio. Perguntas específicas de cada documento ficam no próprio documento.

| ID | Tema | Pergunta |
|---|---|---|
| VIS-PQ-01 | Público | **Respondida em 2026-12-07 (PQ-001):** famílias com crianças que precisam de uma gestão mais ativa; EUA mercado primário, Brasil secundário. A família do responsável é o primeiro caso real. |
| VIS-PQ-02 | Sucesso | Quais números dizem que cada fase deu certo? O `roadmap` traz critérios qualitativos e deixa as metas numéricas a definir. |
| VIS-PQ-03 | Modelo | Como o produto se sustenta (gratuito, assinatura por família, módulos pagos, outro)? |
| VIS-PQ-04 | Mercado | **Respondida em 2026-12-07 (PQ-001, PQ-147):** EUA primário e Brasil secundário; en-US e pt-BR desde o início, com internacionalização e unidade de medida configurável; catálogo de alimentos dos EUA inicialmente. |
| VIS-PQ-05 | Fontes externas | "Sem passar por várias fontes" significa que o hub **traz** dados de fora (agendas, bancos, escola) ou que ele **substitui** essas fontes com registro manual e assistido? Isso muda o escopo de calendário e finanças. |
| VIS-PQ-06 | Visibilidade entre adultos | **Respondida em 2026-12-07 (PQ-028, PQ-144):** todo adulto vê e edita as informações dos outros adultos (inclusive medidas), sem delegação; dependentes ficam com os responsáveis. |
| VIS-PQ-07 | Várias famílias | Uma pessoa pode pertencer a mais de uma família (ex.: pais separados, avós)? |
| VIS-PQ-08 | Maioridade | O que acontece com o perfil gerenciado quando o dependente atinge a maioridade? |
| VIS-PQ-09 | Prioridade futura | Depois da fase 2, qual módulo vem primeiro? A ordem do `roadmap` é hipótese. |

## Manutenção

- Revise a visão ao fim de cada fase do roadmap.
- Ao alterar a visão, atualize `deriva_de` nos documentos afetados e a matriz em `06-qualidade/rastreabilidade`.
