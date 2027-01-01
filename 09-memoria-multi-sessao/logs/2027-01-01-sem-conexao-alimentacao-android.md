---
status: ativo
data: 2027-01-01
resumo: "Sem conexão e sem nada guardado, a alimentação no Android diz que falta conexão e relê sozinha (DIV-2805)"
pedido: 98-prompt/2027-01-01-sem-conexao-alimentacao-android.md
---

# 2027-01-01: alimentação sem conexão no Android

- **Defeito (`DIV-2805`, parte do Android):** aberta sem conexão e sem nada guardado, a tela dizia "Não foi possível carregar" e não relia quando a conexão voltava.
- `MfpLoadError` (design system) recebe a mensagem e `onReconnect`. Uma única leitura da conexão, `LocalMfpOnline`, vem de `MainActivity` e do `ConnectivityMonitor`. Cardápio, alimentos e receitas passam por ela.
- O texto é `data.offlineAction`, que já existia no catálogo e foi ligado a `android:menu` e `android:recipes`.
- A lista de semanas do cardápio guardava vazio quando nenhuma semana pôde ser lida: agora é falha, e relê.
- **Ficou como estava:** com conexão, o formulário de alimento, o alimento da família e a busca em Adicionar alimento não têm "Tentar de novo". A busca da troca e da cópia no diário não diz quando falha.
- **Falta:** o iPhone, com a thread dele.
