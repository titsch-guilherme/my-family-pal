---
id: FL-IA-RECEITA
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/receita-por-foto-ou-texto]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# fluxos — receita-por-foto-ou-texto

### FL-IA-RECEITA-01 — Receita a partir de foto ou texto

- Ator principal: membro adulto.
- Requisitos: RF-IA-RECEITA-001.

**Caminho feliz (foto)**
1. A pessoa pede para criar uma receita por foto.
2. O assistente responde com o botão "Escolher foto".
3. A pessoa toca, escolhe ou tira a foto; o app envia a imagem para o armazenamento temporário.
4. O assistente lê a receita, busca cada ingrediente no catálogo (`search_foods`) e entrega a proposta (`propose_recipe`).
5. O sistema valida, calcula os macros e mostra o cartão. A foto é apagada.
6. "Salvar receita": o sistema cria a receita e mostra o atalho para ela.

**Caminho feliz (texto):** a pessoa cola o texto; segue do passo 4.

**Alternativos**
- A1: ingrediente não encontrado ou sem quantidade: a pessoa troca, informa a quantidade ou remove por conversa; nova proposta.
- A2: a foto não tem receita legível: o assistente avisa e não monta proposta.
- A3: "Descartar" ou proposta expirada: nada é salvo.

**Erros**
- E1: arquivo que não é imagem ou maior que 10 MB: recusado no envio.
- E2: o serviço recusa ao salvar: nada fica salvo; o assistente explica.
