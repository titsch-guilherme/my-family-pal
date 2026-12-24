---
id: MOD-ONB
status: aprovado
deriva_de: [98-prompt/2026-12-24-002-modulo-de-onboarding.md, DEC-1370, DEC-1371, DEC-1372, 00-visao/proposta-de-valor, 00-visao/personas-e-jornadas]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# 09-onboarding

## Visão do módulo

O módulo apresenta o app a quem acabou de instalar e mostra o que há de novo a quem atualizou. É um fluxo curto e animado, com uma página por módulo do produto. O app grava **no aparelho** o que já foi visto, módulo por módulo. Por isso, depois de uma atualização, a pessoa vê só o módulo que mudou, e quem reinstala ou entra por outro canal vê tudo de novo.

A apresentação **conta** o que o app faz. Quem **leva a fazer** é o guia por módulo do Início (`RF-INI-PASSOS-004`), que aparece logo depois e continua como está.

## Escopo

| Entra | Não entra (nesta fase) |
|---|---|
| Apresentação animada, com uma página por módulo disponível | Vídeo, som e narração |
| Página de novidade quando um módulo ganha algo novo ou é liberado | Lista de versões e notas de correção |
| Registro no aparelho do que foi visto | Guardar no servidor quem viu ou sincronizar entre aparelhos (`DEC-1371`) |
| Pular a qualquer momento e continuar de onde parou | Dicas sobre botões dentro das telas dos módulos |
| Android, iPhone e web | Backoffice e landing page |
| Ver de novo pelo Sobre o app (decidido em 2026-12-24, ONB-P-09) | Pedir dados, permissões ou criar algo durante a apresentação |

## Atores

| Ator | Quem é | O que faz neste módulo |
|---|---|---|
| Membro adulto | Administrador ou membro comum | Vê, percorre, pula e revê a apresentação |
| Dependente com conta vinculada | Ex.: adolescente com conta própria | O mesmo: vê os mesmos módulos, porque tem os mesmos destinos (`RN-APP-NAV-009`) |

O dependente sem conta não usa o app e não participa deste módulo.

## Capacidades

| Capacidade | Resumo | Requisitos |
|---|---|---|
| [apresentacao-dos-modulos](capacidades/apresentacao-dos-modulos/README.md) | O fluxo animado: quando abre, uma página por módulo, avançar, voltar, pular e rever | `RF-ONB-MODULOS-001` a `-007` |
| [novidades](capacidades/novidades/README.md) | Depois de uma atualização, só o módulo que mudou ou que é novo | `RF-ONB-NOVIDADE-001` a `-003` |
| [registro-no-aparelho](capacidades/registro-no-aparelho/README.md) | O que o aparelho guarda, por módulo, e quando a apresentação volta | `RF-ONB-REGISTRO-001` a `-003` |

O conteúdo das páginas (módulos, ordem, textos, cenas e revisões) fica no artefato [apresentacoes](../_artefatos/apresentacoes/README.md).

## Estados e termos do módulo

| Termo | Significado |
|---|---|
| Apresentação | O conjunto das páginas mostradas a quem ainda não viu nada |
| Página | Uma tela do fluxo: cena animada, título, texto e ações |
| Cena | A animação de uma página, feita com os blocos da marca (ADR-0080) |
| Revisão | Número que cada módulo tem no artefato. Sobe quando o módulo ganha uma novidade que merece ser mostrada |
| Novidade | O que mudou num módulo a partir da revisão 2, com título e texto próprios |
| Registro | O que o aparelho guarda: a maior revisão vista de cada módulo |
| Pendente | Módulo disponível cuja revisão atual é maior que a do registro, ou que não está no registro |
| Canal | Cada instalação do app: o Android, o iPhone e cada navegador contam separado |

O que a pessoa vê em cada situação:

| Situação | O que aparece |
|---|---|
| Primeira instalação, reinstalação, outro aparelho ou outro navegador | Boas-vindas e a página de todos os módulos disponíveis |
| Atualização com novidade num módulo | Só a página de novidade desse módulo |
| Atualização com um módulo novo, ou módulo liberado depois | Só a página do módulo novo |
| Atualização sem novidade marcada | Nada |
| Já viu ou pulou tudo | Nada |

## Dependências

