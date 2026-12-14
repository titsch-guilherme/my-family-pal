---
id: UA-IDF-SENHA
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-14
---

# uso-via-assistente — autenticacao-email-senha

## Ferramentas

Nenhuma. Criar conta, confirmar e-mail, entrar, recuperar e trocar senha acontecem antes da sessão ou exigem a senha atual, e o assistente nunca recebe nem guarda senha ou código. Nenhum comando desta capacidade entra no catálogo de ferramentas do assistente.

## Permissões e limites

- O assistente não pede, não lê e não repete senha nem código de confirmação. Se a pessoa digitar uma senha no chat, o assistente avisa que não deve fazer isso e sugere trocá-la pelo perfil.
- O assistente pode **explicar** onde ficam "Trocar senha" e "Esqueci minha senha" e o que acontece depois (outras sessões encerradas).
- Uma conta de senha conversa com o assistente como qualquer conta (`RN-IDF-SENHA-001`): mesmas ferramentas e permissões do papel dela.
