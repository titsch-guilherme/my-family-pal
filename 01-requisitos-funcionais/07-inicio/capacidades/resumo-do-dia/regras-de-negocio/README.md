---
id: RN-INI-RESUMO
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-INI-RESUMO-001 | A saudação usa o primeiro nome de quem está usando e a parte do dia no fuso do aparelho: "Bom dia" (5h–11h59), "Boa tarde" (12h–17h59), "Boa noite" (18h–4h59). A data aparece por extenso no idioma do app. O avatar leva ao próprio perfil. [sugestão INI-P-06] | protótipo `Main` | RF-INI-RESUMO-001 |
| RN-INI-RESUMO-002 | O Início mostra **no máximo um aviso que pede ação**, o primeiro desta lista que se aplicar a quem está usando: (1) convite que falhou (só administradores; o mesmo item do selo de Família, `RN-APP-NAV-007`); (2) cardápio da semana atual em **Rascunho** ("Revisar cardápio"); (3) semana atual sem cardápio ("Gerar cardápio"). O aviso some quando o item deixa de se aplicar. [sugestão INI-P-02] | protótipo `Main` (item 2) | RF-INI-RESUMO-002 |
| RN-INI-RESUMO-003 | A **próxima refeição** é a primeira refeição de hoje no cardápio da semana atual que ainda não passou, pela ordem do dia (Café da manhã, Almoço, Lanche, Jantar); depois da última, é a primeira de amanhã. Enquanto o cardápio não tiver horário, uma refeição "passa" no fim da faixa padrão (café 10h, almoço 15h, lanche 18h, jantar 22h) e o cartão não mostra horário. Cardápio em Rascunho aparece com o selo "Rascunho". Sem cardápio, o cartão não aparece. [sugestão INI-P-03] | protótipo `Main`; `RF-ALI-CARDAPIO-011` | RF-INI-RESUMO-003 |
| RN-INI-RESUMO-004 | O **próximo treino** é o de quem está usando, como o módulo 03 o calcula a partir do plano (`RN-SAU-TREINO-005`), com dia e horário se o plano tiver. Sem plano, o cartão não aparece. O Início nunca mostra treino, objetivo ou medida de outro membro. | protótipo `Main`; módulo 03; `privacidade-e-conformidade` | RF-INI-RESUMO-004 |
| RN-INI-RESUMO-005 | O atalho "Peça algo ao assistente…" abre o destino Assistente com o foco no campo; não envia nada sozinho. | protótipo `Main`; `Composer --entry` | RF-INI-RESUMO-005 |
| RN-INI-RESUMO-006 | O Início não mostra módulos que ainda não existem, nem como "em breve". [sugestão INI-P-04] | `RN-APP-NAV-002`; PQ-236 (landing) | RF-INI-RESUMO-006 |
| RN-INI-RESUMO-007 | Cada cartão carrega e falha **de forma independente**; falha mostra mensagem do cartão com "Tentar de novo". Sem conexão, o Início mostra o último resumo carregado neste aparelho com a hora dele; ao sair da conta, esse resumo guardado é apagado. [sugestão INI-P-05] | `RNF-USAB-011` | RF-INI-RESUMO-007 |
| RN-INI-RESUMO-008 | Ordem dos cartões: saudação, primeiros passos (se houver), aviso, próxima refeição, próximo treino, atalho do assistente. Uma coluna em `compact` e `medium`; duas colunas de `expanded` em diante, sem mudar a ordem de leitura. | ADR-0028; InicioDependente | RF-INI-RESUMO-008 |
| RN-INI-RESUMO-009 | Tocar num cartão abre a tela do módulo dono **no destino dono** (Alimentação, Saúde, Família, Assistente), e a navegação passa a marcar esse destino (`RN-APP-NAV-004`). O Início não tem cópia dos dados: cada cartão consulta o módulo dono. | `00-compartilhado` | RF-INI-RESUMO-002 a -005 |

## Mensagens ao usuário

| Situação | Texto (sugerido) |
|---|---|
| Saudação | "Bom dia, {nome}" · "Boa tarde, {nome}" · "Boa noite, {nome}" |
| Cardápio em rascunho | "O rascunho do cardápio está pronto para você revisar" · ação "Revisar cardápio" |
| Semana sem cardápio | "Ainda não há cardápio para esta semana" · ação "Gerar cardápio" |
| Convite que falhou | "O convite para {nome} não foi entregue" · ação "Ver convite" |
| Próxima refeição | "Próxima refeição · {refeição}" |
| Próximo treino | "Próximo treino · {dia} {hora}" |
| Atalho do assistente | "Peça algo ao assistente…" |
| Cartão com erro | "Não foi possível carregar {item}" · "Tentar de novo" |
| Sem conexão | "Sem conexão, mostrando dados de {hora}" |
