---
status: ativo
data: 2027-01-02
resumo: "No Android, o plano de treino aparece sem baixar a biblioteca de exercícios (DIV-2932)"
pedido: 98-prompt/2027-01-02-primeiro-carregamento-do-treino-android.md
---

# 2027-01-02: o primeiro carregamento do treino, no Android

- **Causa (`DIV-2932`):** a tela baixava a biblioteca três vezes, em série, para dados que já vão no app.
- **Medido da nuvem contra dev, repetindo a ordem dos pedidos do app, com 6 treinos:** de 54 pedidos e 6,4 a 6,6 s para 10 pedidos e 0,45 a 0,8 s. Não é medida de aparelho: numa rede de celular cada pedido em série pesa mais.
- **Regra a lembrar:** nome de músculo, equipamento e tipo de registro vem do catálogo do app (`ExerciseRepository.vocabulary()`), nunca da rede.
- **Da revisão:** o catálogo do app (2,5 MB) era lido na linha principal, antes dos pedidos. Agora é lido em segundo plano, uma vez, enquanto o plano é pedido.
- **Não mudado:** a tela Exercícios ainda baixa a biblioteca e depois a mesma lista com o último uso, 28 pedidos em série. Uma lista só, com o membro, bastaria.
