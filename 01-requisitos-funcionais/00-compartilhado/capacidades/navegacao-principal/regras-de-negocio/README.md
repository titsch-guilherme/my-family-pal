---
id: RN-APP-NAV
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# regras-de-negocio

Regras da navegação principal. Valem igual no Android, no iOS e no `web-app`; a aparência de cada forma está nos componentes [TabBar](../../../../../05-design/design-system/componentes/3-aprovado/TabBar/README.md) e [NavigationRail](../../../../../05-design/design-system/componentes/3-aprovado/NavigationRail/README.md).

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-APP-NAV-001 | **Ordem padrão** dos destinos principais: Início, Alimentação, Saúde, Assistente, Família; módulos lançados depois entram no fim, na ordem de lançamento. O membro pode mudar a ordem (`RN-APP-NAV-013`). Nomes e ordem são os mesmos em todas as plataformas e em todas as formas da navegação. | ADR-0028 (decisão 2); TabBar; revisão r01 (APP-P-05) | RF-APP-NAV-001, RF-APP-NAV-010 |
| RN-APP-NAV-002 | A barra mostra **no máximo cinco itens**. Com até cinco destinos, mostra todos; com mais, mostra os **quatro primeiros** da ordem do membro e o item **"Mais"**, que lista os outros e "Personalizar navegação". O rail mostra os mesmos itens da barra; a gaveta (`large`, `xlarge`) lista todos, sem "Mais" (decidido em 2026-12-10, APP-P-08). Quando o destino atual está em "Mais", "Mais" aparece como atual. Destino nunca aparece desativado: um módulo que ainda não existe não entra na navegação. | TabBar; `@mfp/web-navigation` (`MAX_PRIMARY_DESTINATIONS`); revisão r01 (decidido em 2026-12-10, APP-P-05) | RF-APP-NAV-001, RF-APP-NAV-010 |
| RN-APP-NAV-003 | A forma da navegação é decidida pela **largura da janela**, não pelo tipo de aparelho: `compact` (< 600) → barra no rodapé; `medium` e `expanded` (600–1199) → rail; `large` e `xlarge` (≥ 1200) → gaveta permanente. Não há trava de orientação. | ADR-0028 (decisões 1, 2 e 5) | RF-APP-NAV-002 |
| RN-APP-NAV-004 | Trocar de destino, girar, dobrar ou redimensionar a janela **preserva** o destino atual e o estado de cada destino: pilha de telas, seção escolhida, posição de rolagem e rascunhos. | TabBar; ADR-0028 (decisão 5) | RF-APP-NAV-002, RF-APP-NAV-003 |
| RN-APP-NAV-005 | Tocar no destino que já está ativo leva à tela raiz dele; se já estiver na raiz, rola até o topo. (decidido em 2026-12-10, APP-P-01) | padrão do Android e do iOS | RF-APP-NAV-003 |
| RN-APP-NAV-006 | Onde a navegação aparece: (a) **telas de entrada** (introdução, login, termos, criar família, aceitar convite): nunca; (b) **telas raiz** de destino: sempre; (c) **telas internas** (detalhe, formulário, tarefa em tela cheia como o treino em andamento): em `compact` a barra some e a tela mostra "Voltar"; de `medium` em diante o rail ou a gaveta continuam; (d) com o **teclado aberto**, a barra fica escondida. | protótipos aprovados dos módulos 01 e 03; `plataformas.md` | RF-APP-NAV-005 |
| RN-APP-NAV-007 | Um destino só mostra **selo** quando há algo que falhou e exige ação de quem está usando o app (ex.: convite que falhou, em Família). O selo traz o número de itens, tem texto equivalente para leitor de tela e some quando não há mais item pendente. Novidades comuns não levam selo. | TabBar (variante "com selo") | RF-APP-NAV-006 |
| RN-APP-NAV-008 | Um destino com partes distintas mostra um **seletor de seção** no topo da tela raiz, em vez de ganhar destinos novos. Abre na primeira seção na primeira visita e, depois, na última seção usada; o membro escolhido (quando o destino filtra por membro) acompanha a troca de seção. Em `large`/`xlarge`, a gaveta pode listar as seções do destino atual. Seções vigentes: **Saúde** → Treinos · Objetivos · Medidas (módulo 03). **Alimentação** → Diário · Cardápio · Receitas · Alimentos, abrindo em Diário (decidido em 2026-12-10, APP-P-03; quarta seção "Diário" decidida em 2026-12-12, ALI-P-35 do módulo 02, `DIV-014`; Diário como primeira seção decidido em 2026-12-16, DEC-526, feedback ALI-03). **Voltar entre seções:** cada troca de seção entra na pilha do destino; o voltar do Android e do navegador volta à seção anterior; só na primeira seção aberta vale o voltar da navegação principal (`RN-APP-NAV-011`). | revisão r01 (voltar entre seções); telas de Saúde do módulo 03 (PR 14); `adaptatividade.md` §3.1 | RF-APP-NAV-007 |
| RN-APP-NAV-009 | O dependente com conta vinculada vê os **mesmos destinos**, na mesma ordem. O que cada destino mostra e permite segue as regras do módulo dono (ex.: Família só leitura, `RN-IDF-MEMBRO-005`). A navegação nunca esconde um destino por papel. | InicioDependente (aprovada); `RF-IDF-MEMBRO-005` | RF-APP-NAV-008 |
| RN-APP-NAV-010 | No `web-app`, cada destino e cada seção tem endereço próprio, em inglês, sob `/app/` (`RNF-I18N-010`, `RNF-MANUT-015`); recarregar, voltar e avançar do navegador respeitam esse endereço. Destinos com seções não têm rota própria: abrem a rota da primeira seção (`/app/home`, `/app/diary`, `/app/workouts`, `/app/assistant`, `/app/family`). (decidido em 2026-12-10, APP-P-04; Alimentação abre em Diário pela DEC-526) | `@mfp/web-navigation` (`routes.ts`) | RF-APP-NAV-009 |
| RN-APP-NAV-011 | "Voltar" do sistema (Android) volta na pilha do destino atual; na tela raiz de um destino que não é o Início, e na primeira seção aberta dele (`RN-APP-NAV-008`), vai ao Início; no Início, fecha o app. (decidido em 2026-12-10, APP-P-02) | padrão do Material 3 | RF-APP-NAV-009 |
| RN-APP-NAV-012 | Acessibilidade da navegação: é anunciada como "Navegação principal"; o destino atual é anunciado como selecionado; todo destino tem rótulo escrito (não só ícone); o destaque do destino atual não depende só da cor; cada item tem alvo de toque de pelo menos 48 × 48; rótulos não ficam menores que 12 pt; na web, a navegação é alcançável e usável só com o teclado, com foco visível. | TabBar e NavigationRail (acessibilidade); `RNF-USAB-001`, `-004`, `-005`, `-006`, `-008`, `-009` | RF-APP-NAV-004 |
| RN-APP-NAV-013 | **Personalizar navegação:** o membro reordena os destinos arrastando; o Início fica fixo na primeira posição; a ordem é do membro (não da família), vale em todos os aparelhos dele e pode voltar ao padrão com "Restaurar padrão". A opção fica em "Mais" (quando existe) e nas preferências do próprio perfil. A mesma tela escolhe os atalhos do Início (`RN-INI-ATALHO-001`). (decidido em 2026-12-10, APP-P-07) | revisão r01 (decidido em 2026-12-10, APP-P-05) | RF-APP-NAV-010 |

## Formas da navegação

| Largura da janela | Forma | Componente |
|---|---|---|
| `compact` (< 600) | Barra no rodapé, ícone sobre rótulo | [TabBar](../../../../../05-design/design-system/componentes/3-aprovado/TabBar/README.md) |
| `medium`, `expanded` (600–1199) | Rail lateral de 80 px, ícone sobre rótulo | [NavigationRail](../../../../../05-design/design-system/componentes/3-aprovado/NavigationRail/README.md) |
| `large`, `xlarge` (≥ 1200) | Gaveta permanente de 320 px, rótulo ao lado do ícone; pode listar seções | NavigationRail `--expanded` |

## Mensagens ao usuário

| Situação | Texto (sugerido) |
|---|---|
| Nome acessível da navegação | "Navegação principal" |
| Selo em Família (leitor de tela) | "Família, {n} convite falhou" / "Família, {n} convites falharam" |
| Item da barra com os outros destinos | "Mais" |
| Configuração | "Personalizar navegação" · "Restaurar padrão" |
