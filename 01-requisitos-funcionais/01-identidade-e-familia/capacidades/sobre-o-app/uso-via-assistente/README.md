---
id: UA-IDF-SOBRE
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-13
---

# uso-via-assistente — sobre-o-app

## Ferramentas

Nenhuma ferramenta nova. A capacidade é só de leitura e não toca dados da família, então não há command nem query no serviço.

- **Perguntas sobre o app:** o assistente responde com o mesmo conteúdo das perguntas frequentes (grupo `about` do catálogo de textos, no idioma da conversa), que entra como conhecimento do produto no contexto do `api-agente`. A resposta nunca contradiz o FAQ nem os requisitos aprovados; quando não sabe, diz isso e indica "Família > Sobre o app".
- **Termos, privacidade e licenças:** o assistente devolve o link público do ambiente e do idioma (`RN-IDF-SOBRE-003`) ou indica a tela "Licenças e atribuições". Ele não resume nem interpreta os termos como aconselhamento jurídico.

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Como eu convido a minha mãe?" | Responde com a resposta do FAQ sobre convites e oferece a ferramenta de convite (`create_invite`, capacidade `convites`) se a pessoa for administradora. |
| "Onde estão os termos de uso?" | Devolve o link de `/terms/` do ambiente, no idioma da conversa, e diz que a versão aceita aparece em "Família > Sobre o app". |
| "De onde vêm as calorias dos alimentos?" | Responde com a resposta do FAQ sobre a origem dos dados (USDA FoodData Central, Open Food Facts e alimentos da família). |
| "Que versão do app eu tenho?" | Diz que a versão aparece em "Família > Sobre o app" (o assistente não lê o aparelho). |

## Permissões e limites

- Qualquer membro com acesso ao assistente pode perguntar; as respostas são as mesmas para todos e não revelam dados da família.
- Ações citadas numa resposta (convidar, registrar refeição) seguem as ferramentas e permissões da capacidade dona.

## Critérios de aceite

```gherkin
Cenário: Pergunta coberta pelo FAQ
  Dado que a pessoa pergunta ao assistente "como registro um treino?"
  Então a resposta segue o conteúdo da pergunta frequente correspondente, no idioma da conversa

Cenário: Link dos termos
  Dado que o app está no ambiente dev
  Quando a pessoa pede os termos de uso ao assistente
  Então o link devolvido é de dev.my-family-pal.com
```
