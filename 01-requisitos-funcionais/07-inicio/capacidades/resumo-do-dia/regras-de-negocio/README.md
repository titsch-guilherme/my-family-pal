---
id: RN-INI-RESUMO
status: proposto
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-INI-RESUMO-001 | **Saudação pelo horário local** do aparelho (o fuso em que o membro está, não o da família nem o do servidor): **"Bom dia"** de 5h00 até 11h59; **"Boa tarde"** de 12h00 até 17h59; **"Boa noite"** de 18h00 até 4h59. Em en-US: "Good morning", "Good afternoon", "Good evening". Usa o primeiro nome de quem está usando e muda sozinha quando o relógio passa de uma faixa para outra com a tela aberta. A data aparece por extenso no idioma do app, também no horário local. O avatar leva ao próprio perfil (decidido em 2026-12-10, INI-P-06). | protótipo `Main`; revisão r02 | RF-INI-RESUMO-001 |
| RN-INI-RESUMO-002 | Os avisos que pedem ação formam uma **pilha**, na ordem: (1) convite que falhou (só administradores; o mesmo item do selo de Família, `RN-APP-NAV-007`); (2) cardápio da semana atual em **Rascunho** ("Revisar cardápio"); (3) semana atual sem cardápio ("Gerar cardápio"). Enquanto o guia por módulo (`RF-INI-PASSOS-004`) está na tela e a família nunca teve cardápio, o aviso (3) não entra na pilha, porque o guia já traz o passo do primeiro cardápio; ele aparece se a pessoa dispensar o guia (decidido em 2026-12-24, DEC-320). O Início mostra o aviso do topo e quantos há na pilha; **dispensar** ou **resolver** o aviso do topo mostra o próximo. Um aviso some quando o item deixa de se aplicar. | protótipo `Main` (item 2); revisão r01 (decidido em 2026-12-10, INI-P-02) | RF-INI-RESUMO-002 |
| RN-INI-RESUMO-003 | **Janelas de refeição** pelo horário local do aparelho: café da manhã de 4h01 até 11h; almoço de 11h01 até 14h; lanche da tarde de 14h01 até 17h; jantar de 17h01 até 22h; **lanche da noite** de 22h01 até 4h, quinta refeição opcional do cardápio (`RN-ALI-CARDAPIO-003`; decidido em 2026-12-10, INI-P-08). A **próxima refeição** é a da janela atual; se ela não estiver no cardápio de hoje, é a seguinte que estiver (passando para amanhã depois da última). O cartão mostra o nome da refeição, sem horário. Cardápio em Rascunho aparece com o selo "Rascunho". Sem cardápio, o cartão não aparece. | protótipo `Main`; `RF-ALI-CARDAPIO-011`; revisão r01 (decidido em 2026-12-10, INI-P-03) | RF-INI-RESUMO-003 |
| RN-INI-RESUMO-004 | O **próximo treino** é o de quem está usando, como o módulo 03 o calcula a partir do plano (`RN-SAU-TREINO-005`), com dia e horário se o plano tiver. Sem plano, o cartão não aparece. O Início nunca mostra treino, objetivo ou medida de outro membro. | protótipo `Main`; módulo 03; `privacidade-e-conformidade` | RF-INI-RESUMO-004 |
| RN-INI-RESUMO-005 | O atalho "Peça algo ao assistente…" abre o destino Assistente com o foco no campo; não envia nada sozinho. | protótipo `Main`; `Composer --entry` | RF-INI-RESUMO-005 |
| RN-INI-RESUMO-006 | O Início não mostra módulos que ainda não existem, nem como "em breve". (decidido em 2026-12-10, INI-P-04) | `RN-APP-NAV-002`; PQ-236 (landing) | RF-INI-RESUMO-006 |
| RN-INI-RESUMO-007 | **Offline first para exibir, online first para agir** ([ADR-0042](../../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md)) e [`dados-e-conexao`](../../../../00-compartilhado/capacidades/dados-e-conexao/README.md) (`RF-APP-DADOS-*`, inclusive puxar para atualizar): o Início abre com o último resumo guardado neste aparelho e atualiza cada cartão quando os dados chegam; sem conexão, mostra o resumo guardado com "Sem conexão, mostrando dados de {hora}". Cada cartão carrega e falha **de forma independente**, com "Tentar de novo". Preferências do próprio membro (dispensar aviso ou primeiros passos) valem na hora e são enviadas quando a conexão voltar; ações que mudam dados da família ficam indisponíveis sem conexão. Ao sair da conta, o resumo guardado é apagado. | revisão r01 (decidido em 2026-12-10, INI-P-05); `RNF-USAB-011` | RF-INI-RESUMO-007 |
| RN-INI-RESUMO-008 | Ordem dos cartões: saudação, primeiros passos (se houver), avisos, próxima refeição, próximo treino, atalhos (se houver, `RN-INI-ATALHO-001`), atalho do assistente. Uma coluna em `compact` e `medium`; duas colunas de `expanded` em diante, sem mudar a ordem de leitura. | ADR-0028; InicioDependente | RF-INI-RESUMO-008 |
| RN-INI-RESUMO-009 | Tocar num cartão abre a tela do módulo dono **no destino dono** (Alimentação, Saúde, Família, Assistente), e a navegação passa a marcar esse destino (`RN-APP-NAV-004`). O Início não tem cópia dos dados: cada cartão consulta o módulo dono. | `00-compartilhado` | RF-INI-RESUMO-002 a -005 |
| RN-INI-RESUMO-010 | Um aviso **dispensado** não volta enquanto o mesmo item continuar pendente; um item novo (outro convite que falhou, um novo rascunho de cardápio) entra na pilha. A dispensa é do membro e vale em todos os aparelhos dele. (decidido em 2026-12-10, INI-P-07) | revisão r01 (INI-P-02) | RF-INI-RESUMO-002 |

## Mensagens ao usuário

| Situação | Texto (sugerido) |
|---|---|
| Saudação | "Bom dia, {nome}" · "Boa tarde, {nome}" · "Boa noite, {nome}" (en-US: "Good morning, {name}" · "Good afternoon, {name}" · "Good evening, {name}") |
| Pilha de avisos | "1 de {n}" · ação "Dispensar" |
| Cardápio em rascunho | "O rascunho do cardápio está pronto para você revisar" · ação "Revisar cardápio" |
| Semana sem cardápio | "Ainda não há cardápio para esta semana" · ação "Gerar cardápio" |
| Convite que falhou | "O convite para {nome} não foi entregue" · ação "Ver convite" |
| Próxima refeição | "Próxima refeição · {refeição}" |
| Próximo treino | "Próximo treino · {dia} {hora}" |
| Atalho do assistente | "Peça algo ao assistente…" |
| Cartão com erro | "Não foi possível carregar {item}" · "Tentar de novo" |
| Sem conexão | "Sem conexão, mostrando dados de {hora}" |
| Ação indisponível sem conexão | "Sem conexão. Tente quando estiver online" |
| Nomes das refeições | "Café da manhã" · "Almoço" · "Lanche da tarde" · "Jantar" · "Lanche da noite" (en-US: "Breakfast" · "Lunch" · "Afternoon snack" · "Dinner" · "Late-night snack"; decidido em 2026-12-10, INI-P-08) |
