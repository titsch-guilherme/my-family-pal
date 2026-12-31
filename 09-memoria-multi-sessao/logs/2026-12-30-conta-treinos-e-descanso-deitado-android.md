---
status: ativo
data: 2026-12-30
resumo: "Android espera a versão da conta em todos os módulos, Treinos não pula com o aviso da sessão e o descanso vira faixa baixa com o celular deitado"
pedido: 98-prompt/2026-12-30-conta-treinos-e-descanso-deitado-android.md
atualizado: 2026-12-30
---
# 2026-12-30: conta, Treinos e descanso com o celular deitado, no Android

- **Conta (`DIV-2346`):** `ApiClient.myContext`, em `core/networking`, é a única leitura de `GetMyContext` de Treinos, Objetivos, Receitas, Cardápio, Alimentos e Início, e espera a versão que o último comando gravou (`ADR-0078`).
- **Treinos (`DIV-2412`):** o aviso da sessão aberta aparece antes da leitura do serviço, e a lista não pula mais.
- **Objetivo (revisão do PR 988):** quando só a leitura do histórico falha, a lista mostra o mesmo valor que o "Atual"; um objetivo recém-criado, que a leitura ainda não traz, mostra os registros anteriores da medida.
- **Descanso (`DIV-2493`, `DEC-2413`, confirmada pelo Guilherme):** com o celular deitado, uma faixa baixa no lugar do painel inteiro, com os botões sempre no mesmo lugar.
- **Campo (revisão do PR 1028, `DIV-2550`):** o texto de ajuda não fica mais cortado com o celular deitado e a letra maior.
- **Falta:** capturas, jornadas e portão, depois do PR dos avisos no Android. Nada conferido em aparelho.
