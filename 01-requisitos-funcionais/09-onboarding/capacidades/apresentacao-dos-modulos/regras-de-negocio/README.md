---
id: RN-ONB-MODULOS
status: aprovado
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-ONB-MODULOS-001 | A apresentação abre por cima do **Início**, na primeira vez em que ele aparece em cada abertura do app, quando há pelo menos um módulo pendente. Nunca antes da entrada na conta, do aceite de convite ou da criação da família. (decidido em 2026-12-24, ONB-P-01) | `CAP-IDF-AUTH` (destino depois da entrada) | RF-ONB-MODULOS-001 |
| RN-ONB-MODULOS-002 | Se o app abre em outra tela (link, notificação, endereço no navegador), a apresentação espera a pessoa chegar ao Início. Com treino em andamento, espera a próxima abertura sem ele. | `RN-SAU-EXECUCAO-010` | RF-ONB-MODULOS-007 |
| RN-ONB-MODULOS-003 | Só têm página os módulos **disponíveis** para a pessoa naquele canal, pela mesma lista que monta a navegação (`RN-APP-NAV-001`). Módulo não liberado não aparece nem como "em breve". (decidido em 2026-12-24, ONB-P-07) | `CAP-APP-NAV` | RF-ONB-MODULOS-001 |
| RN-ONB-MODULOS-004 | A ordem das páginas e os textos vêm do artefato [apresentacoes](../../../../_artefatos/apresentacoes/README.md): boas-vindas, Família, Alimentação, Saúde, Tarefas e calendário, Assistente. A ordem da navegação escolhida pelo membro não muda a da apresentação. As boas-vindas só aparecem quando o aparelho não tem registro nenhum, ou ao rever. | pedido de 2026-12-24 | RF-ONB-MODULOS-001 |
| RN-ONB-MODULOS-005 | A pessoa avança com "Continuar" ou deslizando e volta pelo botão, deslizando ou com o voltar do sistema. A última página troca "Continuar" por "Começar". Nenhuma página avança sozinha. O progresso mostra a posição e o total; com uma página só, ele não aparece. | pedido de 2026-12-24 | RF-ONB-MODULOS-002 |
| RN-ONB-MODULOS-006 | "Pular" fica visível em todas as páginas, menos na última, e fecha sem pedir confirmação. | `VIS-JOR-01` | RF-ONB-MODULOS-003 |
| RN-ONB-MODULOS-007 | Cada página tem uma **cena** com os blocos da marca, que dura até 1,2 segundo, toca uma vez ao abrir a página e para. Não tem som nem texto no desenho. A animação nunca bloqueia as ações. Com movimento reduzido, a cena aparece pronta. | pedido de 2026-12-24; ADR-0080; `RNF-USAB-008` | RF-ONB-MODULOS-004 |
| RN-ONB-MODULOS-008 | A cena é decorativa para o leitor de tela, e tudo o que ela diz está no título e no texto. As ações ficam no rodapé fixo; o texto rola quando não cabe. A partir de `expanded`, a cena fica ao lado do conteúdo. | `RNF-USAB-005` a `-007` | RF-ONB-MODULOS-005 |
| RN-ONB-MODULOS-009 | "Conhecer o app", na tela Sobre o app, abre a apresentação inteira, com as boas-vindas, sem olhar o registro. Terminar ou pular grava como na primeira vez e volta à tela Sobre o app. (decidido em 2026-12-24, ONB-P-09) | `CAP-IDF-SOBRE` | RF-ONB-MODULOS-006 |

## Mensagens ao usuário

| Situação | pt-BR (sugerido) | en-US (sugerido) |
|---|---|---|
| Avançar | "Continuar" | "Continue" |
| Terminar | "Começar" | "Get started" |
| Pular | "Pular" | "Skip" |
| Voltar (nome acessível) | "Voltar" | "Back" |
| Progresso | "{n} de {total}" | "{n} of {total}" |
| Progresso (leitor de tela) | "Página {n} de {total}" | "Page {n} of {total}" |
| Item no Sobre o app | "Conhecer o app" | "Take the tour" |

Os títulos e textos de cada página estão no artefato [apresentacoes](../../../../_artefatos/apresentacoes/README.md). Na implementação, todos entram no catálogo de textos (grupo `onboarding`).
