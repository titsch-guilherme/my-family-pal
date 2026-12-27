---
status: ativo
atualizado: 2026-12-25
---

# Identidade, base, Início, tarefas, onboarding e CI: estado em 2026-12-25, 05:00 UTC

Nenhum PR aberto nestas frentes.

## Identidade (módulo 01)

| Item | Onde está | Próximo passo |
|---|---|---|
| Login com e-mail e senha no web, PR 1 | branch `claude/project-thread-0ke9ty` (WIP) | Comparar com o protótipo, ajustar a jornada 01, capturas, portão e PR |
| Trocar a senha no perfil | Não começou | PR 2 do web; decidir como o app sabe que a conta tem senha |
| Login com senha no Android e no iPhone | Não começou | Depois do web; o iPhone, depois da conta bloqueada |
| Conta bloqueada no iPhone | branch `claude/project-thread-n9zi3f`, nunca compilada | No Mac: `main`, compilar, testes, capturas e PR |
| Conta bloqueada: Maestro no Android | Exceção DEC-1663 | Rodar no MacBook Air ou no Xiaomi |
| Conta bloqueada: login real em dev | Precisa de uma conta Google de verdade | O Guilherme indica qual |
| "Sair da conta" na tela de erro do perfil, nos apps | branch `claude/project-thread-qw2pdi`, não compilada | No Mac: compilar, testar e abrir o PR; traz também as telas que faltaram na DEC-1901 |

## Início, tarefas e onboarding

| Item | Onde está | Próximo passo |
|---|---|---|
| Painel do Início no Android e no iPhone | thread "Preparar o Início em widgets para implementar", no MacBook Air | Testes de tela, capturas e PRs. O web está na `main` |
| Tarefas no web, PRs 3 a 5 | `pr-web-3-a-5.bundle`, em `/mnt/project-files/tarefas-e-calendario/` | Abrir um por vez; o 3 está pronto. O 5 encerra a DEC-1257 e a DEC-1698 |
| Calendário, agendas e lembretes, no serviço | `pr-servico-pilha-nova`, na mesma pasta | Depois dos hábitos, um PR por vez |
| Tarefas: itens para o Guilherme | 21 textos do PR 588, DIV-1251, PQ-1264 a 1268 e a regra do limite de 500 tarefas | Levar numa rodada só |
| Tarefas em prod | Reenviar os eventos da família antes de cerca de 12/01/2027 | O arquivo de eventos dura 30 dias |
| Onboarding no iPhone | Compila; sem PR | Testes de treinos, capturas, jornada, portão e PR |
| Onboarding no Android | Escrito, nunca compilado | Depois do iPhone |

## Base, CI e infraestrutura

| Item | Situação | Próximo passo |
|---|---|---|
| Deploy em dev | Voltou a funcionar com o PR 687 | As execuções 51719006657 e 51723825418 passaram, então dev já tem tudo até o PR 683. A 51727025454, com os PRs 648, 693, 672, 698 e 701, estava em andamento às 05:00 UTC |
| Aviso de cookies cobre "Família" no web | Achado do PR 634 | Sem dono |
| `titleSmall` não existe no tema do Android | Dois títulos com a fonte errada | PR próprio |
| Treinos e objetivos do iPhone não guardam a versão gravada | Resumo de saúde do Início | Sem dono; partir de `claude/project-thread-iudonp` |
| Crashlytics nos apps (OBS-01) | Pedido em 20/12. O Android já o cita no código; não conferi o que falta | Conferir e dar dono |
| Runners próprios | Ligados, até 6 máquinas, só para PRs | Ver o gasto real de 25/12 |
| Passivo de E2E | Thread "Cobrir o passivo de E2E na máquina nova", que continua | PR 501 |
