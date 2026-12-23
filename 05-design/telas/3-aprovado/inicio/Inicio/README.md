---
id: TELA-INI-INICIO
status: aprovado
modulo: inicio
componentes: [Button, Badge, Avatar, ListItem, Card, Banner, Snackbar, Composer, TopBar, IconButton, TabBar, NavigationRail]
deriva_de: [01-requisitos-funcionais/07-inicio, 05-design/_arquivo/0-prototipo-inicial/Main.dc.html, 05-design/telas/3-aprovado/identidade-e-familia/InicioDependente]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-22
aprovado_em: 2026-12-13
---

# Início (adulto)

Protótipo: [`Inicio.dc.html`](Inicio.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

**Vale até o [painel](../InicioPainel/README.md) entrar em cada plataforma** (r11, INI-P-25); os desenhos não mudaram.

Primeira tela do app depois do login e tela raiz do destino Início (`RN-APP-NAV-001`). Desenhada com o design system a partir do protótipo inicial arquivado ([`Main.dc.html`](../../../../_arquivo/0-prototipo-inicial/Main.dc.html)) e do padrão de cartões da [InicioDependente](../../identidade-e-familia/InicioDependente/README.md), por decisão do responsável (`DEC-310`). Os dados seguem os [dados de exemplo canônicos](../../../../../01-requisitos-funcionais/_artefatos/dados-de-exemplo/README.md): hoje é terça-feira, 8 de dezembro; Guilherme é administrador; o convite da Ana expirou (o mesmo item do selo de Família); o cardápio de terça tem "Frango ao curry com arroz" no almoço e "Salada de grão-de-bico" no jantar.

| | |
|---|---|
| Estados (`?state=`) | `inicio`, `avisoDispensado`, `nadaPendente`, `familiaNova`, `passoFeito`, `lancheDaNoite`, `comAtalhos`, `erroTreino`, `semConexao`, `acaoSemConexao`, `carregando` |
| Tamanhos de tela | `compact` (TabBar, uma coluna), `medium` (NavigationRail, uma coluna), `expanded` e `large` (duas colunas, mesma ordem de leitura; botão "Atualizar" no topo) |
| Requisitos | RF-INI-RESUMO-001 a RF-INI-RESUMO-008; RF-INI-PASSOS-001 a RF-INI-PASSOS-003; RF-INI-ATALHO-001, RF-INI-ATALHO-003 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [Composer](../../../../design-system/componentes/3-aprovado/Composer/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md) |
| Classes usadas | `mfp-top-bar--large` (data e saudação, avatar que leva ao próprio perfil), `mfp-card` (primeiros passos, próxima refeição, próximo treino, atalhos), `mfp-card--brand` (pilha de avisos, um por tela), `mfp-badge--warning` ("Rascunho"), `mfp-banner--danger` (cartão que falhou), `mfp-banner--warning` (sem conexão), `mfp-composer--entry` (atalho do assistente), `mfp-snackbar` |

## Estado por requisito

| Estado | O que mostra | Requisitos |
|---|---|---|
| `inicio` | 19:30: "Boa noite, Guilherme" e "Terça-feira, 8 de dezembro"; pilha com dois avisos, "1 de 2" e no topo "O convite para Ana não foi entregue" ("Ver convite", "Dispensar"); "Próxima refeição · Jantar" com "Salada de grão-de-bico" e o selo "Rascunho"; "Próximo treino · Amanhã 18:00" com "Treino A — Peito e tríceps"; "Peça algo ao assistente…" | RF-INI-RESUMO-001 (C03, C07, C08), -002 (C02), -003 (C03, C07), -004 (C01), -005, -006 |
| `avisoDispensado` | Depois de dispensar ou resolver o convite: o aviso do cardápio sobe ("Semana de 7 a 13 de dezembro", "O rascunho do cardápio está pronto para você revisar", "Revisar cardápio") | RF-INI-RESUMO-002 (C01, C03, C04, C05) |
| `nadaPendente` | 12:30: "Boa tarde"; sem pilha de avisos; "Próxima refeição · Almoço", cardápio aprovado, sem selo | RF-INI-RESUMO-001 (C02), -002 (C06), -003 (C01) |
| `familiaNova` | 9:00: "Bom dia"; "Primeiros passos" com os quatro passos e "Dispensar"; aviso "Ainda não há cardápio para esta semana" ("Gerar cardápio"); sem cartão de refeição (semana sem cardápio) nem de treino (sem plano) | RF-INI-PASSOS-001 (C01, C02), -003 (C01); RF-INI-RESUMO-001 (C01), -003 (C08), -004 (C02) |
| `passoFeito` | A primeira receita foi cadastrada: "Cadastrar a primeira receita" sai da lista | RF-INI-PASSOS-002 (C01, C02) |
| `lancheDaNoite` | 23:00: "Próxima refeição · Lanche da noite" com "Iogurte com granola" | RF-INI-RESUMO-001 (C04), -003 (C06) |
| `comAtalhos` | Área "Atalhos" com Receitas e Medidas (seções), entre o próximo treino e o atalho do assistente | RF-INI-ATALHO-001 (C02), RF-INI-ATALHO-002 (C01) |
| `erroTreino` | O serviço de saúde não responde: no lugar do treino, "Não foi possível carregar o treino" e "Tentar de novo"; o resto aparece | RF-INI-RESUMO-007 (C01) |
| `semConexao` | Resumo guardado com "Sem conexão, mostrando dados de 18:42" | RF-INI-RESUMO-007 (C02, C03) |
| `acaoSemConexao` | Sem conexão, tocar em "Gerar cardápio": Snackbar "Sem conexão. Tente quando estiver online" | RF-INI-RESUMO-007 (C04) |
| `carregando` | Primeira abertura no aparelho: um espaço reservado do tamanho de cada cartão | RF-INI-RESUMO-007 (C05) |

Sem estado visual próprio, verificados nos testes: a saudação que muda com a tela aberta e o fuso de onde o membro está (RF-INI-RESUMO-001 C05, C06), a troca de janela de refeição (RF-INI-RESUMO-003 C02, C04, C05), "só o próprio treino" (RF-INI-RESUMO-004 C03), dispensa que vale em todos os aparelhos e só para quem dispensou (RF-INI-PASSOS-003 C02), a família já organizada sem primeiros passos (RF-INI-PASSOS-001 C03, igual a `nadaPendente`), atalhos padrão e a ausência deles com cinco destinos (RF-INI-ATALHO-003, igual a `inicio`), e as duas colunas (RF-INI-RESUMO-008, tamanhos `expanded` e `large`). A escolha dos atalhos está na [NavegacaoPrincipal](../../compartilhado/NavegacaoPrincipal/README.md) (`personalizarAtalhos`, `atalhosLimite`).

## Leituras do requisito (para confirmar na revisão)

- **"1 de 2" só com mais de um aviso.** `RN-INI-RESUMO-002` pede o aviso do topo e quantos há na pilha; com um aviso só, o contador some.
- **"Adicionar membros" só para administradores** (`RN-INI-PASSOS-001`); um membro comum vê os outros três passos. O estado `familiaNova` é do Guilherme, administrador.
- **"Dispensar" sobre o cartão de marca** usa o Button `text` com a cor `text-on-brand`, que o Button ainda não tem como variante. Se aprovado assim, a variante entra no Card (`mfp-card--brand .mfp-button--text`) na mesma rodada.
- **Atalhos** usam o Card interativo com ícone e rótulo, dois por linha no celular e quatro de 600 px em diante.
- **Composer `--entry` na grade** perde a margem lateral de barra fixa e segue a largura dos cartões.

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As leituras acima foram aceitas ou corrigidas.