- `00-compartilhado`: os destinos disponíveis (`RF-APP-NAV-001`) dizem quais módulos têm página.
- `01-identidade-e-familia`: o destino depois do login (`RF-IDF-AUTH-005`) e do aceite de convite não muda; a apresentação abre por cima do Início. "Ver de novo" pede um item novo na tela Sobre o app (`RF-IDF-SOBRE-002`).
- `07-inicio`: o guia por módulo (`RF-INI-PASSOS-004`) vem depois da apresentação.
- `03-saude-e-exercicios`: com treino em andamento, a apresentação espera (`RN-ONB-MODULOS-002`).
- ADR proposto: [ADR-0091](../../03-arquitetura/01-sistema/02-decisoes-adr/0091-apresentacao-empacotada-e-registro-no-aparelho.md) (conteúdo dentro do app, cenas nativas e registro no aparelho).
- Design: tela [ApresentacaoModulos](../../05-design/telas/3-aprovado/onboarding/ApresentacaoModulos/README.md), componente [ModuleScene](../../05-design/design-system/componentes/3-aprovado/ModuleScene/README.md) e fluxo [01-apresentacao-e-novidades](../../05-design/fluxos/3-aprovado/onboarding/01-apresentacao-e-novidades/README.md).

## Dados sensíveis

Nenhum. O registro tem só o nome técnico do módulo e um número. Não guarda quem viu, quando nem quantas vezes, e não sai do aparelho.

## Perguntas em aberto

| # | Pergunta | Sugestão registrada | Afeta |
|---|---|---|---|
| ONB-P-01 | Em que momento a apresentação aparece: antes de entrar na conta ou depois? | Depois de entrar e de ter uma família, por cima do Início. A tela de introdução aprovada continua com um único botão, quem chega por convite não encontra nada no meio do caminho, e o app já sabe quais módulos estão disponíveis (decidido em 2026-12-24, ONB-P-01) | `RF-ONB-MODULOS-001`, `RN-ONB-MODULOS-001`; PQ-1370 |
| ONB-P-02 | Quem toca em "Pular" viu a apresentação? | Sim. Tudo o que estava por ver fica gravado como visto, e só uma novidade futura aparece (decidido em 2026-12-24, ONB-P-02) | `RF-ONB-MODULOS-003`, `RN-ONB-REGISTRO-002`; PQ-1371 |
| ONB-P-03 | O registro é do aparelho ou da pessoa? Num tablet da família, quem entrar depois não vê | Do aparelho, como no pedido. Quem quiser rever abre pelo "Sobre o app" (decidido em 2026-12-24, ONB-P-03) | `RF-ONB-REGISTRO-001`, `RN-ONB-REGISTRO-001`; PQ-1372 |
| ONB-P-04 | O que vê quem já usa o app no dia em que a apresentação for lançada? | A apresentação inteira, uma vez. O aparelho ainda não tem registro, então nada foi visto (decidido em 2026-12-24, ONB-P-04) | `RF-ONB-NOVIDADE-001`, `RN-ONB-NOVIDADE-003`; PQ-1373 |
| ONB-P-05 | O que conta como alteração de um módulo? | Só uma funcionalidade nova que a pessoa consegue usar, marcada por quem a entrega. Correção, ajuste visual e troca de texto não reabrem a apresentação (decidido em 2026-12-24, ONB-P-05) | `RF-ONB-NOVIDADE-001`, `RN-ONB-NOVIDADE-001`; PQ-1374 |
| ONB-P-06 | E quem ficou várias versões sem atualizar? | Uma página por módulo, com as novidades que não viu, no máximo as três mais recentes (decidido em 2026-12-24, ONB-P-06) | `RF-ONB-NOVIDADE-003`, `RN-ONB-NOVIDADE-004`; PQ-1375 |
| ONB-P-07 | Módulo que ainda não foi liberado aparece? | Não. A página dele aparece quando ele for liberado naquele aparelho, como módulo novo. Hoje isso vale para Tarefas e calendário (decidido em 2026-12-24, ONB-P-07) | `RF-ONB-NOVIDADE-002`, `RN-ONB-MODULOS-003`; PQ-1376 |
| ONB-P-08 | Trocar de celular e restaurar o backup conta como instalação nova? | Sim. O registro fica fora do backup, e a pessoa vê de novo no aparelho novo (decidido em 2026-12-24, ONB-P-08) | `RF-ONB-REGISTRO-002`, `RN-ONB-REGISTRO-004`; ADR-0091; PQ-1377 |
| ONB-P-09 | Dá para ver a apresentação de novo quando quiser? | Sim, por um item "Conhecer o app" na tela Sobre o app. Essa tela é do módulo 01 e já está aprovada, então o item entra nela numa rodada própria (decidido em 2026-12-24, ONB-P-09) | `RF-ONB-MODULOS-006`, `RN-ONB-MODULOS-009`; PQ-1378 |
