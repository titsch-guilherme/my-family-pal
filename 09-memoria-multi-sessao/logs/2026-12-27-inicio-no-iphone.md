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
