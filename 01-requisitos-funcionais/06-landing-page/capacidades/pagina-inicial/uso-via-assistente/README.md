---
id: UA-LND-INICIO
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/pagina-inicial, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente, landing-page]
atualizado: 2026-12-08
---

# uso-via-assistente — pagina-inicial

## Ferramentas

**Nenhuma.** O assistente **não atua na landing**, e esta capacidade não cria ferramenta no [catálogo](../../../../04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md).

Motivos:

1. **Não há usuário autenticado.** O assistente age sempre com as capacidades do usuário autenticado no chat, nunca com mais (invariante 4 do `AGENTS.md`, `RF-IA-LIMITES-001`, ADR-0017). Na landing o visitante não tem sessão, então não existe identidade com a qual o assistente pudesse agir.
2. **Não há o que operar.** A página inicial só apresenta conteúdo e leva a outros destinos (loja, `web-app`). Nenhum dado da família é lido ou alterado aqui.
3. **Isolamento e custo.** A landing é estática, servida pelo CDN e sem chamadas à API além da prévia do convite (`RNF-LANDING-ESCAL-001`); um chat aberto ao público criaria uso anônimo do LLM fora do teto por família (`RNF-CUSTOS-006`).

## O que se aplica ao assistente nesta capacidade

- **Conteúdo sobre o assistente:** a seção "Assistente" (`RF-LND-INICIO-006`) descreve o assistente do app. O que ela promete tem de corresponder ao catálogo de ferramentas disponível em produção e às regras de confirmação e limites (`RN-LND-INICIO-011`). Quando uma ferramenta nova entrar em produção, a landing pode passar a citá-la; quando uma for retirada, o exemplo sai.
- **Dentro do app:** quem já usa o app e pergunta ao assistente sobre algo da landing (ex.: "onde vejo a política de privacidade?") é atendido pelas regras do módulo `04-assistente-ia`. Este módulo não cria ferramenta; no máximo o assistente orienta onde fica a página pública, como descrito no uso via assistente de cada capacidade.

## O que não é feito pelo assistente

| Ação | Motivo |
|---|---|
| Conversar com visitantes na landing (demonstração ou suporte) | Sem usuário autenticado não há permissões para herdar; também ficaria fora do teto de custo por família |
| Alterar textos, módulos exibidos ou o modo da landing | Conteúdo da landing é mantido pela equipe do produto, fora do app (PQ-077) |

## Critérios de aceite

```gherkin
Cenário: Landing sem assistente
  Dado que o visitante está em qualquer página da landing
  Então nenhuma interface de conversa com o assistente é oferecida
  E nenhuma chamada é feita ao /agent

Cenário: Exemplo de pedido fiel ao catálogo
  Dado que a seção do assistente mostra o pedido "Convida o Pedro para a família"
  Então a ferramenta create_invite está disponível em produção no catálogo de ferramentas
```
