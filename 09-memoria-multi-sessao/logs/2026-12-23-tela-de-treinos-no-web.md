---
status: ativo
---
# 2026-12-23: Tela de treinos no web (módulo 03)

- Pedido: retomar os itens em aberto de 20/12 em threads por afinidade ([prompt](../../98-prompt/2026-12-23-001-retomada-e-backoffice.md)). Esta thread cuida do REV-011, de TRE-02 a TRE-14, de EXR-01 e EXR-02 e do registro rápido (`RF-SAU-TREINO-007`), na nuvem, com um PR por capacidade.
- **REV-011, protótipo `TreinosPlano` alinhado ao requisito aprovado (r33, 3 de 3 decididos em 20/12, DIV-530):** a troca de modelo voltou ao menu do plano, "Treinos livres" mostra os cinco treinos do plano guardado e o aviso de `semPlano` usa a posição padrão do Snackbar. Correção mecânica, com `recarimbar`; o app não mudou.
- As seis exceções de aderência da DEC-811 saíram do `config.json` e a decisão foi arquivada como cumprida. Aderência no web depois da correção: `acoesPlano` 100%, `arquivarPlano` e `excluirPlano` 99,6%, `planos` 99,3% e 99,4%, `semPlano` 98,8%.
- As capturas do web feitas na nuvem repetiram as medidas gravadas no Mac antes da correção, então a nuvem serve para medir o web.
- Ficam abaixo de 95% os estados `acoesTreino` e `criarPlano`, que pedem itens da r31 ainda sem código (TRE-02 e TRE-08). Entram nos próximos PRs desta thread.
- **TRE-02 e RF-SAU-TREINO-007 (registro rápido):** "Registrar como feito" nas ações do treino grava a sessão sem séries, com data, hora e duração; o próximo dia do ciclo avança sem contar a folga. O serviço recusa data de mais de 30 dias (`date-too-old`), no calendário de quem registra. Com a sessão guiada do mesmo treino aberta, a ação some e o detalhe oferece "Continuar treino". Protótipo corrigido em DIV-531 e textos novos em DIV-532. `acoesTreino` foi de 79,1% para 99,9%.
- A espera dos testes do módulo de treinos passou de 1 s para 5 s: era a causa da falha intermitente do teste de sair logo depois de começar.
- A jornada 11 com C04 e C05 fica para depois do merge (DEC-673): o portão recusa jornada mudada sem execução contra dev, e a chave do E2E não está na nuvem. O texto pronto está na biblioteca do projeto (`treinos-web/jornada-11-treino-007.patch`).
- **EXR-01 e EXR-02 (biblioteca de exercícios no web):** os filtros ficam atrás do botão "Filtros", que mostra quantos estão ativos; fechados, só os escolhidos aparecem, cada um num chip com "×". O atalho "Criar exercício da família" fica ao lado, com a dica, e leva o texto da busca como nome. O Chip ganhou a variante removível no `ui-web`. Protótipo corrigido em DIV-534 e textos em DIV-535; o web saiu do adiamento da DEC-812. `lista` foi de 66% a 75% para 99%, e `trocar`, de 92,5% para 99,9%. O `detalhe` segue abaixo de 95% até o vídeo da família (RF-SAU-EXERCICIO-007). A jornada 05 muda depois do merge (`treinos-web/jornada-05-biblioteca.patch`).
- Faixas desta thread: DEC-1030 a 1039, DIV-530 a 539, PQ-615 a 619.
