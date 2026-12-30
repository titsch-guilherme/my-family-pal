---
status: ativo
atualizado: 2026-12-28
---

# Open items de 2026-12-28

Ponto de retomada. O Guilherme mandou encerrar as threads às 12:33 UTC (07:33 em Nova York), com o consumo de tokens em 98%. Terminam só os PRs já aprovados na revisão: 1011, 1006 e 1016.

Main na hora do encerramento: `9f679f6d25` (PR 1010). Entraram hoje de manhã: 993, 998, 1003, 1010, 1014, 1015 e 1017.

## 1. Terminaram depois do encerramento

Na main: 1011 (`20fd085a52`), 1016 (`076a8ba5d3`), 1022 (MCP em prod, `4f04f9dd94`), 1006 (`665d0bc614`) e 1023 (Alimentação no app iOS de prod, DEC-2560, `ec7ed8eb41`). A pedido do Guilherme, seguiram também o deploy de prod, a liberação do MCP em prod (segundo deploy). Se algum destes não terminou, ele é o primeiro item da retomada.

## 2. Ordem da retomada

1. O que sobrou da seção 1.
2. PR 1018 (registro das 29 decisões, DEC-2540 a 2549): trazer a main, responder a PQ-2490 e a DIV-2472 no arquivo delas, abrir revisão. Ele não foi revisado.
3. PR 1019 (textos do aviso único e do campo acima do teclado): aprovado pelo Guilherme às 12:30 UTC; a revisão de PR foi interrompida sem veredito. Os textos conferem com a página, salvo uma frase a mais (o registro de um item só continua com o aviso de um item, na RN-ALI-DIARIO-012); o 1006 também muda a DIV-2472, com possível conflito. Entra depois do 1018.
4. **Fechar a Saúde (03).** A rodada completa de jornadas já está autorizada (DEC-2540). Conferir antes o limite de 100/200 no ar em dev. Congelar a main, levar a main ao PR 1008 (`5334d215b7`, rascunho, CI verde, não revisado; nota `saude-android-fila-de-28-12.md`; o ensaio da junção não teve conflito), publicar o SHA e rodar pela LISTA.md: Android 47, iPhone 41 (as cinco do 1016 podem valer), web 14. O app Android da rodada precisa ser de `665d0bc614` ou mais novo (o 1006 vence as jornadas 03/37, 38 e 65). Depois: 1008, PR dos registros, gate final, PR das specs do Android.
   Lista: `/mnt/project-files/saude-fechamento/rodada-final/LISTA.md`.
5. PR 1020 (evento da família publicado direto; ADR-0019): o código não foi revisado; a revisão começa do zero em `b44dd53a24`. Só entra depois da rodada completa, porque muda a API de dev. Depois dele, o mesmo para a Alimentação.
6. Cardápio no iPhone (ajuste e passo a passo num PR só, cerca de 3.100 linhas): só em commit local na MMB, worktree `hungry-germain-bcd1e7`, branch `local/cardapio-ios`, `f25f1bb49a` (não limpar). Precisa de 30 minutos de MMB para testes, build e capturas, e depois de 12 jornadas no iPhone e 5 no Android.
7. PR 1013 (jornadas da alimentação e deslize no Diário, iPhone): código aprovado em `c9ea88cd`. Precisa de core, core-simulador, 10 jornadas no iPhone e 3 no Android. Entra depois do item 6.

## 3. Trabalho começado, sem PR

