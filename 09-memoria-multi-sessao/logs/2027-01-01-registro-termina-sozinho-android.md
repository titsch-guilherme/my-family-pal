---
status: ativo
data: 2027-01-01
resumo: "O registro do Diário termina mesmo saindo da tela, no Android (RF-ALI-DIARIO-021)"
pedido: 98-prompt/2027-01-01-registro-termina-sozinho-android.md
---

# 2027-01-01: o registro termina mesmo saindo da tela, no Android

- "Registrar" passa a rodar fora do tempo de vida da tela. Com a tela ainda aberta, tudo segue como antes, com a pergunta da restrição.
- Fora da tela não há pergunta: com restrição, nada entra e o app avisa. Com vários itens, vale para todos ou nenhum.
- `AppNotices` (`core/navigation`) leva o aviso à tela que estiver aberta, com "Ver diário" quando registrou. `LocalMfpNotice`, que já existia, só serve a quem ainda está na composição, e por isso os dois ficam.
- Sair da conta interrompe o registro e descarta o aviso que ainda não apareceu (`DIV-2212`).
- Sem captura nem jornada: o requisito não tem estado de tela novo, e a espera dura uma fração de segundo contra dev.
- **Falta:** o iPhone.
- **"Alterar registro" (DIV-2676), no mesmo PR:** pedido do coordenador às 07:53 UTC, a partir da revisão do PR 1167, que corrige o mesmo no web. Com o registro mudado em outro aparelho e a tela aberta, salvar devolvia a refeição, a quantidade e a medida de antes. Agora a tela compara com o registro de quando abriu. Três testes falhavam antes da correção (`RfAliDiario008Test`); o do ingrediente (`RfAliDiario019Test` C06) já passava e ficou para a regra não se perder.
- **"Ajustar refeição" (DIV-2677, DIV-2678 e DIV-2679), no mesmo PR:** três defeitos achados na revisão do PR 1169, que pertencem ao `RF-ALI-CARDAPIO-021`; o coordenador pediu, às 08:07 UTC, que viessem aqui se o tamanho coubesse na `DEC-732`. Cada um tem teste que falhava antes (`RfAliCardapio021Test`): o que a pessoa muda enquanto o serviço calcula fica (`DEC-2770`); a quantidade de um item vai até 9.999; e quem entrou na família depois do cardápio não conta no ingrediente flexível de um item. O registro de validação do `RF-ALI-CARDAPIO-021` no Android entra com o PR 1169 e é revalidado na junção com a main.
- **Arrastar a porção durante o cálculo (DIV-2677):** a revisão do PR 1171, do web, mostrou que arrastar a porção do prato dava outro resultado que digitar, porque a sobra do arredondamento de cada passo contava como mudança da pessoa. Agora o app marca a barra que foi mexida, como o web, em vez de deduzir pela diferença. O teste falhava com a regra anterior.
- **"Saturada" no detalhe do alimento (DIV-2752):** pedido do coordenador às 10:03 UTC. As linhas sob Gordura usam o nome curto, como o protótipo, o web e "Nutrientes de hoje". Mudam quatro estados: `alimentos-detalhe-marca-familia`, `adicionar-alimento-detalhe`, `adicionar-alimento-detalhe-marca` e `adicionar-alimento-aviso`. As capturas entram na junção final com a main (`DEC-731`).
- **"Saturada" no detalhe da receita (DIV-2771):** mesmo caso, achado ao corrigir a DIV-2752; o coordenador pediu às 10:09 UTC que viesse neste PR. Nenhuma captura muda, porque a linha fica abaixo do que a tela mostra.
- **Jornada 02/11:** procurava "Gordura saturada"; agora aceita também o nome curto, porque o iPhone ainda usa o nome do catálogo. Por isso ela precisa rodar nos dois aparelhos.
- Da revisão do PR: sair da busca conta a partir do começo da troca de tela (`LifecycleResumeEffect`), e não do fim da animação; antes, a resposta que chegava nesse intervalo avisava na tela que sumia. Girar o aparelho e pôr o app em segundo plano também pausam a tela, mas não contam como saída.
- Também da revisão: "Descartar" leva embora a pergunta de restrição que chegou com o diálogo aberto, e a barra do item e a porção do prato param em 9.999, como o campo (`DIV-2678`).
