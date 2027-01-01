---
status: ativo
data: 2027-01-01
resumo: "A r43 da Alimentação no Android: limite da semana, 'Registrar tudo' que termina sozinho e o domingo em Hoje (DIV-2802)"
pedido: 98-prompt/2027-01-01-r43-da-alimentacao-no-android.md
---

# 2027-01-01: a r43 da Alimentação no Android

- `RF-ALI-CARDAPIO-021` C14 e C15: os códigos `week-full` e `menu-too-large` têm texto próprio; nada é salvo, e a escolha continua na tela.
- `RF-ALI-DIARIO-021` C05: "Registrar tudo" sobrevive à folha e à tela, como "Registrar" de "Adicionar alimento". Fechar durante a leitura não pergunta se descarta: vai para o diário o que estava lá no toque. Mudar um item durante a leitura cancela o pedido, como no web (`lines` em `PlannedMealSheet.tsx`). Durante a gravação a folha continua presa. A refeição a caminho fica em `FoodsChanges.plannedOnTheWay`, para valer também num Diário aberto de novo, e só volta a ser oferecida depois que o dia é lido (`DEC-2705`).
- `RF-ALI-CARDAPIO-011` C01 no domingo (`DIV-2802`): só a parte de amanhã diz que não carregou, e "Tentar de novo" lê só esse cardápio. Em qualquer dia, a releitura que falha não cobre as refeições já mostradas.
- Protótipos (`DIV-2700`): as duas perguntas de restrição da busca passam a ser comparadas no Android. Na captura, o item escolhido não está entre os resultados à vista, como no desenho.