| Trabalho | Dona | Onde está |
|---|---|---|
| Lista de compras nas quatro seções, iPhone (RF-ALI-COMPRAS-008) | Levar os RFs novos da alimentação ao iPhone | MMB, `local/passo-d-compras`, `58a1f5826d`, sem compilar |
| Início no iPhone: 07/02, DIV-1981, C05 e C07, leitura 429 | Implementar o Início no iPhone | Só no Air, worktree `hopeful-goldberg-e4939a`, `claude/project-thread-b7bvto`, `6793ac1458`, sem push nem compilar (não limpar) |
| Leitura 429 e DIV-2550 (campo acima do teclado), Android | Corrigir "Membro não encontrado" | `/mnt/project-files/membro-nao-encontrado/` |
| Aviso único de restrição (DIV-2472), web | Montar o cardápio por assistente passo a passo | Não começado; plano na nota `cardapio-passo-a-passo.md` |
| Aviso único de restrição (DIV-2472), Android, e "1 porções" | Levar os RFs novos da alimentação ao Android | Ver a nota `cardapio-r34-android.md` |
| Aviso único de restrição (DIV-2472), iPhone | Levar os RFs novos da alimentação ao iPhone | Não começado |
| Evento direto na Alimentação | Fechar o web e o serviço da Saúde | `claude/entrega-rapida-alimentacao`, `75a7c04f6e`, sem PR; um teste novo ainda falha; nota `treinos-web.md` |
| Capturas web do 00, 01 e 02, com a r21 aprovada | Fechar o web e o serviço da Saúde | `claude/project-thread-zgso8f` |
| Assistente pela API direta da Anthropic, só em dev | Destravar o modelo do assistente sem Bedrock | `claude/project-thread-cfag2e`, `9f95ad49c`, testes passando, sem PR; nota `assistente-provedor-do-modelo.md` |
| Arrasto e teclado nos roteiros | Reduzir o tempo das rodadas de jornadas | Nota `tempo-das-jornadas-e2e.md` |
| Libras no web e no Android (DIV-520) | Sem dona | `/mnt/project-files/div-520-libras-web-android.patch` |
| Espera pela conta, Android | Sem dona | `claude/esperar-a-conta-android`, `3135cdf9eb` |
| Medida de objetivo no iPhone e DIV-2444 | Fechar objetivos, medidas e planos no iPhone; treino no iPhone | Notas das donas |

## 4. Com o Guilherme

- Criar a conta em platform.claude.com, com cartão e crédito mínimo de US$ 5, para o assistente em dev. Não precisa criar chave. A AWS recusou o cadastro da mfp-dev na Claude Platform.
- Chamado da AWS (179807689300459): texto aprovado e enviado às 13:09 UTC; falta a resposta da AWS. Contexto: seis modelos de outras empresas têm cota e dão o mesmo erro, então o bloqueio é da conta, não da cota.
- Aprovar a ADR-0093 (proposta, PR 1020: o evento publicado direto; a ADR-0019 volta ao texto original) e confirmar o push da correção, `b44dd53a24`, feito a pedido do coordenador depois da ordem de parar. Falta trocar o título e o texto do PR, que ainda citam a ADR-0019. Sem o ok o 1020 não entra.
- MCP para membros: login e teste rápido em dev feitos por ele às 12:44 UTC, funcionando. Conferir se as duas contas pedidas às 12:36 UTC estão liberadas em dev (backoffice, com a passkey dele). Prod: PR de configuração em preparo na thread "Implementar o MCP para membros", com revisão separada e um segundo deploy (página de login, backoffice com ele como administrador, assistente visível e servidor).
- Confirmar a DEC-2345 (PR 1020): nos outros serviços, só a entrada de um membro fica mais rápida.
- Deploy de prod pedido por ele às 12:36 UTC, na thread "Publicar a main em prod"; ele aprova o environment prod no GitHub. Os serviços vão antes do app.

## 5. Avisos para quem retomar

- Não avisar de novo o que já foi aprovado: os 29 itens (12:16 UTC) e os textos do 1019 (12:30 UTC).
- Durante a rodada completa, nada muda a API de dev, os roteiros do 03, os subflows nem os scripts.
- Depois das capturas web do 00/01/02, pedir às threads da alimentação a recaptura de `compras-lista`.
- iPhone: o login por senha não tem PR conhecido.
- Próxima faixa livre de DEC, DIV e PQ: 2565.
- Estado fino das filas e das decisões: `/channel_private/fila-de-merges.md` e `/channel_private/decisoes-a-revisar.md`.
- Limite da API em dev: 100 por segundo e rajada de 200, no ar desde 2026-12-28 12:41 UTC. Na rodada completa, conferir se ainda aparece 429 e se o alarme `lambda-throttles` fica quieto. Quem roda no Mac conta os 429 no log `/mfp/dev/api/access` (só leitura, perfil mfp-dev) e passa horário e rotas à thread "Ajustar o limite de pedidos da API".
- iPhone: a correção do "Membro não encontrado" (DIV-2490) ainda não existe lá; relato em `/mnt/project-files/iphone-membro-nao-encontrado-DIV-2490.md`. Android: 429 (DIV-2492) e teclado (DIV-2550) num PR só depois do gate da Saúde; passo a passo na nota `membro-nao-encontrado.md`.
- Apps iOS de dev e de prod instalados no MacBook Air às 12:54 UTC, com assinatura gratuita até 2027-01-04. No app de prod, deslizar sobre uma refeição também a abre (DIV-2520); o conserto está no PR 1013.
- Depois do gate da Saúde, no iPhone: passo de jornada que desliza sobre "Salvar treino" e "Pular exercício", e um gesto só no Core para o 1016 e o 1013.
