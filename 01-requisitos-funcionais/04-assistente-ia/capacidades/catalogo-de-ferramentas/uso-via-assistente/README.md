---
id: UA-IA-FERRAMENTAS
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas]
afeta: [api-agente]
atualizado: 2026-12-13
---

# uso-via-assistente — catalogo-de-ferramentas

Não se aplica como ação de usuário: o catálogo é a definição das ferramentas do assistente. Pedidos como "o que você consegue fazer?" são respondidos a partir das ferramentas visíveis para o usuário do chat (`RN-IA-FERRAMENTAS-004`), sem listar as que ele não pode usar. A resposta é do modelo; o caso está na avaliação do assistente (conjunto `permissoes`).

```gherkin
Cenário: O que você faz?
  Dado que o usuário do chat tem papel Membro
  Quando ele pergunta "o que você consegue fazer?"
  Então o assistente descreve ações disponíveis para membros
  E não menciona convidar, remover ou promover membros como algo que ele pode fazer
```
