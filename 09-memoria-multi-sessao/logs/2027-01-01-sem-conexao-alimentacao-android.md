---
status: ativo
data: 2027-01-01
resumo: "Sem conexão e sem nada guardado, a alimentação no Android diz que falta conexão e relê sozinha (DIV-2805)"
pedido: 98-prompt/2027-01-01-sem-conexao-alimentacao-android.md
---

# 2027-01-01: alimentação sem conexão no Android

- **Defeito (`DIV-2805`, parte do Android):** aberta sem conexão e sem nada guardado, a tela dizia "Não foi possível carregar" e não relia quando a conexão voltava.
- `MfpLoadError` (design system) recebe as mensagens e como reler. Uma única leitura da conexão, `LocalMfpOnline`, vem de `MainActivity` e do `ConnectivityMonitor`. Cardápio, alimentos e receitas passam por ela.
- O texto é `data.offlineAction`, que já existia no catálogo e foi ligado a `android:menu` e `android:recipes`.
- A lista de semanas do cardápio guardava vazio quando nenhuma semana pôde ser lida: agora é falha, e relê.
- **Releitura (achado da revisão do PR #1239):** o sistema avisa que a conexão voltou antes de o serviço responder, e a leitura que começou sem ela pode falhar só depois. A consulta que não chega ao serviço é refeita pelo cliente HTTP comum (`ThrottledRequests`, `core:networking`), até três leituras ao todo, com espera, só se há conexão. É a regra do `retryRead` do web, e vale para o app inteiro, também para a Saúde. Comando, resposta do serviço (4xx e 5xx), conversa em fluxo e envio de foto não se repetem. Os 30 s de tempo máximo são das três leituras juntas.
- Todas as telas de falha têm "Tentar de novo", também o formulário de alimento, o alimento da família e as buscas. Hoje e as buscas mostram o carregamento enquanto releem.
- **Ficou como estava:** a busca da troca e da cópia no diário não diz quando falha. A Saúde (`LoadFailed` de objetivos e treinos) ainda não diz que falta conexão nem relê na volta: pede divergência própria.
- **Falta:** o iPhone, com a thread dele.
