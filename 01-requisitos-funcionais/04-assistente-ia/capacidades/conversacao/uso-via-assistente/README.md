---
id: UA-IA-CONVERSA
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao]
afeta: [api-agente]
atualizado: 2026-12-13
---

# uso-via-assistente — conversacao

Esta capacidade **é** o próprio assistente; não expõe ferramentas de negócio. As ferramentas de cada módulo estão no [catálogo](../../catalogo-de-ferramentas/README.md).

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `get_current_user_context` | query | Devolve ao assistente quem é o usuário do chat, a família, o papel e os dependentes de quem é responsável | sempre (o próprio usuário) | nenhuma | RF-IA-CONVERSA-003, RF-IA-CONVERSA-006 |

Restrições: o contexto vem da sessão do usuário, nunca de algo que ele digite (`RF-IA-LIMITES-001`).

## O que não é feito pelo assistente

- **Apagar o histórico por conversa** ("apaga nossas conversas"): só pela tela `HistoricoConversas`. O assistente indica o caminho. Motivo: é exclusão em massa de dado do próprio usuário e precisa de um toque inequívoco (`RN-IA-LIMITES-006`).
- **Abrir câmera, galeria ou compartilhamento sem toque** (`RN-IA-CONVERSA-011`).
- **Aumentar o próprio limite de uso** ou responder com o limite atingido (`RN-IA-CONVERSA-015`).
