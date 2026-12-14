---
id: UA-APP-DADOS
status: proposto
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# uso-via-assistente

## Ferramentas

**Nenhuma.** Atualizar e guardar dados no aparelho é comportamento da interface. O assistente sempre consulta os serviços no momento da pergunta, por isso não responde com dados guardados.

## Permissões e limites

- **Sem conexão, o assistente não funciona:** a conversa precisa do `api-agente`. A tela do Assistente segue `RN-APP-DADOS-004` (mostra a conversa guardada, se o módulo 04 permitir guardá-la) e `RN-APP-DADOS-005` (enviar mensagem fica indisponível com "Sem conexão. Tente quando estiver online").

## O que não é feito pelo assistente

- Forçar a atualização de uma tela do app: é o gesto de puxar ou o botão "Atualizar" da própria tela.

## Critérios de aceite

```gherkin
Cenário: Assistente sem conexão
  Dado que o Guilherme está sem conexão
  Quando ele abre o Assistente
  Então o campo de mensagem fica indisponível com "Sem conexão. Tente quando estiver online"
```

Criação pelo assistente (`RF-APP-DADOS-006` C05, 2026-12-14): o que o assistente cria, edita ou exclui com confirmação segue a `RN-APP-DADOS-008` como qualquer ação do app: as telas que mostram o item atualizam os dados guardados e o mostram quando a pessoa as abre.
