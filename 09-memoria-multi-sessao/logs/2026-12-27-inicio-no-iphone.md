---
status: ativo
resumo: O Início do iPhone passa a ser o painel de widgets (RF-INI-PAINEL-001 a 012, guia por módulo), com a regra da folga do PR 881 e a DIV-2380
---
# 2026-12-27: Painel do Início no iPhone

- Pedido: implementar o Início no iPhone, agora que o web e o Android têm o painel (prompt em `98-prompt/2026-12-27-001-inicio-no-iphone.md`).
- **De onde veio:** o painel já existia numa branch local do MacBook Air (`local/home-panel-ios`), parada enquanto o Android entrava. Ela foi publicada, juntada com a `main` e nivelada com o que o Android ganhou no PR 804 e no PR 881.
- **O que foi nivelado:** o treino aberto neste aparelho aparece em andamento, também no dia de folga de um plano por estrutura (DIV-2052); "Voltar ao treino" só onde a sessão está aberta; "Criar objetivo" abre a criação em Objetivos; o aviso de dado antigo mostra a hora da leitura mais velha na tela, também quando a atualização foi do próprio app (DEC-415).
- **DIV-2380:** os textos da tela `Inicio` saem do iPhone, e a tela deixa de ser cobrada nas três plataformas, como a DEC-319 previa. A auditoria passou a aceitar `plataformas: []` para uma tela que outra substituiu em todas.
- **Casos trocados:** os testes de atalhos do iPhone citavam C01 e C02 de `RF-INI-ATALHO-003`, e C02 e C03 de `RF-INI-ATALHO-002`, um no lugar do outro.
- **DIV-2051:** a leitura da conta de novo, uma vez por versão, vem do PR 913, e não deste.
- **2026-12-28:** `main` trazida duas vezes (PR 941 e PR 913). Na segunda junção, a saída da família passou a apagar também o Início guardado no aparelho (`DIV-1998`), e o alvo de 48 pt do avatar foi para dentro do botão (`DIV-2391`, parte do Início). O defeito da `DIV-2053` não existe no painel, que relê a cada abertura; há teste do caso inteiro. PR único pela `DEC-2432`.
- **2026-12-28, terceira junção (87c72a4038):** sem conflito de código. O portão, rodado sem compilar, mostrou casos do iPhone sem teste na camada pedida: entraram testes com mock de `RF-INI-ATALHO-002` C02 e C03, `RF-INI-ATALHO-003` C01 a C03, `RF-INI-PAINEL-011` C03 e C04 e `RF-INI-RESUMO-001` C06, a prova de que os cartões antigos saíram, e as capturas `personalizar-atalhos` e `personalizar-atalhos-limite`. A `DIV-2132` (Início só em memória) fica corrigida pelo que o painel guarda no aparelho. Os textos que só mudaram de destino foram classificados nos pacotes de 02, 03 e 08 (`DIV-2380`).
- **2026-12-28, avatar do Início (`DIV-2381`):** o ensaio da 07/01 parou numa tela em branco ao tocar no avatar com Família já aberta antes. O caminho é o mesmo na `main`. O teste do app inteiro (`OwnProfileFromHomeTests`) entrou num commit anterior ao da correção, para provar a causa: nele, o caso com Família visitada deve falhar; no seguinte, passar.
- **2026-12-28, quarta junção (PR 916):** conflito em `GoalsModule` e `HTTPHomeGateway`, resolvido com os dois lados: o aviso compartilhado e a leitura comum da conta vêm da `main`, a criação de objetivo e o dependente vêm do painel. Catálogo recarimbado (`DIV-2380`). O caso com Família visitada de `OwnProfileFromHomeTests` falhou sem a correção, na MMB, como previsto; falta o resultado com ela.
