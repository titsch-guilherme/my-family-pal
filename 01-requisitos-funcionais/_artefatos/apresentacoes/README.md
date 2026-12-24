---
id: ART-APRESENTACOES
status: aprovado
titulo: Páginas da apresentação dos módulos
modulos: [09-onboarding]
requisitos: [RF-ONB-*]
deriva_de: [01-requisitos-funcionais/09-onboarding, DEC-1370, DEC-1372]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24   # revisão holística (09-onboarding)
---

# Páginas da apresentação dos módulos

Artefato **anexo aos requisitos** do módulo [`09-onboarding`](../../09-onboarding/README.md). Diz quais páginas a apresentação tem, em que ordem, de que destino da navegação cada uma depende, qual é a revisão atual e quais novidades cada revisão trouxe. O app leva este arquivo dentro do pacote (ADR-0091).

| Arquivo | O que é |
|---|---|
| [`apresentacoes.json`](apresentacoes.json) | Dados |
| [`apresentacoes.schema.json`](apresentacoes.schema.json) | JSON Schema (draft 2020-12) |

## Páginas

| # | Id | Módulo | pt-BR (sugerido) | en-US (sugerido) |
|---|---|---|---|---|
| 1 | `welcome` | Boas-vindas | **A casa inteira num lugar só**<br>Conheça em um minuto o que o app faz pela sua família. | **Your whole home in one place**<br>Take a minute to see what the app does for your family. |
| 2 | `family` | Família | **Cada um tem o seu lugar**<br>Adultos entram com a própria conta. As crianças têm um perfil cuidado pelos adultos. | **Everyone has a place**<br>Adults sign in with their own account. Kids have a profile that the adults look after. |
| 3 | `nutrition` | Alimentação | **O jantar já está resolvido**<br>Monte o cardápio da semana com as receitas da casa e registre o que cada um comeu. | **Dinner is already sorted**<br>Plan the week's menu with your own recipes and log what each person ate. |
| 4 | `health` | Saúde | **Treine sem perder a conta**<br>Siga o treino série por série e veja seus objetivos avançarem. | **Train without losing count**<br>Follow your workout set by set and watch your goals move forward. |
| 5 | `tasks-calendar` | Tarefas e calendário | **A semana à vista de todos**<br>Rotinas, tarefas da casa e compromissos ficam juntos, e ninguém precisa lembrar de tudo sozinho. | **The week, where everyone can see it**<br>Routines, chores and events live together, so nobody has to remember it all alone. |
| 6 | `assistant` | Assistente | **É só pedir**<br>Escreva o que precisa, do seu jeito. O assistente faz e confirma antes das mudanças importantes. | **Just ask**<br>Say what you need in your own words. The assistant does it, and checks with you before important changes. |

Tarefas e calendário só aparece quando o módulo 08 for liberado (`RN-ONB-MODULOS-003`). Até lá, o progresso conta cinco páginas.

O arquivo de dados guarda só as chaves dos textos. Os textos acima entram no [catálogo de textos](../catalogo-de-textos/README.md), que passa a ser a casa deles, no pacote de desenvolvimento.

## Como publicar uma novidade

No PR que libera a funcionalidade para a pessoa (`RN-ONB-NOVIDADE-001`):

1. Suba `revision` do módulo em 1.
2. Acrescente em `news` a entrada dessa revisão, com `titleKey` e `bodyKey`.
3. Escreva os dois textos no catálogo, em pt-BR e en-US: título com até 40 caracteres e texto com até 120.
4. Se a apresentação do módulo ficou desatualizada, atualize também o texto dela, sem subir a revisão por isso.

Exemplo de novidade, só para ilustrar:

| Etiqueta | Título | Texto |
|---|---|---|
| Novidade em Alimentação | A lista de compras se escreve sozinha | O cardápio da semana vira uma lista com tudo o que falta comprar. |

## Regras do artefato

- Ids e chaves em inglês. O `id` nunca muda nem é reaproveitado, porque os aparelhos guardam o id.
- `revision` só aumenta. `news` tem uma entrada para cada revisão a partir da 2.
- `welcome` não é um módulo: não entra no registro nem tem novidade.
- Um destino pode ter mais de uma página, e uma página pode cobrir mais de um destino: Tarefas e calendário usa o destino `tasks`.
- Mudança de página ou de texto passa pela revisão do módulo 09. Uma novidade é aprovada junto com o requisito que a trouxe.
