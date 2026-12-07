---
id: VIS-README
status: rascunho
deriva_de: [AGENTS.md]
afeta: [01-requisitos-funcionais, 02-requisitos-nao-funcionais, 03-arquitetura, 05-design]
atualizado: 2026-12-06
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

## Resumo da visão (rascunho)

**My Family Pal** é um hub para a gestão do dia a dia da família. Começa por dois módulos, **alimentação** e **saúde/exercícios**, e cresce com novos módulos ao longo do tempo.

Três ideias sustentam o produto:

1. **A família é a unidade, não o indivíduo.** Um cardápio semanal único atende as metas de todos os membros; cada pessoa tem seus próprios objetivos dentro do grupo.
2. **AI Native.** O assistente está presente no app e qualquer funcionalidade pode ser usada por meio dele, não só pelas telas.
3. **Entrada sem atrito.** Login com conta Google e convite de novos membros por e-mail, SMS ou WhatsApp.

> Este resumo é um ponto de partida. Os campos marcados como *a definir* nos documentos abaixo precisam ser preenchidos antes de avançar para `01` e `02`.

## O que entra e o que não entra

| Entra | Não entra |
|---|---|
| Problema, público, proposta de valor e diferenciais | Detalhe de funcionalidade (vai em `01`) |
| Princípios do produto (ex.: AI Native) | Tecnologias e arquitetura (vão em `03`) |
| Personas, jornadas e cenários de uso | Metas mensuráveis de qualidade (vão em `02`) |
| Glossário do domínio | Telas e identidade visual (vão em `05`) |
| Fases do roadmap e critérios de sucesso | Backlog detalhado e tarefas (vão em `08-governanca`) |

## Estrutura

| Pasta | Conteúdo | O que deve responder |
|---|---|---|
| `proposta-de-valor` | Problema, público, diferenciais, princípios, o que o produto **não** é | Qual dor resolvemos? Por que a família, e não o indivíduo, como unidade? O que nos diferencia? |
| `glossario` | Termos do domínio | O que significam família, membro, macro, cardápio, receita, alimento, objetivo, progresso, convite, assistente? |
| `personas-e-jornadas` | Personas, jornadas e cenários | Quem usa? Em que momento? Como é a primeira semana de uma família no app? |
| `roadmap` | Fases, marcos e critérios de sucesso | O que vem primeiro? Quando um módulo está pronto para ser lançado? |

## Conteúdo mínimo de cada subpasta

### `proposta-de-valor`
- Declaração do problema (rascunho a validar).
- Público-alvo e contexto de uso.
- Proposta de valor em uma frase.
- Princípios do produto (ponto de partida: família como unidade, AI Native, entrada sem atrito).
- Fora de escopo: o que o produto não pretende ser.
- Hipóteses a validar e como validar.

### `glossario`
- Um termo por entrada: definição curta, exemplo e sinônimos a evitar.
- Termos do domínio têm uma definição única. Os outros documentos apontam para cá.

### `personas-e-jornadas`
- Personas: quem é, objetivos, frustrações, papel na família (quem organiza, quem participa).
- Jornadas: da descoberta do app até a rotina semanal, incluindo a entrada de novos membros por convite.
- Cenários de uso pelo assistente, além das telas.

### `roadmap`
- Fases ordenadas, cada uma com o módulo ou capacidade, objetivo e critério de sucesso.
- Primeira fase: autenticação e convite de membros, que sustentam todos os módulos.
- Em seguida: alimentação e saúde/exercícios, nessa ordem ou conforme priorização.
- Cada fase aponta para os módulos correspondentes em `01-requisitos-funcionais`.

## Como o conteúdo sai daqui

**Critério para liberar `01` e `02`:** problema, persona e jornada descritos para a fase em questão, com a proposta de valor validada.

| Saída | Destino |
|---|---|
| Fase do roadmap | Módulo ou capacidade em `01-requisitos-funcionais` |
| Princípios e restrições do produto | Atributos em `02-requisitos-nao-funcionais` (ex.: privacidade de dados de saúde) |
| Princípio AI Native | Campo "uso via assistente" em toda capacidade de `01` |
| Termos do glossário | Vocabulário de todos os outros documentos |
| Personas e jornadas | Fluxos em `05-design` e histórias de usuário em `01` |

## Convenções

- Documentos desta pasta usam o cabeçalho padrão do `AGENTS.md` (`id`, `status`, `deriva_de`, `afeta`, `atualizado`) e o prefixo `VIS-` nos identificadores.
- Mudanças na visão são raras e deliberadas. Registre o motivo em `08-governanca/atas-e-decisoes` e avise quais pastas abaixo precisam ser revisadas.
- Linguagem de produto, sem jargão técnico. Quem lê aqui deve conseguir entender o produto sem conhecer a arquitetura.
- Dados de saúde são sensíveis: qualquer cenário que os trate deve apontar para `02-requisitos-nao-funcionais/privacidade-e-conformidade`.

## Perguntas em aberto

Itens que o responsável pelo produto precisa decidir. Nada aqui está decidido.

| Tema | Pergunta |
|---|---|
| Público | Quem é a família-alvo inicial (tamanho, perfil, faixa etária dos membros)? |
| Problema | Qual é a dor principal que o app resolve primeiro, alimentação ou saúde? |
| Diferencial | O que o app faz que apps de dieta, de treino ou de organização familiar não fazem? |
| Menores | Crianças e adolescentes terão perfil próprio? Isso muda privacidade e consentimento. |
| Sucesso | Quais indicadores dizem que a primeira fase deu certo? |
| Modelo | Como o produto se sustenta (gratuito, assinatura, outro)? |
| Mercado | Quais idiomas e países na primeira fase? |

## Manutenção

- Revise a visão ao fim de cada fase do roadmap.
- Ao alterar a visão, atualize `deriva_de` nos documentos afetados e a matriz em `06-qualidade/rastreabilidade`.