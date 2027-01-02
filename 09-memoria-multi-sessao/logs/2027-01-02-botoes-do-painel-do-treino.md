---
status: ativo
data: 2027-01-02
resumo: "RN-IA-TREINO-004 e RF-IA-TREINO-002 C03 passam a pedir 44, 48 e 56, como o WorkoutCoach aprovado (DEC-2874, DIV-2839, rodada r31 do 04)"
pedido: 98-prompt/2027-01-02-botoes-do-painel-do-treino.md
---

# 2027-01-02: os botões do painel do treino

- Guilherme escolheu manter o painel compacto. Mudam só a regra e o cenário; nenhum app, componente ou tela muda.
- A rodada r31 do 04 foi montada a partir da resposta dele. A pergunta mostrou a decisão e a imagem, não o texto novo dos dois trechos.
- A tela `Assistente` foi recarimbada, porque o requisito passou a pedir o que ela já mostra.
- As specs do RF foram geradas de novo e mantêm o estado que tinham: o código já tem essas medidas.
- **Falta:** a jornada do C03 no Android, e cobrar os 44 dos outros botões no teste de interface, que hoje só confere o "Registrar série" (56) e o "+" (48). Vão no próximo PR do app Android, porque mexer no app, até em teste, envelhece as capturas do 04.
